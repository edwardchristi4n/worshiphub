import { test } from "node:test";
import assert from "node:assert/strict";
import {
  EMPTY_FILTER,
  SEMUA,
  groupByLetter,
  isFiltered,
  letterOf,
  matchesExceptLetter,
  parseFilterParams,
} from "./song-filter.ts";
import type { Song } from "./types.ts";

function song(patch: Partial<Song>): Song {
  return {
    id: 1,
    judul: "Alat Kemuliaan",
    artis: "NDC Worship",
    tipe: "Worship",
    bahasa: "Indonesia",
    key_pria: "A",
    key_wanita: "A",
    tempo: null,
    time_signature: null,
    tema: ["Berserah"],
    punya_chord: false,
    ...patch,
  };
}

test("membaca parameter URL dengan aman", () => {
  assert.deepEqual(parseFilterParams({}), EMPTY_FILTER);
  assert.deepEqual(parseFilterParams({ q: " yesus ", tipe: "Praise", huruf: "b", chord: "ada", tema: "Pujian" }), {
    query: "yesus",
    tipe: "Praise",
    bahasa: SEMUA,
    tema: "Pujian",
    huruf: "B",
    chordOnly: true,
  });
  const invalid = parseFilterParams({ tipe: "Rock", bahasa: "Jawa", huruf: "AB", chord: "ya" });
  assert.deepEqual([invalid.tipe, invalid.bahasa, invalid.huruf, invalid.chordOnly], [SEMUA, SEMUA, SEMUA, false]);
  assert.equal(parseFilterParams({ q: "x".repeat(500) }).query.length, 100);
  assert.equal(parseFilterParams({ tema: "x".repeat(60) }).tema, SEMUA);
  assert.equal(parseFilterParams({ tipe: ["Worship", "Praise"] }).tipe, "Worship");
});

test("huruf awal judul", () => {
  assert.equal(letterOf("alat kemuliaan"), "A");
  assert.equal(letterOf("  Yesus"), "Y");
  assert.equal(letterOf("10.000 Reasons"), "#");
  assert.equal(letterOf("'Ku Mau"), "#");
});

test("filter selain huruf", () => {
  const s = song({ judul: "Tuhan Yesus Baik", artis: "Welyar Kauntu", tipe: "Praise", punya_chord: true });
  assert.equal(matchesExceptLetter(s, EMPTY_FILTER), true);
  assert.equal(matchesExceptLetter(s, { ...EMPTY_FILTER, query: "welyar" }), true);
  assert.equal(matchesExceptLetter(s, { ...EMPTY_FILTER, query: "TUHAN yesus" }), true);
  assert.equal(matchesExceptLetter(s, { ...EMPTY_FILTER, tipe: "Worship" }), false);
  assert.equal(matchesExceptLetter(s, { ...EMPTY_FILTER, tema: "Kasih" }), false);
  assert.equal(matchesExceptLetter(song({}), { ...EMPTY_FILTER, chordOnly: true }), false);
});

test("pengelompokan dan status filter", () => {
  const groups = groupByLetter([song({ id: 1, judul: "Allah" }), song({ id: 2, judul: "Amin" }), song({ id: 3, judul: "Bapa" })]);
  assert.deepEqual(groups.map((g) => [g.huruf, g.items.length]), [["A", 2], ["B", 1]]);
  assert.equal(isFiltered(EMPTY_FILTER), false);
  assert.equal(isFiltered({ ...EMPTY_FILTER, huruf: "C" }), true);
});
