import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";

export default tseslint.config(
  { ignores: ["**/dist", "**/node_modules", "apps/admin/src/components/ui"] },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    files: ["apps/admin/src/**/*.{ts,tsx}"],
    languageOptions: { globals: globals.browser },
    extends: [reactHooks.configs.flat.recommended],
  },
  {
    files: ["**/*.{js,ts}"],
    ignores: ["apps/admin/src/**"],
    languageOptions: { globals: globals.node },
  },
);
