"use client";

import { LETTERS, SEMUA } from "@/lib/song-filter";
import { cn } from "@/lib/utils";

type Props = {
  value: string;
  available: Set<string>;
  onChange: (huruf: string) => void;
};

export default function AlphabetFilter({ value, available, onChange }: Props) {
  return (
    <div
      role="radiogroup"
      aria-label="Filter huruf awal judul"
      className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:thin] md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
    >
      <LetterButton label="Semua" active={value === SEMUA} onClick={() => onChange(SEMUA)} wide />
      {LETTERS.map((huruf) => (
        <LetterButton
          key={huruf}
          label={huruf}
          active={value === huruf}
          disabled={!available.has(huruf) && value !== huruf}
          onClick={() => onChange(value === huruf ? SEMUA : huruf)}
        />
      ))}
    </div>
  );
}

function stateClass(active: boolean, disabled?: boolean) {
  if (active) return "bg-primary text-primary-foreground";
  if (disabled) return "cursor-not-allowed text-muted-foreground/40";
  return "border bg-card text-foreground hover:border-primary/40 hover:text-primary";
}

type LetterButtonProps = {
  label: string;
  active: boolean;
  disabled?: boolean;
  wide?: boolean;
  onClick: () => void;
};

function LetterButton({ label, active, disabled, wide, onClick }: LetterButtonProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      aria-label={label === "#" ? "Judul diawali angka atau simbol" : `Huruf ${label}`}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex h-10 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold transition",
        wide ? "px-3.5" : "w-10",
        stateClass(active, disabled)
      )}
    >
      {label}
    </button>
  );
}
