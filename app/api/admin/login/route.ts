import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  getAdminCredentials,
  verifyPassword,
} from "@/lib/auth";
import { getSupabaseClient } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username dan password wajib diisi." },
        { status: 400 }
      );
    }

    let isValid = false;
    const supabase = getSupabaseClient();

    if (supabase) {
      // Cek apakah tabel admin_users sudah berisi data
      const { data: adminRows, error } = await supabase
        .from("admin_users")
        .select("id, username, password_hash")
        .eq("username", username)
        .limit(1);

      if (!error && adminRows && adminRows.length > 0) {
        isValid = verifyPassword(password, adminRows[0].password_hash);
      } else if (!error) {
        // Jika username tidak ditemukan, cek apakah tabel admin_users masih kosong total
        const { count } = await supabase
          .from("admin_users")
          .select("id", { count: "exact", head: true });

        if (!count || count === 0) {
          const expected = getAdminCredentials();
          isValid =
            username === expected.username && password === expected.password;
        }
      } else {
        // Fallback jika tabel belum dibuat
        const expected = getAdminCredentials();
        isValid =
          username === expected.username && password === expected.password;
      }
    } else {
      const expected = getAdminCredentials();
      isValid =
        username === expected.username && password === expected.password;
    }

    if (!isValid) {
      return NextResponse.json(
        { error: "Username atau password salah." },
        { status: 401 }
      );
    }

    const token = createSessionToken(username);
    const res = NextResponse.json({ message: "Login berhasil" });

    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 hari
    });

    return res;
  } catch {
    return NextResponse.json(
      { error: "Format request tidak valid." },
      { status: 400 }
    );
  }
}
