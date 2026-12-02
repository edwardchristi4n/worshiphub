"use client";

import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { normalizeText } from "@/lib/song-filter";
import type { SongOption } from "@/lib/types";

const MAX_RESULTS = 6;

type Props = {
  options: SongOption[];
  excludeIds: number[];
  busy: boolean;
  onAdd: (songId: number) => Promise<boolean>;
};

export default function AddSongPicker({ options, excludeIds, busy, onAdd }: Props) {
  const [query, setQuery] = useState("");
  const [pendingId, setPendingId] = useState<number | null>(null);

  const results = useMemo(() => {
    const q = normalizeText(query.trim());
    if (!q) return [];
    const excluded = new Set(excludeIds);
    return options
      .filter((o) => !excluded.has(o.id) && normalizeText(`${o.judul} ${o.artis ?? ""}`).includes(q))
      .slice(0, MAX_RESULTS);
  }, [options, query, excludeIds]);

  async function handleAdd(song: SongOption) {
    setPendingId(song.id);
    try {
      if (await onAdd(song.id)) setQuery("");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari judul lagu untuk ditambahkan"
          aria-label="Cari lagu untuk ditambahkan ke setlist"
          className="h-11 rounded-xl bg-background pl-9"
        />
      </div>
      {query.trim() && (
        <ul className="divide-y rounded-xl border bg-card">
          {results.length === 0 ? (
            <li className="px-4 py-3 text-sm text-muted-foreground">Tidak ada lagu yang cocok.</li>
          ) : (
            results.map((song) => (
              <li key={song.id} className="flex items-center gap-3 px-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{song.judul}</p>
                  <p className="truncate text-xs text-muted-foreground">{song.artis ?? "Penyanyi belum diisi"}</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={busy || pendingId === song.id}
                  onClick={() => handleAdd(song)}
                  className="gap-1 rounded-lg font-semibold text-primary"
                >
                  <Plus className="size-4" />
                  Tambah
                </Button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
