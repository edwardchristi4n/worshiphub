"use server";

import { requireProfile } from "@/lib/auth";

const MAX_TITLE = 200;
const MAX_ARTIST = 120;
const MAX_THEMES = 21;
const MIN_TEMPO = 20;
const MAX_TEMPO = 300;
const KEY = /^[A-G](#|b)?m?$/;
const TIME_SIGNATURE = /^[0-9]{1,2}\/[0-9]{1,2}$/;
const SONG_TYPES = ["Worship", "Praise"] as const;
const LANGUAGES = ["Indonesia", "Inggris"] as const;

export type SaveSongInput = {
  id: number | null;
  judul: string;
  artis: string;
  tipe: (typeof SONG_TYPES)[number];
  bahasa: (typeof LANGUAGES)[number];
  keyPria: string | null;
  keyWanita: string | null;
  tempo: number | null;
  timeSignature: string | null;
  themeIds: number[];
};

export type SongActionResult = { ok: true; id: number } | { ok: false; message: string };

const isPositiveInt = (v: unknown): v is number => Number.isInteger(v) && (v as number) > 0;

function trimmedOrNull(value: unknown): string | null | undefined {
  if (value === null) return null;
  if (typeof value !== "string") return undefined;
  return value.trim() === "" ? null : value.trim();
}

function validate(input: unknown): string | null {
  if (typeof input !== "object" || input === null) return "Data yang dikirim tidak valid.";
  const i = input as Record<string, unknown>;
  if (i.id !== null && !isPositiveInt(i.id)) return "Data yang dikirim tidak valid.";
  if (typeof i.judul !== "string" || !i.judul.trim()) return "Judul lagu wajib diisi.";
  if (i.judul.trim().length > MAX_TITLE) return `Judul lagu terlalu panjang (maksimal ${MAX_TITLE} karakter).`;
  if (typeof i.artis !== "string" || i.artis.trim().length > MAX_ARTIST) return "Nama penyanyi terlalu panjang.";
  if (!SONG_TYPES.includes(i.tipe as (typeof SONG_TYPES)[number])) return "Jenis lagu tidak valid.";
  if (!LANGUAGES.includes(i.bahasa as (typeof LANGUAGES)[number])) return "Bahasa lagu tidak valid.";

  for (const [label, value] of [
    ["key pria", trimmedOrNull(i.keyPria)],
    ["key wanita", trimmedOrNull(i.keyWanita)],
  ] as const) {
    if (value === undefined) return `Format ${label} tidak valid.`;
    if (value !== null && !KEY.test(value)) return `${label} harus seperti C, F#, atau Am.`;
  }

  if (i.tempo !== null) {
    if (!Number.isInteger(i.tempo) || (i.tempo as number) < MIN_TEMPO || (i.tempo as number) > MAX_TEMPO) {
      return `Tempo harus angka antara ${MIN_TEMPO} dan ${MAX_TEMPO}.`;
    }
  }
  const timeSignature = trimmedOrNull(i.timeSignature) ?? null;
  if (timeSignature !== null && !TIME_SIGNATURE.test(timeSignature)) {
    return "Birama harus seperti 4/4 atau 6/8.";
  }

  if (!Array.isArray(i.themeIds) || !i.themeIds.every(isPositiveInt)) return "Daftar tema tidak valid.";
  if (new Set(i.themeIds).size !== i.themeIds.length) return "Ada tema yang dipilih dua kali.";
  if (i.themeIds.length > MAX_THEMES) return `Satu lagu maksimal punya ${MAX_THEMES} tema.`;
  return null;
}

async function requireAdmin() {
  const { supabase, profile } = await requireProfile();
  return profile.role === "admin" ? supabase : null;
}

export async function saveSong(input: SaveSongInput): Promise<SongActionResult> {
  const invalid = validate(input);
  if (invalid) return { ok: false, message: invalid };

  const supabase = await requireAdmin();
  if (!supabase) return { ok: false, message: "Hanya admin yang bisa mengubah lagu." };

  const { data, error } = await supabase.rpc("save_song", {
    p_id: input.id,
    p_judul: input.judul,
    p_artis: input.artis,
    p_tipe: input.tipe,
    p_bahasa: input.bahasa,
    p_key_pria: trimmedOrNull(input.keyPria) ?? null,
    p_key_wanita: trimmedOrNull(input.keyWanita) ?? null,
    p_tempo: input.tempo,
    p_time_signature: trimmedOrNull(input.timeSignature) ?? null,
    p_theme_ids: input.themeIds,
  });

  if (error) {
    console.error("saveSong", error.code, error.message);
    if (error.code === "P0002") return { ok: false, message: "Lagu ini sudah dihapus orang lain." };
    if (error.code === "23503") return { ok: false, message: "Ada tema yang sudah tidak tersedia. Muat ulang halaman lalu coba lagi." };
    return { ok: false, message: "Lagu gagal disimpan. Periksa koneksi lalu coba lagi." };
  }
  return { ok: true, id: data as number };
}

export async function deleteSong(id: number): Promise<SongActionResult> {
  if (!isPositiveInt(id)) return { ok: false, message: "Data yang dikirim tidak valid." };

  const supabase = await requireAdmin();
  if (!supabase) return { ok: false, message: "Hanya admin yang bisa menghapus lagu." };

  const { error } = await supabase.from("songs").delete().eq("id", id);
  if (error) {
    console.error("deleteSong", error.code, error.message);
    if (error.code === "23503") {
      return { ok: false, message: "Lagu ini masih dipakai dalam setlist. Hapus dulu dari setlistnya." };
    }
    return { ok: false, message: "Lagu gagal dihapus. Periksa koneksi lalu coba lagi." };
  }
  return { ok: true, id };
}
