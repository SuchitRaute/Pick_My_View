import tseslint from "typescript-eslint";
export default tseslint.config(
  {
    ignores: [
      "**/.next/**",
      "**/dist/**",
      "apps/api/generated/**",
      "**/next-env.d.ts",
      "test-results/**",
    ],
  },
  ...tseslint.configs.recommended,
  {
    files: ["tests/api/**/*.cjs"],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
);
