// Owned loopback QA uses the production HTTP implementation with its documented HTTP-only CSP exception.
import { createStaticServer } from "./static-server.mjs";

export async function startBrowserPreview() {
  const server = await createStaticServer({ root: process.env.NARI_PREVIEW_ROOT ?? "dist", localHttp: true });
  await new Promise((done, reject) => {
    server.once("error", reject);
    server.listen(Number(process.env.NARI_PREVIEW_PORT ?? 0), "127.0.0.1", done);
  });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Preview did not receive a TCP address.");
  return {
    origin: `http://127.0.0.1:${address.port}`,
    close: () => new Promise((done, reject) => server.close((error) => (error ? reject(error) : done()))),
  };
}
