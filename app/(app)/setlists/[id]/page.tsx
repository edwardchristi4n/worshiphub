import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, CalendarDays, ListMusic, Pencil, StickyNote } from "lucide-react";
import LoadError from "@/components/load-error";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { canManageSetlist, requireProfile } from "@/lib/auth";
import { parseUUID } from "@/lib/ids";
import { listSongOptions } from "@/lib/songs";
import { getSetlist, listProfileOptions } from "@/lib/setlists";
import type { ProfileOption, SongOption } from "@/lib/types";
import DeleteSetlistButton from "../_form/delete-setlist-button";
import SetlistItems from "../_item/setlist-items";
import SetlistAccess from "./_access/setlist-access";

export const metadata = { title: "Detail Setlist | WorshipHub" };

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

export default function SetlistDetailPage({ params }: PageProps<"/setlists/[id]">) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 md:px-8">
      <Link
        href="/setlists"
        className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-lg pr-3 text-sm font-semibold text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        Semua setlist
      </Link>
      <Suspense fallback={<DetailSkeleton />}>
        <DetailContent params={params} />
      </Suspense>
    </main>
  );
}

async function DetailContent({ params }: { params: Promise<{ id: string }> }) {
  const id = parseUUID((await params).id);
  if (id === null) notFound();

  const { profile, supabase } = await requireProfile();
  const canManage = canManageSetlist(profile.role);

  const [{ setlist, failed }, { options, failed: optionsFailed }, { profiles, failed: profilesFailed }] =
    await Promise.all([
      getSetlist(supabase, id),
      canManage ? listSongOptions(supabase) : Promise.resolve({ options: [] as SongOption[], failed: false }),
      canManage
        ? listProfileOptions(supabase)
        : Promise.resolve({ profiles: [] as ProfileOption[], failed: false }),
    ]);
  if (failed || optionsFailed || profilesFailed) {
    return <LoadError title="Setlist gagal dimuat" retryHref={`/setlists/${id}`} />;
  }
  if (!setlist) notFound();

  return (
    <>
      <section className="mt-2 rounded-3xl bg-ink p-5 text-white">
        <p className="text-sm font-semibold text-white/70">Setlist ibadah</p>
        <h1 className="mt-1 text-2xl font-extrabold leading-tight tracking-tight">{setlist.nama_ibadah}</h1>
        <p className="mt-2 flex items-center gap-1.5 text-white/80">
          <CalendarDays className="size-4" />
          <time dateTime={setlist.tanggal}>{dateFormat.format(new Date(setlist.tanggal))}</time>
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-white/70">
          <ListMusic className="size-4" />
          {setlist.items.length} lagu
        </p>
        {setlist.catatan && (
          <p className="mt-3 flex items-start gap-2 rounded-2xl bg-white/10 p-3 text-sm">
            <StickyNote className="mt-0.5 size-4 shrink-0" />
            <span className="whitespace-pre-line">{setlist.catatan}</span>
          </p>
        )}
        {canManage && (
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild variant="secondary" className="h-10 rounded-xl bg-card text-primary hover:bg-card/90">
              <Link href={`/setlists/${setlist.id}/edit`}>
                <Pencil />
                Ubah setlist
              </Link>
            </Button>
            <DeleteSetlistButton id={setlist.id} namaIbadah={setlist.nama_ibadah} />
          </div>
        )}
      </section>

      <SetlistAccess
        setlistId={setlist.id}
        myId={profile.id}
        creator={setlist.creator}
        collaborators={setlist.collaborators}
        options={profiles}
        canManage={canManage}
      />

      <SetlistItems
        key={JSON.stringify(setlist.items)}
        setlistId={setlist.id}
        items={setlist.items}
        options={options}
        canManage={canManage}
      />
    </>
  );
}

function DetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat setlist">
      <Skeleton className="mt-2 h-56 rounded-3xl bg-ink" />
      <Skeleton className="mt-4 h-20 rounded-3xl bg-card" />
      <Skeleton className="mt-2 h-20 rounded-3xl bg-card" />
      <Skeleton className="mt-2 h-20 rounded-3xl bg-card" />
    </div>
  );
}
