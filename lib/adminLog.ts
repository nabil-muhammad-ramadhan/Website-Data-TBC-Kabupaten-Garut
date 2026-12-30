import { getSupabaseClient } from "@/lib/supabase";
import { getCurrentAdminUsername } from "@/lib/auth";

export type AdminLogAction = "CREATE" | "UPDATE" | "DELETE" | "SEED";

export interface AdminLogEntry {
  id: string;
  admin_username: string;
  action: AdminLogAction;
  target_id: string | null;
  target_name: string;
  details: string | null;
  created_at: string;
}

export async function logAdminAction(params: {
  action: AdminLogAction;
  targetId?: string;
  targetName: string;
  details?: string;
}) {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  try {
    const admin_username = await getCurrentAdminUsername();
    await supabase.from("admin_logs").insert({
      admin_username,
      action: params.action,
      target_id: params.targetId ?? null,
      target_name: params.targetName,
      details: params.details ?? null,
    });
  } catch {
    // Jangan gagalkan operasi CRUD utama jika pencatatan log bermasalah
  }
}
