"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { SEMUA, type SongFilterState } from "@/lib/song-filter";

const TIPE_OPTIONS = [
  { value: SEMUA, label: "Semua" },
  { value: "Worship", label: "Worship" },
  { value: "Praise", label: "Praise" },
];

type Props = {
  filter: SongFilterState;
  temaOptions: string[];
  onChange: (patch: Partial<SongFilterState>) => void;
};

export default function SongFilters({ filter, temaOptions, onChange }: Props) {
  return (
    <div className="space-y-3">
      <Tabs value={filter.tipe} onValueChange={(tipe) => onChange({ tipe })}>
        <TabsList className="grid h-11 w-full grid-cols-3 rounded-xl bg-accent p-1">
          {TIPE_OPTIONS.map((o) => (
            <TabsTrigger
              key={o.value}
              value={o.value}
              className="h-full rounded-lg font-semibold text-accent-foreground/70 data-[state=active]:text-primary data-[state=active]:shadow-sm"
            >
              {o.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <div className="grid grid-cols-2 gap-2">
        <FilterSelect
          label="Tema"
          value={filter.tema}
          allLabel="Semua tema"
          options={temaOptions}
          onChange={(tema) => onChange({ tema })}
        />
        <FilterSelect
          label="Bahasa"
          value={filter.bahasa}
          allLabel="Semua bahasa"
          options={["Indonesia", "Inggris"]}
          onChange={(bahasa) => onChange({ bahasa })}
        />
      </div>
    </div>
  );
}

type FilterSelectProps = {
  label: string;
  value: string;
  allLabel: string;
  options: string[];
  onChange: (value: string) => void;
};

function FilterSelect({ label, value, allLabel, options, onChange }: FilterSelectProps) {
  const active = value !== SEMUA;
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        aria-label={label}
        className={cn(
          "h-11 w-full rounded-xl bg-card font-medium data-[size=default]:h-11",
          active && "border-primary/50 bg-accent text-accent-foreground"
        )}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="max-h-72">
        <SelectItem value={SEMUA}>{allLabel}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o} value={o}>
            {o}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
