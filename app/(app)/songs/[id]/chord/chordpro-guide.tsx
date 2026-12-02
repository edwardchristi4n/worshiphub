import { CircleHelp } from "lucide-react";

const EXAMPLES = [
  { code: "[G]Kata", desc: "Chord ditulis dalam kurung siku, tepat sebelum suku kata." },
  { code: "{start_of_verse: Verse 1}", desc: "Awal bagian verse. Tutup dengan {end_of_verse}." },
  { code: "{start_of_chorus}", desc: "Awal reff. Tutup dengan {end_of_chorus}." },
  { code: "{start_of_bridge}", desc: "Awal bridge. Tutup dengan {end_of_bridge}." },
  { code: "{start_of_intro}", desc: "Awal intro. Tutup dengan {end_of_intro}." },
  { code: "{start_of_grid: Intro}", desc: "Bagian berisi bar chord saja, misalnya | G . . D | Em |. Titik berarti ketukan lanjutan. Tutup dengan {end_of_grid}." },
  { code: "{c: Ulangi 2x}", desc: "Catatan kecil di dalam lagu." },
];

export default function ChordProGuide() {
  return (
    <details className="group rounded-2xl border bg-card">
      <summary className="flex h-12 cursor-pointer list-none items-center gap-2 px-4 text-sm font-semibold [&::-webkit-details-marker]:hidden">
        <CircleHelp className="size-4 text-primary" />
        Cara menulis chord
        <span className="ml-auto text-xs font-medium text-muted-foreground group-open:hidden">Lihat</span>
      </summary>
      <ul className="space-y-2 border-t px-4 py-3 text-sm">
        {EXAMPLES.map((e) => (
          <li key={e.code} className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <code className="shrink-0 rounded-md bg-accent px-1.5 py-0.5 font-mono text-[13px] text-accent-foreground sm:w-52">
              {e.code}
            </code>
            <span className="text-muted-foreground">{e.desc}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}
