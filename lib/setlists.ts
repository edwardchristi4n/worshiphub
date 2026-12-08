import type { SupabaseClient } from "@supabase/supabase-js";
import type { ProfileOption, Setlist, SetlistDetail, SetlistItem } from "@/lib/types";

type ItemSong = SetlistItem["song"];

type SetlistRow = Omit<Setlist, "jumlah_lagu"> & { setlist_items: { count: number }[] };

type CollaboratorRow = {
  profile_id: string;
  profiles: ProfileOption | ProfileOption[] | null;
};

type DetailRow = Omit<SetlistDetail, "items" | "collaborators"> & {
  profiles: ProfileOption | ProfileOption[] | null;
  setlist_collaborators: CollaboratorRow[] | null;
};

type ItemRow = Omit<SetlistItem, "song"> & { songs: ItemSong | ItemSong[] | null };

export async function listSetlists(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("setlists")
    .select("id, nama_ibadah, tanggal, catatan, setlist_items(count)")
    .order("tanggal", { ascending: false })
    .order("created_at", { ascending: false })
    .overrideTypes<SetlistRow[], { merge: false }>();
  if (error) console.error("listSetlists", error.code, error.message);
  const setlists: Setlist[] = (data ?? []).map(({ setlist_items, ...setlist }) => ({
    ...setlist,
    jumlah_lagu: setlist_items[0]?.count ?? 0,
  }));
  return { setlists, failed: Boolean(error) };
}

export async function getSetlist(supabase: SupabaseClient, id: string) {
  const [listRes, itemsRes] = await Promise.all([
    supabase
      .from("setlists")
      .select(
        "id, nama_ibadah, tanggal, catatan, created_by, " +
          "profiles!setlists_created_by_fkey(id, nama, role), " +
          "setlist_collaborators(profile_id, profiles!setlist_collaborators_profile_id_fkey(id, nama, role))"
      )
      .eq("id", id)
      .maybeSingle()
      .overrideTypes<DetailRow, { merge: false }>(),
    supabase
      .from("setlist_items")
      .select("id, urutan, key, catatan, youtube_url, aransemen, songs(id, judul, artis, key_pria, key_wanita)")
      .eq("setlist_id", id)
      .order("urutan")
      .overrideTypes<ItemRow[], { merge: false }>(),
  ]);
  if (listRes.error) console.error("getSetlist", listRes.error.code, listRes.error.message);
  if (itemsRes.error) console.error("getSetlistItems", itemsRes.error.code, itemsRes.error.message);
  const failed = Boolean(listRes.error || itemsRes.error);
  if (!listRes.data) return { setlist: null, failed };

  const items: SetlistItem[] = (itemsRes.data ?? [])
    .map(({ songs, ...item }) => {
      const song = Array.isArray(songs) ? songs[0] : songs;
      return song ? { ...item, song } : null;
    })
    .filter((i): i is SetlistItem => i !== null);

  const chordFlags = await listChordFlags(supabase, items.map((i) => i.song.id));
  const { profiles: creatorEmbed, setlist_collaborators: collaboratorRows, ...setlistFields } = listRes.data;
  const creator = unwrapProfile(creatorEmbed);
  const collaborators: ProfileOption[] = (collaboratorRows ?? [])
    .map((row) => unwrapProfile(row.profiles))
    .filter((p): p is ProfileOption => p !== null);

  const setlist: SetlistDetail = {
    ...setlistFields,
    creator,
    collaborators: dedupeProfiles(collaborators, creator),
    items: items.map((item) => ({ ...item, song: { ...item.song, punya_chord: chordFlags.has(item.song.id) } })),
  };
  return { setlist, failed: false };
}

/** Daftar semua profil tim, untuk memilih orang yang diundang ke setlist. */
export async function listProfileOptions(supabase: SupabaseClient) {
  const { data, error } = await supabase.from("profiles").select("id, nama, role").order("nama");
  if (error) console.error("listProfileOptions", error.code, error.message);
  return { profiles: (data ?? []) as ProfileOption[], failed: Boolean(error) };
}

function unwrapProfile(value: ProfileOption | ProfileOption[] | null | undefined): ProfileOption | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

/** Buang kembaran: pembuat setlist bisa juga tercatat sebagai anggota (backfill lama). */
function dedupeProfiles(members: ProfileOption[], creator: ProfileOption | null): ProfileOption[] {
  const seen = new Set<string>();
  if (creator) seen.add(creator.id);
  return members.filter((member) => {
    if (seen.has(member.id)) return false;
    seen.add(member.id);
    return true;
  });
}

/** Kumpulan id lagu yang sudah punya chord, untuk penanda di daftar setlist. */
async function listChordFlags(supabase: SupabaseClient, songIds: number[]) {
  if (songIds.length === 0) return new Set<number>();
  const { data, error } = await supabase.from("songs_view").select("id, punya_chord").in("id", songIds);
  if (error) console.error("listChordFlags", error.code, error.message);
  return new Set((data ?? []).filter((row) => row.punya_chord).map((row) => row.id));
}
