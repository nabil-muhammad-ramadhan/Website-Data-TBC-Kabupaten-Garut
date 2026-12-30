// interface membuat cetakan (bentuk) data. TypeScript akan mengecek
// agar setiap objek punya kolom yang sama seperti di bawah ini.
// BulananData = data satu bulan untuk satu kecamatan.
export interface BulananData {
  // Nama bulan, misalnya "Jan" atau "Feb" (teks).
  bulan: string;
  // Jumlah kasus baru pada bulan itu (angka).
  kasusBaru: number;
  // Jumlah pasien yang sembuh pada bulan itu (angka).
  sembuh: number;
  // Jumlah pasien yang masih menjalani pengobatan pada bulan itu (angka).
  dalamPengobatan: number;
}

// UsiaGenderData = jumlah pasien per kelompok usia, dipisah laki-laki dan perempuan.
export interface UsiaGenderData {
  // Label kelompok usia, misalnya "25–44 Thn".
  kelompokUsia: string;
  // Jumlah pasien laki-laki.
  lakiLaki: number;
  // Jumlah pasien perempuan.
  perempuan: number;
}

// TipeKasusData = jumlah pasien untuk satu jenis/klasifikasi TBC.
export interface TipeKasusData {
  // Nama jenis TBC, misalnya "TBC Ekstra Paru".
  kategori: string;
  // Banyaknya kasus untuk jenis ini.
  jumlah: number;
  // Kode warna (hex) untuk grafik, misalnya "#0284c7".
  color: string;
}

// KecamatanTbcData = seluruh data untuk satu kecamatan.
export interface KecamatanTbcData {
  // Penanda unik kecamatan, contoh: "garut-kota" (dipakai sebagai key di React).
  id: string;
  // Nama kecamatan.
  nama: string;
  // Nama puskesmas utama di kecamatan itu.
  puskesmasUtama: string;
  // Jumlah desa/kelurahan di kecamatan itu.
  jumlahDesa: number;
  // Jumlah orang yang diduga (suspek) TBC.
  terdugaSuspek: number;
  // Total kasus TBC terkonfirmasi.
  totalKasus: number;
  // Total pasien sembuh.
  sembuh: number;
  // Total pasien yang masih dalam pengobatan.
  dalamPengobatan: number;
  // Total pasien meninggal.
  meninggal: number;
  // Daftar data 12 bulan. Tanda [] berarti "array" (daftar) berisi BulananData.
  bulanan: BulananData[];
  // Daftar data kelompok usia dan jenis kelamin.
  usiaGender: UsiaGenderData[];
  // Daftar data jenis/klasifikasi TBC.
  tipeKasus: TipeKasusData[];
}

