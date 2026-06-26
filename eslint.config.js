import js from "@eslint/js";
import tseslint from "typescript-eslint";
import sonarjs from "eslint-plugin-sonarjs";

export default [
    {
        ignores: [
            "**/*.d.ts",
            "**/pkg/**",      // wasm-pack generated files
            "**/dist/**",
            "**/build/**",
            "**/*.generated.*"
        ]
    },
    js.configs.recommended,
    ...tseslint.configs.recommended,
    {
        plugins: {
            sonarjs
        },
        rules: {
            "sonarjs/cognitive-complexity": "error",
            "sonarjs/no-duplicate-string": "error"
        }
    }
];