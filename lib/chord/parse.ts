export type Segment = { chord: string | null; lyric: string };

/** Satu baris grid: daftar bar, tiap bar berisi chord atau null untuk ketukan lanjutan ("."). */
export type GridBar = (string | null)[];

export type SheetLine =
  | { kind: "lyrics"; segments: Segment[] }
  | { kind: "grid"; bars: GridBar[] }
  | { kind: "comment"; text: string }
  | { kind: "blank" };

export type SectionType = "verse" | "chorus" | "bridge" | "intro" | "other";

export type Section = { type: SectionType; label: string | null; lines: SheetLine[] };

export type ParsedSheet = { key: string | null; sections: Section[] };

const DIRECTIVE = /^\{\s*([a-z_]+)\s*(?::\s*(.*?))?\s*\}$/i;
const CHORD_TOKEN = /\[([^\]]*)\]/g;

const START: Record<string, SectionType> = {
  start_of_verse: "verse",
  sov: "verse",
  start_of_chorus: "chorus",
  soc: "chorus",
  start_of_bridge: "bridge",
  sob: "bridge",
  start_of_intro: "intro",
  start_of_part: "other",
};

const GRID_START = new Set(["start_of_grid", "sog"]);

const LABEL_TYPE: [RegExp, SectionType][] = [
  [/^(intro|interlude|outro|ending|coda)\b/i, "intro"],
  [/^(reff?|chorus)\b/i, "chorus"],
  [/^(bait|verse|ayat)\b/i, "verse"],
  [/^bridge\b/i, "bridge"],
];

function typeFromLabel(label: string | null): SectionType {
  return LABEL_TYPE.find(([pattern]) => label && pattern.test(label))?.[1] ?? "other";
}

const DEFAULT_LABEL: Record<SectionType, string | null> = {
  verse: null,
  chorus: "Chorus",
  bridge: "Bridge",
  intro: "Intro",
  other: null,
};

function parseLyricLine(line: string): SheetLine {
  const segments: Segment[] = [];
  let last = 0;
  let pending: string | null = null;
  for (const m of line.matchAll(CHORD_TOKEN)) {
    const lyric = line.slice(last, m.index);
    if (pending !== null || lyric) segments.push({ chord: pending, lyric });
    pending = m[1].trim() || null;
    last = (m.index ?? 0) + m[0].length;
  }
  const tail = line.slice(last);
  if (pending !== null || tail) segments.push({ chord: pending, lyric: tail });
  return { kind: "lyrics", segments };
}

function parseGridLine(line: string): SheetLine {
  const start = line.indexOf("|");
  const end = line.lastIndexOf("|");
  const body = end > start ? line.slice(start + 1, end) : line.slice(start + 1);
  const bars = body
    .split("|")
    .map((bar) => bar.replace(/^:|:$/g, "").trim())
    .filter(Boolean)
    .map((bar) => bar.split(/\s+/).map((cell) => (cell === "." ? null : cell)));
  return { kind: "grid", bars };
}

export function parseChordPro(source: string): ParsedSheet {
  let key: string | null = null;
  const sections: Section[] = [];
  let current: Section = { type: "other", label: null, lines: [] };
  let inGrid = false;

  const close = () => {
    while (current.lines.at(-1)?.kind === "blank") current.lines.pop();
    if (current.lines.length) sections.push(current);
  };

  for (const raw of source.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trimEnd();
    const directive = DIRECTIVE.exec(line.trim());

    if (directive) {
      const name = directive[1].toLowerCase();
      const value = directive[2]?.trim() || null;
      if (name === "key") key = value;
      else if (GRID_START.has(name)) {
        close();
        current = { type: typeFromLabel(value), label: value, lines: [] };
        inGrid = true;
      } else if (name in START) {
        close();
        const type = START[name];
        current = { type, label: value ?? DEFAULT_LABEL[type], lines: [] };
      } else if (name.startsWith("end_of_") || ["eoc", "eov", "eob", "eog"].includes(name)) {
        close();
        inGrid = false;
        current = { type: "other", label: null, lines: [] };
      } else if (["comment", "c", "comment_italic", "ci"].includes(name) && value) {
        current.lines.push({ kind: "comment", text: value });
      }
      continue;
    }

    if (!line.trim()) {
      if (current.lines.length && current.lines.at(-1)?.kind !== "blank") current.lines.push({ kind: "blank" });
      continue;
    }

    current.lines.push(inGrid && line.includes("|") ? parseGridLine(line) : parseLyricLine(line));
  }

  close();
  return { key, sections };
}

export function withKeyDirective(source: string, key: string): string {
  const body = source
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .filter((l) => !/^\{\s*key\s*:/i.test(l.trim()))
    .join("\n")
    .replace(/^\n+/, "");
  return `{key: ${key}}\n${body}`;
}
