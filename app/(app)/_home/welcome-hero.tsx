import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";

function firstName(nama: string) {
  return nama.trim().split(/\s+/)[0] || "kamu";
}

type Props = { nama: string; total: number; withChord: number };

export default function WelcomeHero({ nama, total, withChord }: Props) {
  return (
    <section className="rounded-3xl bg-primary p-6 text-primary-foreground md:p-8">
      <p className="text-sm font-semibold text-primary-foreground/80">Halo, {firstName(nama)}</p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight md:text-4xl">Mau buka lagu apa?</h1>
      <p className="mt-2 text-primary-foreground/80">
        {total} lagu di SongBank, {withChord} sudah punya chord.
      </p>
      <form
        action="/songs"
        role="search"
        className="mt-6 flex w-full max-w-2xl items-center gap-2 rounded-2xl bg-card p-2 text-foreground"
      >
        <Search className="ml-2 size-5 shrink-0 text-muted-foreground" />
        <input
          name="q"
          type="search"
          placeholder="Judul atau penyanyi"
          aria-label="Cari lagu"
          className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
        />
        <Button type="submit" className="h-11 shrink-0 rounded-xl px-5 font-bold">
          Cari
        </Button>
      </form>
    </section>
  );
}
