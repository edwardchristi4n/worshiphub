"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { normalizeText } from "@/lib/song-filter";
import type { SongOption } from "@/lib/types";

const MAX_RESULTS = 8;

type Props = {
  options: SongOption[];
  selected: SongOption[];
  onChange: (songs: SongOption[]) => void;
};

function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export default function SongPicker({ options, selected, onChange }: Props) {
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = normalizeText(query.trim());
    if (!q) return [];
    const chosen = new Set(selected.map((s) => s.id));
    return options
      .filter((o) => !chosen.has(o.id) && normalizeText(`${o.judul} ${o.artis ?? ""}`).includes(q))
      .slice(0, MAX_RESULTS);
  }, [options, query, selected]);

  return (
    <div className="space-y-4">
      {selected.length === 0 ? (
        <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          Belum ada lagu. Cari judul di bawah lalu tambahkan sesuai urutan di album.
        </p>
      ) : (
        <ol className="divide-y rounded-xl border">
          {selected.map((song, i) => (
            <li key={song.id} className="flex items-center gap-2 py-1.5 pl-3 pr-1.5">
              <span className="w-6 shrink-0 text-right text-sm font-semibold tabular-nums text-muted-foreground">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{song.judul}</p>
                <p className="truncate text-xs text-muted-foreground">{song.artis ?? "Penyanyi belum diisi"}</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={i === 0}
                onClick={() => onChange(move(selected, i, i - 1))}
                aria-label={`Naikkan ${song.judul}`}
              >
                <ArrowUp />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={i === selected.length - 1}
                onClick={() => onChange(move(selected, i, i + 1))}
                aria-label={`Turunkan ${song.judul}`}
              >
                <ArrowDown />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onChange(selected.filter((s) => s.id !== song.id))}
                aria-label={`Keluarkan ${song.judul} dari album`}
              >
                <X />
              </Button>
            </li>
          ))}
        </ol>
      )}

      <div className="space-y-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul lagu untuk ditambahkan"
            aria-label="Cari lagu untuk ditambahkan ke album"
            className="h-11 rounded-xl bg-background pl-9"
          />
        </div>
        {query.trim() && (
          <ul className="divide-y rounded-xl border">
            {results.length === 0 ? (
              <li className="px-4 py-3 text-sm text-muted-foreground">Tidak ada lagu yang cocok.</li>
            ) : (
              results.map((song) => (
                <li key={song.id}>
                  <button
                    type="button"
                    onClick={() => onChange([...selected, song])}
                    className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-muted/60"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{song.judul}</p>
                      <p className="truncate text-xs text-muted-foreground">{song.artis ?? "Penyanyi belum diisi"}</p>
                    </div>
                    <span className="flex items-center gap-1 text-sm font-semibold text-primary">
                      <Plus className="size-4" />
                      Tambah
                    </span>
                  </button>
                </li>
              ))
            )}
          </ul>
        )}
      </div>
    </div>
  );
}
