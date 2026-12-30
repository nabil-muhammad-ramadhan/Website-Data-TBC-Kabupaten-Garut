// defineConfig membantu menyusun daftar aturan ESLint.
// globalIgnores dipakai untuk menandai folder yang tidak perlu diperiksa.
import { defineConfig, globalIgnores } from "eslint/config";
// Aturan standar Next.js untuk kualitas kode dan aksesibilitas (Web Vitals).
import nextVitals from "eslint-config-next/core-web-vitals";
// Aturan tambahan khusus untuk kode TypeScript.
import nextTs from "eslint-config-next/typescript";

// eslintConfig adalah gabungan semua aturan yang dipakai saat menjalankan "npm run lint".
const eslintConfig = defineConfig([
  // "..." membongkar (spread) isi daftar aturan agar tergabung menjadi satu daftar.
  ...nextVitals,
  ...nextTs,
  // Menimpa daftar folder yang diabaikan oleh bawaan eslint-config-next.
  globalIgnores([
    // Folder hasil build dan file yang dibuat otomatis tidak perlu diperiksa ESLint.
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

// "export default" mengirim konfigurasi agar dibaca oleh perintah ESLint.
export default eslintConfig;
