const SHARPS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const FLATS = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const FLAT_KEYS = new Set(["F", "A#", "Bb", "D#", "Eb", "G#", "Ab", "C#", "Db"]);
const NOTE = /^([A-G])([#b]?)/;

export const ALL_KEYS = SHARPS;

export function noteIndex(note: string): number {
  const m = NOTE.exec(note);
  if (!m) return -1;
  const base = SHARPS.indexOf(m[1]);
  const shift = m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0;
  return (base + shift + 12) % 12;
}

export function semitonesBetween(from: string, to: string): number {
  const a = noteIndex(from);
  const b = noteIndex(to);
  if (a < 0 || b < 0) return 0;
  return (b - a + 12) % 12;
}

export function shiftKey(key: string, semitones: number): string {
  const i = noteIndex(key);
  if (i < 0) return key;
  const minor = key.endsWith("m") ? "m" : "";
  return SHARPS[(i + semitones + 120) % 12] + minor;
}

export function usesFlats(key: string): boolean {
  return FLAT_KEYS.has(key.replace(/m$/, ""));
}

export function noteName(index: number, useFlats: boolean): string {
  return (useFlats ? FLATS : SHARPS)[((index % 12) + 12) % 12];
}

function shiftNote(note: string, semitones: number, useFlats: boolean): string {
  const m = NOTE.exec(note);
  if (!m) return note;
  return noteName(noteIndex(m[0]) + semitones, useFlats) + note.slice(m[0].length);
}

export function transposeChord(chord: string, semitones: number, targetKey: string): string {
  if (semitones % 12 === 0) return chord;
  const useFlats = usesFlats(targetKey);
  const [main, bass] = chord.split("/");
  const shifted = shiftNote(main, semitones, useFlats);
  return bass ? `${shifted}/${shiftNote(bass, semitones, useFlats)}` : shifted;
}
