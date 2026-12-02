import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import LoadError from "@/components/load-error";
import { Skeleton } from "@/components/ui/skeleton";
import { getAlbum } from "@/lib/albums";
import { requireProfile } from "@/lib/auth";
import { parseId } from "@/lib/ids";
import { listSongOptions } from "@/lib/songs";
import AlbumForm from "../../_form/album-form";

export const metadata = { title: "Ubah Album | WorshipHub" };

export default function EditAlbumPage({ params }: PageProps<"/albums/[id]/edit">) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 md:px-8">
      <Suspense fallback={<Skeleton className="mt-6 h-96 rounded-3xl bg-card" />}>
        <EditContent params={params} />
      </Suspense>
    </main>
  );
}

async function EditContent({ params }: { params: Promise<{ id: string }> }) {
  const id = parseId((await params).id);
  if (id === null) notFound();

  const { supabase, profile } = await requireProfile();
  if (profile.role !== "admin") redirect(`/albums/${id}`);

  const [{ album, failed }, { options, failed: optionsFailed }] = await Promise.all([
    getAlbum(supabase, id),
    listSongOptions(supabase),
  ]);
  if (failed || optionsFailed) return <LoadError title="Album gagal dimuat" retryHref={`/albums/${id}/edit`} />;
  if (!album) notFound();

  return (
    <>
      <Link
        href={`/albums/${album.id}`}
        className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-lg pr-3 text-sm font-semibold text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        Kembali ke album
      </Link>
      <h1 className="text-2xl font-extrabold tracking-tight">Ubah album</h1>
      <AlbumForm
        initial={{
          id: album.id,
          nama: album.nama,
          artis: album.artis ?? "",
          tahun: album.tahun,
          coverPath: album.cover_path,
          songs: album.tracks.map(({ id, judul, artis }) => ({ id, judul, artis })),
        }}
        options={options}
      />
    </>
  );
}
