import { defineConfig } from "@hey-api/openapi-ts";

export default defineConfig({
  client: "@hey-api/client-fetch",
  input:
    "https://raw.githubusercontent.com/urbanscratcher/test-be-api/refs/heads/main/api-contracts/openapi.yaml",
  output: {
    format: "prettier",
    path: "./src/shared/api",
  },
  types: {
    enums: "typescript",
  },
});
