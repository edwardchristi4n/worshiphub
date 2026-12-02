import Link from "next/link";
import AlbumCover from "@/components/album-cover";
import type { Album } from "@/lib/types";

export default function AlbumCard({ album }: { album: Album }) {
  const meta = [album.artis, album.tahun].filter(Boolean).join(", ");
  return (
    <Link href={`/albums/${album.id}`} className="group block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4">
      <AlbumCover
        path={album.cover_path}
        alt={`Cover album ${album.nama}`}
        sizes="(min-width: 1024px) 200px, 45vw"
        className="border transition-colors group-hover:border-primary/40"
      />
      <p className="mt-2 truncate font-bold group-hover:text-primary">{album.nama}</p>
      <p className="truncate text-sm text-muted-foreground">
        {meta || "Penyanyi belum diisi"}
      </p>
      <p className="text-xs font-semibold text-primary">{album.jumlah_lagu} lagu</p>
    </Link>
  );
}
