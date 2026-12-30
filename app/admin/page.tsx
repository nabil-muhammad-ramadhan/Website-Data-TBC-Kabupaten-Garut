"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KecamatanTbcData } from "@/data/tbcGarut";
import {
  Plus,
  Pencil,
  Trash2,
  Database,
  ArrowLeft,
  Search,
  CheckCircle2,
  AlertCircle,
  X,
  LogOut,
  Users,
  History,
  RefreshCw,
} from "lucide-react";

type AdminLog = {
  id: string;
  admin_username: string;
  action: "CREATE" | "UPDATE" | "DELETE" | "SEED";
  target_id: string | null;
  target_name: string;
  details: string | null;
  created_at: string;
};

const ACTION_BADGE: Record<
  AdminLog["action"],
  { label: string; className: string }
> = {
  CREATE: { label: "Tambah", className: "bg-emerald-100 text-emerald-700" },
  UPDATE: { label: "Edit", className: "bg-sky-100 text-sky-700" },
  DELETE: { label: "Hapus", className: "bg-rose-100 text-rose-700" },
  SEED: { label: "Import", className: "bg-amber-100 text-amber-700" },
};

type FormState = {
  id?: string;
  nama: string;
  puskesmasUtama: string;
  jumlahDesa: number;
  terdugaSuspek: number;
  totalKasus: number;
  sembuh: number;
  dalamPengobatan: number;
  meninggal: number;
};

const EMPTY_FORM: FormState = {
  nama: "",
  puskesmasUtama: "",
  jumlahDesa: 0,
  terdugaSuspek: 0,
  totalKasus: 0,
  sembuh: 0,
  dalamPengobatan: 0,
  meninggal: 0,
};

