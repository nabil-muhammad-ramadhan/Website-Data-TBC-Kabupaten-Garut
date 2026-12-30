import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";
import { isAdminAuthenticated } from "@/lib/auth";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ source: "static", data: [] });
  }

  const { data, error } = await supabase
    .from("admin_logs")
    .select("id, admin_username, action, target_id, target_name, details, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({ source: "error", error: error.message, data: [] });
  }

  return NextResponse.json({ source: "supabase", data: data ?? [] });
}
