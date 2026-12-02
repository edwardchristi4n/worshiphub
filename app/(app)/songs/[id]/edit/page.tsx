import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import LoadError from "@/components/load-error";
import { Skeleton } from "@/components/ui/skeleton";
import { requireProfile } from "@/lib/auth";
import { parseId } from "@/lib/ids";
import { getSongForEdit, listThemes } from "@/lib/songs";
import SongForm from "../../_form/song-form";

export const metadata = { title: "Ubah Lagu | WorshipHub" };

export default function EditSongPage({ params }: PageProps<"/songs/[id]/edit">) {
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
  if (profile.role !== "admin") redirect(`/songs/${id}`);

  const [{ song, failed }, { themes, failed: themesFailed }] = await Promise.all([
    getSongForEdit(supabase, id),
    listThemes(supabase),
  ]);
  if (failed || themesFailed) return <LoadError title="Lagu gagal dimuat" retryHref={`/songs/${id}/edit`} />;
  if (!song) notFound();

  return (
    <>
      <Link
        href={`/songs/${song.id}`}
        className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-lg pr-3 text-sm font-semibold text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        Kembali ke lagu
      </Link>
      <h1 className="text-2xl font-extrabold tracking-tight">Ubah lagu</h1>
      <SongForm initial={song} themes={themes} />
    </>
  );
}
