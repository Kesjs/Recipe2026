import type { SupabaseClient } from "@supabase/supabase-js";

export async function getPostLoginPath(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("is_admin");
  // Never grant admin access when the role check is unavailable or fails.
  return !error && data === true ? "/admin" : "/dashboard";
}
