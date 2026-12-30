// Mengimpor komponen TbcDashboard. Simbol "@/" artinya folder utama proyek (diatur di tsconfig.json).
import TbcDashboard from "@/components/TbcDashboard";

// HomePage adalah halaman utama yang dibuka di alamat "/".
// Fungsi ini hanya menampilkan komponen dashboard TBC.
export default function HomePage() {
  // Mengembalikan komponen dashboard sebagai isi halaman.
  return <TbcDashboard />;
}
