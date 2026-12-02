import { test } from "node:test";
import assert from "node:assert/strict";
import { computeSongStats } from "./song-stats.ts";
import type { Song } from "./types.ts";

function song(patch: Partial<Song>): Song {
  return {
    id: 1,
    judul: "Lagu",
    artis: null,
    tipe: "Worship",
    bahasa: "Indonesia",
    key_pria: "G",
    key_wanita: "G",
    tempo: null,
    time_signature: null,
    tema: [],
    punya_chord: false,
    ...patch,
  };
}

test("statistik beranda", () => {
  const stats = computeSongStats([
    song({ tema: ["Pujian", "Bersyukur"], punya_chord: true, key_pria: "G" }),
    song({ tipe: "Praise", tema: ["Pujian"], key_pria: "Bb" }),
    song({ tipe: "Praise", tema: ["Kasih"], key_pria: "A#" }),
    song({ key_pria: null }),
  ]);

  assert.deepEqual([stats.total, stats.withChord], [4, 1]);
  assert.deepEqual(stats.themes, [
    { name: "Pujian", count: 2 },
    { name: "Bersyukur", count: 1 },
    { name: "Kasih", count: 1 },
  ]);
});

test("statistik kosong", () => {
  const stats = computeSongStats([]);
  assert.deepEqual([stats.total, stats.withChord, stats.themes.length], [0, 0, 0]);
});
