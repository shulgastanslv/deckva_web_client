import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // React Compiler's set-state-in-effect rule is overly strict and blocks
      // legitimate patterns like initialising state on open / async rendering loops.
      // See: https://github.com/facebook/react/issues/34743
      "react-hooks/set-state-in-effect": "off",
    },
  },
  {
    files: ["**/components/dimaac/**"],
    rules: {
      "react-hooks/refs": "off",
      "@next/next/no-img-element": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
