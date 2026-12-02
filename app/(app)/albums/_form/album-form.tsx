"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUnsavedGuard } from "@/hooks/use-unsaved-guard";
import { ALBUM_COVER_BUCKET } from "@/lib/albums";
import type { PreparedCover } from "@/lib/cover-image";
import { createClient } from "@/lib/supabase/client";
import type { SongOption } from "@/lib/types";
import { saveAlbum } from "../actions";
import CoverPicker from "./cover-picker";
import DeleteAlbumButton from "./delete-album-button";
import SongPicker from "./song-picker";

export type AlbumFormInitial = {
  id: number | null;
  nama: string;
  artis: string;
  tahun: number | null;
  coverPath: string | null;
  songs: SongOption[];
};

type Cover =
  | { kind: "keep" }
  | { kind: "none" }
  | { kind: "new"; prepared: PreparedCover; previewUrl: string };

type Props = { initial: AlbumFormInitial; options: SongOption[] };

async function uploadCover(prepared: PreparedCover) {
  const { error } = await createClient()
    .storage.from(ALBUM_COVER_BUCKET)
    .upload(prepared.path, prepared.blob, { contentType: prepared.blob.type, cacheControl: "31536000", upsert: false });
  if (error) console.error("uploadCover", error.message);
  return !error;
}

async function discardCover(path: string) {
  const { error } = await createClient().storage.from(ALBUM_COVER_BUCKET).remove([path]);
  if (error) console.error("discardCover", error.message);
}

export default function AlbumForm({ initial, options }: Props) {
  const router = useRouter();
  const [nama, setNama] = useState(initial.nama);
  const [artis, setArtis] = useState(initial.artis);
  const [tahun, setTahun] = useState(initial.tahun ? String(initial.tahun) : "");
  const [cover, setCover] = useState<Cover>({ kind: "keep" });
  const [songs, setSongs] = useState(initial.songs);
  const [saving, startSaving] = useTransition();
  const [saved, setSaved] = useState(false);

  const previewRef = useRef<string | null>(null);
  useEffect(() => () => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
  }, []);

  function replaceCover(next: Cover) {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = next.kind === "new" ? next.previewUrl : null;
    setCover(next);
  }

  const dirty =
    !saved &&
    (nama !== initial.nama ||
      artis !== initial.artis ||
      tahun !== (initial.tahun ? String(initial.tahun) : "") ||
      cover.kind !== "keep" ||
      songs.map((s) => s.id).join() !== initial.songs.map((s) => s.id).join());
  useUnsavedGuard(dirty);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!nama.trim()) {
      toast.error("Nama album wajib diisi.");
      return;
    }
    const year = tahun.trim() ? Number(tahun) : null;
    if (year !== null && !Number.isInteger(year)) {
      toast.error("Tahun rilis harus berupa angka, misalnya 2023.");
      return;
    }

    startSaving(async () => {
      let coverPath = cover.kind === "keep" ? initial.coverPath : null;
      if (cover.kind === "new") {
        if (!(await uploadCover(cover.prepared))) {
          toast.error("Foto cover gagal diunggah. Periksa koneksi lalu coba lagi.");
          return;
        }
        coverPath = cover.prepared.path;
      }

      const result = await saveAlbum({
        id: initial.id,
        nama,
        artis,
        tahun: year,
        coverPath,
        songIds: songs.map((s) => s.id),
      });

      if (!result.ok) {
        if (cover.kind === "new") await discardCover(cover.prepared.path);
        toast.error(result.message);
        return;
      }

      setSaved(true);
      toast.success(initial.id ? "Album diperbarui" : "Album ditambahkan");
      router.push(`/albums/${result.id}`);
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-4">
      <section className="space-y-5 rounded-3xl border bg-card p-5">
        <CoverPicker
          path={cover.kind === "keep" ? initial.coverPath : null}
          previewUrl={cover.kind === "new" ? cover.previewUrl : null}
          albumName={nama}
          onPick={(prepared) => replaceCover({ kind: "new", prepared, previewUrl: URL.createObjectURL(prepared.blob) })}
          onRemove={() => replaceCover({ kind: "none" })}
        />

        <div className="grid gap-4 sm:grid-cols-[1fr_1fr_8rem]">
          <div className="space-y-1.5">
            <Label htmlFor="album-nama" className="font-semibold">
              Nama album
            </Label>
            <Input
              id="album-nama"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Able"
              maxLength={120}
              required
              className="h-11 rounded-xl bg-background"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="album-artis" className="font-semibold">
              Penyanyi <span className="font-normal text-muted-foreground">(opsional)</span>
            </Label>
            <Input
              id="album-artis"
              value={artis}
              onChange={(e) => setArtis(e.target.value)}
              placeholder="Contoh: NDC Worship"
              maxLength={120}
              className="h-11 rounded-xl bg-background"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="album-tahun" className="font-semibold">
              Tahun
            </Label>
            <Input
              id="album-tahun"
              value={tahun}
              onChange={(e) => setTahun(e.target.value.replace(/\D/g, "").slice(0, 4))}
              inputMode="numeric"
              placeholder="2023"
              className="h-11 rounded-xl bg-background"
            />
          </div>
        </div>
      </section>

      <section className="rounded-3xl border bg-card p-5">
        <h2 className="font-extrabold">Lagu di album</h2>
        <p className="mb-4 mt-0.5 text-sm text-muted-foreground">Urutan di sini menjadi urutan lagu di halaman album.</p>
        <SongPicker options={options} selected={songs} onChange={setSongs} />
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={saving} className="h-11 rounded-xl px-6 font-bold">
          {saving ? <Loader2 className="animate-spin" /> : <Save />}
          {saving ? "Menyimpan..." : "Simpan album"}
        </Button>
        {initial.id && <DeleteAlbumButton id={initial.id} nama={initial.nama} onDeleted={() => setSaved(true)} />}
      </div>
    </form>
  );
}
