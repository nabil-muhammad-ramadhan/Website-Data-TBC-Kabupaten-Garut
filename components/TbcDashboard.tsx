// "use client" menandai file ini sebagai client component (berjalan di browser).
// Dibutuhkan karena ada state (useState), efek klik (onClick), dan grafik interaktif.
"use client";

// Mengimpor React dan dua hook: useState (menyimpan state) dan useMemo (menyimpan hasil hitungan).
import React, { useState, useMemo, useEffect } from "react";
// Mengimpor komponen grafik dari library recharts.
// BarChart = grafik batang, AreaChart = grafik area, PieChart = grafik lingkaran.
// XAxis/YAxis = sumbu mendatar/tegak, CartesianGrid = garis bantu, Tooltip = kotak info saat kursor di grafik,
// Legend = keterangan warna, ResponsiveContainer = wadah yang menyesuaikan ukuran layar,
// Bar/Area/Pie = bentuk grafiknya, Cell = warna khusus tiap potongan pie.
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
// Mengimpor ikon dari lucide-react untuk tampilan dashboard.
import {
  Search,
  MapPin,
  RotateCcw,
  Table2,
  Activity,
  CheckCircle2,
  Clock,
  Stethoscope,
  Building2,
  ChevronRight,
} from "lucide-react";
// Mengimpor data dan fungsi dari file data/tbcGarut.ts. Simbol "@/" = folder utama proyek.
import {
  DATA_KECAMATAN_GARUT,
  getAgregatKabupaten,
  KecamatanTbcData,
} from "@/data/tbcGarut";
// Mengimpor komponen DetailModal (./ = folder yang sama) dan tipe TableColumn.
import DetailModal, { TableColumn } from "./DetailModal";

// ModalConfig = bentuk data yang dikirim ke DetailModal saat dibuka.
interface ModalConfig {
  // Judul modal.
  title: string;
  // Subjudul modal.
  subtitle: string;
  // Daftar kolom tabel.
  columns: TableColumn[];
  // Isi tabel: daftar objek dengan nilai teks atau angka.
  rows: Record<string, string | number>[];
}

