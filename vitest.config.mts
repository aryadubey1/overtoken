import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // The embedded Postgres in server.test.ts can take a while to start on a cold machine.
  test: { hookTimeout: 60_000 },
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
});