// DAFTAR_KECAMATAN_RAW adalah data mentah 42 kecamatan: hanya nama, puskesmas, desa, dan total kasus.
// Array<{...}> adalah cara menulis "daftar objek" dengan tipe { nama, puskesmas, desa, kasus }.
// "const" membuat nilai ini tetap (tidak bisa diganti dengan variabel lain).
const DAFTAR_KECAMATAN_RAW: Array<{
  // Nama kecamatan (teks).
  nama: string;
  // Nama puskesmas utama (teks).
  puskesmas: string;
  // Jumlah desa (angka).
  desa: number;
  // Jumlah kasus (angka).
  kasus: number;
}> = [
  { nama: "Garut Kota", puskesmas: "PKM Siliwangi & Guntur", desa: 11, kasus: 342 },
  { nama: "Tarogong Kidul", puskesmas: "PKM Haurpanggung & Kersamenak", desa: 12, kasus: 318 },
  { nama: "Karangpawitan", puskesmas: "PKM Karangpawitan & Karangmulya", desa: 20, kasus: 295 },
  { nama: "Tarogong Kaler", puskesmas: "PKM Tarogong & Cipanas", desa: 13, kasus: 274 },
  { nama: "Wanaraja", puskesmas: "PKM Wanaraja", desa: 9, kasus: 186 },
  { nama: "Cilawu", puskesmas: "PKM Cilawu & Bojongloa", desa: 18, kasus: 231 },
  { nama: "Bayongbong", puskesmas: "PKM Bayongbong & Cilimus", desa: 18, kasus: 219 },
  { nama: "Banyuresmi", puskesmas: "PKM Banyuresmi & Bagendit", desa: 15, kasus: 245 },
  { nama: "Leles", puskesmas: "PKM Leles & Lembang", desa: 12, kasus: 208 },
  { nama: "Kadungora", puskesmas: "PKM Kadungora & Rancasalak", desa: 14, kasus: 224 },
  { nama: "Blubur Limbangan", puskesmas: "PKM Limbangan", desa: 14, kasus: 239 },
  { nama: "Malangbong", puskesmas: "PKM Malangbong & Citeras", desa: 24, kasus: 252 },
  { nama: "Cibatu", puskesmas: "PKM Cibatu", desa: 11, kasus: 176 },
  { nama: "Samarang", puskesmas: "PKM Samarang & Sukakarya", desa: 13, kasus: 194 },
  { nama: "Cisurupan", puskesmas: "PKM Cisurupan & Pakuwon", desa: 17, kasus: 203 },
  { nama: "Cikajang", puskesmas: "PKM Cikajang", desa: 12, kasus: 189 },
  { nama: "Pameungpeuk", puskesmas: "PKM Pameungpeuk", desa: 8, kasus: 148 },
  { nama: "Bungbulang", puskesmas: "PKM Bungbulang", desa: 13, kasus: 137 },
  { nama: "Pakenjeng", puskesmas: "PKM Sindangratu & Tegalgede", desa: 13, kasus: 142 },
  { nama: "Leuwigoong", puskesmas: "PKM Leuwigoong & Karangsari", desa: 8, kasus: 131 },
  { nama: "Sukawening", puskesmas: "PKM Sukawening & Maripari", desa: 11, kasus: 154 },
  { nama: "Pangatikan", puskesmas: "PKM Cimaragas", desa: 8, kasus: 118 },
  { nama: "Sucinaraja", puskesmas: "PKM Sadang", desa: 7, kasus: 96 },
  { nama: "Pasirwangi", puskesmas: "PKM Padaawas", desa: 12, kasus: 149 },
  { nama: "Sukaresmi", puskesmas: "PKM Sukamulya", desa: 7, kasus: 112 },
  { nama: "Cigedug", puskesmas: "PKM Sukahurip", desa: 5, kasus: 104 },
  { nama: "Kersamanah", puskesmas: "PKM Sukamerang", desa: 6, kasus: 115 },
  { nama: "Karangtengah", puskesmas: "PKM Sindanggalih", desa: 4, kasus: 78 },
  { nama: "Cibiuk", puskesmas: "PKM Cibiuk", desa: 5, kasus: 94 },
  { nama: "Selaawi", puskesmas: "PKM Selaawi", desa: 7, kasus: 109 },
  { nama: "Banjarwangi", puskesmas: "PKM Banjarwangi", desa: 11, kasus: 121 },
  { nama: "Singajaya", puskesmas: "PKM Singajaya", desa: 9, kasus: 116 },
  { nama: "Peundeuy", puskesmas: "PKM Peundeuy", desa: 6, kasus: 82 },
  { nama: "Cihurip", puskesmas: "PKM Cihurip", desa: 4, kasus: 67 },
  { nama: "Cisompet", puskesmas: "PKM Cisompet", desa: 11, kasus: 128 },
  { nama: "Cibalong", puskesmas: "PKM Cibalong & Maroko", desa: 11, kasus: 119 },
  { nama: "Cikelet", puskesmas: "PKM Cikelet & Cimari", desa: 11, kasus: 114 },
  { nama: "Mekarmukti", puskesmas: "PKM Mekarmukti", desa: 5, kasus: 73 },
  { nama: "Caringin", puskesmas: "PKM Caringin & Sukarame", desa: 6, kasus: 91 },
  { nama: "Cisewu", puskesmas: "PKM Cisewu", desa: 9, kasus: 98 },
  { nama: "Talegong", puskesmas: "PKM Talegong", desa: 7, kasus: 84 },
  { nama: "Pamulihan", puskesmas: "PKM Cisandaan", desa: 5, kasus: 79 },
];

// Daftar nama 12 bulan yang dipakai untuk membuat data bulanan.
const NAMA_BULAN = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

