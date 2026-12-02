import type { SupabaseClient } from "@supabase/supabase-js";
import type { ChordSheet, Song, SongForEdit, SongOption, Theme } from "@/lib/types";

const SONG_COLUMNS =
  "id, judul, artis, tipe, bahasa, key_pria, key_wanita, tempo, time_signature, tema, punya_chord";

export async function listSongs(supabase: SupabaseClient) {
  const { data, error } = await supabase.from("songs_view").select(SONG_COLUMNS).order("judul");
  if (error) console.error("listSongs", error.code, error.message);
  return { songs: (data ?? []) as Song[], failed: Boolean(error) };
}

type RecentSong = { judul: string; artis: string | null; key_pria: string | null };

export type RecentChord = { songId: number; updatedAt: string; song: RecentSong };

type RecentChordRow = { song_id: number; updated_at: string; songs: RecentSong | RecentSong[] | null };

function toRecentChord(row: RecentChordRow): RecentChord | null {
  const song = Array.isArray(row.songs) ? row.songs[0] : row.songs;
  return song ? { songId: row.song_id, updatedAt: row.updated_at, song } : null;
}

export async function listRecentChords(supabase: SupabaseClient, limit = 5) {
  const { data, error } = await supabase
    .from("chord_sheets")
    .select("song_id, updated_at, songs(judul, artis, key_pria)")
    .neq("isi_chordpro", "")
    .order("updated_at", { ascending: false })
    .limit(limit)
    .overrideTypes<RecentChordRow[], { merge: false }>();
  if (error) console.error("listRecentChords", error.code, error.message);
  const recent = (data ?? []).map(toRecentChord).filter((r): r is RecentChord => r !== null);
  return { recent, failed: Boolean(error) };
}

export type NewSong = Pick<Song, "id" | "judul" | "artis" | "key_pria"> & { created_at: string };

export async function listNewSongs(supabase: SupabaseClient, limit = 5) {
  const { data, error } = await supabase
    .from("songs")
    .select("id, judul, artis, key_pria, created_at")
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(limit);
  if (error) console.error("listNewSongs", error.code, error.message);
  return { songs: (data ?? []) as NewSong[], failed: Boolean(error) };
}

export async function listSongOptions(supabase: SupabaseClient) {
  const { data, error } = await supabase.from("songs").select("id, judul, artis").order("judul");
  if (error) console.error("listSongOptions", error.code, error.message);
  return { options: (data ?? []) as SongOption[], failed: Boolean(error) };
}

export async function listThemes(supabase: SupabaseClient) {
  const { data, error } = await supabase.from("themes").select("id, nama").order("nama");
  if (error) console.error("listThemes", error.code, error.message);
  return { themes: (data ?? []) as Theme[], failed: Boolean(error) };
}

type EditRow = {
  song_themes: { theme_id: number }[];
} & Pick<SongForEdit, "id" | "judul" | "artis" | "tipe" | "bahasa" | "key_pria" | "key_wanita" | "tempo" | "time_signature">;

/** Ambil satu lagu untuk form admin: kolom lagu plus id tema yang terpasang. */
export async function getSongForEdit(supabase: SupabaseClient, id: number) {
  const { data, error } = await supabase
    .from("songs")
    .select("id, judul, artis, tipe, bahasa, key_pria, key_wanita, tempo, time_signature, song_themes(theme_id)")
    .eq("id", id)
    .maybeSingle()
    .overrideTypes<EditRow | null, { merge: false }>();
  if (error) console.error("getSongForEdit", error.code, error.message);
  if (!data) return { song: null, failed: Boolean(error) };
  const { song_themes, ...song } = data;
  return { song: { ...song, tema_ids: song_themes.map((t) => t.theme_id) }, failed: false };
}

export async function getSongWithSheet(supabase: SupabaseClient, id: number) {
  const [songRes, sheetRes] = await Promise.all([
    supabase.from("songs_view").select(SONG_COLUMNS).eq("id", id).maybeSingle(),
    supabase
      .from("chord_sheets")
      .select("song_id, isi_chordpro, catatan_teknis, updated_at")
      .eq("song_id", id)
      .maybeSingle(),
  ]);
  if (songRes.error) console.error("getSong", songRes.error.code, songRes.error.message);
  if (sheetRes.error) console.error("getChordSheet", sheetRes.error.code, sheetRes.error.message);
  return {
    song: songRes.data as Song | null,
    sheet: sheetRes.data as ChordSheet | null,
    failed: Boolean(songRes.error || sheetRes.error),
  };
}
