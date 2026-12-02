"use client";

import { ALL_KEYS } from "@/lib/chord/transpose";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const NONE = "none";
const MINOR_KEYS = ALL_KEYS.map((k) => `${k}m`);

type Props = {
  value: string | null;
  onChange: (key: string | null) => void;
  ariaLabel: string;
  noneLabel?: string;
};

/** Pemilih nada dasar, cocok untuk kolom dengan format bebas seperti C, F#, atau Am. */
export default function KeySelect({ value, onChange, ariaLabel, noneLabel = "Tanpa key" }: Props) {
  return (
    <Select value={value ?? NONE} onValueChange={(next) => onChange(next === NONE ? null : next)}>
      <SelectTrigger aria-label={ariaLabel} className="h-11 w-full rounded-xl bg-background">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={NONE}>{noneLabel}</SelectItem>
        <SelectGroup>
          <SelectLabel>Mayor</SelectLabel>
          {ALL_KEYS.map((k) => (
            <SelectItem key={k} value={k}>
              {k}
            </SelectItem>
          ))}
        </SelectGroup>
        <SelectGroup>
          <SelectLabel>Minor</SelectLabel>
          {MINOR_KEYS.map((k) => (
            <SelectItem key={k} value={k}>
              {k}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
