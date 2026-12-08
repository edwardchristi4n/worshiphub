export type Role = "admin" | "wl" | "pemusik";

export type Profile = {
  id: string;
  nama: string;
  role: Role;
};

export type Song = {
  id: number;
  judul: string;
  artis: string | null;
  tipe: "Worship" | "Praise";
  bahasa: "Indonesia" | "Inggris";
  key_pria: string | null;
  key_wanita: string | null;
  tempo: number | null;
  time_signature: string | null;
  tema: string[];
  punya_chord: boolean;
};

export type ChordSheet = {
  song_id: number;
  isi_chordpro: string;
  catatan_teknis: string | null;
  updated_at: string;
};

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Admin",
  wl: "Worship Leader",
  pemusik: "Pemusik",
};

export type Album = {
  id: number;
  nama: string;
  artis: string | null;
  tahun: number | null;
  cover_path: string | null;
  jumlah_lagu: number;
};

export type AlbumTrack = Pick<Song, "id" | "judul" | "artis" | "key_pria" | "key_wanita"> & { urutan: number };

export type AlbumDetail = Omit<Album, "jumlah_lagu"> & { tracks: AlbumTrack[] };

export type SongOption = Pick<Song, "id" | "judul" | "artis">;

export type Theme = { id: number; nama: string };

/** Data lagu untuk mengisi form admin, termasuk tema yang sudah terpasang. */
export type SongForEdit = {
  id: number;
  judul: string;
  artis: string | null;
  tipe: Song["tipe"];
  bahasa: Song["bahasa"];
  key_pria: string | null;
  key_wanita: string | null;
  tempo: number | null;
  time_signature: string | null;
  tema_ids: number[];
};

export type Setlist = {
  id: string;
  nama_ibadah: string;
  tanggal: string;
  catatan: string | null;
  jumlah_lagu: number;
};

/** Profil singkat untuk daftar anggota dan undangan setlist. */
export type ProfileOption = {
  id: string;
  nama: string;
  role: Role;
};

export type SetlistItem = {
  id: string;
  urutan: number;
  key: string | null;
  catatan: string | null;
  youtube_url: string | null;
  aransemen: string | null;
  song: Pick<Song, "id" | "judul" | "artis" | "key_pria" | "key_wanita" | "punya_chord">;
};

export type SetlistDetail = Omit<Setlist, "jumlah_lagu"> & {
  items: SetlistItem[];
  created_by: string | null;
  creator: ProfileOption | null;
  collaborators: ProfileOption[];
};
