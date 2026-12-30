// "use client" memberi tahu Next.js bahwa file ini berjalan di browser (client component).
// Ini perlu karena memakai useState (state/ingatan komponen) dan onClick (interaksi klik).
"use client";

// Mengimpor React beserta hook useState dan useMemo.
// useState = menyimpan nilai yang bisa berubah di dalam komponen.
// useMemo = menyimpan hasil perhitungan agar tidak dihitung ulang tanpa perlu.
import React, { useState, useMemo } from "react";
// Mengimpor ikon dari lucide-react: X (tutup), Download (unduh), Search (cari), Table2 (tabel).
import { X, Download, Search, Table2 } from "lucide-react";

// TableColumn = definisi satu kolom tabel.
export interface TableColumn {
  // Nama kunci data di setiap baris, misalnya "nama" atau "totalKasus".
  key: string;
  // Tulisan yang tampil sebagai judul kolom.
  label: string;
  // Perataan teks, opsional (tanda ? artinya boleh tidak diisi).
  // Nilainya hanya boleh salah satu dari tiga teks di bawah.
  align?: "left" | "right" | "center";
}

// DetailModalProps = data yang dikirim dari komponen induk ke modal ini.
export interface DetailModalProps {
  // true = modal tampil, false = modal tersembunyi.
  isOpen: boolean;
  // Fungsi yang dipanggil saat modal ditutup. Tanda () => void artinya fungsi tanpa nilai balik.
  onClose: () => void;
  // Judul modal.
  title: string;
  // Subjudul modal.
  subtitle: string;
  // Daftar kolom tabel.
  columns: TableColumn[];
  // Daftar baris tabel. Record<string, string | number> artinya objek bebas
  // dengan nama kunci teks dan nilai berupa teks atau angka.
  rows: Record<string, string | number>[];
}