export default function AdminPage() {
  const router = useRouter();
  const [data, setData] = useState<KecamatanTbcData[]>([]);
  const [source, setSource] = useState<string>("loading");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(true);
  const [logsError, setLogsError] = useState<string | null>(null);

  async function fetchLogs() {
    setLogsLoading(true);
    setLogsError(null);
    try {
      const res = await fetch("/api/admin/logs");
      const json = await res.json();
      if (json.source === "error") {
        setLogsError(json.error || "Gagal memuat riwayat.");
        setLogs([]);
      } else {
        setLogs(json.data || []);
      }
    } catch {
      setLogsError("Gagal memuat riwayat aktivitas.");
    } finally {
      setLogsLoading(false);
    }
  }

  async function fetchData() {
    setLoading(true);
    try {
      const res = await fetch("/api/kecamatan");
      const json = await res.json();
      setData(json.data || []);
      setSource(json.source || "static");
    } catch {
      setMessage({ type: "err", text: "Gagal mengambil data dari server." });
    } finally {
      setLoading(false);
    }
    fetchLogs();
  }

  useEffect(() => {
    fetchData();
  }, []);

  async function handleSeed() {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/kecamatan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seed: true }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal import data");
      setMessage({ type: "ok", text: json.message });
      await fetchData();
    } catch (err) {
      setMessage({
        type: "err",
        text: err instanceof Error ? err.message : "Terjadi kesalahan",
      });
    } finally {
      setSaving(false);
    }
  }

  function openCreate() {
    setIsEditing(false);
    setForm(EMPTY_FORM);
    setIsModalOpen(true);
  }

  function openEdit(item: KecamatanTbcData) {
    setIsEditing(true);
    setForm({
      id: item.id,
      nama: item.nama,
      puskesmasUtama: item.puskesmasUtama,
      jumlahDesa: item.jumlahDesa,
      terdugaSuspek: item.terdugaSuspek,
      totalKasus: item.totalKasus,
      sembuh: item.sembuh,
      dalamPengobatan: item.dalamPengobatan,
      meninggal: item.meninggal,
    });
    setIsModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const url = isEditing ? `/api/kecamatan/${form.id}` : "/api/kecamatan";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal menyimpan data");

      setMessage({
        type: "ok",
        text: isEditing
          ? `Data ${form.nama} berhasil diperbarui.`
          : `Kecamatan ${form.nama} berhasil ditambahkan.`,
      });
      setIsModalOpen(false);
      await fetchData();
    } catch (err) {
      setMessage({
        type: "err",
        text: err instanceof Error ? err.message : "Terjadi kesalahan",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: KecamatanTbcData) {
    if (!confirm(`Hapus data kecamatan "${item.nama}"?`)) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/kecamatan/${item.id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal menghapus data");
      setMessage({ type: "ok", text: `Data ${item.nama} berhasil dihapus.` });
      await fetchData();
    } catch (err) {
      setMessage({
        type: "err",
        text: err instanceof Error ? err.message : "Terjadi kesalahan",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const filtered = data.filter(
    (k) =>
      k.nama.toLowerCase().includes(search.toLowerCase()) ||
      k.puskesmasUtama.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Admin Panel — Data TBC Garut
            </h1>
            <p className="text-sm text-slate-500">
              Kelola data kecamatan; perubahan di sini otomatis tampil di halaman User.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Lihat Web User
            </Link>
            <Link
              href="/admin/users"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Users className="h-4 w-4" />
              Kelola Admin
            </Link>
            <button
              onClick={openCreate}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
            >
              <Plus className="h-4 w-4" />
              Tambah Kecamatan
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100"
              title="Keluar dari Admin"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6">
        {/* Status Koneksi Database */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <Database className="h-5 w-5 text-sky-600" />
            <div className="text-sm">
              <span className="font-medium">Sumber Data: </span>
              {source === "supabase" && (
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  Terhubung ke Supabase
                </span>
              )}
              {source === "supabase-empty" && (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                  Supabase Terhubung (Tabel Masih Kosong)
                </span>
              )}
              {source === "static" && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  Data Statis Lokal (.env.local belum diisi)
                </span>
              )}
            </div>
          </div>

          {source !== "supabase" && (
            <button
              onClick={handleSeed}
              disabled={saving}
              className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {saving ? "Mengimport..." : "Import 42 Data Awal ke Supabase"}
            </button>
          )}
        </div>

        {message && (
          <div
            className={`flex items-center gap-2 rounded-xl border p-3.5 text-sm ${
              message.type === "ok"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-rose-200 bg-rose-50 text-rose-800"
            }`}
          >
            {message.type === "ok" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        {/* Pencarian */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama kecamatan atau puskesmas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-sky-500"
          />
        </div>

        {/* Konten Utama: Tabel Data TBC & Panel Riwayat CRUD */}
        <div className="grid gap-5 lg:grid-cols-3 lg:items-start">
          {/* Kolom Kiri: Tabel Data */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
          <div className="max-h-[630px] overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 shadow-sm">
                <tr>
                  <th className="px-4 py-3">Kecamatan</th>
                  <th className="px-4 py-3">Puskesmas Utama</th>
                  <th className="px-4 py-3 text-right">Suspek</th>
                  <th className="px-4 py-3 text-right">Total Kasus</th>
                  <th className="px-4 py-3 text-right">Sembuh</th>
                  <th className="px-4 py-3 text-right">Pengobatan</th>
                  <th className="px-4 py-3 text-right">Meninggal</th>
                  <th className="px-4 py-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                      Memuat data...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                      Tidak ada data yang cocok.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {item.nama}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {item.puskesmasUtama}
                      </td>
                      <td className="px-4 py-3 text-right">{item.terdugaSuspek}</td>
                      <td className="px-4 py-3 text-right font-semibold text-sky-700">
                        {item.totalKasus}
                      </td>
                      <td className="px-4 py-3 text-right text-emerald-700">
                        {item.sembuh}
                      </td>
                      <td className="px-4 py-3 text-right text-amber-700">
                        {item.dalamPengobatan}
                      </td>
                      <td className="px-4 py-3 text-right text-rose-700">
                        {item.meninggal}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => openEdit(item)}
                            className="rounded-lg p-1.5 text-slate-600 hover:bg-sky-50 hover:text-sky-600"
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(item)}
                            className="rounded-lg p-1.5 text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                            title="Hapus"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          </div>

          {/* Kolom Kanan: Riwayat CRUD Admin */}
          <aside className="rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-1">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-sky-600" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Riwayat CRUD Admin
                </h2>
              </div>
              <button
                onClick={fetchLogs}
                disabled={logsLoading}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                title="Refresh riwayat"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${logsLoading ? "animate-spin" : ""}`} />
              </button>
            </div>

            <div className="max-h-[578px] divide-y divide-slate-100 overflow-y-auto">
              {logsLoading ? (
                <p className="px-4 py-6 text-center text-xs text-slate-500">
                  Memuat riwayat...
                </p>
              ) : logsError ? (
                <p className="px-4 py-6 text-center text-xs text-rose-600">
                  {logsError}
                </p>
              ) : logs.length === 0 ? (
                <p className="px-4 py-6 text-center text-xs text-slate-500">
                  Belum ada aktivitas CRUD yang tercatat.
                </p>
              ) : (
                logs.map((log) => {
                  const badge = ACTION_BADGE[log.action] ?? {
                    label: log.action,
                    className: "bg-slate-100 text-slate-700",
                  };
                  return (
                    <div key={log.id} className="space-y-1 px-4 py-3 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {new Date(log.created_at).toLocaleString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <p className="font-semibold text-slate-800">
                        {log.target_name}
                      </p>
                      {log.details && (
                        <p className="text-slate-600">{log.details}</p>
                      )}
                      <p className="text-[11px] text-slate-400">
                        Oleh: <span className="font-medium text-slate-600">{log.admin_username}</span>
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </aside>
        </div>
      </main>

      {/* Modal Tambah / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {isEditing ? `Edit ${form.nama}` : "Tambah Kecamatan Baru"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Nama Kecamatan
                </label>
                <input
                  required
                  type="text"
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Puskesmas Utama
                </label>
                <input
                  required
                  type="text"
                  value={form.puskesmasUtama}
                  onChange={(e) =>
                    setForm({ ...form, puskesmasUtama: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Jumlah Desa
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.jumlahDesa}
                    onChange={(e) =>
                      setForm({ ...form, jumlahDesa: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Terduga Suspek
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.terdugaSuspek}
                    onChange={(e) =>
                      setForm({ ...form, terdugaSuspek: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Total Kasus
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.totalKasus}
                    onChange={(e) =>
                      setForm({ ...form, totalKasus: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Sembuh
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.sembuh}
                    onChange={(e) =>
                      setForm({ ...form, sembuh: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Dalam Pengobatan
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.dalamPengobatan}
                    onChange={(e) =>
                      setForm({ ...form, dalamPengobatan: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Meninggal
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.meninggal}
                    onChange={(e) =>
                      setForm({ ...form, meninggal: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 disabled:opacity-50"
                >
                  {saving ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