// Pembangkit data detail deterministik per kecamatan
// DATA_KECAMATAN_GARUT adalah hasil olahan DAFTAR_KECAMATAN_RAW.
// .map(...) mengubah setiap item mentah menjadi objek KecamatanTbcData yang lengkap.
// Argumen pertama (item) = data mentah, argumen kedua (idx) = urutan mulai dari 0.
// Data bersifat deterministik: perhitungan memakai rumus yang sama, jadi hasilnya selalu sama.
export const DATA_KECAMATAN_GARUT: KecamatanTbcData[] = DAFTAR_KECAMATAN_RAW.map(
  (item, idx) => {
    // Mengambil total kasus dari data mentah.
    const totalKasus = item.kasus;
    // Menghitung jumlah sembuh:Math.round membulatkan, idx % 7 menghasilkan sisa bagi 0-6
    // sehingga persentase kesembuhan bervariasi antar kecamatan (76% sampai 85%).
    const sembuh = Math.round(totalKasus * (0.76 + ((idx % 7) * 0.015)));
    // Menghitung pasien meninggal: sekitar 3% dari total, minimal 1.
    // Math.max(1, ...) memilih angka terbesar, jadi hasilnya tidak pernah di bawah 1.
    const meninggal = Math.max(1, Math.round(totalKasus * 0.03));
    // Sisa pasien yang masih dalam pengobatan = total - sembuh - meninggal (minimal 0).
    const dalamPengobatan = Math.max(0, totalKasus - sembuh - meninggal);
    // Perkiraan jumlah terduga/suspek = 4,8 kali total kasus.
    const terdugaSuspek = Math.round(totalKasus * 4.8);

    // Distribusi 12 bulan
    // bobotBulan = porsi kasus tiap bulan. Jumlah semua bobot = 1 (100%).
    const bobotBulan = [0.07, 0.08, 0.09, 0.08, 0.09, 0.1, 0.08, 0.09, 0.08, 0.09, 0.08, 0.07];
    // "let" dipakai karena nilainya akan diubah (dikurangi) tiap bulan.
    let sisaKasus = totalKasus;
    // Membuat array 12 bulan. Setiap bulan dihitung dari totalKasus dikali bobot bulan itu.
    const bulanan: BulananData[] = NAMA_BULAN.map((bulan, bIdx) => {
      // Operator ? : (ternary) memilih nilai berdasarkan kondisi.
      // Jika bulan terakhir (bIdx === 11), pakai sisaKasus agar total pas 100%.
      // Jika bukan, hitung totalKasus * bobot bulan, minimal 1 kasus.
      const kasusBln =
        bIdx === 11
          ? Math.max(1, sisaKasus)
          : Math.max(1, Math.round(totalKasus * bobotBulan[bIdx]));
      // -= mengurangi sisaKasus dengan kasusBln, lalu menyimpan hasilnya.
      sisaKasus -= kasusBln;
      // Anggap 80% kasus bulan itu sembuh.
      const sembuhBln = Math.round(kasusBln * 0.8);
      // Mengembalikan satu objek bulan; singkatan { bulan, kasusBaru: ... } sama dengan { bulan: bulan, ... }.
      return {
        bulan,
        kasusBaru: kasusBln,
        sembuh: sembuhBln,
        dalamPengobatan: Math.max(0, kasusBln - sembuhBln),
      };
    });

    // Distribusi usia & jenis kelamin
    // Setiap kelompok usia diisi jumlah laki-laki dan perempuan berdasarkan persentase dari totalKasus.
    const usiaGender: UsiaGenderData[] = [
      {
        kelompokUsia: "0–14 Thn",
        lakiLaki: Math.round(totalKasus * 0.06),
        perempuan: Math.round(totalKasus * 0.05),
      },
      {
        kelompokUsia: "15–24 Thn",
        lakiLaki: Math.round(totalKasus * 0.12),
        perempuan: Math.round(totalKasus * 0.1),
      },
      {
        kelompokUsia: "25–44 Thn",
        lakiLaki: Math.round(totalKasus * 0.21),
        perempuan: Math.round(totalKasus * 0.15),
      },
      {
        kelompokUsia: "45–64 Thn",
        lakiLaki: Math.round(totalKasus * 0.13),
        perempuan: Math.round(totalKasus * 0.09),
      },
      {
        kelompokUsia: "65+ Thn",
        lakiLaki: Math.round(totalKasus * 0.05),
        perempuan: Math.round(totalKasus * 0.04),
      },
    ];

    // Tipe kasus TBC
    // Membagi total kasus ke 4 jenis: 54% bakteriologis, 31% klinis, 12% ekstra paru,
    // dan sisanya (minimal 1) masuk kategori TBC Resistan Obat (RO).
    const paruBakteriologis = Math.round(totalKasus * 0.54);
    const paruKlinis = Math.round(totalKasus * 0.31);
    const ekstraParu = Math.round(totalKasus * 0.12);
    const tbcRo = Math.max(1, totalKasus - paruBakteriologis - paruKlinis - ekstraParu);

    // Daftar 4 jenis TBC beserta jumlah dan warna untuk grafik pie.
    const tipeKasus: TipeKasusData[] = [
      { kategori: "TBC Paru Bakteriologis", jumlah: paruBakteriologis, color: "#0284c7" },
      { kategori: "TBC Paru Klinis", jumlah: paruKlinis, color: "#0d9488" },
      { kategori: "TBC Ekstra Paru", jumlah: ekstraParu, color: "#f59e0b" },
      { kategori: "TBC Resistan Obat (RO)", jumlah: tbcRo, color: "#e11d48" },
    ];

    // Mengembalikan objek lengkap satu kecamatan.
    return {
      // toLowerCase() membuat huruf kecil semua; replace(/\s+/g, "-") mengganti semua spasi
      // dengan tanda hubung. Contoh: "Garut Kota" menjadi "garut-kota".
      id: item.nama.toLowerCase().replace(/\s+/g, "-"),
      nama: item.nama,
      puskesmasUtama: item.puskesmas,
      jumlahDesa: item.desa,
      // Singkatan { terdugaSuspek } sama dengan { terdugaSuspek: terdugaSuspek }.
      terdugaSuspek,
      totalKasus,
      sembuh,
      dalamPengobatan,
      meninggal,
      bulanan,
      usiaGender,
      tipeKasus,
    };
  }
);

