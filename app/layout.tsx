// "import type" mengambil definisi tipe saja (tidak ikut dijalankan di browser).
// Metadata adalah tipe bawaan Next.js untuk mengatur judul dan deskripsi halaman.
import type { Metadata } from "next";

// Mengimpor file CSS global. Tailwind dan semua style berlaku untuk seluruh aplikasi.
import "./globals.css";

// metadata dipakai Next.js untuk mengisi <head>: judul tab browser dan deskripsi untuk mesin pencari.
export const metadata: Metadata = {
  title: "Dashboard Data TBC Kabupaten Garut | Kelompok 6",
  description:
    "Visualisasi interaktif data epidemiologi penderita Tuberkulosis (TBC) per kabupaten dan 42 kecamatan di Kabupaten Garut.",
};

// RootLayout adalah kerangka utama semua halaman.
// "export default" membuat fungsi ini bisa dipakai oleh Next.js sebagai layout root.
// { children } adalah isi halaman (page.tsx) yang akan dimasukkan ke dalam layout ini.
export default function RootLayout({
  children,
}: Readonly<{
  // Tipe props: children wajib ada dan berupa elemen React (ReadOnly = tidak boleh diubah).
  children: React.ReactNode;
}>) {
  // Mengembalikan struktur HTML dasar: <html> pembungkus dan <body> tempat konten ditampilkan.
  return (
    // lang="id" memberi tahu browser bahwa bahasa halaman adalah Bahasa Indonesia.
    <html lang="id">
      {/* className="antialiased" membuat huruf tampak lebih halus. */}
      {/* {children} di sini adalah tempat halaman (page.tsx) ditampilkan. */}
      <body className="antialiased">{children}</body>
    </html>
  );
}
