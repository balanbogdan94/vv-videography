import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";

const adminSrc = "apps/admin/src";
const pagesImport = "^@/pages(/|$)";

// Pages are self-contained: a file may only reach up to its own page folder.
// `depth` is how many folders a file sits below `pages/<name>/`.
const pageBoundary = (depth) => ({
  files: [`${adminSrc}/pages/*${"/*".repeat(depth + 1)}.{ts,tsx}`],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          {
            regex: pagesImport,
            message:
              "Pages do not import each other. Move shared code to src/components, hooks, lib, services or stores.",
          },
          {
            regex: `^(\\.\\./){${depth + 1}}`,
            message:
              "Pages are self-contained. Move shared code to src/components, hooks, lib, services or stores.",
          },
        ],
      },
    ],
  },
});

export default tseslint.config(
  { ignores: ["**/dist", "**/node_modules", "apps/admin/src/components/ui"] },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    files: [`${adminSrc}/**/*.{ts,tsx}`],
    languageOptions: { globals: globals.browser },
    extends: [reactHooks.configs.flat.recommended],
  },
  {
    files: [`${adminSrc}/**/*.{ts,tsx}`],
    ignores: [`${adminSrc}/router.tsx`, `${adminSrc}/pages/**`],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "(^|/)pages(/|$)",
              message:
                "Only router.tsx imports pages. Shared code must not depend on them.",
            },
          ],
        },
      ],
    },
  },
  pageBoundary(0),
  pageBoundary(1),
  pageBoundary(2),
  {
    files: ["**/*.{js,ts}"],
    ignores: ["apps/admin/src/**"],
    languageOptions: { globals: globals.node },
  },
);
