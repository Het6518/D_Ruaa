import { once } from "node:events";
import { createServer } from "vite";
import { fileURLToPath } from "node:url";
import app from "../backend/src/app.js";

const payments = app.listen(0, "127.0.0.1");

try {
  await once(payments, "listening");
  const { port } = payments.address();
  const vite = await createServer({
    root: fileURLToPath(new URL('.', import.meta.url)),
    configLoader: "native",
    resolve: { preserveSymlinks: true },
    server: {
      port: Number(process.env.DRUAA_DEV_PORT ?? 5173),
      strictPort: true,
      fs: {
        allow: [".", "../shared", "../node_modules"].map((path) => fileURLToPath(new URL(path, import.meta.url))),
      },
      proxy: {
        "/api": `http://127.0.0.1:${port}`,
      },
    },
  });
  try {
    await vite.listen();
    vite.printUrls();
  } catch (error) {
    await vite.close();
    throw error;
  }
} catch (error) {
  payments.close();
  throw error;
}
