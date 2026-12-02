import type { Song } from "./types.ts";

export type CountItem = { name: string; count: number };

export type SongStats = {
  total: number;
  withChord: number;
  themes: CountItem[];
};

function countBy(values: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  return counts;
}

export function computeSongStats(songs: Song[]): SongStats {
  const themeCounts = countBy(songs.flatMap((s) => s.tema));

  return {
    total: songs.length,
    withChord: songs.filter((s) => s.punya_chord).length,
    themes: Array.from(themeCounts, ([name, count]) => ({ name, count })).sort(
      (a, b) => b.count - a.count || a.name.localeCompare(b.name, "id")
    ),
  };
}
