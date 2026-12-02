import { test } from "node:test";
import assert from "node:assert/strict";
import { parseChordPro, withKeyDirective } from "./parse.ts";
import { semitonesBetween, shiftKey, transposeChord } from "./transpose.ts";

test("transpose chord", () => {
  assert.equal(transposeChord("G", 2, "A"), "A");
  assert.equal(transposeChord("Em7", 2, "A"), "F#m7");
  assert.equal(transposeChord("D/F#", 2, "A"), "E/G#");
  assert.equal(transposeChord("F", 5, "F"), "Bb");
  assert.equal(transposeChord("Bb", 2, "C"), "C");
  assert.equal(transposeChord("Csus4", 7, "G"), "Gsus4");
  assert.equal(transposeChord("Am", 0, "C"), "Am");
});

test("jarak dan pergeseran key", () => {
  assert.equal(semitonesBetween("G", "F"), 10);
  assert.equal(semitonesBetween("A#", "C"), 2);
  assert.equal(shiftKey("G", -1), "F#");
  assert.equal(shiftKey("Am", 3), "Cm");
});

test("parse ChordPro", () => {
  const sheet = parseChordPro(`{key: G}
{start_of_verse: Verse 1}
[G]Tuhan [D/F#]Kau gembala[Em]ku

[C]Ku tak ke[D]kurangan
{end_of_verse}
{soc}
[G]Haleluya
{c: Ulangi 2x}
{eoc}
Tanpa chord`);

  assert.equal(sheet.key, "G");
  assert.equal(sheet.sections.length, 3);
  assert.equal(sheet.sections[0].label, "Verse 1");
  assert.deepEqual([sheet.sections[1].type, sheet.sections[1].label], ["chorus", "Chorus"]);
  assert.deepEqual(sheet.sections[0].lines[0], {
    kind: "lyrics",
    segments: [
      { chord: "G", lyric: "Tuhan " },
      { chord: "D/F#", lyric: "Kau gembala" },
      { chord: "Em", lyric: "ku" },
    ],
  });
  assert.deepEqual(sheet.sections[0].lines.map((l) => l.kind), ["lyrics", "blank", "lyrics"]);
  assert.deepEqual(sheet.sections[1].lines[1], { kind: "comment", text: "Ulangi 2x" });
  assert.deepEqual(sheet.sections[2].lines[0], { kind: "lyrics", segments: [{ chord: null, lyric: "Tanpa chord" }] });
});

test("kasus tepi", () => {
  assert.deepEqual(parseChordPro("Amin[C]").sections[0].lines[0], {
    kind: "lyrics",
    segments: [
      { chord: null, lyric: "Amin" },
      { chord: "C", lyric: "" },
    ],
  });
  assert.equal(parseChordPro("{key: D}\r\n[D]A\r\n").key, "D");
  assert.equal(parseChordPro("").sections.length, 0);
  assert.equal(withKeyDirective("{key: C}\n[C]A", "G"), "{key: G}\n[C]A");
  assert.equal(withKeyDirective("[C]A", "C"), "{key: C}\n[C]A");
});
