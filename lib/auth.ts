import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile, Role } from "@/lib/types";

/** Admin dan pemusik boleh menulis, mengubah, dan menghapus chord. */
export function canEditChord(role: Role) {
  return role === "admin" || role === "pemusik";
}

/** Admin dan WL boleh membuat dan mengatur isi setlist. */
export function canManageSetlist(role: Role) {
  return role === "admin" || role === "wl";
}

export const requireProfile = cache(async () => {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, nama, role")
    .eq("id", userId)
    .single<Profile>();

  if (!profile) redirect("/login");
  return { supabase, profile };
});
