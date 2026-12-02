import type { Song } from "./types.ts";

export const SEMUA = "Semua";
export const OTHER_LETTER = "#";
export const LETTERS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", OTHER_LETTER];

const TIPE = new Set(["Worship", "Praise"]);
const BAHASA = new Set(["Indonesia", "Inggris"]);
const MAX_QUERY = 100;
const MAX_TEMA = 50;

export type SongFilterState = {
  query: string;
  tipe: string;
  tema: string;
  bahasa: string;
  huruf: string;
  chordOnly: boolean;
};

export const EMPTY_FILTER: SongFilterState = {
  query: "",
  tipe: SEMUA,
  tema: SEMUA,
  bahasa: SEMUA,
  huruf: SEMUA,
  chordOnly: false,
};

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

export function parseFilterParams(params: RawParams): SongFilterState {
  const tipe = first(params.tipe);
  const bahasa = first(params.bahasa);
  const tema = first(params.tema);
  const huruf = first(params.huruf).toUpperCase();
  return {
    query: first(params.q).slice(0, MAX_QUERY),
    tipe: TIPE.has(tipe) ? tipe : SEMUA,
    bahasa: BAHASA.has(bahasa) ? bahasa : SEMUA,
    tema: tema && tema.length <= MAX_TEMA ? tema : SEMUA,
    huruf: LETTERS.includes(huruf) ? huruf : SEMUA,
    chordOnly: first(params.chord) === "ada",
  };
}

export function normalizeText(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9 ]/g, "");
}

export function letterOf(judul: string) {
  const first = judul.trim().charAt(0).toUpperCase();
  return /[A-Z]/.test(first) ? first : OTHER_LETTER;
}

export function matchesExceptLetter(song: Song, f: SongFilterState) {
  if (f.tipe !== SEMUA && song.tipe !== f.tipe) return false;
  if (f.bahasa !== SEMUA && song.bahasa !== f.bahasa) return false;
  if (f.tema !== SEMUA && !song.tema.includes(f.tema)) return false;
  if (f.chordOnly && !song.punya_chord) return false;
  const q = normalizeText(f.query.trim());
  return !q || normalizeText(`${song.judul} ${song.artis ?? ""}`).includes(q);
}

export function isFiltered(f: SongFilterState) {
  return (
    f.query !== "" ||
    f.tipe !== SEMUA ||
    f.tema !== SEMUA ||
    f.bahasa !== SEMUA ||
    f.huruf !== SEMUA ||
    f.chordOnly
  );
}

export function groupByLetter(songs: Song[]) {
  const groups = new Map<string, Song[]>();
  for (const song of songs) {
    const key = letterOf(song.judul);
    groups.set(key, [...(groups.get(key) ?? []), song]);
  }
  return Array.from(groups, ([huruf, items]) => ({ huruf, items }));
}
