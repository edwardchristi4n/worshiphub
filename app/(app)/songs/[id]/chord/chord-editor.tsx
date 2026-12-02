"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { NumberSheetResult } from "@/lib/chord/number-notation";
import { parseChordPro } from "@/lib/chord/parse";
import { ALL_KEYS } from "@/lib/chord/transpose";
import ChordSheetView from "../chord-sheet-view";
import { useUnsavedGuard } from "@/hooks/use-unsaved-guard";
import { saveChordSheet } from "./actions";
import ChordProGuide from "./chordpro-guide";
import DeleteChordButton from "./delete-chord-button";
import NumberImport from "./number-import";

type Props = {
  songId: number;
  judul: string;
  initialSource: string;
  initialCatatan: string;
  initialKey: string;
  hasChord: boolean;
};

function stripKeyDirective(source: string) {
  return source.replace(/^\{\s*key\s*:[^}]*\}\s*\n?/im, "");
}

const showChord = (chord: string) => chord;

export default function ChordEditor({ songId, judul, initialSource, initialCatatan, initialKey, hasChord }: Props) {
  const router = useRouter();
  const [source, setSource] = useState(() => stripKeyDirective(initialSource));
  const [catatan, setCatatan] = useState(initialCatatan);
  const [key, setKey] = useState(initialKey);
  const [saving, startSaving] = useTransition();
  const [savedOnce, setSavedOnce] = useState(false);

  const dirty =
    !savedOnce &&
    (source !== stripKeyDirective(initialSource) || catatan !== initialCatatan || key !== initialKey);
  useUnsavedGuard(dirty);

  const preview = useMemo(() => parseChordPro(source), [source]);

  function applyImport(result: NumberSheetResult) {
    const previous = { source, key };
    setSource(result.body);
    setKey(result.key);
    toast.success(`Not angka diubah jadi chord dengan Do = ${result.key}`, {
      description: result.unknown.length
        ? `Tidak dikenali, dibiarkan apa adanya: ${result.unknown.join(" ")}`
        : undefined,
      action: {
        label: "Batalkan",
        onClick: () => {
          setSource(previous.source);
          setKey(previous.key);
        },
      },
    });
  }

  function save() {
    startSaving(async () => {
      const result = await saveChordSheet({ songId, source, catatan, key });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      setSavedOnce(true);
      toast.success("Chord tersimpan");
      router.push(`/songs/${songId}`);
      router.refresh();
    });
  }

  const editor = (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="chord-source" className="font-semibold">
          Lirik dan chord
        </Label>
        <Textarea
          id="chord-source"
          value={source}
          onChange={(e) => setSource(e.target.value)}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          className="min-h-[22rem] rounded-xl bg-card font-mono text-[15px] leading-relaxed md:text-[15px]"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="chord-note" className="font-semibold">
          Catatan teknis <span className="font-normal text-muted-foreground">(opsional)</span>
        </Label>
        <Textarea
          id="chord-note"
          value={catatan}
          onChange={(e) => setCatatan(e.target.value)}
          placeholder="Contoh: capo 2, intro piano 4 bar, tempo pelan di bridge"
          className="min-h-20 rounded-xl bg-card"
          maxLength={1000}
        />
      </div>
    </div>
  );

  const previewPanel = (
    <div className="rounded-2xl border bg-card p-5">
      {preview.sections.length ? (
        <ChordSheetView sheet={preview} renderChord={showChord} scale={1} />
      ) : (
        <p className="py-10 text-center text-sm text-muted-foreground">Pratinjau muncul di sini saat kamu mulai menulis.</p>
      )}
    </div>
  );

  return (
    <div className="mt-4 space-y-4">
      <div className="flex flex-wrap items-end gap-3 rounded-2xl border bg-card p-4">
        <div className="min-w-40 flex-1 space-y-1.5">
          <Label className="font-semibold">Chord ditulis dalam key</Label>
          <Select value={key} onValueChange={setKey}>
            <SelectTrigger aria-label="Key chord" className="h-11 w-full rounded-xl data-[size=default]:h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ALL_KEYS.map((k) => (
                <SelectItem key={k} value={k}>
                  {k}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          onClick={save}
          disabled={saving}
          className="h-11 rounded-xl px-6 font-bold"
        >
          {saving ? <Loader2 className="animate-spin" /> : <Save />}
          {saving ? "Menyimpan..." : "Simpan chord"}
        </Button>
        {hasChord && <DeleteChordButton songId={songId} judul={judul} />}
      </div>

      <NumberImport fallbackKey={key} onImport={applyImport} />
      <ChordProGuide />

      <div className="md:hidden">
        <Tabs defaultValue="tulis">
          <TabsList className="grid h-11 w-full grid-cols-2 rounded-xl bg-accent p-1">
            <TabsTrigger value="tulis" className="h-full rounded-lg font-semibold">
              Tulis
            </TabsTrigger>
            <TabsTrigger value="pratinjau" className="h-full rounded-lg font-semibold">
              Pratinjau
            </TabsTrigger>
          </TabsList>
          <TabsContent value="tulis" className="mt-4">
            {editor}
          </TabsContent>
          <TabsContent value="pratinjau" className="mt-4">
            {previewPanel}
          </TabsContent>
        </Tabs>
      </div>

      <div className="hidden gap-4 md:grid md:grid-cols-2">
        {editor}
        <div className="space-y-1.5">
          <p className="text-sm font-semibold">Pratinjau</p>
          {previewPanel}
        </div>
      </div>
    </div>
  );
}
