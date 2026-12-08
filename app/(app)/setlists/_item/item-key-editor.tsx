"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import KeySelect from "@/components/key-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { SetlistItem } from "@/lib/types";
import { updateSetlistItem } from "../actions";

type Props = {
  item: SetlistItem;
  onDone: () => void;
};

/** Editor key dan catatan untuk satu lagu di setlist. Pemusik juga boleh memakainya. */
export default function ItemKeyEditor({ item, onDone }: Props) {
  const router = useRouter();
  const [key, setKey] = useState(item.key);
  const [catatan, setCatatan] = useState(item.catatan ?? "");
  const [youtubeUrl, setYoutubeUrl] = useState(item.youtube_url ?? "");
  const [aransemen, setAransemen] = useState(item.aransemen ?? "");
  const [saving, startSaving] = useTransition();

  const presets: { label: string; value: string }[] = [];
  if (item.song.key_pria) presets.push({ label: `Pria ${item.song.key_pria}`, value: item.song.key_pria });
  if (item.song.key_wanita) presets.push({ label: `Wanita ${item.song.key_wanita}`, value: item.song.key_wanita });

  function save() {
    startSaving(async () => {
      const result = await updateSetlistItem({ itemId: item.id, key, catatan, youtubeUrl, aransemen });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success("Key, catatan, dan rujukan tersimpan");
      onDone();
      router.refresh();
    });
  }

  return (
    <div className="space-y-4 rounded-2xl border border-primary/30 bg-background p-4">
      <p className="font-bold">{item.song.judul}</p>
      <div className="space-y-1.5">
        <Label className="font-semibold">Key untuk ibadah ini</Label>
        <div className="flex flex-wrap gap-3">
          <div className="min-w-36 flex-1">
            <KeySelect value={key} onChange={setKey} ariaLabel={`Key ${item.song.judul} di setlist`} noneLabel="Belum ditentukan" />
          </div>
          {presets.map((preset) => (
            <Button
              key={preset.label}
              type="button"
              variant="outline"
              onClick={() => setKey(preset.value)}
              aria-pressed={key === preset.value}
              className="h-11 rounded-xl"
            >
              {preset.label}
            </Button>
          ))}
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`item-catatan-${item.id}`} className="font-semibold">
          Catatan <span className="font-normal text-muted-foreground">(opsional)</span>
        </Label>
        <Textarea
          id={`item-catatan-${item.id}`}
          value={catatan}
          onChange={(e) => setCatatan(e.target.value)}
          placeholder="Contoh: mulai pelan, naikkan di reff, pindah ke key G"
          className="min-h-20 rounded-xl bg-card"
          maxLength={1000}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`item-youtube-${item.id}`} className="font-semibold">
          Link YouTube <span className="font-normal text-muted-foreground">(opsional)</span>
        </Label>
        <Input
          id={`item-youtube-${item.id}`}
          type="url"
          inputMode="url"
          value={youtubeUrl}
          onChange={(e) => setYoutubeUrl(e.target.value)}
          placeholder="https://www.youtube.com/watch?v=..."
          className="h-11 rounded-xl bg-card"
          maxLength={500}
        />
        <p className="text-xs text-muted-foreground">Video rujukan untuk lagu ini, misalnya aransemen yang mau dipakai.</p>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`item-aransemen-${item.id}`} className="font-semibold">
          Aransemen <span className="font-normal text-muted-foreground">(opsional)</span>
        </Label>
        <Textarea
          id={`item-aransemen-${item.id}`}
          value={aransemen}
          onChange={(e) => setAransemen(e.target.value)}
          placeholder="Contoh: pakai arr versi album Tanya, intro piano 4 bar, modulasi naik di reff terakhir"
          className="min-h-20 rounded-xl bg-card"
          maxLength={1000}
        />
      </div>
      <div className="flex gap-2">
        <Button type="button" onClick={save} disabled={saving} className="h-10 rounded-xl px-5 font-bold">
          {saving ? <Loader2 className="animate-spin" /> : null}
          {saving ? "Menyimpan..." : "Simpan"}
        </Button>
        <Button type="button" variant="ghost" onClick={onDone} disabled={saving} className="h-10 rounded-xl">
          Batal
        </Button>
      </div>
    </div>
  );
}
