import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import LoadError from "@/components/load-error";
import { Skeleton } from "@/components/ui/skeleton";
import { canEditChord, requireProfile } from "@/lib/auth";
import { parseChordPro } from "@/lib/chord/parse";
import { ALL_KEYS } from "@/lib/chord/transpose";
import { parseId } from "@/lib/ids";
import { getSongWithSheet } from "@/lib/songs";
import ChordEditor from "./chord-editor";

export const metadata = { title: "Tulis Chord | WorshipHub" };

const TEMPLATE = `{start_of_intro}
[G] [D] [Em] [C]
{end_of_intro}

{start_of_verse: Verse 1}
[G]Tulis lirik [D]baris pertama
[Em]Lanjutkan baris [C]kedua
{end_of_verse}

{start_of_chorus}
[C]Tulis lirik [D]reff di [G]sini
{c: Ulangi 2x}
{end_of_chorus}
`;

export default function ChordEditPage({ params }: PageProps<"/songs/[id]/chord">) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 md:px-8">
      <Suspense fallback={<Skeleton className="mt-6 h-96 rounded-2xl bg-accent" />}>
        <EditContent params={params} />
      </Suspense>
    </main>
  );
}

async function EditContent({ params }: { params: Promise<{ id: string }> }) {
  const id = parseId((await params).id);
  if (id === null) notFound();

  const { supabase, profile } = await requireProfile();
  if (!canEditChord(profile.role)) redirect(`/songs/${id}`);

  const { song, sheet, failed } = await getSongWithSheet(supabase, id);
  if (failed) return <LoadError title="Lagu gagal dimuat" retryHref={`/songs/${id}/chord`} />;
  if (!song) notFound();

  const source = sheet?.isi_chordpro ?? "";
  // Editor chord memakai key mayor (ALL_KEYS). Key lagu boleh minor (Am),
  // jadi ambil nada dasarnya; bila tetap tidak dikenal, kembali ke C.
  const rawKey = parseChordPro(source).key ?? song.key_pria ?? "C";
  const majorKey = ALL_KEYS.includes(rawKey) ? rawKey : rawKey.replace(/m$/, "");
  const initialKey = ALL_KEYS.includes(majorKey) ? majorKey : "C";

  return (
    <>
      <Link
        href={`/songs/${song.id}`}
        className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-lg pr-3 text-sm font-semibold text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        Kembali ke lagu
      </Link>
      <h1 className="text-2xl font-extrabold tracking-tight">{sheet ? "Edit chord" : "Tulis chord"}</h1>
      <p className="mt-1 text-muted-foreground">
        {song.judul}
        {song.artis ? `, ${song.artis}` : ""}
      </p>
      <ChordEditor
        songId={song.id}
        judul={song.judul}
        initialSource={source || TEMPLATE}
        initialCatatan={sheet?.catatan_teknis ?? ""}
        initialKey={initialKey}
        hasChord={Boolean(sheet)}
      />
    </>
  );
}
