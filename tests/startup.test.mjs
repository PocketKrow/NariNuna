// Exercise the real npm production entrypoint, including Cloud Run's injected port and shutdown.
import { spawn } from "node:child_process";
import { once } from "node:events";
import net from "node:net";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { setTimeout as delay } from "node:timers/promises";
import { describe, expect, it } from "vitest";

async function freePort(port = 0) {
  const server = net.createServer();
  server.listen(port, "0.0.0.0");
  await once(server, "listening");
  const selected = server.address().port;
  await new Promise((done) => server.close(done));
  return selected;
}
function start(args, env = {}) {
  const child = spawn("npm", ["start", "--", ...args], { env: { ...process.env, PORT: "8080", ...env }, detached: process.platform !== "win32", stdio: ["ignore", "pipe", "pipe"] });
  let output = "";
  child.stdout.on("data", (chunk) => { output += chunk; });
  child.stderr.on("data", (chunk) => { output += chunk; });
  return { child, output: () => output, async close() {
    if (child.exitCode !== null) return;
    const exited = once(child, "exit");
    if (process.platform !== "win32") process.kill(-child.pid, "SIGTERM");
    else child.kill();
    await exited;
  } };
}
async function waitForHttp(run, port, hostname = "127.0.0.1") {
  for (let attempt = 0; attempt < 150; attempt++) {
    if (run.child.exitCode !== null) throw new Error(run.output());
    try {
      const response = await fetch(`http://${hostname}:${port}/`, { signal: AbortSignal.timeout(300) });
      if (response.ok) return response.text();
    } catch { /* Retry only until the owned process starts or exits. */ }
    await delay(50);
  }
  throw new Error(`Startup timed out: ${run.output()}`);
}

let defaultPortAvailable = true;
try { await freePort(8080); }
catch (error) {
  if (error.code !== "EADDRINUSE") throw error;
  defaultPortAvailable = false;
}

describe("production startup contract", () => {
  // Managed desktop services can own this fixed port; injected-port checks still run.
  it.skipIf(!defaultPortAvailable)("starts on all interfaces at 8080 by default", async () => {
    await freePort(8080);
    const run = start([]);
    try {
      expect(await waitForHttp(run, 8080)).toContain("Nari Nuna");
      if (process.platform === "linux") expect(await waitForHttp(run, 8080, "127.0.0.2")).toContain("Nari Nuna");
    } finally { await run.close(); }
  }, 20_000);
  it("honors Cloud Run's injected PORT without build tooling", async () => {
    const port = await freePort();
    const run = start([], { PORT: String(port) });
    try {
      expect(await waitForHttp(run, port)).toContain("Nari Nuna");
      const response = await fetch(`http://127.0.0.1:${port}/haven/`);
      expect(response.headers.get("content-security-policy")).toContain("upgrade-insecure-requests");
      expect(response.headers.get("content-security-policy")).toContain("sha256-");
    } finally { await run.close(); }
  }, 20_000);
  it("honors caller-supplied host and a nondefault port", async () => {
    const port = await freePort();
    const run = start(["--host", "127.0.0.1", "--port", String(port)]);
    try {
      expect(await waitForHttp(run, port)).toContain("Nari Nuna");
      if (process.platform === "linux") await expect(fetch(`http://127.0.0.2:${port}/`, { signal: AbortSignal.timeout(400) })).rejects.toThrow();
    }
    finally { await run.close(); }
  }, 20_000);
  it("fails understandably when build output is absent", async () => {
    const root = await mkdtemp(`${tmpdir()}/nari-no-build-`);
    const run = start(["--outDir", `${root}/missing`]);
    try {
      const code = await Promise.race([once(run.child, "exit").then(([code]) => code), delay(8000).then(() => "timeout")]);
      expect(code).not.toBe("timeout");
      expect(code).not.toBe(0);
      expect(run.output()).toMatch(/Cannot serve build output .* Run npm run build first/i);
    } finally { await run.close(); await rm(root, { recursive: true, force: true }); }
  }, 15_000);
  it("rejects an invalid injected port clearly", async () => {
    const run = start([], { PORT: "invalid" });
    try {
      expect(await once(run.child, "exit").then(([code]) => code)).not.toBe(0);
      expect(run.output()).toContain("PORT must be an integer between 1 and 65535");
    } finally { await run.close(); }
  });
});
