"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { canManageSetlist, requireProfile } from "@/lib/auth";
import { parseUUID } from "@/lib/ids";
import { parseYouTubeVideoId } from "@/lib/youtube";

const MAX_NAME = 120;
const MAX_NOTE = 1000;
const MAX_ITEM_NOTE = 1000;
const MAX_YOUTUBE_URL = 500;
const MAX_ARRANGEMENT = 1000;
const KEY = /^[A-G](#|b)?m?$/;

export type SetlistActionResult = { ok: true; id: string } | { ok: false; message: string };

const isPositiveInt = (v: unknown): v is number => Number.isInteger(v) && (v as number) > 0;

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function trimmedOrNull(value: unknown): string | null | undefined {
  if (value === null) return null;
  if (typeof value !== "string") return undefined;
  return value.trim() === "" ? null : value.trim();
}

async function requireSetlistManager() {
  const { supabase, profile } = await requireProfile();
  return canManageSetlist(profile.role) ? supabase : null;
}

export type SaveSetlistInput = {
  id: string | null;
  namaIbadah: string;
  tanggal: string;
  catatan: string;
};

export async function saveSetlist(input: SaveSetlistInput): Promise<SetlistActionResult> {
  if (typeof input !== "object" || input === null) return { ok: false, message: "Data yang dikirim tidak valid." };
  if (input.id !== null && !parseUUID(input.id)) return { ok: false, message: "Data yang dikirim tidak valid." };
  if (typeof input.namaIbadah !== "string" || !input.namaIbadah.trim()) return { ok: false, message: "Nama ibadah wajib diisi." };
  if (input.namaIbadah.trim().length > MAX_NAME) return { ok: false, message: `Nama ibadah terlalu panjang (maksimal ${MAX_NAME} karakter).` };
  if (typeof input.tanggal !== "string" || !isValidDate(input.tanggal)) return { ok: false, message: "Tanggal ibadah tidak valid." };
  const catatan = trimmedOrNull(input.catatan);
  if (catatan === undefined) return { ok: false, message: "Data catatan tidak valid." };
  if (catatan !== null && catatan.length > MAX_NOTE) {
    return { ok: false, message: `Catatan setlist terlalu panjang (maksimal ${MAX_NOTE} karakter).` };
  }

  const supabase = await requireSetlistManager();
  if (!supabase) return { ok: false, message: "Hanya WL atau admin yang bisa mengatur setlist." };

  const values = {
    nama_ibadah: input.namaIbadah.trim(),
    tanggal: input.tanggal,
    catatan,
  };

  const { data, error } = input.id
    ? await supabase.from("setlists").update(values).eq("id", input.id).select("id").single()
    : await supabase.from("setlists").insert(values).select("id").single();

  if (error || !data) {
    console.error("saveSetlist", error?.code, error?.message);
    if (input.id && error?.code === "PGRST116") {
      return { ok: false, message: "Setlist ini sudah dihapus orang lain." };
    }
    return { ok: false, message: "Setlist gagal disimpan. Periksa koneksi lalu coba lagi." };
  }
  return { ok: true, id: data.id as string };
}

export async function deleteSetlist(id: string): Promise<SetlistActionResult> {
  if (!parseUUID(id)) return { ok: false, message: "Data yang dikirim tidak valid." };

  const supabase = await requireSetlistManager();
  if (!supabase) return { ok: false, message: "Hanya WL atau admin yang bisa menghapus setlist." };

  const { error } = await supabase.from("setlists").delete().eq("id", id);
  if (error) {
    console.error("deleteSetlist", error.code, error.message);
    return { ok: false, message: "Setlist gagal dihapus. Periksa koneksi lalu coba lagi." };
  }
  return { ok: true, id };
}

export async function addSetlistSong(input: {
  setlistId: string;
  songId: number;
}): Promise<SetlistActionResult> {
  if (typeof input !== "object" || input === null) return { ok: false, message: "Data yang dikirim tidak valid." };
  if (!parseUUID(input.setlistId)) return { ok: false, message: "Setlist tidak valid." };
  if (!isPositiveInt(input.songId)) return { ok: false, message: "Lagu tidak valid." };

  const supabase = await requireSetlistManager();
  if (!supabase) return { ok: false, message: "Hanya WL atau admin yang bisa menambah lagu ke setlist." };

  const exists = await setlistExists(supabase, input.setlistId);
  if (!exists) return { ok: false, message: "Setlist ini sudah dihapus orang lain." };

  const urutan = await nextUrutan(supabase, input.setlistId);
  const { data, error } = await supabase
    .from("setlist_items")
    .insert({ setlist_id: input.setlistId, song_id: input.songId, urutan })
    .select("id")
    .single();

  if (error || !data) {
    console.error("addSetlistSong", error?.code, error?.message);
    if (error?.code === "23503") return { ok: false, message: "Lagu tidak ditemukan. Muat ulang halaman lalu coba lagi." };
    return { ok: false, message: "Lagu gagal ditambahkan. Periksa koneksi lalu coba lagi." };
  }
  return { ok: true, id: data.id as string };
}

export async function updateSetlistItem(input: {
  itemId: string;
  key: string | null;
  catatan: string;
  youtubeUrl: string;
  aransemen: string;
}): Promise<SetlistActionResult> {
  if (typeof input !== "object" || input === null) return { ok: false, message: "Data yang dikirim tidak valid." };
  if (!parseUUID(input.itemId)) return { ok: false, message: "Data yang dikirim tidak valid." };
  const key = trimmedOrNull(input.key);
  if (key === undefined) return { ok: false, message: "Format key tidak valid." };
  if (key !== null && !KEY.test(key)) return { ok: false, message: "Key harus seperti C, F#, atau Am." };
  const catatan = trimmedOrNull(input.catatan);
  if (catatan === undefined) return { ok: false, message: "Data catatan tidak valid." };
  if (catatan !== null && catatan.length > MAX_ITEM_NOTE) {
    return { ok: false, message: `Catatan terlalu panjang (maksimal ${MAX_ITEM_NOTE} karakter).` };
  }
  const youtubeUrl = trimmedOrNull(input.youtubeUrl);
  if (youtubeUrl === undefined) return { ok: false, message: "Data link video tidak valid." };
  if (youtubeUrl !== null) {
    if (youtubeUrl.length > MAX_YOUTUBE_URL) {
      return { ok: false, message: `Link YouTube terlalu panjang (maksimal ${MAX_YOUTUBE_URL} karakter).` };
    }
    if (!parseYouTubeVideoId(youtubeUrl)) {
      return { ok: false, message: "Link YouTube tidak dikenali. Pakai tautan youtube.com/watch, youtu.be, atau shorts." };
    }
  }
  const aransemen = trimmedOrNull(input.aransemen);
  if (aransemen === undefined) return { ok: false, message: "Data aransemen tidak valid." };
  if (aransemen !== null && aransemen.length > MAX_ARRANGEMENT) {
    return { ok: false, message: `Catatan aransemen terlalu panjang (maksimal ${MAX_ARRANGEMENT} karakter).` };
  }

  const { supabase } = await requireProfile();

  const { data, error } = await supabase
    .from("setlist_items")
    .update({ key, catatan, youtube_url: youtubeUrl, aransemen })
    .eq("id", input.itemId)
    .select("id")
    .single();

  if (error || !data) {
    console.error("updateSetlistItem", error?.code, error?.message);
    if (error?.code === "PGRST116") {
      return { ok: false, message: "Lagu ini sudah dikeluarkan dari setlist oleh orang lain. Muat ulang halaman." };
    }
    return { ok: false, message: "Perubahan gagal disimpan. Periksa koneksi lalu coba lagi." };
  }
  return { ok: true, id: input.itemId };
}

export async function removeSetlistSong(itemId: string): Promise<SetlistActionResult> {
  if (!parseUUID(itemId)) return { ok: false, message: "Data yang dikirim tidak valid." };

  const supabase = await requireSetlistManager();
  if (!supabase) return { ok: false, message: "Hanya WL atau admin yang bisa menghapus lagu dari setlist." };

  const { error } = await supabase.from("setlist_items").delete().eq("id", itemId);
  if (error) {
    console.error("removeSetlistSong", error.code, error.message);
    return { ok: false, message: "Lagu gagal dihapus dari setlist. Periksa koneksi lalu coba lagi." };
  }
  return { ok: true, id: itemId };
}

export async function moveSetlistSong(input: {
  setlistId: string;
  itemIds: string[];
}): Promise<SetlistActionResult> {
  if (typeof input !== "object" || input === null) return { ok: false, message: "Data yang dikirim tidak valid." };
  if (!parseUUID(input.setlistId)) return { ok: false, message: "Setlist tidak valid." };
  if (!Array.isArray(input.itemIds) || !input.itemIds.every((id) => parseUUID(id))) {
    return { ok: false, message: "Urutan lagu tidak valid." };
  }

  const supabase = await requireSetlistManager();
  if (!supabase) return { ok: false, message: "Hanya WL atau admin yang bisa mengatur urutan." };

  const { error } = await supabase.rpc("reorder_setlist", {
    p_setlist_id: input.setlistId,
    p_item_ids: input.itemIds,
  });
  if (error) {
    console.error("moveSetlistSong", error.code, error.message);
    return { ok: false, message: "Urutan gagal disimpan. Periksa koneksi lalu coba lagi." };
  }
  return { ok: true, id: input.setlistId };
}

async function setlistExists(supabase: SupabaseClient, id: string) {
  const { data } = await supabase.from("setlists").select("id").eq("id", id).maybeSingle();
  return Boolean(data);
}

export async function addSetlistCollaborator(input: {
  setlistId: string;
  profileId: string;
}): Promise<SetlistActionResult> {
  if (typeof input !== "object" || input === null) return { ok: false, message: "Data yang dikirim tidak valid." };
  if (!parseUUID(input.setlistId)) return { ok: false, message: "Setlist tidak valid." };
  if (!parseUUID(input.profileId)) return { ok: false, message: "Akun anggota tidak valid." };

  const { supabase, profile } = await requireProfile();
  if (!canManageSetlist(profile.role)) {
    return { ok: false, message: "Hanya WL atau admin yang bisa mengundang anggota ke setlist." };
  }

  const exists = await setlistExists(supabase, input.setlistId);
  if (!exists) return { ok: false, message: "Setlist tidak ditemukan atau tidak bisa diakses." };

  const { data, error } = await supabase
    .from("setlist_collaborators")
    .insert({ setlist_id: input.setlistId, profile_id: input.profileId, added_by: profile.id })
    .select("profile_id")
    .single();

  if (error || !data) {
    console.error("addSetlistCollaborator", error?.code, error?.message);
    if (error?.code === "23505") return { ok: false, message: "Orang ini sudah tergabung di setlist." };
    if (error?.code === "23503") return { ok: false, message: "Akun tidak ditemukan. Muat ulang halaman lalu coba lagi." };
    return { ok: false, message: "Undangan gagal disimpan. Periksa koneksi lalu coba lagi." };
  }
  return { ok: true, id: data.profile_id as string };
}

export async function removeSetlistCollaborator(input: {
  setlistId: string;
  profileId: string;
}): Promise<SetlistActionResult> {
  if (typeof input !== "object" || input === null) return { ok: false, message: "Data yang dikirim tidak valid." };
  if (!parseUUID(input.setlistId)) return { ok: false, message: "Setlist tidak valid." };
  if (!parseUUID(input.profileId)) return { ok: false, message: "Akun anggota tidak valid." };

  const { supabase, profile } = await requireProfile();
  if (!canManageSetlist(profile.role)) {
    return { ok: false, message: "Hanya WL atau admin yang bisa mengeluarkan anggota dari setlist." };
  }

  const { data, error } = await supabase
    .from("setlist_collaborators")
    .delete()
    .eq("setlist_id", input.setlistId)
    .eq("profile_id", input.profileId)
    .select("profile_id");

  if (error) {
    console.error("removeSetlistCollaborator", error.code, error.message);
    return { ok: false, message: "Anggota gagal dikeluarkan. Periksa koneksi lalu coba lagi." };
  }
  if (!data || data.length === 0) {
    return { ok: false, message: "Orang ini sudah bukan anggota setlist. Muat ulang halaman." };
  }
  return { ok: true, id: input.profileId };
}

async function nextUrutan(supabase: SupabaseClient, setlistId: string) {
  const { data } = await supabase
    .from("setlist_items")
    .select("urutan")
    .eq("setlist_id", setlistId)
    .order("urutan", { ascending: false })
    .limit(1);
  return ((data?.[0]?.urutan as number | undefined) ?? 0) + 1;
}
