import Link from "next/link";
import IconTile from "@/components/icon-tile";
import SectionCard from "@/components/section-card";
import type { CountItem } from "@/lib/song-stats";
import { themeIcon } from "@/lib/theme-icons";

const SHOWN = 8;

export default function ThemeGrid({ themes }: { themes: CountItem[] }) {
  return (
    <SectionCard
      title="Jelajahi per tema"
      description="Pilih tema untuk menyusun lagu sesuai pesan ibadah"
      action={{ href: "/songs", label: "Semua" }}
    >
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {themes.slice(0, SHOWN).map(({ name, count }) => (
          <li key={name}>
            <Link
              href={`/songs?tema=${encodeURIComponent(name)}`}
              className="flex h-full flex-col items-center gap-2 rounded-2xl bg-background p-3 text-center transition-colors hover:bg-accent"
            >
              <IconTile icon={themeIcon(name)} size="sm" />
              <div>
                <p className="text-sm font-bold leading-tight">{name}</p>
                <p className="text-xs text-muted-foreground">{count} lagu</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}
