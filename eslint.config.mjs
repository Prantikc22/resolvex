import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Desktop app (plain JS, own toolchain), generated/static assets, archived v1 SQL.
    "desktop/**",
    "open-source/**",
    "public/**",
    "supabase/legacy-v1/**",
    "test-results/**",
  ]),
]);

export default eslintConfig;
