import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import { dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const eslintConfig = [...nextCoreWebVitals, ...nextTypescript, {
  rules: {
    // TypeScript rules
    "@typescript-eslint/no-explicit-any": "off",
    "@typescript-eslint/no-unused-vars": "off",
    "@typescript-eslint/no-non-null-assertion": "off",
    "@typescript-eslint/ban-ts-comment": "off",
    "@typescript-eslint/prefer-as-const": "off",
    "@typescript-eslint/no-unused-disable-directive": "off",
    
    // React rules
    "react-hooks/exhaustive-deps": "off",
    "react-hooks/purity": "off",
    "react/no-unescaped-entities": "off",
    "react/display-name": "off",
    "react/prop-types": "off",
    "react-compiler/react-compiler": "off",
    
    // Next.js rules
    "@next/next/no-img-element": "off",
    "@next/next/no-html-link-for-pages": "off",
    
    // General JavaScript rules
    "prefer-const": "off",
    "no-unused-vars": "off",
    "no-console": "off",
    "no-debugger": "off",
    "no-empty": "off",
    "no-irregular-whitespace": "off",
    "no-case-declarations": "off",
    "no-fallthrough": "off",
    "no-mixed-spaces-and-tabs": "off",
    "no-redeclare": "off",
    "no-undef": "off",
    "no-unreachable": "off",
    "no-useless-escape": "off",
  },
}, {
  /* v0.0.72: + офлайн-сборки и тулчейн установщиков (генерённый код не линтуем)
     v0.0.84: + public/chest-thief/**
     v0.0.85-витрина: + public/dolina/**, public/balaclava-rave/**, public/foodstorator/** — офлайн-сборка Сундучного Вора в public
     v0.0.86: + vk-hosting-build/** — сборка для хостинга статики VK (генённый код не линтуем) */
  ignores: ["node_modules/**", ".next/**", ".next-export/**", "out/**", "build/**", "next-env.d.ts", "examples/**", "skills", "desktop-build/**", "android-build/**", "desktop/**", "android/**", ".tools/**", ".api-stash/**", "branding/**", "public/catscribbles/**", "public/chest-thief/**", "public/dolina/**", "public/balaclava-rave/**", "public/foodstorator/**", "vk-hosting-build/**"]
}];

export default eslintConfig;
