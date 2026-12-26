import parser from "next/dist/compiled/babel/eslint-parser.js";

export default [
  {
    ignores: [
      ".next/**",
      ".local/**",
      ".npm-cache/**",
      "next-env.d.ts",
      "playwright-report/**",
      "test-results/**",
    ],
  },
  {
    files: ["**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}"],
    languageOptions: {
      parser,
      parserOptions: {
        requireConfigFile: false,
        babelOptions: { presets: ["next/babel"] },
      },
    },
    rules: {
      "max-len": ["error", { code: 80, comments: 80, tabWidth: 1 }],
    },
  },
];
