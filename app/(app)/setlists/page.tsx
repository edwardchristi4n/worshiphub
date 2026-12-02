import Link from "next/link";
import { Suspense } from "react";
import { CalendarDays, ListMusic, Plus } from "lucide-react";
import LoadError from "@/components/load-error";
import PageHero from "@/components/page-hero";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { canManageSetlist, requireProfile } from "@/lib/auth";
import { listSetlists } from "@/lib/setlists";

export const metadata = { title: "Setlist | WorshipHub" };

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

export default function SetlistsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-4 md:px-8 md:py-8">
      <Suspense fallback={<ListSkeleton />}>
        <SetlistsContent />
      </Suspense>
    </main>
  );
}

async function SetlistsContent() {
  const { profile, supabase } = await requireProfile();
  const { setlists, failed } = await listSetlists(supabase);

  if (failed) return <LoadError title="Setlist gagal dimuat" retryHref="/setlists" />;

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = setlists
    .filter((s) => s.tanggal >= today)
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  const past = setlists.filter((s) => s.tanggal < today);

  return (
    <>
      <PageHero
        title="Setlist"
        subtitle="Susunan lagu untuk setiap ibadah"
        icon={ListMusic}
        action={
          canManageSetlist(profile.role) && (
            <Button asChild className="h-11 rounded-xl px-5 font-bold">
              <Link href="/setlists/new">
                <Plus />
                Buat setlist
              </Link>
            </Button>
          )
        }
      />

      <section aria-labelledby="setlist-akan-datang" className="mt-6">
        <h2 id="setlist-akan-datang" className="text-sm font-extrabold text-primary">
          Akan datang
        </h2>
        {upcoming.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed bg-card px-4 py-6 text-center text-sm text-muted-foreground">
            Belum ada setlist untuk ibadah mendatang.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {upcoming.map((setlist) => (
              <li key={setlist.id}>
                <SetlistCard setlist={setlist} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="setlist-sudah-lewat" className="mt-8">
        <h2 id="setlist-sudah-lewat" className="text-sm font-extrabold text-primary">
          Sudah lewat
        </h2>
        {past.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed bg-card px-4 py-6 text-center text-sm text-muted-foreground">
            Belum ada riwayat setlist.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {past.map((setlist) => (
              <li key={setlist.id}>
                <SetlistCard setlist={setlist} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

type CardProps = { setlist: Awaited<ReturnType<typeof listSetlists>>["setlists"][number] };

function SetlistCard({ setlist }: CardProps) {
  return (
    <Link
      href={`/setlists/${setlist.id}`}
      className="group flex items-center gap-4 rounded-2xl bg-ink p-4 text-white transition-colors hover:bg-ink/95"
    >
      <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/12">
        <CalendarDays className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold group-hover:text-white">{setlist.nama_ibadah}</p>
        <p className="mt-0.5 text-sm text-white/75">
          {dateFormat.format(new Date(setlist.tanggal))} · {setlist.jumlah_lagu} lagu
        </p>
      </div>
      <span className="shrink-0 text-sm font-semibold text-white/60">{setlist.jumlah_lagu > 0 ? "Buka" : "Kosong"}</span>
    </Link>
  );
}

function ListSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat setlist">
      <Skeleton className="h-[104px] rounded-3xl bg-card" />
      <Skeleton className="mt-4 h-16 rounded-2xl bg-ink" />
      <Skeleton className="mt-2 h-16 rounded-2xl bg-ink" />
      <Skeleton className="mt-2 h-16 rounded-2xl bg-ink" />
    </div>
  );
}
