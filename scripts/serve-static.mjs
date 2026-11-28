// Cloud Run's foreground entrypoint. PORT is runtime configuration; the artifact is built beforehand.
import { parseArgs } from "node:util";
import { createStaticServer } from "./static-server.mjs";

try {
  const { values } = parseArgs({ options: {
    host: { type: "string", default: "0.0.0.0" },
    port: { type: "string", default: process.env.PORT ?? "8080" },
    outDir: { type: "string", default: "dist" },
  } });
  if (!/^\d+$/.test(values.port) || Number(values.port) < 1 || Number(values.port) > 65535) throw new Error("PORT must be an integer between 1 and 65535.");
  const server = await createStaticServer({ root: values.outDir });
  server.on("error", (error) => { console.error(`Static server failed: ${error.message}`); process.exitCode = 1; });
  server.listen(Number(values.port), values.host, () => console.log(`Nari static server listening on ${values.host}:${values.port}`));
  let stopping = false;
  for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => {
    if (stopping) return;
    stopping = true;
    const timeout = setTimeout(() => { server.closeAllConnections(); process.exit(1); }, 8000);
    timeout.unref();
    server.close((error) => { clearTimeout(timeout); process.exit(error ? 1 : 0); });
  });
} catch (error) {
  console.error(`Static server failed: ${error.message}`);
  process.exitCode = 1;
}
