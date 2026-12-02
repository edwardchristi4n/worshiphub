import { Suspense } from "react";
import { FileMusic, Music } from "lucide-react";
import LoadError from "@/components/load-error";
import { Skeleton } from "@/components/ui/skeleton";
import { listAlbums } from "@/lib/albums";
import { requireProfile } from "@/lib/auth";
import { computeSongStats } from "@/lib/song-stats";
import { listNewSongs, listRecentChords, listSongs } from "@/lib/songs";
import AlbumShelf from "./_home/album-shelf";
import SetlistTeaser from "./_home/setlist-teaser";
import SongListCard from "./_home/song-list-card";
import ThemeGrid from "./_home/theme-grid";
import WelcomeHero from "./_home/welcome-hero";

export const metadata = { title: "Beranda | WorshipHub" };

const SHELF_SIZE = 10;

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-4 md:px-8 md:py-8">
      <Suspense fallback={<HomeSkeleton />}>
        <HomeContent />
      </Suspense>
    </main>
  );
}

async function HomeContent() {
  const { supabase, profile } = await requireProfile();
  const [{ songs, failed }, { albums }, { recent }, { songs: newSongs }] = await Promise.all([
    listSongs(supabase),
    listAlbums(supabase, SHELF_SIZE),
    listRecentChords(supabase),
    listNewSongs(supabase),
  ]);

  if (failed) return <LoadError title="Beranda gagal dimuat" retryHref="/" />;

  const stats = computeSongStats(songs);

  return (
    <div className="space-y-5">
      <WelcomeHero nama={profile.nama} total={stats.total} withChord={stats.withChord} />
      <AlbumShelf albums={albums} isAdmin={profile.role === "admin"} />
      <div className="grid gap-5 lg:grid-cols-2">
        <SongListCard
          title="Chord terbaru"
          description="Chord yang baru ditulis atau diperbarui"
          action={{ href: "/songs?chord=ada", label: "Lihat" }}
          items={recent.map(({ songId, updatedAt, song }) => ({
            songId,
            judul: song.judul,
            artis: song.artis,
            keyPria: song.key_pria,
            date: updatedAt,
          }))}
          empty={{ icon: FileMusic, title: "Belum ada chord", body: "Admin bisa menulis chord dari halaman lagu mana pun." }}
        />
        <SongListCard
          title="Lagu baru"
          description="Lagu yang terakhir masuk SongBank"
          action={{ href: "/songs", label: "Semua lagu" }}
          items={newSongs.map((s) => ({
            songId: s.id,
            judul: s.judul,
            artis: s.artis,
            keyPria: s.key_pria,
            date: s.created_at,
          }))}
          empty={{ icon: Music, title: "Belum ada lagu", body: "Lagu yang ditambahkan admin akan muncul di sini." }}
        />
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <ThemeGrid themes={stats.themes} />
        <SetlistTeaser />
      </div>
    </div>
  );
}

function HomeSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat beranda" className="space-y-5">
      <Skeleton className="h-56 rounded-3xl bg-card" />
      <Skeleton className="h-64 rounded-3xl bg-card" />
      <div className="grid gap-5 lg:grid-cols-2">
        <Skeleton className="h-72 rounded-3xl bg-card" />
        <Skeleton className="h-72 rounded-3xl bg-card" />
      </div>
    </div>
  );
}
