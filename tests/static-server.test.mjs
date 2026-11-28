// Test the real static HTTP implementation against an isolated artifact, including unsafe request targets.
import http from "node:http";
import { once } from "node:events";
import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { brotliDecompressSync, gunzipSync } from "node:zlib";
import { afterAll, beforeAll, expect, it } from "vitest";
import { createStaticServer } from "../scripts/static-server.mjs";

let directory;
let server;
let origin;
const html = `<!doctype html><title>Haven</title>${"A warm welcome. ".repeat(300)}`;
const policy = "default-src 'self'; script-src 'self' 'sha256-test'; upgrade-insecure-requests";
beforeAll(async () => {
  directory = await mkdtemp(resolve(tmpdir(), "nari-static-"));
  const root = resolve(directory, "dist");
  await mkdir(resolve(root, "room"), { recursive: true });
  await mkdir(resolve(root, "assets"));
  await writeFile(resolve(root, "index.html"), html);
  await writeFile(resolve(root, "room/index.html"), html);
  await writeFile(resolve(root, "404.html"), "<title>Find your way home</title>");
  await writeFile(resolve(root, "assets/app-123.js"), "console.log('hello')");
  await writeFile(resolve(root, "_headers"), `/*\n  Content-Security-Policy: ${policy}\n  X-Content-Type-Options: nosniff\n  Cache-Control: public, max-age=0, must-revalidate\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n`);
  await writeFile(resolve(directory, "secret.txt"), "not public");
  await symlink(resolve(directory, "secret.txt"), resolve(root, "escape.txt"));
  server = await createStaticServer({ root });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  origin = `http://127.0.0.1:${server.address().port}`;
});
afterAll(async () => {
  if (server) await new Promise((done) => server.close(done));
  await rm(directory, { recursive: true, force: true });
});

function rawRequest(path, headers = {}) {
  return new Promise((done, reject) => {
    const request = http.get(`${origin}`, { path, headers }, (response) => {
      const chunks = [];
      response.on("data", (chunk) => chunks.push(chunk));
      response.on("end", () => done({ status: response.statusCode, headers: response.headers, body: Buffer.concat(chunks) }));
    });
    request.on("error", reject);
  });
}

it("serves directory indexes and redirects without losing the query", async () => {
  expect(await (await fetch(`${origin}/room/`)).text()).toBe(html);
  const response = await fetch(`${origin}/room?from=test`, { redirect: "manual" });
  expect(response.status).toBe(301);
  expect(response.headers.get("location")).toBe("/room/?from=test");
});
it("applies exact production policy and caches only successful assets immutably", async () => {
  const response = await fetch(`${origin}/assets/app-123.js`);
  expect(response.headers.get("content-security-policy")).toBe(policy);
  expect(response.headers.get("x-content-type-options")).toBe("nosniff");
  expect(response.headers.get("cache-control")).toContain("immutable");
  const missing = await fetch(`${origin}/assets/missing.js`);
  expect(missing.status).toBe(404);
  expect(await missing.text()).toContain("Find your way home");
  expect(missing.headers.get("cache-control")).not.toContain("immutable");
});
it("supports HEAD and conditional revalidation", async () => {
  const first = await fetch(origin, { headers: { "Accept-Encoding": "identity" } });
  const second = await fetch(origin, { headers: { "If-None-Match": first.headers.get("etag") } });
  expect(second.status).toBe(304);
  expect(await second.text()).toBe("");
  const head = await fetch(origin, { method: "HEAD", headers: { "Accept-Encoding": "identity" } });
  expect(head.headers.get("content-length")).toBe(String(Buffer.byteLength(html)));
  expect(await head.text()).toBe("");
});
it("negotiates gzip and Brotli while respecting disabled encodings", async () => {
  const gzip = await rawRequest("/", { "Accept-Encoding": "gzip" });
  expect(gzip.headers["content-encoding"]).toBe("gzip");
  expect(gunzipSync(gzip.body).toString()).toBe(html);
  const br = await rawRequest("/", { "Accept-Encoding": "br, gzip;q=0.5" });
  expect(br.headers["content-encoding"]).toBe("br");
  expect(brotliDecompressSync(br.body).toString()).toBe(html);
  const plain = await rawRequest("/", { "Accept-Encoding": "gzip;q=0, br;q=0" });
  expect(plain.headers["content-encoding"]).toBeUndefined();
  expect(plain.body.toString()).toBe(html);
});
it("rejects traversal/malformed paths and hides symlinks outside the artifact and metadata", async () => {
  for (const path of ["/%2e%2e/secret.txt", "/room/%2e%2e/index.html", "/%00", "/%zz", "/%5csecret.txt", "//example.com/"]) {
    expect((await rawRequest(path)).status, path).toBe(400);
  }
  for (const path of ["/escape.txt", "/_headers", "/.env"]) {
    expect((await rawRequest(path)).status, path).toBe(404);
  }
});
it("refuses non-read methods and fails clearly for an unbuilt source directory", async () => {
  const response = await fetch(origin, { method: "POST" });
  expect(response.status).toBe(405);
  expect(response.headers.get("allow")).toBe("GET, HEAD");
  await expect(createStaticServer({ root: directory })).rejects.toThrow("Run npm run build first");
  expect(await readFile(resolve(directory, "secret.txt"), "utf8")).toBe("not public");
});
it("fails startup if the branded 404 points outside the artifact", async () => {
  const root = resolve(directory, "unsafe-dist");
  await mkdir(root);
  await writeFile(resolve(root, "index.html"), html);
  await symlink(resolve(directory, "secret.txt"), resolve(root, "404.html"));
  await writeFile(resolve(root, "_headers"), `/*\n  Content-Security-Policy: ${policy}\n`);
  await expect(createStaticServer({ root })).rejects.toThrow("Invalid build file: 404.html");
});
