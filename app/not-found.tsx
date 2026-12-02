import Link from "next/link";
import BrandMark from "@/components/brand-mark";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <BrandMark className="size-12" />
      <h1 className="mt-5 text-xl font-extrabold">Halaman tidak ditemukan</h1>
      <p className="mt-1 max-w-xs text-sm text-muted-foreground">
        Lagu atau halaman ini mungkin sudah dihapus, atau alamatnya salah ketik.
      </p>
      <Button asChild className="mt-6 h-11 rounded-xl px-5">
        <Link href="/songs">Kembali ke Daftar Lagu</Link>
      </Button>
    </main>
  );
}
