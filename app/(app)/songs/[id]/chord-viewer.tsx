"use client";

import { useMemo } from "react";
import { StickyNote } from "lucide-react";
import { chordToNumber, doKey } from "@/lib/chord/number-notation";
import { parseChordPro } from "@/lib/chord/parse";
import { transposeChord } from "@/lib/chord/transpose";
import ChordSheetView from "./chord-sheet-view";
import KeyControls from "./key-controls";
import { useChordNotation } from "./use-chord-notation";
import { useFontScale } from "./use-font-scale";
import { useTranspose } from "./use-transpose";

type Props = {
  source: string;
  catatan: string | null;
  keyPria: string | null;
  keyWanita: string | null;
};

export default function ChordViewer({ source, catatan, keyPria, keyWanita }: Props) {
  const sheet = useMemo(() => parseChordPro(source), [source]);
  const sourceKey = sheet.key ?? keyPria ?? "C";
  const transpose = useTranspose(sourceKey, keyPria ?? sourceKey);
  const font = useFontScale();
  const { notation, setNotation } = useChordNotation();

  const { semitones, targetKey } = transpose;
  const renderChord =
    notation === "angka"
      ? (chord: string) => chordToNumber(chord, sourceKey)
      : (chord: string) => transposeChord(chord, semitones, targetKey);

  const presets = [
    keyPria && { label: "Pria", key: keyPria },
    keyWanita && { label: "Wanita", key: keyWanita },
    sourceKey !== keyPria && sourceKey !== keyWanita && { label: "Asli", key: sourceKey },
  ].filter((p): p is { label: string; key: string } => Boolean(p));

  return (
    <>
      <KeyControls
        targetKey={transpose.targetKey}
        presets={presets}
        onSelect={transpose.setTargetKey}
        onStep={transpose.step}
        font={font}
        notation={notation}
        onNotation={setNotation}
      />
      {catatan && (
        <div className="mt-4 flex gap-3 rounded-2xl border border-highlight/30 bg-highlight-soft p-4 text-sm text-foreground">
          <StickyNote className="mt-0.5 size-4 shrink-0 text-highlight" />
          <p className="whitespace-pre-line">{catatan}</p>
        </div>
      )}
      <article className="mt-4 rounded-2xl border bg-card p-5">
        {notation === "angka" && (
          <p className="mb-4 text-sm font-semibold text-muted-foreground">Do = {doKey(targetKey)}</p>
        )}
        <ChordSheetView sheet={sheet} renderChord={renderChord} scale={font.scale} />
      </article>
    </>
  );
}
