import type { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "@/lib/supabase/env";
import type { Album, AlbumDetail, AlbumTrack } from "@/lib/types";

export const ALBUM_COVER_BUCKET = "album-covers";

/** Nama file cover yang sah: uuid dengan ekstensi gambar. Sama dengan check di database. */
export const COVER_PATH = /^[0-9a-f-]{36}\.(webp|jpg|png)$/;

export function coverUrl(path: string | null): string | null {
  return path ? `${SUPABASE_URL}/storage/v1/object/public/${ALBUM_COVER_BUCKET}/${path}` : null;
}

const ALBUM_COLUMNS = "id, nama, artis, tahun, cover_path";

type AlbumRow = Omit<Album, "jumlah_lagu"> & { album_songs: { count: number }[] };

export async function listAlbums(supabase: SupabaseClient, limit?: number) {
  let query = supabase
    .from("albums")
    .select(`${ALBUM_COLUMNS}, album_songs(count)`)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false });
  if (limit) query = query.limit(limit);

  const { data, error } = await query.overrideTypes<AlbumRow[], { merge: false }>();
  if (error) console.error("listAlbums", error.code, error.message);
  const albums: Album[] = (data ?? []).map(({ album_songs, ...album }) => ({
    ...album,
    jumlah_lagu: album_songs[0]?.count ?? 0,
  }));
  return { albums, failed: Boolean(error) };
}

type TrackSong = Omit<AlbumTrack, "urutan">;
type DetailRow = Omit<AlbumDetail, "tracks"> & {
  album_songs: { urutan: number; songs: TrackSong | TrackSong[] | null }[];
};

export async function getAlbum(supabase: SupabaseClient, id: number) {
  const { data, error } = await supabase
    .from("albums")
    .select(`${ALBUM_COLUMNS}, album_songs(urutan, songs(id, judul, artis, key_pria, key_wanita))`)
    .eq("id", id)
    .maybeSingle()
    .overrideTypes<DetailRow | null, { merge: false }>();
  if (error) console.error("getAlbum", error.code, error.message);
  if (!data) return { album: null, failed: Boolean(error) };

  const { album_songs, ...album } = data;
  const tracks = album_songs
    .map(({ urutan, songs }) => {
      const song = Array.isArray(songs) ? songs[0] : songs;
      return song ? { ...song, urutan } : null;
    })
    .filter((t): t is AlbumTrack => t !== null)
    .sort((a, b) => a.urutan - b.urutan);
  return { album: { ...album, tracks } as AlbumDetail, failed: false };
}

export type SongAlbum = { id: number; nama: string; cover_path: string | null };

type SongAlbumRow = { albums: SongAlbum | SongAlbum[] | null };

export async function listAlbumsForSong(supabase: SupabaseClient, songId: number) {
  const { data, error } = await supabase
    .from("album_songs")
    .select("albums(id, nama, cover_path)")
    .eq("song_id", songId)
    .overrideTypes<SongAlbumRow[], { merge: false }>();
  if (error) console.error("listAlbumsForSong", error.code, error.message);
  return (data ?? [])
    .flatMap(({ albums }) => (Array.isArray(albums) ? albums : albums ? [albums] : []))
    .sort((a, b) => a.nama.localeCompare(b.nama, "id"));
}
