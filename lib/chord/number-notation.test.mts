import { test } from "node:test";
import assert from "node:assert/strict";
import { chordToNumber, convertNumberSheet, numberToChord } from "./number-notation.ts";
import { parseChordPro } from "./parse.ts";

test("chord angka menjadi huruf", () => {
  assert.equal(numberToChord("1", "F"), "F");
  assert.equal(numberToChord("2m", "F"), "Gm");
  assert.equal(numberToChord("4m", "F"), "Bbm");
  assert.equal(numberToChord("6#", "F"), "Eb");
  assert.equal(numberToChord("b7", "F"), "Eb");
  assert.equal(numberToChord("1/5", "F"), "F/C");
  assert.equal(numberToChord("3/5#", "F"), "A/C#");
  assert.equal(numberToChord("4/1", "F"), "Bb/F");
  assert.equal(numberToChord("5sus4", "G"), "Dsus4");
  assert.equal(numberToChord("2m7", "D"), "Em7");
  assert.equal(numberToChord("1", "Am"), "C");
  assert.equal(numberToChord("8", "C"), null);
  assert.equal(numberToChord("abc", "C"), null);
  assert.equal(numberToChord("#6#", "C"), null);
});

test("chord huruf menjadi angka", () => {
  assert.equal(chordToNumber("Gm", "F"), "2m");
  assert.equal(chordToNumber("Eb", "F"), "6#");
  assert.equal(chordToNumber("A/C#", "F"), "3/5#");
  assert.equal(chordToNumber("D/F#", "G"), "5/7");
  assert.equal(chordToNumber("Cmaj7", "C"), "1maj7");
  assert.equal(chordToNumber("N.C.", "C"), "N.C.");
});

const SGALA = `Sgala Puji Syukur
Do = F-G

Intro
|1..2m|3m..3m|4|2.5.|

Bait
|1|3m|4|1.4/1.|
|1|6m|6#|5|

Reff Variasi
|1/5|6m|6#|5..3/5#|
|6m|5m.1.|4|6#|`;

test("impor lembar not angka", () => {
  const result = convertNumberSheet(SGALA, "C");
  assert.equal(result.key, "F");
  assert.equal(result.title, "Sgala Puji Syukur");
  assert.deepEqual(result.unknown, []);
  assert.equal(
    result.body,
    `{title: Sgala Puji Syukur}
{comment: Do = F-G}

{start_of_grid: Intro}
| F . . Gm | Am . . Am | Bb | G . C . |
{end_of_grid}

{start_of_grid: Bait}
| F | Am | Bb | F . Bb/F . |
| F | Dm | Eb | C |
{end_of_grid}

{start_of_grid: Reff Variasi}
| F/C | Dm | Eb | C . . A/C# |
| Dm | Cm . F . | Bb | Eb |
{end_of_grid}
`
  );
});

test("hasil impor terbaca sebagai grid", () => {
  const sheet = parseChordPro(convertNumberSheet(SGALA, "C").body);
  const [intro, bait, reff] = sheet.sections.filter((s) => s.label);
  assert.equal(intro.type, "intro");
  assert.equal(bait.type, "verse");
  assert.equal(reff.type, "chorus");
  assert.deepEqual(intro.lines[0], {
    kind: "grid",
    bars: [["F", null, null, "Gm"], ["Am", null, null, "Am"], ["Bb"], ["G", null, "C", null]],
  });
});

test("modulasi dan token asing", () => {
  const result = convertNumberSheet("Do = C\nReff\n|1|4|\nDo = D\nReff\n|1|zz|", "G");
  assert.equal(result.key, "C");
  assert.equal(result.title, null);
  assert.deepEqual(result.unknown, ["zz"]);
  assert.match(result.body, /\| C \| F \|/);
  assert.match(result.body, /\{comment: Modulasi, Do = D\}/);
  assert.match(result.body, /\| D \| zz \|/);
});

test("tanpa baris Do memakai key cadangan", () => {
  assert.equal(convertNumberSheet("|1|5|", "G").body, "{start_of_grid}\n| G | D |\n{end_of_grid}\n");
});
