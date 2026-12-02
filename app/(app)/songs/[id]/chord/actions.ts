"use server";

import { canEditChord, requireProfile } from "@/lib/auth";
import { withKeyDirective } from "@/lib/chord/parse";
import { ALL_KEYS } from "@/lib/chord/transpose";

const MAX_SOURCE = 20000;
const MAX_NOTE = 1000;

export type SaveChordInput = {
  songId: number;
  source: string;
  catatan: string;
  key: string;
};

export type SaveChordResult = { ok: true } | { ok: false; message: string };

function isValidInput(input: unknown): input is SaveChordInput {
  if (typeof input !== "object" || input === null) return false;
  const i = input as Record<string, unknown>;
  return (
    Number.isInteger(i.songId) &&
    (i.songId as number) > 0 &&
    typeof i.source === "string" &&
    typeof i.catatan === "string" &&
    typeof i.key === "string" &&
    ALL_KEYS.includes(i.key)
  );
}

export async function saveChordSheet(input: SaveChordInput): Promise<SaveChordResult> {
  if (!isValidInput(input)) return { ok: false, message: "Data yang dikirim tidak valid. Muat ulang halaman lalu coba lagi." };
  if (!input.source.trim()) return { ok: false, message: "Isi chord masih kosong." };
  if (input.source.length > MAX_SOURCE) return { ok: false, message: "Isi chord terlalu panjang (maksimal 20.000 karakter)." };
  if (input.catatan.length > MAX_NOTE) return { ok: false, message: "Catatan teknis terlalu panjang (maksimal 1.000 karakter)." };

  const { supabase, profile } = await requireProfile();
  if (!canEditChord(profile.role)) return { ok: false, message: "Hanya admin atau pemusik yang bisa menyimpan chord." };

  const { error } = await supabase.from("chord_sheets").upsert({
    song_id: input.songId,
    isi_chordpro: withKeyDirective(input.source, input.key),
    catatan_teknis: input.catatan.trim() || null,
  });

  if (error) {
    console.error("saveChordSheet", error.code, error.message);
    return { ok: false, message: "Chord gagal disimpan. Periksa koneksi lalu coba lagi." };
  }
  return { ok: true };
}

export async function deleteChordSheet(songId: number): Promise<SaveChordResult> {
  if (!Number.isInteger(songId) || songId <= 0) {
    return { ok: false, message: "Data yang dikirim tidak valid. Muat ulang halaman lalu coba lagi." };
  }

  const { supabase, profile } = await requireProfile();
  if (!canEditChord(profile.role)) return { ok: false, message: "Hanya admin atau pemusik yang bisa menghapus chord." };

  const { error } = await supabase.from("chord_sheets").delete().eq("song_id", songId);
  if (error) {
    console.error("deleteChordSheet", error.code, error.message);
    return { ok: false, message: "Chord gagal dihapus. Periksa koneksi lalu coba lagi." };
  }
  return { ok: true };
}
