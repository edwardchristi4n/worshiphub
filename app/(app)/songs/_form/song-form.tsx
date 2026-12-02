"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import KeySelect from "@/components/key-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUnsavedGuard } from "@/hooks/use-unsaved-guard";
import type { SongForEdit, Theme } from "@/lib/types";
import { cn } from "@/lib/utils";
import { saveSong } from "../actions";
import DeleteSongButton from "./delete-song-button";

export type SongFormInitial = Omit<SongForEdit, "id"> & { id: number | null };

type Props = { initial: SongFormInitial; themes: Theme[] };

const SONG_TYPES: SongFormInitial["tipe"][] = ["Worship", "Praise"];
const LANGUAGES: SongFormInitial["bahasa"][] = ["Indonesia", "Inggris"];

function ChoiceGroup<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-sm font-semibold">{legend}</legend>
      <div className="flex gap-1.5">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
            className={cn(
              "h-11 flex-1 rounded-xl border font-semibold transition-colors",
              value === option ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:border-primary/40"
            )}
          >
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function SongForm({ initial, themes }: Props) {
  const router = useRouter();
  const [judul, setJudul] = useState(initial.judul);
  const [artis, setArtis] = useState(initial.artis ?? "");
  const [tipe, setTipe] = useState<SongFormInitial["tipe"]>(initial.tipe);
  const [bahasa, setBahasa] = useState<SongFormInitial["bahasa"]>(initial.bahasa);
  const [keyPria, setKeyPria] = useState(initial.key_pria);
  const [keyWanita, setKeyWanita] = useState(initial.key_wanita);
  const [tempo, setTempo] = useState(initial.tempo === null ? "" : String(initial.tempo));
  const [birama, setBirama] = useState(initial.time_signature ?? "");
  const [temaIds, setTemaIds] = useState<number[]>(initial.tema_ids);
  const [saving, startSaving] = useTransition();
  const [saved, setSaved] = useState(false);

  const dirty =
    !saved &&
    (judul !== initial.judul ||
      artis !== (initial.artis ?? "") ||
      tipe !== initial.tipe ||
      bahasa !== initial.bahasa ||
      keyPria !== initial.key_pria ||
      keyWanita !== initial.key_wanita ||
      tempo !== (initial.tempo === null ? "" : String(initial.tempo)) ||
      birama !== (initial.time_signature ?? "") ||
      temaIds.join() !== initial.tema_ids.join());
  useUnsavedGuard(dirty);

  function toggleTema(id: number) {
    setTemaIds((ids) => (ids.includes(id) ? ids.filter((t) => t !== id) : [...ids, id]));
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!judul.trim()) {
      toast.error("Judul lagu wajib diisi.");
      return;
    }
    const tempoNumber = tempo.trim() === "" ? null : Number(tempo);
    if (tempoNumber !== null && (!Number.isInteger(tempoNumber) || tempoNumber < 20 || tempoNumber > 300)) {
      toast.error("Tempo harus angka antara 20 dan 300.");
      return;
    }
    if (birama.trim() !== "" && !/^[0-9]{1,2}\/[0-9]{1,2}$/.test(birama.trim())) {
      toast.error("Birama harus seperti 4/4 atau 6/8.");
      return;
    }

    startSaving(async () => {
      const result = await saveSong({
        id: initial.id,
        judul,
        artis,
        tipe,
        bahasa,
        keyPria,
        keyWanita,
        tempo: tempoNumber,
        timeSignature: birama,
        themeIds: temaIds,
      });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      setSaved(true);
      toast.success(initial.id ? "Lagu diperbarui" : "Lagu ditambahkan");
      router.push(`/songs/${result.id}`);
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-4">
      <section className="space-y-5 rounded-3xl border bg-card p-5">
        <div className="space-y-1.5">
          <Label htmlFor="song-judul" className="font-semibold">
            Judul lagu
          </Label>
          <Input
            id="song-judul"
            value={judul}
            onChange={(e) => setJudul(e.target.value)}
            placeholder="Contoh: Sgala Puji Syukur"
            maxLength={200}
            required
            className="h-11 rounded-xl bg-background"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="song-artis" className="font-semibold">
              Penyanyi <span className="font-normal text-muted-foreground">(opsional)</span>
            </Label>
            <Input
              id="song-artis"
              value={artis}
              onChange={(e) => setArtis(e.target.value)}
              placeholder="Contoh: NDC Worship"
              maxLength={120}
              className="h-11 rounded-xl bg-background"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="song-birama" className="font-semibold">
              Birama <span className="font-normal text-muted-foreground">(opsional)</span>
            </Label>
            <Input
              id="song-birama"
              value={birama}
              onChange={(e) => setBirama(e.target.value)}
              placeholder="4/4"
              inputMode="text"
              maxLength={5}
              className="h-11 rounded-xl bg-background"
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <ChoiceGroup legend="Jenis" options={SONG_TYPES} value={tipe} onChange={setTipe} />
          <ChoiceGroup legend="Bahasa" options={LANGUAGES} value={bahasa} onChange={setBahasa} />
          <div className="space-y-1.5">
            <Label htmlFor="song-tempo" className="font-semibold">
              Tempo <span className="font-normal text-muted-foreground">(opsional)</span>
            </Label>
            <Input
              id="song-tempo"
              value={tempo}
              onChange={(e) => setTempo(e.target.value.replace(/\D/g, "").slice(0, 3))}
              inputMode="numeric"
              placeholder="120"
              className="h-11 rounded-xl bg-background"
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="font-semibold">Key pria (opsional)</Label>
            <KeySelect value={keyPria} onChange={setKeyPria} ariaLabel="Key pria" />
          </div>
          <div className="space-y-1.5">
            <Label className="font-semibold">Key wanita (opsional)</Label>
            <KeySelect value={keyWanita} onChange={setKeyWanita} ariaLabel="Key wanita" />
          </div>
        </div>
      </section>

      {themes.length > 0 && (
        <section className="rounded-3xl border bg-card p-5">
          <h2 className="font-extrabold">Tema</h2>
          <p className="mb-4 mt-0.5 text-sm text-muted-foreground">Pilih tema yang paling cocok dengan isi lagunya.</p>
          <div className="flex flex-wrap gap-2">
            {themes.map((theme) => {
              const active = temaIds.includes(theme.id);
              return (
                <button
                  key={theme.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleTema(theme.id)}
                  className={cn(
                    "h-9 rounded-full border px-3.5 text-sm font-semibold transition-colors",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-background hover:border-primary/40"
                  )}
                >
                  {theme.nama}
                </button>
              );
            })}
          </div>
        </section>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={saving} className="h-11 rounded-xl px-6 font-bold">
          {saving ? <Loader2 className="animate-spin" /> : <Save />}
          {saving ? "Menyimpan..." : "Simpan lagu"}
        </Button>
        {initial.id !== null && <DeleteSongButton id={initial.id} judul={initial.judul} onDeleted={() => setSaved(true)} />}
      </div>
    </form>
  );
}
