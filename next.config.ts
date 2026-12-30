// Mengimpor tipe NextConfig agar isi konfigurasi dicek tipenya oleh TypeScript.
import type { NextConfig } from "next";

// nextConfig adalah objek berisi pengaturan Next.js untuk proyek ini.
// "NextConfig" adalah tipe, sehingga jika salah menulis nama opsi akan muncul peringatan.
const nextConfig: NextConfig = {
  // experimental: fitur yang masih dalam tahap pengembangan.
  experimental: {
    // Mengaktifkan fitur umpan balik agen (dipakai oleh alat pengembangan Next.js).
    agentFeedback: true,
  },
  // cacheComponents: mengaktifkan model caching baru di Next.js (komponen cache).
  cacheComponents: true,
  // partialPrefetching: memuat sebagian halaman lebih dulu agar perpindahan halaman terasa cepat.
  partialPrefetching: true,
  // turbopack: pengaturan bundler (alat penggabung kode) Turbopack.
  turbopack: {
    rules: {
      // Aturan untuk semua file berekstensi .css.
      "*.css": {
        // Memakai loader "@tailwindcss/turbopack" untuk memproses CSS Tailwind.
        loaders: ["@tailwindcss/turbopack"],
        // Hasil proses tetap dianggap sebagai file .css.
        as: "*.css",
      },
    },
  },
};

// "export default" mengirim konfigurasi ini agar dibaca oleh Next.js.
export default nextConfig;
