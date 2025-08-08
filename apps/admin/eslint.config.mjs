import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      // Enforce strict TypeScript practices
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          "argsIgnorePattern": "^_",
          "varsIgnorePattern": "^_",
          "caughtErrorsIgnorePattern": "^_",
          "destructuredArrayIgnorePattern": "^_"
        }
      ],
      
      // Professional naming enforcement (no Marvel references)
      "id-match": [
        "error",
        "^(?!.*(hulk|banner|stark|thor|widow|spider|antman|hawkeye|rocket|groot|vision|strange|edith|shuri|pepper|ultron|loki|heimdall|daredevil|captain|cap|fury|jarvis|rhodey|wolverine))",
        {
          "properties": false,
          "classFields": true,
          "onlyDeclarations": true,
          "ignoreDestructuring": true
        }
      ],
      
      // Performance and best practices
      "react-hooks/exhaustive-deps": "error",
      "react/no-unescaped-entities": "off",
      "prefer-const": "error",
      "no-var": "error"
    }
  }
];

export default eslintConfig;
