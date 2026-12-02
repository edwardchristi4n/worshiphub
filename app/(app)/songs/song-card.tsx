import Link from "next/link";
import { Check, ChevronRight, HandHeart, Music } from "lucide-react";
import IconTile from "@/components/icon-tile";
import KeyBadge from "@/components/key-badge";
import { Badge } from "@/components/ui/badge";
import type { Song } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function SongCard({ song }: { song: Song }) {
  const worship = song.tipe === "Worship";
  return (
    <Link
      href={`/songs/${song.id}`}
      className="group flex items-center gap-3 rounded-2xl border bg-card p-3 transition-colors hover:border-primary/40"
    >
      <IconTile icon={worship ? HandHeart : Music} tone={worship ? "ink" : "soft"} className="hidden sm:flex" />
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[15px] font-bold">{song.judul}</h3>
        <p className="truncate text-sm text-muted-foreground">{song.artis ?? "Penyanyi belum diisi"}</p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <Badge
            className={cn(
              worship ? "border-transparent bg-ink text-white" : "border-primary/30 bg-transparent text-primary"
            )}
          >
            {song.tipe}
          </Badge>
          {song.tema.map((t) => (
            <Badge key={t} variant="secondary" className="font-medium">
              {t}
            </Badge>
          ))}
          {song.bahasa === "Inggris" && (
            <Badge variant="outline" className="font-medium text-muted-foreground">
              English
            </Badge>
          )}
          {song.punya_chord && (
            <Badge className="border-transparent bg-highlight-soft text-highlight">
              <Check />
              Chord
            </Badge>
          )}
        </div>
      </div>
      <div className="flex shrink-0 gap-1.5">
        <KeyBadge value={song.key_pria} label="Pria" />
        <KeyBadge value={song.key_wanita} label="Wanita" tone="soft" />
      </div>
      <ChevronRight className="hidden size-5 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary sm:block" />
    </Link>
  );
}