// TbcDashboard adalah komponen utama dashboard. Semua tampilan halaman ada di sini.
export default function TbcDashboard() {
  // searchQuery = teks di kolom pencarian kecamatan.
  const [searchQuery, setSearchQuery] = useState("");
  // selectedKecamatanId = id kecamatan yang dipilih. null artinya belum ada (mode kabupaten).
  // Tanda | null artinya nilainya boleh teks atau null.
  const [selectedKecamatanId, setSelectedKecamatanId] = useState<string | null>(null);
  // isDropdownOpen = true berarti daftar pilihan kecamatan sedang terbuka.
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  // activeModal = isi modal yang sedang tampil; null berarti modal tertutup.
  const [activeModal, setActiveModal] = useState<ModalConfig | null>(null);
  const [kecamatanList, setKecamatanList] = useState<KecamatanTbcData[]>(DATA_KECAMATAN_GARUT);

  useEffect(() => {
    fetch("/api/kecamatan")
      .then((res) => res.json())
      .then((json) => {
        if (Array.isArray(json.data) && json.data.length > 0) {
          setKecamatanList(json.data);
        }
      })
      .catch(() => {
        // Tetap gunakan DATA_KECAMATAN_GARUT jika API belum siap
      });
  }, []);

  // Menghitung ringkasan seluruh kabupaten sekali saja (array kosong [] = tidak pernah diulang).
  const agregatKabupaten = useMemo(() => getAgregatKabupaten(), []);

  // Kecamatan yang sedang dipilih (null = tampilkan seluruh Kabupaten Garut)
  // .find(...) mencari kecamatan dengan id yang cocok; ?? null = pakai null jika tidak ditemukan.
  // useMemo menghitung ulang hanya saat selectedKecamatanId berubah.
  const selectedKecamatan: KecamatanTbcData | null = useMemo(() => {
    if (!selectedKecamatanId) return null;
    return kecamatanList.find((k) => k.id === selectedKecamatanId) ?? null;
  }, [selectedKecamatanId, kecamatanList]);

  // Filter daftar dropdown kecamatan sesuai input pencarian
  // trim() buang spasi, toLowerCase() jadikan huruf kecil agar pencarian tidak peka huruf besar.
  const filteredKecamatanList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return kecamatanList;
    // filter(...) mengambil kecamatan yang namanya ATAU nama puskesmasnya mengandung kata kunci.
    // || artinya "atau"; includes(q) mengecek apakah teks mengandung q.
    return kecamatanList.filter(
      (k) =>
        k.nama.toLowerCase().includes(q) ||
        k.puskesmasUtama.toLowerCase().includes(q)
    );
  }, [searchQuery, kecamatanList]);

  // Data aktif untuk KPI & grafik (otomatis berganti antara Kabupaten vs Kecamatan)
  // Operator ?? memakai nilai kiri jika ada, dan nilai kanan jika kiri kosong/null.
  const activeSummary = selectedKecamatan ?? agregatKabupaten;
  // successRate = persentase sembuh. Math.max(1, ...) mencegah pembagian dengan nol.
  // .toFixed(1) memotong hasil menjadi 1 angka di belakang koma (berupa teks).
  const successRate = (
    (activeSummary.sembuh / Math.max(1, activeSummary.totalKasus)) *
    100
  ).toFixed(1);

  // Data Grafik 1:
  // - Mode Kabupaten: Top 10 Kecamatan dengan kasus tertinggi
  // - Mode Kecamatan: Rekap per Triwulan (Q1–Q4) di Kecamatan tersebut
  const chart1Data = useMemo(() => {
    if (!selectedKecamatan) {
      // [...DATA] menyalin array agar data asli tidak ikut berubah (spread operator).
      // sort((a, b) => b.totalKasus - a.totalKasus) mengurutkan dari kasus terbesar ke terkecil.
      // slice(0, 10) mengambil 10 data pertama. map(...) mengubah tiap data menjadi bentuk grafik.
      return [...kecamatanList]
        .sort((a, b) => b.totalKasus - a.totalKasus)
        .slice(0, 10)
        .map((k) => ({
          label: k.nama,
          kasus: k.totalKasus,
          sembuh: k.sembuh,
        }));
    }

    // Mode kecamatan: ambil data 12 bulan lalu kelompokkan per 3 bulan (triwulan).
    // slice(0, 3) mengambil 3 bulan pertama (Jan–Mar), slice(3, 6) bulan ke-4 sampai ke-6, dst.
    const b = selectedKecamatan.bulanan;
    const quarters = [
      { label: "Triwulan 1 (Jan–Mar)", slice: b.slice(0, 3) },
      { label: "Triwulan 2 (Apr–Jun)", slice: b.slice(3, 6) },
      { label: "Triwulan 3 (Jul–Sep)", slice: b.slice(6, 9) },
      { label: "Triwulan 4 (Okt–Des)", slice: b.slice(9, 12) },
    ];
    // reduce menjumlahkan kasusBaru dan sembuh dari 3 bulan dalam satu triwulan.
    return quarters.map((q) => ({
      label: q.label,
      kasus: q.slice.reduce((acc, item) => acc + item.kasusBaru, 0),
      sembuh: q.slice.reduce((acc, item) => acc + item.sembuh, 0),
    }));
  }, [selectedKecamatan]);

  // Fungsi saat satu kecamatan dipilih dari dropdown atau daftar.
  const handleSelectKecamatan = (kec: KecamatanTbcData) => {
    // Simpan id kecamatan, isi kolom pencarian dengan namanya, lalu tutup dropdown.
    setSelectedKecamatanId(kec.id);
    setSearchQuery(kec.nama);
    setIsDropdownOpen(false);
  };

  // Fungsi untuk kembali ke tampilan seluruh Kabupaten Garut.
  const handleResetToKabupaten = () => {
    setSelectedKecamatanId(null);
    setSearchQuery("");
    setIsDropdownOpen(false);
  };

  // Handler pembuka Modal Detail Tabel untuk masing-masing dari 4 grafik
  const openChart1Detail = () => {
    if (!selectedKecamatan) {
      // Mode kabupaten: siapkan tabel semua 42 kecamatan, urut kasus tertinggi.
      const sortedAll = [...kecamatanList].sort(
        (a, b) => b.totalKasus - a.totalKasus
      );
      // setActiveModal mengisi data modal sehingga modal tampil.
      setActiveModal({
        title: "Tabel Lengkap Sebaran TBC Seluruh Kecamatan (42 Kecamatan)",
        subtitle: "Data lengkap Kabupaten Garut diurutkan berdasarkan jumlah kasus tertinggi",
        // columns = daftar kolom; key harus sama dengan nama field di rows.
        columns: [
          { key: "no", label: "No", align: "center" },
          { key: "nama", label: "Kecamatan" },
          { key: "puskesmas", label: "Puskesmas Utama" },
          { key: "suspek", label: "Terduga/Suspek", align: "right" },
          { key: "totalKasus", label: "Total Kasus", align: "right" },
          { key: "sembuh", label: "Sembuh", align: "right" },
          { key: "pengobatan", label: "Pengobatan", align: "right" },
          { key: "rasio", label: "Sembuh (%)", align: "right" },
        ],
        // rows = isi tabel. i adalah urutan (0,1,2,...), jadi i + 1 = nomor baris.
        // Template literal `...${nilai}...` dipakai untuk menyisipkan nilai ke dalam teks.
        rows: sortedAll.map((k, i) => ({
          no: i + 1,
          nama: `Kec. ${k.nama}`,
          puskesmas: k.puskesmasUtama,
          suspek: k.terdugaSuspek,
          totalKasus: k.totalKasus,
          sembuh: k.sembuh,
          pengobatan: k.dalamPengobatan,
          rasio: `${((k.sembuh / k.totalKasus) * 100).toFixed(1)}%`,
        })),
      });
    } else {
      // Mode kecamatan: tampilkan rekap triwulan dari grafik 1.
      setActiveModal({
        title: `Tabel Rekap Triwulan — Kec. ${selectedKecamatan.nama}`,
        subtitle: `Faskes Rujukan: ${selectedKecamatan.puskesmasUtama}`,
        columns: [
          { key: "triwulan", label: "Periode Triwulan" },
          { key: "kasus", label: "Kasus Terkonfirmasi", align: "right" },
          { key: "sembuh", label: "Pasien Sembuh", align: "right" },
          { key: "aktif", label: "Masih Pengobatan", align: "right" },
        ],
        // aktif = kasus - sembuh, minimal 0.
        rows: chart1Data.map((q) => ({
          triwulan: q.label,
          kasus: q.kasus,
          sembuh: q.sembuh,
          aktif: Math.max(0, q.kasus - q.sembuh),
        })),
      });
    }
  };

  // Handler modal Grafik 2: tabel tren bulanan (12 bulan).
  const openChart2Detail = () => {
    // Operator ? : (ternary) memilih nama wilayah sesuai mode.
    const wilayah = selectedKecamatan
      ? `Kec. ${selectedKecamatan.nama}`
      : "Kabupaten Garut";
    setActiveModal({
      title: `Tabel Lengkap Tren Bulanan TBC — ${wilayah}`,
      subtitle: "Rincian penemuan kasus baru, pasien sembuh, dan pasien dalam pengobatan (Jan–Des)",
      columns: [
        { key: "no", label: "Bln", align: "center" },
        { key: "bulan", label: "Bulan" },
        { key: "kasusBaru", label: "Kasus Baru", align: "right" },
        { key: "sembuh", label: "Sembuh", align: "right" },
        { key: "dalamPengobatan", label: "Dalam Pengobatan", align: "right" },
      ],
      rows: activeSummary.bulanan.map((b, i) => ({
        no: i + 1,
        bulan: b.bulan,
        kasusBaru: b.kasusBaru,
        sembuh: b.sembuh,
        dalamPengobatan: b.dalamPengobatan,
      })),
    });
  };

  // Handler modal Grafik 3: tabel kelompok usia dan jenis kelamin.
  const openChart3Detail = () => {
    const wilayah = selectedKecamatan
      ? `Kec. ${selectedKecamatan.nama}`
      : "Kabupaten Garut";
    setActiveModal({
      title: `Tabel Demografi Usia & Jenis Kelamin — ${wilayah}`,
      subtitle: "Distribusi pasien TBC berdasarkan kelompok umur dan jenis kelamin",
      columns: [
        { key: "usia", label: "Kelompok Usia" },
        { key: "lakiLaki", label: "Laki-laki", align: "right" },
        { key: "perempuan", label: "Perempuan", align: "right" },
        { key: "total", label: "Total Pasien", align: "right" },
        { key: "persen", label: "Proporsi (%)", align: "right" },
      ],
      // Untuk tiap kelompok usia, hitung total dan persentasenya terhadap total kasus.
      rows: activeSummary.usiaGender.map((u) => {
        const total = u.lakiLaki + u.perempuan;
        return {
          usia: u.kelompokUsia,
          lakiLaki: u.lakiLaki,
          perempuan: u.perempuan,
          total,
          persen: `${((total / Math.max(1, activeSummary.totalKasus)) * 100).toFixed(1)}%`,
        };
      }),
    });
  };

  // Handler modal Grafik 4: tabel klasifikasi tipe TBC.
  const openChart4Detail = () => {
    const wilayah = selectedKecamatan
      ? `Kec. ${selectedKecamatan.nama}`
      : "Kabupaten Garut";
    setActiveModal({
      title: `Tabel Klasifikasi Tipe Kasus TBC — ${wilayah}`,
      subtitle: "Rincian berdasarkan diagnosis klinis, bakteriologis, ekstra paru, dan TBC RO",
      columns: [
        { key: "kategori", label: "Klasifikasi Tipe TBC" },
        { key: "jumlah", label: "Jumlah Kasus", align: "right" },
        { key: "persen", label: "Persentase (%)", align: "right" },
      ],
      rows: activeSummary.tipeKasus.map((t) => ({
        kategori: t.kategori,
        jumlah: t.jumlah,
        persen: `${((t.jumlah / Math.max(1, activeSummary.totalKasus)) * 100).toFixed(1)}%`,
      })),
    });
  };

  // Mulai bagian tampilan (JSX). Setiap className memakai kelas Tailwind CSS.
  // min-h-screen = tinggi minimal satu layar penuh; bg-slate-50 = latar abu-abu sangat muda.
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar & Kolom Pencarian Kecamatan */}
      {/* header dengan sticky top-0 tetap menempel di atas saat halaman digulung. */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        {/* mx-auto max-w-7xl = isi tidak lebih lebar dari 7xl dan berada di tengah layar. */}
        {/* lg:flex-row = di layar besar, judul dan pencarian tampil sejajar ke samping. */}
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <div className="flex items-center gap-2">
              {/* Pil kecil berisi lokasi aktif. */}
              
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-800">
                {/* Ikon pin lokasi. */}
                <MapPin className="h-3.5 w-3.5" />
                {/* Ternary: jika ada kecamatan dipilih, tampilkan namanya; jika tidak, tampilkan kabupaten. */}
                {selectedKecamatan
                  ? `Kecamatan ${selectedKecamatan.nama}`
                  : "Kabupaten Garut (42 Kecamatan)"}
              </span>
              <span className="text-xs font-medium text-slate-400">
                Kelompok 6 • Sistem Informasi Kesehatan
              </span>
            </div>
            {/* Judul utama halaman (h1). */}
            <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {/* {" "} menyisipkan satu spasi di antara teks. */}
              Dashboard Epidemiologi TBC{" "}
              <span className="text-sky-600">
                {selectedKecamatan ? `Kec. ${selectedKecamatan.nama}` : "Kabupaten Garut"}
              </span>
            </h1>
          </div>

          {/* Kolom Pencarian Kecamatan */}
          <div className="relative w-full lg:w-96">
            <div className="relative flex items-center">
              {/* Ikon kaca pembesar di sisi kiri kolom. */}
              <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
              {/* Kolom input pencarian. value dan onChange membuatnya terhubung ke state searchQuery. */}
              {/* onFocus = saat kolom diklik, langsung buka dropdown. */}
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setIsDropdownOpen(true)}
                onChange={(e) => {
                  // Simpan teks baru ke state, lalu buka dropdown. e.target.value = isi kolom saat ini.
                  setSearchQuery(e.target.value);
                  setIsDropdownOpen(true);
                }}
                placeholder="Cari kecamatan (misal: Tarogong Kidul, Cikajang)..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pr-20 pl-10 text-sm text-slate-900 transition focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/20 focus:outline-none"
              />
              {/* Tombol reset hanya tampil jika ada kecamatan yang dipilih. */}
              {/* Ekspresi {kondisi && (...)} menampilkan isi jika kondisi bernilai true. */}
              {selectedKecamatan && (
                <button
                  onClick={handleResetToKabupaten}
                  title="Kembali ke tampilan Kabupaten Garut"
                  className="absolute right-2 inline-flex items-center gap-1 rounded-lg bg-slate-200 px-2 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-300"
                >
                  <RotateCcw className="h-3 w-3" />
                  Kabupaten
                </button>
              )}
            </div>

            {/* Dropdown Hasil Pencarian Kecamatan */}
            {/* Jika isDropdownOpen true, tampilkan dropdown. */}
            {/* Tanda <>...</> adalah fragment: pembungkus tanpa menambah elemen HTML. */}
            {isDropdownOpen && (
              <>
                {/* Lapisan transparan penuh layar. Klik di mana saja untuk menutup dropdown. */}
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setIsDropdownOpen(false)}
                />
                {/* Kotak daftar dropdown; overflow-y-auto membuatnya bisa digulung jika panjang. */}
                <div className="absolute right-0 left-0 z-20 mt-1.5 max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-white py-1.5 shadow-xl">
                  {/* Pilihan pertama: tampilkan seluruh kabupaten. */}
                  {/* Gaya (className) memakai template literal agar bisa berubah sesuai kondisi. */}
                  <button
                    onClick={handleResetToKabupaten}
                    className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-sm transition hover:bg-sky-50 ${
                      !selectedKecamatan ? "bg-sky-50/80 font-semibold text-sky-700" : "text-slate-700"
                    }`}
                  >
                    <span>Semua Wilayah — Kabupaten Garut (42 Kecamatan)</span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-mono text-slate-600">
                      {/* toLocaleString("id-ID") menampilkan angka dengan pemisah ribuan Indonesia. */}
                      {agregatKabupaten.totalKasus.toLocaleString("id-ID")}
                    </span>
                  </button>
                  {/* Garis pemisah tipis. */}
                  <div className="my-1 border-t border-slate-100" />
                  {/* Jika ada hasil filter, tampilkan daftar; jika tidak, tampilkan pesan tidak ditemukan. */}
                  {filteredKecamatanList.length > 0 ? (
                    filteredKecamatanList.map((kec) => (
                      <button
                        key={kec.id}
                        onClick={() => handleSelectKecamatan(kec)}
                        className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-sm transition hover:bg-sky-50 ${
                          selectedKecamatanId === kec.id
                            ? "bg-sky-50 font-semibold text-sky-700"
                            : "text-slate-700"
                        }`}
                      >
                        <div>
                          <div className="font-medium">Kec. {kec.nama}</div>
                          <div className="text-xs text-slate-400">{kec.puskesmasUtama}</div>
                        </div>
                        <span className="rounded-md bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-700">
                          {kec.totalKasus} kasus
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-3 text-center text-xs text-slate-400">
                      {/* &quot; adalah cara menulis tanda kutip dua (") di dalam JSX. */}
                      Kecamatan &quot;{searchQuery}&quot; tidak ditemukan.
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Konten Utama Satu Layout */}
      {/* main = isi utama halaman. space-y-6 memberi jarak antar bagian di dalamnya. */}
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Banner Informasi Khusus Saat Mode Kecamatan Aktif */}
        {/* Banner ini hanya muncul jika ada kecamatan yang dipilih. */}
        {selectedKecamatan && (
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-sky-200 bg-gradient-to-r from-sky-50 via-white to-teal-50 p-5 shadow-xs sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-700">
                <Building2 className="h-4 w-4" />
                Profil Wilayah Kecamatan Terpilih
              </div>
              <h2 className="text-xl font-bold text-slate-900">
                Kecamatan {selectedKecamatan.nama}
              </h2>
              <p className="text-sm text-slate-600">
                Fasilitas Layanan Utama:{" "}
                <span className="font-semibold text-slate-800">
                  {selectedKecamatan.puskesmasUtama}
                </span>{" "}
                • Cakupan Wilayah:{" "}
                <span className="font-semibold text-slate-800">
                  {selectedKecamatan.jumlahDesa} Desa/Kelurahan
                </span>
              </p>
            </div>
            <button
              onClick={handleResetToKabupaten}
              className="inline-flex items-center gap-1.5 self-start rounded-xl border border-sky-300 bg-white px-4 py-2 text-xs font-semibold text-sky-700 shadow-2xs transition hover:bg-sky-50 sm:self-center"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Lihat Semua Kabupaten Garut
            </button>
          </section>
        )}

        {/* 4 Kartu Ringkasan KPI */}
        {/* grid membuat 4 kartu: 1 kolom di HP, 2 di layar sedang, 4 di layar besar. */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Kartu 1: Total Kasus Terkonfirmasi. */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Total Kasus Terkonfirmasi
              </span>
              <div className="rounded-lg bg-sky-100 p-2 text-sky-600">
                <Activity className="h-4 w-4" />
              </div>
            </div>
            {/* Angka besar dari data aktif (kecamatan atau kabupaten). */}
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {activeSummary.totalKasus.toLocaleString("id-ID")}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {/* Jika mode kecamatan, tampilkan persentase kontribusinya terhadap kabupaten. */}
              {selectedKecamatan
                ? `Kontribusi ${((selectedKecamatan.totalKasus / agregatKabupaten.totalKasus) * 100).toFixed(1)}% dari total Garut`
                : "Akumulasi dari 42 kecamatan"}
            </p>
          </div>

          {/* Kartu 2: Pasien Sembuh. */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Pasien Sembuh
              </span>
              <div className="rounded-lg bg-emerald-100 p-2 text-emerald-600">
                <CheckCircle2 className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold text-emerald-600">
              {activeSummary.sembuh.toLocaleString("id-ID")}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Tingkat kesembuhan <span className="font-semibold text-emerald-700">{successRate}%</span>
            </p>
          </div>

          {/* Kartu 3: Dalam Pengobatan. */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Dalam Pengobatan
              </span>
              <div className="rounded-lg bg-amber-100 p-2 text-amber-600">
                <Clock className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold text-amber-600">
              {activeSummary.dalamPengobatan.toLocaleString("id-ID")}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Pasien aktif menjalani terapi OAT
            </p>
          </div>

          {/* Kartu 4: Terduga / Suspek TBC. */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Terduga / Suspek TBC
              </span>
              <div className="rounded-lg bg-indigo-100 p-2 text-indigo-600">
                <Stethoscope className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold text-indigo-600">
              {activeSummary.terdugaSuspek.toLocaleString("id-ID")}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Skrining terduga TBC terdata
            </p>
          </div>
        </section>

        {/* Grid 4 Grafik Utama + Tombol Detail Tabel */}
        {/* lg:grid-cols-2 = 2 grafik per baris di layar besar, 1 per baris di HP. */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* GRAFIK 1: Sebaran Tertinggi (Kabupaten) / Per Triwulan (Kecamatan) */}
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                {/* Judul grafik berubah sesuai mode (kecamatan atau kabupaten). */}
                <h3 className="text-base font-bold text-slate-900">
                  {selectedKecamatan
                    ? `Capaian Kasus per Triwulan — Kec. ${selectedKecamatan.nama}`
                    : "10 Kecamatan dengan Kasus TBC Tertinggi"}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedKecamatan
                    ? "Perbandingan kasus ditemukan vs pasien sembuh tiap kuartal"
                    : "Klik Detail Tabel untuk melihat seluruh 42 kecamatan di Garut"}
                </p>
              </div>
              {/* Tombol pembuka modal tabel data lengkap untuk grafik ini. */}
              <button
                onClick={openChart1Detail}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-100"
              >
                <Table2 className="h-3.5 w-3.5" />
                Detail Tabel
              </button>
            </div>
            {/* Wadah grafik setinggi 18rem (h-72); ResponsiveContainer mengikuti lebar wadah. */}
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {/* BarChart = grafik batang. data={chart1Data} adalah sumber datanya. */}
                <BarChart data={chart1Data} margin={{ top: 10, right: 12, left: -12, bottom: 20 }}>
                  {/* Garis bantu putus-putus (strokeDasharray) berwarna abu-abu. */}
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  {/* Sumbu mendatar (X) memakai field "label". */}
                  {/* angle dan textAnchor memiringkan teks hanya di mode kabupaten agar tidak bertumpuk. */}
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: "#475569" }}
                    angle={selectedKecamatan ? 0 : -25}
                    textAnchor={selectedKecamatan ? "middle" : "end"}
                    interval={0}
                  />
                  {/* Sumbu tegak (Y). */}
                  <YAxis tick={{ fontSize: 11, fill: "#475569" }} />
                  {/* Kotak info yang muncul saat kursor diarahkan ke grafik. */}
                  <Tooltip />
                  {/* Keterangan nama dan warna batang. */}
                  <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "10px" }} />
                  {/* Batang biru untuk total kasus; dataKey menunjuk field data, radius = sudut tumpul. */}
                  <Bar dataKey="kasus" name="Total Kasus" fill="#0284c7" radius={[4, 4, 0, 0]} />
                  {/* Batang hijau untuk jumlah sembuh. */}
                  <Bar dataKey="sembuh" name="Sembuh" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* GRAFIK 2: Tren Bulanan Kasus Baru & Sembuh */}
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Tren Bulanan Penemuan Kasus & Kesembuhan
                </h3>
                <p className="text-xs text-slate-500">
                  Fluktuasi bulanan Januari–Desember ({selectedKecamatan ? `Kec. ${selectedKecamatan.nama}` : "Kab. Garut"})
                </p>
              </div>
              <button
                onClick={openChart2Detail}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-100"
              >
                <Table2 className="h-3.5 w-3.5" />
                Detail Tabel
              </button>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {/* AreaChart = grafik area (garis dengan isian warna di bawahnya). */}
                <AreaChart
                  data={activeSummary.bulanan}
                  margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  {/* Sumbu X memakai nama bulan ("bulan"). */}
                  <XAxis dataKey="bulan" tick={{ fontSize: 11, fill: "#475569" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#475569" }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  {/* Area biru untuk kasus baru. type="monotone" membuat garis melengkung halus. */}
                  <Area
                    type="monotone"
                    dataKey="kasusBaru"
                    name="Kasus Baru"
                    stroke="#0284c7"
                    fill="#bae6fd"
                    strokeWidth={2}
                  />
                  {/* Area hijau untuk pasien sembuh. */}
                  <Area
                    type="monotone"
                    dataKey="sembuh"
                    name="Sembuh"
                    stroke="#0d9488"
                    fill="#99f6e4"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* GRAFIK 3: Demografi Usia & Jenis Kelamin */}
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Distribusi Kelompok Usia & Jenis Kelamin
                </h3>
                <p className="text-xs text-slate-500">
                  Perbandingan pasien Laki-laki dan Perempuan per rentang usia
                </p>
              </div>
              <button
                onClick={openChart3Detail}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-100"
              >
                <Table2 className="h-3.5 w-3.5" />
                Detail Tabel
              </button>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {/* Grafik batang per kelompok usia (sumbu X = kelompokUsia). */}
                <BarChart
                  data={activeSummary.usiaGender}
                  margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="kelompokUsia" tick={{ fontSize: 11, fill: "#475569" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#475569" }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  {/* Batang biru = laki-laki. */}
                  <Bar
                    dataKey="lakiLaki"
                    name="Laki-laki"
                    fill="#3b82f6"
                    radius={[4, 4, 0, 0]}
                  />
                  {/* Batang pink = perempuan. */}
                  <Bar
                    dataKey="perempuan"
                    name="Perempuan"
                    fill="#ec4899"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* GRAFIK 4: Klasifikasi Tipe Diagnosis TBC */}
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Proporsi Klasifikasi Tipe TBC
                </h3>
                <p className="text-xs text-slate-500">
                  TBC Paru Bakteriologis, Klinis, Ekstra Paru, dan Resistan Obat (RO)
                </p>
              </div>
              <button
                onClick={openChart4Detail}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-100"
              >
                <Table2 className="h-3.5 w-3.5" />
                Detail Tabel
              </button>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {/* PieChart = grafik lingkaran (donat). */}
                <PieChart>
                  {/* Pie adalah potongan lingkarannya. dataKey = nilai yang menentukan besar potongan,
                      nameKey = nama yang tampil di tooltip/legenda.
                      innerRadius = lubang tengah (membuat bentuk donat), outerRadius = batas luar.
                      paddingAngle = jarak antar potongan (derajat). */}
                  <Pie
                    data={activeSummary.tipeKasus}
                    dataKey="jumlah"
                    nameKey="kategori"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={92}
                    paddingAngle={3}
                  >
                    {/* Membuat satu Cell per jenis TBC dengan warnanya masing-masing (entry.color). */}
                    {activeSummary.tipeKasus.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Bagian Tabel Ringkasan Bawah:
            - Jika Mode Kecamatan: Tampilkan rincian lengkap 12 bulan untuk kecamatan tersebut
            - Jika Mode Kabupaten: Tampilkan daftar cepat seluruh 42 kecamatan yang bisa langsung diklik */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          {/* Ternary besar: pilih tampilan tabel bulanan (kecamatan) atau direktori (kabupaten). */}
          {selectedKecamatan ? (
            <>
              <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Detail Laporan Bulanan — Kecamatan {selectedKecamatan.nama}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Rekapitulasi lengkap indikator TBC bulanan di wilayah {selectedKecamatan.puskesmasUtama}
                  </p>
                </div>
                <button
                  onClick={openChart2Detail}
                  className="inline-flex items-center gap-1.5 self-start rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-sky-700"
                >
                  <Table2 className="h-3.5 w-3.5" />
                  Buka & Ekspor CSV
                </button>
              </div>
              {/* overflow-x-auto membuat tabel bisa digeser ke samping di layar sempit. */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  {/* thead = baris judul kolom tabel. */}
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                      {/* th = sel judul kolom. text-right meratakan angka ke kanan. */}
                      <th className="px-3 py-2.5">Bulan</th>
                      <th className="px-3 py-2.5 text-right">Kasus Baru</th>
                      <th className="px-3 py-2.5 text-right">Pasien Sembuh</th>
                      <th className="px-3 py-2.5 text-right">Dalam Pengobatan</th>
                      <th className="px-3 py-2.5 text-right">Rasio Kesembuhan</th>
                    </tr>
                  </thead>
                  {/* tbody = isi tabel; .map membuat satu baris <tr> untuk tiap bulan. */}
                  <tbody className="divide-y divide-slate-100">
                    {selectedKecamatan.bulanan.map((b) => (
                      <tr key={b.bulan} className="hover:bg-slate-50">
                        {/* td = sel data. font-mono membuat angka berjajar rapi. */}
                        <td className="px-3 py-2 font-semibold text-slate-900">{b.bulan}</td>
                        <td className="px-3 py-2 text-right font-mono">{b.kasusBaru}</td>
                        <td className="px-3 py-2 text-right font-mono text-emerald-600">{b.sembuh}</td>
                        <td className="px-3 py-2 text-right font-mono text-amber-600">{b.dalamPengobatan}</td>
                        <td className="px-3 py-2 text-right font-mono">
                          {/* Rasio kesembuhan bulan itu = sembuh / kasusBaru * 100%, 1 angka desimal. */}
                          {((b.sembuh / Math.max(1, b.kasusBaru)) * 100).toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <>
              <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Direktori Cepat 42 Kecamatan di Kabupaten Garut
                  </h3>
                  <p className="text-xs text-slate-500">
                    Klik salah satu kecamatan untuk langsung menampilkan grafik & detail versi kecamatan tersebut
                  </p>
                </div>
                <button
                  onClick={openChart1Detail}
                  className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <Table2 className="h-3.5 w-3.5" />
                  Lihat Tabel Semua Kecamatan
                </button>
              </div>
              {/* Grid kartu kecamatan: jumlah kolom menyesuaikan lebar layar. */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {/* DATA_KECAMATAN_GARUT.map membuat satu tombol kartu untuk tiap kecamatan. */}
                {/* "group" dan "group-hover" mengatur gaya anak elemen saat kartu disorot kursor. */}
                {kecamatanList.map((kec) => (
                  <button
                    key={kec.id}
                    onClick={() => handleSelectKecamatan(kec)}
                    className="group flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left transition hover:border-sky-300 hover:bg-sky-50"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-800 group-hover:text-sky-700">
                        {kec.nama}
                      </div>
                      <div className="text-xs text-slate-500">
                        {kec.totalKasus} kasus • {kec.sembuh} sembuh
                      </div>
                    </div>
                    {/* Ikon panah kecil yang bergeser sedikit saat kursor di atas kartu. */}
                    <ChevronRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-sky-600" />
                  </button>
                ))}
              </div>
            </>
          )}
        </section>
      </main>

      {/* Modal Tabel Lengkap */}
      {/* DetailModal dipasang di sini dan menerima data (props) dari state activeModal. */}
      {/* Boolean(activeModal) = true jika activeModal berisi data, false jika null. */}
      {/* activeModal?.title memakai optional chaining (?.) agar tidak error saat activeModal null. */}
      {/* ?? "" memberi nilai bawaan teks kosong jika hasilnya null/undefined. */}
      <DetailModal
        isOpen={Boolean(activeModal)}
        onClose={() => setActiveModal(null)}
        title={activeModal?.title ?? ""}
        subtitle={activeModal?.subtitle ?? ""}
        columns={activeModal?.columns ?? []}
        rows={activeModal?.rows ?? []}
      />
    </div>
  );
}