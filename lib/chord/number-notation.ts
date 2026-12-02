import { ALL_KEYS, noteIndex, noteName, usesFlats } from "./transpose.ts";

// Not angka: 1 = Do. Tanda # atau b di depan atau belakang angka menaikkan atau
// menurunkan setengah nada, misalnya 6# pada Do = F berarti Eb.
const MAJOR_STEPS = [0, 2, 4, 5, 7, 9, 11];
const DEGREE_NAMES = ["1", "1#", "2", "2#", "3", "4", "4#", "5", "5#", "6", "6#", "7"];

const NUMBER_CHORD = /^([#b])?([1-7])([#b])?(.*?)(?:\/([#b])?([1-7])([#b])?)?$/;
const QUALITY = /^(?:maj|min|dim|aug|sus|add|m|M|[0-9]|[#b+\-°ø()])*$/;
const LETTER_CHORD = /^([A-G][#b]?)(.*?)(?:\/([A-G][#b]?))?$/;
const KEY_LINE = /^do\s*=\s*([A-Ga-g][#b]?)(?:\s*[-–/]\s*([A-Ga-g][#b]?))?\s*$/i;
const SECTION_WORD = /^(intro|bait|verse|ayat|reff?|chorus|pre ?chorus|bridge|interlude|outro|ending|coda|tag)\b/i;
const PASS_THROUGH = new Set(["%", "x", "N.C."]);

/** Indeks nada Do. Untuk key minor (misalnya Am) Do-nya adalah relatif mayornya (C). */
function doIndex(key: string): number {
  const i = noteIndex(key);
  if (i < 0) return 0;
  return key.endsWith("m") ? (i + 3) % 12 : i;
}

/** Nama nada Do untuk sebuah key, misalnya "C" untuk Am. */
export function doKey(key: string): string {
  return ALL_KEYS[doIndex(key)];
}

function accidentalShift(prefix?: string, suffix?: string): number | null {
  if (prefix && suffix) return null;
  const sign = prefix ?? suffix;
  return sign === "#" ? 1 : sign === "b" ? -1 : 0;
}

function degreeIndex(key: string, degree: string, prefix?: string, suffix?: string): number | null {
  const shift = accidentalShift(prefix, suffix);
  if (shift === null) return null;
  return doIndex(key) + MAJOR_STEPS[Number(degree) - 1] + shift;
}

/** Ubah satu chord angka (misalnya "2m", "6#", "3/5#") menjadi chord huruf pada Do tertentu. */
export function numberToChord(token: string, key: string): string | null {
  const m = NUMBER_CHORD.exec(token);
  if (!m || !QUALITY.test(m[4])) return null;

  const root = degreeIndex(key, m[2], m[1], m[3]);
  if (root === null) return null;
  const flats = usesFlats(key);
  const chord = noteName(root, flats) + m[4];
  if (!m[6]) return chord;

  const bass = degreeIndex(key, m[6], m[5], m[7]);
  if (bass === null) return null;
  const bassSign = m[5] ?? m[7];
  const bassFlats = bassSign === "#" ? false : bassSign === "b" ? true : flats;
  return `${chord}/${noteName(bass, bassFlats)}`;
}

/** Kebalikan numberToChord: chord huruf menjadi not angka relatif terhadap key. */
export function chordToNumber(chord: string, key: string): string {
  const m = LETTER_CHORD.exec(chord);
  if (!m) return chord;
  const base = doIndex(key);
  const degree = (i: number) => DEGREE_NAMES[(i - base + 12) % 12];
  const main = degree(noteIndex(m[1])) + m[2];
  return m[3] ? `${main}/${degree(noteIndex(m[3]))}` : main;
}

function normalizeKey(raw: string): string {
  const key = raw[0].toUpperCase() + raw.slice(1);
  return ALL_KEYS[noteIndex(key)] ?? "C";
}

function convertBarLine(line: string, key: string, unknown: Set<string>): string {
  const bars = line
    .split("|")
    .map((bar) => bar.replace(/^:|:$/g, "").trim())
    .filter(Boolean)
    .map((bar) =>
      (bar.match(/\.|[^.\s]+/g) ?? [])
        .map((token) => {
          if (token === "." || PASS_THROUGH.has(token)) return token;
          const chord = numberToChord(token, key);
          if (chord === null) unknown.add(token);
          return chord ?? token;
        })
        .join(" ")
    );
  return `| ${bars.join(" | ")} |`;
}

export type NumberSheetResult = {
  /** Isi ChordPro tanpa directive {key}; key dikembalikan terpisah. */
  body: string;
  key: string;
  title: string | null;
  /** Token yang tidak dikenali dan dibiarkan apa adanya. */
  unknown: string[];
};

/**
 * Ubah lembar not angka (format bar "|1..2m|3m..3m|") menjadi ChordPro grid.
 * Baris "Do = F" menentukan key, baris tanpa "|" menjadi nama bagian (Intro, Bait, Reff).
 * Baris "Do = ..." berikutnya dianggap modulasi untuk bagian sesudahnya.
 */
export function convertNumberSheet(text: string, fallbackKey: string): NumberSheetResult {
  const out: string[] = [];
  const unknown = new Set<string>();
  let key: string | null = null;
  let current = fallbackKey;
  let title: string | null = null;
  let started = false;
  let inGrid = false;

  const closeGrid = () => {
    if (!inGrid) return;
    out.push("{end_of_grid}", "");
    inGrid = false;
  };
  const openGrid = (label: string | null) => {
    closeGrid();
    out.push(label ? `{start_of_grid: ${label}}` : "{start_of_grid}");
    inGrid = true;
  };

  for (const raw of text.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trim();
    if (!line) continue;

    const keyMatch = KEY_LINE.exec(line);
    if (keyMatch) {
      const next = normalizeKey(keyMatch[1]);
      if (key === null) {
        key = next;
        if (keyMatch[2]) out.push(`{comment: ${line}}`, "");
      } else {
        closeGrid();
        out.push(`{comment: Modulasi, Do = ${next}}`, "");
      }
      current = next;
      continue;
    }

    if (line.includes("|")) {
      if (!inGrid) openGrid(null);
      out.push(convertBarLine(line, current, unknown));
      started = true;
      continue;
    }

    if (!started && key === null && title === null && !SECTION_WORD.test(line)) {
      title = line;
      continue;
    }

    openGrid(line);
    started = true;
  }
  closeGrid();

  const header = title ? [`{title: ${title}}`] : [];
  return {
    body: [...header, ...out].join("\n").trim() + "\n",
    key: key ?? fallbackKey,
    title,
    unknown: [...unknown],
  };
}
