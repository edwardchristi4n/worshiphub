import Link from "next/link";
import { Suspense } from "react";
import { Disc3, Plus } from "lucide-react";
import AlbumCard from "@/components/album-card";
import LoadError from "@/components/load-error";
import PageHero from "@/components/page-hero";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { listAlbums } from "@/lib/albums";
import { requireProfile } from "@/lib/auth";

export const metadata = { title: "Album | WorshipHub" };

export default function AlbumsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-4 md:px-8 md:py-8">
      <Suspense fallback={<AlbumsSkeleton />}>
        <AlbumsContent />
      </Suspense>
    </main>
  );
}

async function AlbumsContent() {
  const { supabase, profile } = await requireProfile();
  const { albums, failed } = await listAlbums(supabase);

  if (failed) return <LoadError title="Daftar album gagal dimuat" retryHref="/albums" />;

  const isAdmin = profile.role === "admin";

  return (
    <>
      <PageHero
        title="Album"
        subtitle={albums.length ? `${albums.length} album tersimpan` : "Kelompokkan lagu sesuai album rilisannya"}
        icon={Disc3}
        action={
          isAdmin && (
            <Button asChild className="h-11 rounded-xl px-4 font-bold">
              <Link href="/albums/new">
                <Plus />
                Tambah album
              </Link>
            </Button>
          )
        }
      />

      {albums.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-accent text-primary">
            <Disc3 className="size-6" />
          </span>
          <p className="mt-4 font-bold">Belum ada album</p>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            {isAdmin
              ? "Tambahkan album pertama, misalnya album NDC Worship, lalu pilih lagu yang ada di dalamnya."
              : "Admin tim bisa menambahkan album beserta foto cover."}
          </p>
        </div>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
          {albums.map((album) => (
            <li key={album.id}>
              <AlbumCard album={album} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function AlbumsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat album">
      <Skeleton className="h-[104px] rounded-3xl bg-card" />
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="aspect-square rounded-2xl bg-card" />
        ))}
      </div>
    </div>
  );
}
