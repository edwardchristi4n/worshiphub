import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import IconTile from "@/components/icon-tile";
import SectionCard from "@/components/section-card";

export type SongListItem = {
  songId: number;
  judul: string;
  artis: string | null;
  keyPria: string | null;
  date: string;
};

type Props = {
  title: string;
  description: string;
  action: { href: string; label: string };
  items: SongListItem[];
  empty: { icon: LucideIcon; title: string; body: string };
};

const dateFormat = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" });

export default function SongListCard({ title, description, action, items, empty }: Props) {
  return (
    <SectionCard title={title} description={description} action={action}>
      {items.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl bg-background px-4 py-8 text-center">
          <IconTile icon={empty.icon} />
          <p className="mt-3 text-sm font-bold">{empty.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{empty.body}</p>
        </div>
      ) : (
        <ul className="divide-y">
          {items.map((item) => (
            <li key={item.songId}>
              <Link href={`/songs/${item.songId}`} className="group flex items-center gap-3 py-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent font-extrabold text-accent-foreground">
                  {item.keyPria ?? "?"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold group-hover:text-primary">{item.judul}</p>
                  <p className="truncate text-sm text-muted-foreground">{item.artis ?? "Penyanyi belum diisi"}</p>
                </div>
                <time dateTime={item.date} className="shrink-0 text-xs text-muted-foreground">
                  {dateFormat.format(new Date(item.date))}
                </time>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
