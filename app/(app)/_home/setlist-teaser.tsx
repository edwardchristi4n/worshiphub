import Link from "next/link";
import { CalendarDays, ChevronRight } from "lucide-react";

export default function SetlistTeaser() {
  return (
    <Link
      href="/setlists"
      className="flex h-full items-center gap-4 rounded-3xl bg-ink p-5 text-white transition-colors hover:bg-ink/95"
    >
      <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/12">
        <CalendarDays className="size-6" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-extrabold">Setlist ibadah</p>
        <p className="text-sm text-white/75">Lihat dan susun lagu untuk setiap jadwal ibadah.</p>
      </div>
      <ChevronRight className="size-5 shrink-0" />
    </Link>
  );
}