// DetailModal adalah kotak dialog (modal) berisi tabel data, pencarian, dan tombol unduh CSV.
// Destructuring { isOpen, onClose, ... } mengambil isi props langsung menjadi variabel.
export default function DetailModal({
  isOpen,
  onClose,
  title,
  subtitle,
  columns,
  rows,
}: DetailModalProps) {
  // State untuk teks pencarian di dalam tabel. Nilai awal string kosong "".
  // tableSearch = nilai sekarang, setTableSearch = fungsi untuk mengubah nilainya.
  const [tableSearch, setTableSearch] = useState("");

  // filteredRows = baris tabel setelah disaring oleh kata kunci pencarian.
  // useMemo akan menghitung ulang hanya jika rows atau tableSearch berubah.
  const filteredRows = useMemo(() => {
    // .trim() membuang spasi di awal/akhir. Jika teks kosong, tampilkan semua baris.
    if (!tableSearch.trim()) return rows;
    // Ubah kata kunci ke huruf kecil agar pencarian tidak membedakan huruf besar/kecil.
    const q = tableSearch.toLowerCase();
    // rows.filter(...) mengambil baris yang lolos syarat.
    // Object.values(row) mengambil semua nilai di satu baris.
    // .some(...) bernilai true jika minimal satu nilai cocok.
    // String(val).toLowerCase() mengubah nilai apa pun menjadi teks huruf kecil.
    // .includes(q) mengecek apakah teks mengandung kata kunci q.
    return rows.filter((row) =>
      Object.values(row).some((val) => String(val).toLowerCase().includes(q))
    );
  }, [rows, tableSearch]);

  // Jika modal tidak terbuka, jangan tampilkan apa pun (return null).
  if (!isOpen) return null;

  // handleDownloadCsv = fungsi yang dijalankan saat tombol "Unduh CSV" diklik.
  const handleDownloadCsv = () => {
    // Membuat baris judul kolom: tiap label diberi tanda kutip lalu digabung dengan koma.
    // .map(...) mengubah tiap kolom menjadi teks, .join(",") menggabungkannya dengan koma.
    const header = columns.map((c) => `"${c.label}"`).join(",");
    // Membuat isi tabel: setiap baris diambil nilainya sesuai key tiap kolom.
    // ?? "" artinya: jika nilainya kosong/undefined, pakai teks kosong.
    // .join("\n") memisahkan tiap baris dengan baris baru.
    const body = filteredRows
      .map((row) =>
        columns.map((c) => `"${String(row[c.key] ?? "")}"`).join(",")
      )
      .join("\n");
    // Menyusun file CSV menjadi tautan data (data URL).
    // encodeURIComponent mengubah karakter khusus agar aman dipakai di URL.
    const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent(`${header}\n${body}`);
    // Membuat elemen <a> (tautan) baru lewat kode untuk memicu unduhan.
    const link = document.createElement("a");
    // Mengatur alamat unduhan ke data CSV tadi.
    link.setAttribute("href", csvContent);
    // Mengatur nama file. Judul diubah ke huruf kecil, karakter selain huruf/angka diganti "_".
    link.setAttribute(
      "download",
      `${title.toLowerCase().replace(/[^a-z0-9]+/g, "_")}.csv`
    );
    // Memasukkan tautan ke halaman, mengkliknya otomatis, lalu menghapusnya lagi.
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Bagian tampilan (JSX). className memakai kelas Tailwind CSS untuk mengatur gaya.
  return (
    // Latar gelap transparan (bg-slate-900/60) yang menutupi seluruh layar (fixed inset-0).
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      {/* Kotak modal putih di tengah layar, tinggi maksimal 88% layar (max-h-[88vh]). */}
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header Modal */}
        {/* Bagian atas: ikon tabel, judul, subjudul, dan tombol tutup (X). */}
        <div className="flex items-start justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
              {/* Menampilkan ikon tabel. */}
              <Table2 className="h-5 w-5" />
            </div>
            <div>
              {/* {title} menampilkan isi variabel title sebagai judul. */}
              <h3 className="text-lg font-bold text-slate-900">{title}</h3>
              <p className="text-xs text-slate-500">{subtitle}</p>
            </div>
          </div>
          {/* Tombol tutup: onClick={onClose} menjalankan fungsi penutup saat diklik. */}
          {/* aria-label memberi nama tombol untuk pembaca layar (aksesibilitas). */}
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
            aria-label="Tutup modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Toolbar Pencarian & Unduh CSV */}
        <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:w-72">
            {/* Ikon kaca pembesar di dalam kolom pencarian. */}
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            {/* Kolom input teks. value diikat ke state tableSearch (controlled input). */}
            {/* onChange dijalankan setiap kali pengguna mengetik; e.target.value = teks terbaru. */}
            <input
              type="text"
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              placeholder="Filter baris di dalam tabel..."
              className="w-full rounded-lg border border-slate-300 py-1.5 pr-3 pl-9 text-sm text-slate-800 focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div className="flex items-center justify-between gap-3 sm:justify-end">
            {/* Menampilkan jumlah baris yang lolos filter dan jumlah seluruh baris. */}
            <span className="text-xs font-medium text-slate-500">
              Menampilkan {filteredRows.length} dari {rows.length} baris
            </span>
            {/* Tombol untuk mengunduh tabel sebagai file CSV. */}
            <button
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
            >
              <Download className="h-3.5 w-3.5" />
              Unduh CSV
            </button>
          </div>
        </div>

        {/* Konten Tabel */}
        {/* overflow-auto membuat area tabel bisa digulung jika datanya panjang. */}
        <div className="overflow-auto px-6 py-4">
          <table className="w-full border-collapse text-left text-sm">
            {/* thead = bagian judul kolom tabel. */}
            <thead>
              <tr className="border-b-2 border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                {/* columns.map(...) membuat satu sel judul <th> untuk tiap kolom. */}
                {/* key={col.key} membantu React mengenali tiap baris secara unik. */}
                {/* ${...} di dalam className adalah template literal untuk menyisipkan nilai. */}
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`px-3 py-2.5 ${
                      col.align === "right"
                        ? "text-right"
                        : col.align === "center"
                        ? "text-center"
                        : "text-left"
                    }`}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            {/* tbody = bagian isi tabel. divide-y memberi garis pemisah antar baris. */}
            <tbody className="divide-y divide-slate-100">
              {/* Jika ada baris yang cocok, tampilkan datanya; jika tidak, tampilkan pesan kosong. */}
              {filteredRows.length > 0 ? (
                filteredRows.map((row, idx) => (
                  <tr key={idx} className="transition hover:bg-sky-50/50">
                    {/* Untuk tiap baris, buat satu sel <td> untuk tiap kolom. */}
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-3 py-2.5 text-slate-700 ${
                          col.align === "right"
                            ? "text-right font-mono font-medium"
                            : col.align === "center"
                            ? "text-center"
                            : "text-left font-medium text-slate-900"
                        }`}
                      >
                        {/* Jika nilai berupa angka, tampilkan dengan pemisah ribuan Indonesia
                            (toLocaleString("id-ID"), contoh 1.234); jika bukan angka, tampil apa adanya. */}
                        {typeof row[col.key] === "number"
                          ? row[col.key].toLocaleString("id-ID")
                          : row[col.key]}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  {/* colSpan={columns.length} membuat satu sel ini membentang selebar semua kolom. */}
                  <td
                    colSpan={columns.length}
                    className="py-8 text-center text-sm text-slate-400"
                  >
                    Tidak ada data yang cocok dengan kata kunci pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Modal */}
        {/* Bagian bawah berisi tombol "Tutup". */}
        <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-6 py-3">
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}