"use client";

import { Check, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SongFilterState } from "@/lib/song-filter";
import type { Song } from "@/lib/types";
import { cn } from "@/lib/utils";
import AlphabetFilter from "./alphabet-filter";
import SongCard from "./song-card";
import SongFilters from "./song-filters";
import SongSearch from "./song-search";
import { useSongFilter } from "./use-song-filter";

type Props = { songs: Song[]; initialFilter: SongFilterState };

export default function SongLibrary({ songs, initialFilter }: Props) {
  const { filter, update, reset, temaOptions, availableLetters, results, groups, isFiltered } = useSongFilter(
    songs,
    initialFilter
  );

  return (
    <>
      <div className="sticky top-16 z-20 -mx-4 bg-background/95 px-4 pb-3 pt-3 backdrop-blur md:top-0">
        <SongSearch value={filter.query} onChange={(query) => update({ query })} />
      </div>

      <div className="space-y-3">
        <SongFilters filter={filter} temaOptions={temaOptions} onChange={update} />
        <AlphabetFilter value={filter.huruf} available={availableLetters} onChange={(huruf) => update({ huruf })} />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="text-muted-foreground" aria-live="polite">
          {isFiltered ? `${results.length} dari ${songs.length} lagu` : `Semua ${songs.length} lagu`}
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-pressed={filter.chordOnly}
            onClick={() => update({ chordOnly: !filter.chordOnly })}
            className={cn(
              "flex h-9 items-center gap-1.5 rounded-full border px-3 font-semibold transition",
              filter.chordOnly
                ? "border-emerald-600 bg-emerald-600 text-white"
                : "bg-card text-foreground hover:border-emerald-500/50"
            )}
          >
            <Check className="size-4" />
            Ada chord
          </button>
          {isFiltered && (
            <button type="button" onClick={reset} className="font-semibold text-primary hover:underline">
              Hapus filter
            </button>
          )}
        </div>
      </div>

      {results.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed bg-card px-6 py-10 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-accent text-primary">
            <SearchX className="size-6" />
          </span>
          <p className="mt-4 font-bold">Tidak ada lagu yang cocok</p>
          <p className="mt-1 text-sm text-muted-foreground">Coba kata kunci lain atau longgarkan filternya.</p>
          <Button onClick={reset} className="mt-5 h-11 rounded-xl px-5">
            Hapus semua filter
          </Button>
        </div>
      ) : (
        <div className="pb-4">
          {groups.map(({ huruf, items }) => (
            <section key={huruf} aria-labelledby={`huruf-${huruf}`}>
              <h2 id={`huruf-${huruf}`} className="text-primary px-1 pb-2 pt-5 text-sm font-extrabold">
                {huruf}
              </h2>
              <ul className="grid gap-2 xl:grid-cols-2">
                {items.map((song) => (
                  <li key={song.id}>
                    <SongCard song={song} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
