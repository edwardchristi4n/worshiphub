import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import LoadError from "@/components/load-error";
import { Skeleton } from "@/components/ui/skeleton";
import { requireProfile } from "@/lib/auth";
import { listSongOptions } from "@/lib/songs";
import AlbumForm from "../_form/album-form";

export const metadata = { title: "Tambah Album | WorshipHub" };

export default function NewAlbumPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 md:px-8">
      <Link
        href="/albums"
        className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-lg pr-3 text-sm font-semibold text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        Semua album
      </Link>
      <h1 className="text-2xl font-extrabold tracking-tight">Tambah album</h1>
      <Suspense fallback={<Skeleton className="mt-4 h-96 rounded-3xl bg-card" />}>
        <NewAlbumContent />
      </Suspense>
    </main>
  );
}

async function NewAlbumContent() {
  const { supabase, profile } = await requireProfile();
  if (profile.role !== "admin") redirect("/albums");

  const { options, failed } = await listSongOptions(supabase);
  if (failed) return <LoadError title="Daftar lagu gagal dimuat" retryHref="/albums/new" />;

  return (
    <AlbumForm
      initial={{ id: null, nama: "", artis: "", tahun: null, coverPath: null, songs: [] }}
      options={options}
    />
  );
}
