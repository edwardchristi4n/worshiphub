"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Check, ChevronRight, Guitar, PencilLine, StickyNote, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import YouTubeEmbed from "@/components/youtube-embed";
import type { SetlistItem, SongOption } from "@/lib/types";
import { cn } from "@/lib/utils";
import { addSetlistSong, moveSetlistSong, removeSetlistSong } from "../actions";
import AddSongPicker from "./add-song-picker";
import ItemKeyEditor from "./item-key-editor";

type Props = {
  setlistId: string;
  items: SetlistItem[];
  options: SongOption[];
  canManage: boolean;
};

function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function KeyTile({ value }: { value: string | null }) {
  return (
    <span
      title={value ? `Nada dasar ${value}` : "Key belum ditentukan"}
      className={cn(
        "flex size-11 shrink-0 flex-col items-center justify-center rounded-xl font-extrabold",
        value ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
      )}
    >
      <span className="text-sm leading-none tabular-nums">{value ?? "?"}</span>
    </span>
  );
}

export default function SetlistItems({ setlistId, items, options, canManage }: Props) {
  const router = useRouter();
  const [order, setOrder] = useState(items);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, startBusy] = useTransition();

  const hasSongs = order.length > 0;

  function moveItem(from: number, to: number) {
    if (to < 0 || to >= order.length) return;
    const next = move(order, from, to);
    const previous = order;
    setOrder(next);
    startBusy(async () => {
      const result = await moveSetlistSong({ setlistId, itemIds: next.map((item) => item.id) });
      if (!result.ok) {
        setOrder(previous);
        toast.error(result.message);
        return;
      }
      router.refresh();
    });
  }

  function removeItem(itemId: string) {
    const previous = order;
    setOrder((current) => current.filter((item) => item.id !== itemId));
    startBusy(async () => {
      const result = await removeSetlistSong(itemId);
      if (!result.ok) {
        setOrder(previous);
        toast.error(result.message);
        return;
      }
      toast.success("Lagu dikeluarkan dari setlist");
      router.refresh();
    });
  }

  async function addItem(songId: number): Promise<boolean> {
    const result = await addSetlistSong({ setlistId, songId });
    if (!result.ok) {
      toast.error(result.message);
      return false;
    }
    toast.success("Lagu ditambahkan ke setlist");
    startBusy(() => {
      router.refresh();
    });
    return true;
  }

  return (
    <div className="mt-4 space-y-4">
      {hasSongs ? (
        <ol className="divide-y rounded-3xl border bg-card" aria-label="Lagu dalam setlist">
          {order.map((item, i) => (
            <li key={item.id} className="p-3 sm:p-4">
              {editingId === item.id ? (
                <ItemKeyEditor item={item} onDone={() => setEditingId(null)} />
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <span className="w-6 shrink-0 text-right text-sm font-semibold tabular-nums text-muted-foreground">
                      {i + 1}
                    </span>
                    <KeyTile value={item.key} />
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/songs/${item.song.id}`}
                        className="group flex items-center gap-1 font-bold hover:text-primary"
                      >
                        <span className="truncate">{item.song.judul}</span>
                        <ChevronRight className="hidden size-4 shrink-0 text-muted-foreground group-hover:text-primary sm:block" />
                      </Link>
                      <p className="truncate text-sm text-muted-foreground">
                        {item.song.artis ?? "Penyanyi belum diisi"}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        {item.song.punya_chord && (
                          <Badge className="border-transparent bg-highlight-soft text-highlight">
                            <Check />
                            Chord
                          </Badge>
                        )}
                        {(item.song.key_pria || item.song.key_wanita) && (
                          <span className="text-xs text-muted-foreground">
                            {[
                              item.song.key_pria && `Pria ${item.song.key_pria}`,
                              item.song.key_wanita && `Wanita ${item.song.key_wanita}`,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        )}
                      </div>
                      {item.catatan && (
                        <p className="mt-1.5 flex items-start gap-1.5 text-sm text-highlight">
                          <StickyNote className="mt-0.5 size-4 shrink-0" />
                          <span className="whitespace-pre-line">{item.catatan}</span>
                        </p>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={busy}
                      onClick={() => setEditingId(item.id)}
                      className="h-9 gap-1.5 rounded-lg font-semibold"
                    >
                      <PencilLine className="size-4" />
                      <span className="hidden sm:inline">Atur key</span>
                      <span className="sm:hidden">Key</span>
                    </Button>
                    {canManage && (
                      <div className="flex shrink-0 flex-col gap-0.5">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-7"
                          disabled={busy || i === 0}
                          onClick={() => moveItem(i, i - 1)}
                          aria-label={`Naikkan ${item.song.judul}`}
                        >
                          <ArrowUp />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-7"
                          disabled={busy || i === order.length - 1}
                          onClick={() => moveItem(i, i + 1)}
                          aria-label={`Turunkan ${item.song.judul}`}
                        >
                          <ArrowDown />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-7 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          disabled={busy}
                          onClick={() => removeItem(item.id)}
                          aria-label={`Keluarkan ${item.song.judul} dari setlist`}
                        >
                          <X />
                        </Button>
                      </div>
                    )}
                  </div>
                  {(item.aransemen || item.youtube_url) && (
                    <div className="mt-2.5 space-y-2.5 border-t pt-2.5 ml-[92px]">
                      {item.aransemen && (
                        <p className="flex items-start gap-1.5 text-sm text-primary">
                          <Guitar className="mt-0.5 size-4 shrink-0" />
                          <span className="whitespace-pre-line">{item.aransemen}</span>
                        </p>
                      )}
                      {item.youtube_url && <YouTubeEmbed url={item.youtube_url} title={item.song.judul} />}
                    </div>
                  )}
                </>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <div className="flex flex-col items-center rounded-3xl border border-dashed bg-card px-6 py-10 text-center">
          <p className="font-bold">Belum ada lagu di setlist ini</p>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            {canManage
              ? "Cari lagu di bawah lalu tambahkan sesuai urutan ibadah."
              : "WL atau admin akan mengisi lagu untuk ibadah ini."}
          </p>
        </div>
      )}

      {canManage && (
        <section className="rounded-3xl border bg-card p-5">
          <h2 className="font-extrabold">Tambah lagu</h2>
          <p className="mb-4 mt-0.5 text-sm text-muted-foreground">
            Lagu baru otomatis ditempatkan paling akhir. Urutan bisa diatur dengan tombol panah.
          </p>
          <AddSongPicker options={options} excludeIds={order.map((item) => item.song.id)} busy={busy} onAdd={addItem} />
        </section>
      )}
    </div>
  );
}
