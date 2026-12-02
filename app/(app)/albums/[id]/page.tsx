import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ChevronRight, Pencil } from "lucide-react";
import AlbumCover from "@/components/album-cover";
import KeyBadge from "@/components/key-badge";
import LoadError from "@/components/load-error";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getAlbum } from "@/lib/albums";
import { requireProfile } from "@/lib/auth";
import { parseId } from "@/lib/ids";

export default function AlbumDetailPage({ params }: PageProps<"/albums/[id]">) {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 md:px-8">
      <Link
        href="/albums"
        className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-lg pr-3 text-sm font-semibold text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        Semua album
      </Link>
      <Suspense fallback={<DetailSkeleton />}>
        <DetailContent params={params} />
      </Suspense>
    </main>
  );
}

async function DetailContent({ params }: { params: Promise<{ id: string }> }) {
  const id = parseId((await params).id);
  if (id === null) notFound();

  const { supabase, profile } = await requireProfile();
  const { album, failed } = await getAlbum(supabase, id);

  if (failed) return <LoadError title="Album gagal dimuat" retryHref={`/albums/${id}`} />;
  if (!album) notFound();

  const meta = [album.artis, album.tahun].filter(Boolean).join(", ");

  return (
    <>
      <section className="mt-2 flex flex-col gap-5 rounded-3xl border bg-card p-5 sm:flex-row sm:items-end">
        <AlbumCover
          path={album.cover_path}
          alt={`Cover album ${album.nama}`}
          sizes="(min-width: 640px) 192px, 60vw"
          className="w-48 max-w-[60vw] shrink-0 border"
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-primary">Album</p>
          <h1 className="mt-1 text-3xl font-extrabold leading-tight tracking-tight">{album.nama}</h1>
          <p className="mt-1 text-muted-foreground">{meta || "Penyanyi belum diisi"}</p>
          <p className="mt-1 text-sm text-muted-foreground">{album.tracks.length} lagu</p>
          {profile.role === "admin" && (
            <Button asChild variant="outline" className="mt-4 h-10 rounded-xl">
              <Link href={`/albums/${album.id}/edit`}>
                <Pencil />
                Ubah album
              </Link>
            </Button>
          )}
        </div>
      </section>

      {album.tracks.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed bg-card px-6 py-10 text-center text-sm text-muted-foreground">
          Belum ada lagu di album ini.
        </p>
      ) : (
        <ol className="mt-4 divide-y rounded-3xl border bg-card">
          {album.tracks.map((track, i) => (
            <li key={track.id}>
              <Link href={`/songs/${track.id}`} className="group flex items-center gap-3 px-4 py-3 hover:bg-muted/60">
                <span className="w-6 shrink-0 text-right text-sm font-semibold tabular-nums text-muted-foreground">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold group-hover:text-primary">{track.judul}</p>
                  <p className="truncate text-sm text-muted-foreground">{track.artis ?? "Penyanyi belum diisi"}</p>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <KeyBadge value={track.key_pria} label="Pria" />
                  <KeyBadge value={track.key_wanita} label="Wanita" tone="soft" />
                </div>
                <ChevronRight className="hidden size-5 shrink-0 text-muted-foreground sm:block" />
              </Link>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

function DetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat album">
      <Skeleton className="mt-2 h-60 rounded-3xl bg-card" />
      <Skeleton className="mt-4 h-72 rounded-3xl bg-card" />
    </div>
  );
}
