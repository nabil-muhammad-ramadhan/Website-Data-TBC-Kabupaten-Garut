import { NextRequest, NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";
import { isAdminAuthenticated } from "@/lib/auth";
import { logAdminAction } from "@/lib/adminLog";
import { DATA_KECAMATAN_GARUT, KecamatanTbcData } from "@/data/tbcGarut";

function mapRowToKecamatan(row: Record<string, unknown>): KecamatanTbcData {
  return {
    id: String(row.id),
    nama: String(row.nama),
    puskesmasUtama: String(row.puskesmas_utama),
    jumlahDesa: Number(row.jumlah_desa ?? 0),
    terdugaSuspek: Number(row.terduga_suspek ?? 0),
    totalKasus: Number(row.total_kasus ?? 0),
    sembuh: Number(row.sembuh ?? 0),
    dalamPengobatan: Number(row.dalam_pengobatan ?? 0),
    meninggal: Number(row.meninggal ?? 0),
    bulanan: (row.bulanan as KecamatanTbcData["bulanan"]) ?? [],
    usiaGender: (row.usia_gender as KecamatanTbcData["usiaGender"]) ?? [],
    tipeKasus: (row.tipe_kasus as KecamatanTbcData["tipeKasus"]) ?? [],
  };
}

export async function GET() {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return NextResponse.json({
      source: "static",
      data: DATA_KECAMATAN_GARUT,
    });
  }

  const { data, error } = await supabase
    .from("kecamatan_tbc")
    .select("*")
    .order("total_kasus", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: error.message, source: "static", data: DATA_KECAMATAN_GARUT },
      { status: 200 }
    );
  }

  if (!data || data.length === 0) {
    return NextResponse.json({
      source: "supabase-empty",
      data: DATA_KECAMATAN_GARUT,
    });
  }

  return NextResponse.json({
    source: "supabase",
    data: data.map(mapRowToKecamatan),
  });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase belum dikonfigurasi di .env.local" },
      { status: 500 }
    );
  }

  try {
    const body = await req.json();

    // Mendukung seed massal jika body.seed === true
    if (body.seed === true) {
      const rows = DATA_KECAMATAN_GARUT.map((k) => ({
        id: k.id,
        nama: k.nama,
        puskesmas_utama: k.puskesmasUtama,
        jumlah_desa: k.jumlahDesa,
        terduga_suspek: k.terdugaSuspek,
        total_kasus: k.totalKasus,
        sembuh: k.sembuh,
        dalam_pengobatan: k.dalamPengobatan,
        meninggal: k.meninggal,
        bulanan: k.bulanan,
        usia_gender: k.usiaGender,
        tipe_kasus: k.tipeKasus,
      }));

      const { error } = await supabase
        .from("kecamatan_tbc")
        .upsert(rows, { onConflict: "id" });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      await logAdminAction({
        action: "SEED",
        targetName: "42 Kecamatan Garut",
        details: "Import data awal ke Supabase",
      });
      return NextResponse.json({ message: "42 data kecamatan berhasil di-import ke Supabase" });
    }

    const id =
      body.id ||
      String(body.nama || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    if (!id || !body.nama) {
      return NextResponse.json(
        { error: "Nama kecamatan wajib diisi" },
        { status: 400 }
      );
    }

    const defaultTemplate = DATA_KECAMATAN_GARUT[0];
    const row = {
      id,
      nama: String(body.nama),
      puskesmas_utama: String(body.puskesmasUtama || "-"),
      jumlah_desa: Number(body.jumlahDesa ?? 0),
      terduga_suspek: Number(body.terdugaSuspek ?? 0),
      total_kasus: Number(body.totalKasus ?? 0),
      sembuh: Number(body.sembuh ?? 0),
      dalam_pengobatan: Number(body.dalamPengobatan ?? 0),
      meninggal: Number(body.meninggal ?? 0),
      bulanan: body.bulanan ?? defaultTemplate.bulanan,
      usia_gender: body.usiaGender ?? defaultTemplate.usiaGender,
      tipe_kasus: body.tipeKasus ?? defaultTemplate.tipeKasus,
    };

    const { data, error } = await supabase
      .from("kecamatan_tbc")
      .insert(row)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    await logAdminAction({
      action: "CREATE",
      targetId: id,
      targetName: row.nama,
      details: `Total kasus: ${row.total_kasus}, Sembuh: ${row.sembuh}, Pengobatan: ${row.dalam_pengobatan}`,
    });

    return NextResponse.json({ data: mapRowToKecamatan(data) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Format request tidak valid" }, { status: 400 });
  }
}
