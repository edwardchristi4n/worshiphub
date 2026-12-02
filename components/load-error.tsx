import Link from "next/link";
import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = { title: string; retryHref: string };

export default function LoadError({ title, retryHref }: Props) {
  return (
    <div role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5">
      <div className="flex gap-3">
        <CircleAlert className="mt-0.5 size-5 shrink-0 text-red-700" />
        <div>
          <p className="font-bold text-red-900">{title}</p>
          <p className="mt-1 text-sm text-red-800">
            Periksa koneksi internet lalu muat ulang. Jika masih gagal, hubungi admin tim.
          </p>
          <Button asChild variant="destructive" className="mt-4 rounded-xl">
            <Link href={retryHref} prefetch={false}>
              Muat ulang
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
