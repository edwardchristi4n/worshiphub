import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import LoadError from "@/components/load-error";
import { Skeleton } from "@/components/ui/skeleton";
import { canManageSetlist, requireProfile } from "@/lib/auth";
import { parseUUID } from "@/lib/ids";
import { getSetlist } from "@/lib/setlists";
import SetlistForm from "../../_form/setlist-form";

export const metadata = { title: "Ubah Setlist | WorshipHub" };

export default function EditSetlistPage({ params }: PageProps<"/setlists/[id]/edit">) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 md:px-8">
      <Suspense fallback={<Skeleton className="mt-6 h-72 rounded-3xl bg-card" />}>
        <EditContent params={params} />
      </Suspense>
    </main>
  );
}

async function EditContent({ params }: { params: Promise<{ id: string }> }) {
  const id = parseUUID((await params).id);
  if (id === null) notFound();

  const { profile, supabase } = await requireProfile();
  if (!canManageSetlist(profile.role)) redirect(`/setlists/${id}`);

  const { setlist, failed } = await getSetlist(supabase, id);
  if (failed) return <LoadError title="Setlist gagal dimuat" retryHref={`/setlists/${id}/edit`} />;
  if (!setlist) notFound();

  return (
    <>
      <Link
        href={`/setlists/${setlist.id}`}
        className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-lg pr-3 text-sm font-semibold text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        Kembali ke setlist
      </Link>
      <h1 className="text-2xl font-extrabold tracking-tight">Ubah setlist</h1>
      <SetlistForm
        initial={{
          id: setlist.id,
          namaIbadah: setlist.nama_ibadah,
          tanggal: setlist.tanggal,
          catatan: setlist.catatan ?? "",
        }}
      />
    </>
  );
}
