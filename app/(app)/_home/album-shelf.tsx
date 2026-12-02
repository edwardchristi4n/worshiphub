import Link from "next/link";
import { Plus } from "lucide-react";
import AlbumCard from "@/components/album-card";
import SectionCard from "@/components/section-card";
import type { Album } from "@/lib/types";

type Props = { albums: Album[]; isAdmin: boolean };

export default function AlbumShelf({ albums, isAdmin }: Props) {
  return (
    <SectionCard
      title="Album"
      description="Lagu dikelompokkan sesuai album rilisannya"
      action={{ href: "/albums", label: "Semua album" }}
    >
      {albums.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl bg-background px-4 py-8 text-center">
          <p className="text-sm font-bold">Belum ada album</p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {isAdmin ? "Tambahkan album lengkap dengan foto cover dan daftar lagunya." : "Admin tim bisa menambahkan album."}
          </p>
          {isAdmin && (
            <Link
              href="/albums/new"
              className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="size-4" />
              Tambah album
            </Link>
          )}
        </div>
      ) : (
        <ul className="-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-1">
          {albums.map((album) => (
            <li key={album.id} className="w-36 shrink-0 snap-start sm:w-40">
              <AlbumCard album={album} />
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
