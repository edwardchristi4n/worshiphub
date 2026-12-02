import { Suspense } from "react";
import Link from "next/link";
import { Music, Plus } from "lucide-react";
import LoadError from "@/components/load-error";
import PageHero from "@/components/page-hero";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireProfile } from "@/lib/auth";
import { parseFilterParams } from "@/lib/song-filter";
import { listSongs } from "@/lib/songs";
import SongLibrary from "./song-library";

export const metadata = { title: "Daftar Lagu | WorshipHub" };

export default function SongsPage({ searchParams }: PageProps<"/songs">) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-4 md:px-8 md:py-8">
      <Suspense fallback={<SongsSkeleton />}>
        <SongsContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

type ContentProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

async function SongsContent({ searchParams }: ContentProps) {
  const initialFilter = parseFilterParams(await searchParams);
  const { supabase, profile } = await requireProfile();
  const { songs, failed } = await listSongs(supabase);

  if (failed) return <LoadError title="Daftar lagu gagal dimuat" retryHref="/songs" />;

  const withChord = songs.filter((s) => s.punya_chord).length;

  return (
    <>
      <PageHero
        title="Daftar Lagu"
        subtitle={`${songs.length} lagu di SongBank, ${withChord} sudah punya chord`}
        icon={Music}
        action={
          profile.role === "admin" && (
            <Button asChild className="h-11 rounded-xl px-5 font-bold">
              <Link href="/songs/new">
                <Plus />
                Tambah lagu
              </Link>
            </Button>
          )
        }
      />
      <SongLibrary key={JSON.stringify(initialFilter)} songs={songs} initialFilter={initialFilter} />
    </>
  );
}

function SongsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat daftar lagu">
      <Skeleton className="h-[104px] rounded-3xl bg-card" />
      <Skeleton className="mt-3 h-12 rounded-xl bg-card" />
      <Skeleton className="mt-3 h-11 rounded-xl bg-card" />
      <div className="mt-6 space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-[84px] rounded-2xl bg-card" />
        ))}
      </div>
    </div>
  );
}
