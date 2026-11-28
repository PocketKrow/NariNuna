// Serve the validated static artifact without Astro or any runtime package dependency.
import http from "node:http";
import { createReadStream } from "node:fs";
import { readFile, realpath, stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { pipeline } from "node:stream/promises";
import { createBrotliCompress, createGzip, constants } from "node:zlib";

const revalidate = "public, max-age=0, must-revalidate";
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8", ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8", ".svg": "image/svg+xml",
  ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".gif": "image/gif", ".ico": "image/x-icon", ".woff": "font/woff", ".woff2": "font/woff2",
};

function readPolicies(source) {
  const policies = [];
  let policy;
  for (const line of source.split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    if (!/^\s/.test(line)) {
      policy = { pattern: line.trim(), headers: {} };
      policies.push(policy);
    } else {
      const colon = line.indexOf(":");
      if (!policy || colon < 1) throw new Error("The built _headers file has an invalid header rule.");
      const name = line.slice(0, colon).trim();
      const value = line.slice(colon + 1).trim();
      http.validateHeaderName(name);
      http.validateHeaderValue(name, value);
      policy.headers[name.toLowerCase()] = value;
    }
  }
  if (!policies.some(({ pattern, headers }) => pattern === "/*" && headers["content-security-policy"])) {
    throw new Error("The built _headers file is missing the generated security policy. Run npm run build.");
  }
  return policies;
}

export async function createStaticServer({ root = "dist", localHttp = false } = {}) {
  let directory;
  let policies;
  let notFound;
  const inside = (path) => path === directory || path.startsWith(`${directory}${sep}`);
  try {
    directory = await realpath(resolve(root));
    for (const filename of ["index.html", "404.html", "_headers"]) {
      const path = await realpath(resolve(directory, filename));
      if (!inside(path) || !(await stat(path)).isFile()) throw new Error(`Invalid build file: ${filename}`);
      if (filename === "404.html") notFound = path;
    }
    policies = readPolicies(await readFile(resolve(directory, "_headers"), "utf8"));
  } catch (error) {
    throw new Error(`Cannot serve build output at ${resolve(root)}. Run npm run build first. ${error.message}`, { cause: error });
  }
  const headersFor = (pathname, status = 200) => {
    const headers = Object.assign({ "cache-control": revalidate }, ...policies
      .filter(({ pattern }) => pattern.endsWith("*") ? pathname.startsWith(pattern.slice(0, -1)) : pathname === pattern)
      .map(({ headers }) => headers));
    // Never cache a missing hashed asset or a redirect as immutable.
    if (status !== 200 && status !== 304) headers["cache-control"] = revalidate;
    if (localHttp) {
      // Only the owned loopback QA listener omits this directive; production stays exact.
      headers["content-security-policy"] = headers["content-security-policy"]?.replace(/;?\s*upgrade-insecure-requests\b/, "");
    }
    return headers;
  };

  return http.createServer(async (request, response) => {
    try {
      const target = request.url ?? "/";
      const query = target.indexOf("?");
      const rawPath = query < 0 ? target : target.slice(0, query);
      let pathname;
      try { pathname = decodeURIComponent(rawPath); } catch { pathname = ""; }
      if (!pathname.startsWith("/") || pathname.startsWith("//") || pathname.includes("\\")
        || Array.from(pathname).some((character) => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127)
        || pathname.split("/").some((part) => part === "." || part === "..")) {
        response.writeHead(400, headersFor("/", 400));
        response.end();
        return;
      }
      if (request.method !== "GET" && request.method !== "HEAD") {
        response.writeHead(405, { ...headersFor(pathname, 405), Allow: "GET, HEAD" });
        response.end();
        return;
      }
      let file = resolve(directory, `.${pathname}`);
      let info;
      let status = 200;
      try {
        if (!inside(file) || pathname.split("/").some((part) => part.startsWith(".")) || pathname === "/_headers") throw new Error("Not public");
        file = await realpath(file);
        if (!inside(file)) throw new Error("Not public");
        info = await stat(file);
        if (info.isDirectory()) {
          if (!pathname.endsWith("/")) {
            response.writeHead(301, { ...headersFor(pathname, 301), Location: `${rawPath}/${query < 0 ? "" : target.slice(query)}` });
            response.end();
            return;
          }
          file = await realpath(resolve(file, "index.html"));
          if (!inside(file)) throw new Error("Not public");
          info = await stat(file);
        }
        if (!info.isFile()) throw new Error("Not a file");
      } catch {
        file = notFound;
        info = await stat(file);
        status = 404;
      }
      const contentType = types[extname(file).toLowerCase()] ?? "application/octet-stream";
      const etag = `W/"${info.size.toString(16)}-${info.mtimeMs.toString(16)}"`;
      const headers = { ...headersFor(pathname, status), "content-type": contentType, etag, "last-modified": info.mtime.toUTCString() };
      const compressible = /^(text\/|application\/(json|xml|manifest\+json))|^image\/svg\+xml/.test(contentType);
      if (compressible) headers.vary = "Accept-Encoding";
      if (status === 200 && (request.headers["if-none-match"]?.split(/\s*,\s*/).some((value) => value === etag || value === "*")
        || (!request.headers["if-none-match"] && request.headers["if-modified-since"]
          && Math.floor(info.mtimeMs / 1000) * 1000 <= Date.parse(request.headers["if-modified-since"])))) {
        response.writeHead(304, headers);
        response.end();
        return;
      }
      const accepted = (request.headers["accept-encoding"] ?? "").split(",").map((part) => {
        const [name, ...parameters] = part.trim().split(";");
        const quality = parameters.find((parameter) => parameter.trim().startsWith("q="));
        return { name, quality: quality ? Number(quality.trim().slice(2)) : 1 };
      }).filter(({ quality }) => quality > 0 && quality <= 1).sort((a, b) => b.quality - a.quality);
      const encoding = compressible && info.size >= 1024 ? accepted.find(({ name }) => name === "br" || name === "gzip")?.name : undefined;
      if (encoding) headers["content-encoding"] = encoding;
      else headers["content-length"] = info.size;
      response.writeHead(status, headers);
      if (request.method === "HEAD") { response.end(); return; }
      const source = createReadStream(file);
      if (encoding) {
        const compressor = encoding === "br" ? createBrotliCompress({ params: { [constants.BROTLI_PARAM_QUALITY]: 4 } }) : createGzip();
        await pipeline(source, compressor, response);
      } else await pipeline(source, response);
    } catch {
      if (!response.headersSent) response.writeHead(500, { ...headersFor("/", 500), "content-type": "text/plain; charset=utf-8" });
      if (!response.destroyed) response.end(request.method === "HEAD" ? undefined : "The site could not read this build artifact.");
    }
  });
}
