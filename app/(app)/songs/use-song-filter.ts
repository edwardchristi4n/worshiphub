"use client";

import { useDeferredValue, useMemo, useState } from "react";
import {
  EMPTY_FILTER,
  SEMUA,
  type SongFilterState,
  groupByLetter,
  isFiltered,
  letterOf,
  matchesExceptLetter,
} from "@/lib/song-filter";
import type { Song } from "@/lib/types";

export function useSongFilter(songs: Song[], initial: SongFilterState) {
  const [filter, setFilter] = useState<SongFilterState>(initial);
  const query = useDeferredValue(filter.query);

  const temaOptions = useMemo(
    () => Array.from(new Set(songs.flatMap((s) => s.tema))).sort((a, b) => a.localeCompare(b, "id")),
    [songs]
  );

  const beforeLetter = useMemo(
    () => songs.filter((s) => matchesExceptLetter(s, { ...filter, query })),
    [songs, filter, query]
  );

  const availableLetters = useMemo(() => new Set(beforeLetter.map((s) => letterOf(s.judul))), [beforeLetter]);

  const results = useMemo(
    () => (filter.huruf === SEMUA ? beforeLetter : beforeLetter.filter((s) => letterOf(s.judul) === filter.huruf)),
    [beforeLetter, filter.huruf]
  );

  const groups = useMemo(() => groupByLetter(results), [results]);

  return {
    filter,
    update: (patch: Partial<SongFilterState>) => setFilter((f) => ({ ...f, ...patch })),
    reset: () => setFilter(EMPTY_FILTER),
    temaOptions,
    availableLetters,
    results,
    groups,
    isFiltered: isFiltered(filter),
  };
}
