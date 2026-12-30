import { NextRequest, NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";
import { isAdminAuthenticated } from "@/lib/auth";
import { logAdminAction } from "@/lib/adminLog";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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
    const { id } = await context.params;
    const body = await req.json();

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (body.nama !== undefined) updates.nama = String(body.nama);
    if (body.puskesmasUtama !== undefined)
      updates.puskesmas_utama = String(body.puskesmasUtama);
    if (body.jumlahDesa !== undefined)
      updates.jumlah_desa = Number(body.jumlahDesa);
    if (body.terdugaSuspek !== undefined)
      updates.terduga_suspek = Number(body.terdugaSuspek);
    if (body.totalKasus !== undefined)
      updates.total_kasus = Number(body.totalKasus);
    if (body.sembuh !== undefined) updates.sembuh = Number(body.sembuh);
    if (body.dalamPengobatan !== undefined)
      updates.dalam_pengobatan = Number(body.dalamPengobatan);
    if (body.meninggal !== undefined)
      updates.meninggal = Number(body.meninggal);

    const { data: before } = await supabase
      .from("kecamatan_tbc")
      .select("nama, total_kasus, sembuh, dalam_pengobatan, meninggal, terduga_suspek")
      .eq("id", id)
      .single();

    const { data, error } = await supabase
      .from("kecamatan_tbc")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    const changes: string[] = [];
    if (before && body.totalKasus !== undefined && Number(body.totalKasus) !== Number(before.total_kasus)) {
      changes.push(`Kasus: ${before.total_kasus} → ${body.totalKasus}`);
    }
    if (before && body.sembuh !== undefined && Number(body.sembuh) !== Number(before.sembuh)) {
      changes.push(`Sembuh: ${before.sembuh} → ${body.sembuh}`);
    }
    if (before && body.dalamPengobatan !== undefined && Number(body.dalamPengobatan) !== Number(before.dalam_pengobatan)) {
      changes.push(`Pengobatan: ${before.dalam_pengobatan} → ${body.dalamPengobatan}`);
    }
    if (before && body.meninggal !== undefined && Number(body.meninggal) !== Number(before.meninggal)) {
      changes.push(`Meninggal: ${before.meninggal} → ${body.meninggal}`);
    }
    if (before && body.terdugaSuspek !== undefined && Number(body.terdugaSuspek) !== Number(before.terduga_suspek)) {
      changes.push(`Suspek: ${before.terduga_suspek} → ${body.terdugaSuspek}`);
    }

    await logAdminAction({
      action: "UPDATE",
      targetId: id,
      targetName: String(data.nama || before?.nama || id),
      details: changes.length > 0 ? changes.join(" • ") : "Data kecamatan diperbarui",
    });

    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ error: "Format request tidak valid" }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id } = await context.params;
  const { data: existing } = await supabase
    .from("kecamatan_tbc")
    .select("nama")
    .eq("id", id)
    .single();

  const { error } = await supabase.from("kecamatan_tbc").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await logAdminAction({
    action: "DELETE",
    targetId: id,
    targetName: String(existing?.nama || id),
    details: "Data kecamatan dihapus",
  });

  return NextResponse.json({ message: "Data kecamatan berhasil dihapus" });
}
