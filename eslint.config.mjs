import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

const berkasIni = fileURLToPath(import.meta.url);
const folderIni = dirname(berkasIni);

const compat = new FlatCompat({ baseDirectory: folderIni });

const konfigurasi = [
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "next-env.d.ts",
      "scripts/**",
      ".agents/**",
      "coverage/**",
      "report/**",
      "cypress/**",
      "cypress.config.js",
    ],
  },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
];

export default konfigurasi;
