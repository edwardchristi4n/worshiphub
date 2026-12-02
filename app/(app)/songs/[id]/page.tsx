import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, FileMusic, Pencil, SquarePen } from "lucide-react";
import AlbumCover from "@/components/album-cover";
import KeyBadge from "@/components/key-badge";
import LoadError from "@/components/load-error";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { listAlbumsForSong } from "@/lib/albums";
import { canEditChord, requireProfile } from "@/lib/auth";
import { parseId } from "@/lib/ids";
import { getSongWithSheet } from "@/lib/songs";
import ChordViewer from "./chord-viewer";

export default function SongDetailPage({ params }: PageProps<"/songs/[id]">) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 md:px-8">
      <Link
        href="/songs"
        className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-lg pr-3 text-sm font-semibold text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        Daftar lagu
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
  const [{ song, sheet, failed }, albums] = await Promise.all([
    getSongWithSheet(supabase, id),
    listAlbumsForSong(supabase, id),
  ]);

  if (failed) return <LoadError title="Lagu gagal dimuat" retryHref={`/songs/${id}`} />;
  if (!song) notFound();

  const isAdmin = profile.role === "admin";
  const canChord = canEditChord(profile.role);
  const hasChord = Boolean(sheet?.isi_chordpro.trim());

  return (
    <>
      <section className="mt-2 rounded-3xl bg-primary p-5 text-primary-foreground">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold leading-tight tracking-tight">{song.judul}</h1>
            <p className="mt-1 text-primary-foreground/80">{song.artis ?? "Penyanyi belum diisi"}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Badge className="border-transparent bg-white/15 text-primary-foreground">{song.tipe}</Badge>
              {song.tema.map((t) => (
                <Badge key={t} className="border-transparent bg-white/15 text-primary-foreground">
                  {t}
                </Badge>
              ))}
              <Badge className="border-transparent bg-white/15 text-primary-foreground">{song.bahasa}</Badge>
            </div>
          </div>
          <div className="flex shrink-0 gap-1.5 rounded-2xl bg-card p-1.5">
            <KeyBadge value={song.key_pria} label="Pria" />
            <KeyBadge value={song.key_wanita} label="Wanita" tone="soft" />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {isAdmin && (
            <Button asChild variant="secondary" className="h-10 rounded-xl bg-card text-primary hover:bg-card/90">
              <Link href={`/songs/${song.id}/edit`}>
                <SquarePen />
                Ubah lagu
              </Link>
            </Button>
          )}
          {canChord && (
            <Button asChild variant="secondary" className="h-10 rounded-xl bg-card text-primary hover:bg-card/90">
              <Link href={`/songs/${song.id}/chord`}>
                <Pencil />
                {hasChord ? "Edit chord" : "Tulis chord"}
              </Link>
            </Button>
          )}
        </div>
      </section>

      {albums.length > 0 && (
        <nav aria-label="Album yang memuat lagu ini" className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-muted-foreground">Ada di album</span>
          {albums.map((album) => (
            <Link
              key={album.id}
              href={`/albums/${album.id}`}
              className="flex items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-3 text-sm font-semibold hover:border-primary/40 hover:text-primary"
            >
              <AlbumCover path={album.cover_path} alt="" sizes="28px" className="size-7 rounded-full" />
              {album.nama}
            </Link>
          ))}
        </nav>
      )}

      {hasChord && sheet ? (
        <ChordViewer
          source={sheet.isi_chordpro}
          catatan={sheet.catatan_teknis}
          keyPria={song.key_pria}
          keyWanita={song.key_wanita}
        />
      ) : (
        <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-10 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-accent text-primary">
            <FileMusic className="size-6" />
          </span>
          <p className="mt-4 font-bold">Chord lagu ini belum ditulis</p>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            {canChord
              ? "Tulis lirik dan chord sekali, nanti tim bisa transpose ke key mana pun."
              : "Minta admin atau pemusik untuk menambahkan chord lagu ini."}
          </p>
          {canChord && (
            <Button asChild className="mt-5 h-11 rounded-xl px-5">
              <Link href={`/songs/${song.id}/chord`}>
                <Pencil />
                Tulis chord sekarang
              </Link>
            </Button>
          )}
        </div>
      )}
    </>
  );
}

function DetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat lagu">
      <Skeleton className="mt-2 h-40 rounded-3xl bg-accent" />
      <Skeleton className="mt-4 h-12 rounded-xl bg-accent" />
      <Skeleton className="mt-4 h-80 rounded-2xl bg-card" />
    </div>
  );
}
