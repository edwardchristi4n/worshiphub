import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import LoadError from "@/components/load-error";
import { Skeleton } from "@/components/ui/skeleton";
import { requireProfile } from "@/lib/auth";
import { listThemes } from "@/lib/songs";
import SongForm from "../_form/song-form";

export const metadata = { title: "Tambah Lagu | WorshipHub" };

export default function NewSongPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 md:px-8">
      <Link
        href="/songs"
        className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-lg pr-3 text-sm font-semibold text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        Daftar lagu
      </Link>
      <h1 className="text-2xl font-extrabold tracking-tight">Tambah lagu</h1>
      <Suspense fallback={<Skeleton className="mt-4 h-96 rounded-3xl bg-card" />}>
        <NewSongContent />
      </Suspense>
    </main>
  );
}

async function NewSongContent() {
  const { supabase, profile } = await requireProfile();
  if (profile.role !== "admin") redirect("/songs");

  const { themes, failed } = await listThemes(supabase);
  if (failed) return <LoadError title="Daftar tema gagal dimuat" retryHref="/songs/new" />;

  return (
    <SongForm
      initial={{
        id: null,
        judul: "",
        artis: null,
        tipe: "Worship",
        bahasa: "Indonesia",
        key_pria: null,
        key_wanita: null,
        tempo: null,
        time_signature: null,
        tema_ids: [],
      }}
      themes={themes}
    />
  );
}
