"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ChordNotation } from "./use-chord-notation";

type Preset = { label: string; key: string };

const NOTATIONS: { value: ChordNotation; label: string }[] = [
  { value: "huruf", label: "Huruf" },
  { value: "angka", label: "Angka" },
];

type Props = {
  targetKey: string;
  presets: Preset[];
  onSelect: (key: string) => void;
  onStep: (delta: number) => void;
  font: { bigger: () => void; smaller: () => void; canBigger: boolean; canSmaller: boolean };
  notation: ChordNotation;
  onNotation: (notation: ChordNotation) => void;
};

export default function KeyControls({ targetKey, presets, onSelect, onStep, font, notation, onNotation }: Props) {

  return (
    <div className="sticky top-16 z-20 md:top-0 -mx-4 border-b bg-background/95 px-4 py-3 backdrop-blur">
      <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
        <div className="flex items-center rounded-xl border bg-card p-1" role="group" aria-label="Ubah nada dasar">
          <Button variant="ghost" size="icon" onClick={() => onStep(-1)} aria-label="Turunkan setengah nada">
            <Minus />
          </Button>
          <span
            className="flex h-9 min-w-12 items-center justify-center rounded-lg bg-primary px-2 text-lg font-extrabold text-primary-foreground"
            aria-live="polite"
            aria-label={`Nada dasar ${targetKey}`}
          >
            {targetKey}
          </span>
          <Button variant="ghost" size="icon" onClick={() => onStep(1)} aria-label="Naikkan setengah nada">
            <Plus />
          </Button>
        </div>

        <div className="flex items-center rounded-xl border bg-card p-1" role="group" aria-label="Tampilan chord">
          {NOTATIONS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => onNotation(value)}
              aria-pressed={notation === value}
              className={cn(
                "h-9 rounded-lg px-3 text-sm font-semibold transition-colors",
                notation === value ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div
          className="ml-auto flex shrink-0 items-center rounded-xl border bg-card p-1 sm:order-last"
          role="group"
          aria-label="Ukuran teks"
        >
          <Button variant="ghost" size="icon" onClick={font.smaller} disabled={!font.canSmaller} aria-label="Perkecil teks">
            <span className="text-xs font-bold">A</span>
          </Button>
          <Button variant="ghost" size="icon" onClick={font.bigger} disabled={!font.canBigger} aria-label="Perbesar teks">
            <span className="text-base font-bold">A</span>
          </Button>
        </div>

        <div className="flex w-full gap-1.5 sm:w-auto sm:flex-1">
          {presets.map((p) => {
            const active = p.key === targetKey;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => onSelect(p.key)}
                aria-pressed={active}
                className={cn(
                  "h-9 flex-1 rounded-full border px-3 text-sm font-semibold transition sm:flex-none",
                  active ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary/40"
                )}
              >
                {p.label} {p.key}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
