import Image from "next/image";
import { Disc3 } from "lucide-react";
import { coverUrl } from "@/lib/albums";
import { cn } from "@/lib/utils";

type Props = {
  path: string | null;
  /** URL lokal (blob) saat admin baru memilih foto. */
  previewUrl?: string | null;
  alt: string;
  sizes: string;
  className?: string;
};

export default function AlbumCover({ path, previewUrl, alt, sizes, className }: Props) {
  const src = previewUrl ?? coverUrl(path);
  // Blob URL (pratinjau upload lokal) tidak bisa dioptimasi server; cover Supabase ya.
  const isPreview = src?.startsWith("blob:") ?? false;
  return (
    <div className={cn("relative aspect-square overflow-hidden rounded-2xl bg-accent", className)}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} unoptimized={isPreview} className="object-cover" />
      ) : (
        <div className="flex size-full items-center justify-center text-primary/40">
          <Disc3 className="size-1/3" strokeWidth={1.5} aria-hidden />
        </div>
      )}
    </div>
  );
}