// Agregat seluruh Kabupaten Garut (42 Kecamatan)
// Fungsi ini menjumlahkan data semua kecamatan menjadi satu ringkasan kabupaten.
// "export function" membuat fungsi ini bisa diimpor dari file lain.
export function getAgregatKabupaten() {
  // .reduce((acc, k) => acc + nilai, 0) menjumlahkan semua kecamatan:
  // acc = nilai penampung sementara, k = kecamatan yang sedang dibaca, 0 = nilai awal.
  const totalKasus = DATA_KECAMATAN_GARUT.reduce((acc, k) => acc + k.totalKasus, 0);
  const sembuh = DATA_KECAMATAN_GARUT.reduce((acc, k) => acc + k.sembuh, 0);
  const dalamPengobatan = DATA_KECAMATAN_GARUT.reduce((acc, k) => acc + k.dalamPengobatan, 0);
  const meninggal = DATA_KECAMATAN_GARUT.reduce((acc, k) => acc + k.meninggal, 0);
  const terdugaSuspek = DATA_KECAMATAN_GARUT.reduce((acc, k) => acc + k.terdugaSuspek, 0);

  // Untuk tiap bulan, jumlahkan data bulan yang sama dari semua kecamatan.
  const bulanan: BulananData[] = NAMA_BULAN.map((bulan, idx) => ({
    bulan,
    kasusBaru: DATA_KECAMATAN_GARUT.reduce((acc, k) => acc + k.bulanan[idx].kasusBaru, 0),
    sembuh: DATA_KECAMATAN_GARUT.reduce((acc, k) => acc + k.bulanan[idx].sembuh, 0),
    dalamPengobatan: DATA_KECAMATAN_GARUT.reduce(
      (acc, k) => acc + k.bulanan[idx].dalamPengobatan,
      0
    ),
  }));

  // Daftar nama kelompok usia; urutannya harus sama dengan data tiap kecamatan.
  const kelompokList = ["0–14 Thn", "15–24 Thn", "25–44 Thn", "45–64 Thn", "65+ Thn"];
  // Jumlahkan laki-laki dan perempuan untuk tiap kelompok usia dari semua kecamatan.
  const usiaGender: UsiaGenderData[] = kelompokList.map((kelompokUsia, idx) => ({
    kelompokUsia,
    lakiLaki: DATA_KECAMATAN_GARUT.reduce((acc, k) => acc + k.usiaGender[idx].lakiLaki, 0),
    perempuan: DATA_KECAMATAN_GARUT.reduce((acc, k) => acc + k.usiaGender[idx].perempuan, 0),
  }));

  // Daftar nama dan warna untuk 4 jenis TBC.
  const tipeLabels = [
    { kategori: "TBC Paru Bakteriologis", color: "#0284c7" },
    { kategori: "TBC Paru Klinis", color: "#0d9488" },
    { kategori: "TBC Ekstra Paru", color: "#f59e0b" },
    { kategori: "TBC Resistan Obat (RO)", color: "#e11d48" },
  ];

  // Jumlahkan tiap jenis TBC dari semua kecamatan.
  const tipeKasus: TipeKasusData[] = tipeLabels.map((t, idx) => ({
    kategori: t.kategori,
    color: t.color,
    jumlah: DATA_KECAMATAN_GARUT.reduce((acc, k) => acc + k.tipeKasus[idx].jumlah, 0),
  }));

  // Mengembalikan objek ringkasan kabupaten untuk ditampilkan di dashboard.
  return {
    nama: "Kabupaten Garut (Semua Kecamatan)",
    // .length = banyaknya item, yaitu jumlah kecamatan (42).
    totalKecamatan: DATA_KECAMATAN_GARUT.length,
    terdugaSuspek,
    totalKasus,
    sembuh,
    dalamPengobatan,
    meninggal,
    bulanan,
    usiaGender,
    tipeKasus,
  };
}