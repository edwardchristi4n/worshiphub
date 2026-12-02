import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { canManageSetlist, requireProfile } from "@/lib/auth";
import SetlistForm from "../_form/setlist-form";

export const metadata = { title: "Buat Setlist | WorshipHub" };

export default function NewSetlistPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 md:px-8">
      <Link
        href="/setlists"
        className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-lg pr-3 text-sm font-semibold text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        Semua setlist
      </Link>
      <h1 className="text-2xl font-extrabold tracking-tight">Buat setlist</h1>
      <Suspense fallback={<Skeleton className="mt-4 h-72 rounded-3xl bg-card" />}>
        <NewSetlistContent />
      </Suspense>
    </main>
  );
}

async function NewSetlistContent() {
  const { profile } = await requireProfile();
  if (!canManageSetlist(profile.role)) redirect("/setlists");

  const tanggal = new Date().toISOString().slice(0, 10);

  return (
    <SetlistForm
      initial={{
        id: null,
        namaIbadah: "",
        tanggal,
        catatan: "",
      }}
    />
  );
}
