"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { ALBUM_COVER_BUCKET, COVER_PATH } from "@/lib/albums";
import { requireProfile } from "@/lib/auth";

const MAX_NAME = 120;
const MAX_SONGS = 200;
const THIS_YEAR = new Date().getFullYear();

export type SaveAlbumInput = {
  id: number | null;
  nama: string;
  artis: string;
  tahun: number | null;
  coverPath: string | null;
  songIds: number[];
};

export type AlbumActionResult = { ok: true; id: number } | { ok: false; message: string };

const isPositiveInt = (v: unknown): v is number => Number.isInteger(v) && (v as number) > 0;

function validate(input: unknown): string | null {
  if (typeof input !== "object" || input === null) return "Data yang dikirim tidak valid.";
  const i = input as Record<string, unknown>;
  if (i.id !== null && !isPositiveInt(i.id)) return "Data yang dikirim tidak valid.";
  if (typeof i.nama !== "string" || !i.nama.trim()) return "Nama album wajib diisi.";
  if (i.nama.trim().length > MAX_NAME) return "Nama album terlalu panjang (maksimal 120 karakter).";
  if (typeof i.artis !== "string" || i.artis.trim().length > MAX_NAME) return "Nama penyanyi terlalu panjang.";
  if (i.tahun !== null && (!Number.isInteger(i.tahun) || (i.tahun as number) < 1900 || (i.tahun as number) > THIS_YEAR + 1)) {
    return `Tahun rilis harus antara 1900 dan ${THIS_YEAR + 1}.`;
  }
  if (i.coverPath !== null && (typeof i.coverPath !== "string" || !COVER_PATH.test(i.coverPath))) {
    return "Foto cover tidak valid. Pilih ulang fotonya.";
  }
  if (!Array.isArray(i.songIds) || !i.songIds.every(isPositiveInt)) return "Daftar lagu tidak valid.";
  if (new Set(i.songIds).size !== i.songIds.length) return "Ada lagu yang dipilih dua kali.";
  if (i.songIds.length > MAX_SONGS) return "Satu album maksimal berisi 200 lagu.";
  return null;
}

async function requireAdmin() {
  const { supabase, profile } = await requireProfile();
  return profile.role === "admin" ? supabase : null;
}

async function currentCover(supabase: SupabaseClient, id: number) {
  const { data } = await supabase.from("albums").select("cover_path").eq("id", id).maybeSingle();
  return (data?.cover_path as string | null | undefined) ?? null;
}

async function removeCover(supabase: SupabaseClient, path: string | null) {
  if (!path) return;
  const { error } = await supabase.storage.from(ALBUM_COVER_BUCKET).remove([path]);
  if (error) console.error("removeCover", error.message);
}

export async function saveAlbum(input: SaveAlbumInput): Promise<AlbumActionResult> {
  const invalid = validate(input);
  if (invalid) return { ok: false, message: invalid };

  const supabase = await requireAdmin();
  if (!supabase) return { ok: false, message: "Hanya admin yang bisa mengubah album." };

  const previousCover = input.id ? await currentCover(supabase, input.id) : null;

  const { data, error } = await supabase.rpc("save_album", {
    p_id: input.id,
    p_nama: input.nama,
    p_artis: input.artis,
    p_tahun: input.tahun,
    p_cover_path: input.coverPath,
    p_song_ids: input.songIds,
  });

  if (error) {
    console.error("saveAlbum", error.code, error.message);
    if (error.code === "P0002") return { ok: false, message: "Album ini sudah dihapus orang lain." };
    return { ok: false, message: "Album gagal disimpan. Periksa koneksi lalu coba lagi." };
  }

  if (previousCover !== input.coverPath) await removeCover(supabase, previousCover);
  return { ok: true, id: data as number };
}

export async function deleteAlbum(id: number): Promise<AlbumActionResult> {
  if (!isPositiveInt(id)) return { ok: false, message: "Data yang dikirim tidak valid." };

  const supabase = await requireAdmin();
  if (!supabase) return { ok: false, message: "Hanya admin yang bisa menghapus album." };

  const cover = await currentCover(supabase, id);
  const { error } = await supabase.from("albums").delete().eq("id", id);
  if (error) {
    console.error("deleteAlbum", error.code, error.message);
    return { ok: false, message: "Album gagal dihapus. Periksa koneksi lalu coba lagi." };
  }

  await removeCover(supabase, cover);
  return { ok: true, id };
}
