"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import AlbumCover from "@/components/album-cover";
import { Button } from "@/components/ui/button";
import { COVER_ACCEPT, MAX_COVER_INPUT_BYTES, prepareCover, type PreparedCover } from "@/lib/cover-image";

type Props = {
  path: string | null;
  previewUrl: string | null;
  albumName: string;
  onPick: (cover: PreparedCover) => void;
  onRemove: () => void;
};

export default function CoverPicker({ path, previewUrl, albumName, onPick, onRemove }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const hasCover = Boolean(previewUrl ?? path);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!COVER_ACCEPT.split(",").includes(file.type)) {
      toast.error("Pilih foto berformat JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > MAX_COVER_INPUT_BYTES) {
      toast.error("Foto terlalu besar. Pilih foto di bawah 15 MB.");
      return;
    }
    setBusy(true);
    try {
      onPick(await prepareCover(file));
    } catch (e) {
      console.error("prepareCover", e);
      toast.error("Foto tidak bisa dibaca. Coba foto lain.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-end gap-4">
      <AlbumCover
        path={path}
        previewUrl={previewUrl}
        alt={albumName ? `Cover album ${albumName}` : "Cover album"}
        sizes="160px"
        className="w-40 shrink-0 border"
      />
      <div className="space-y-2">
        <input
          ref={input}
          type="file"
          accept={COVER_ACCEPT}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            void handleFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <Button type="button" variant="outline" className="h-10 rounded-xl" disabled={busy} onClick={() => input.current?.click()}>
          {busy ? <Loader2 className="animate-spin" /> : <ImagePlus />}
          {busy ? "Memproses..." : hasCover ? "Ganti foto" : "Pilih foto"}
        </Button>
        {hasCover && (
          <Button type="button" variant="ghost" className="h-10 rounded-xl text-muted-foreground" onClick={onRemove}>
            <Trash2 />
            Hapus foto
          </Button>
        )}
        <p className="max-w-52 text-xs text-muted-foreground">Foto dipotong persegi dan dikecilkan otomatis.</p>
      </div>
    </div>
  );
}
