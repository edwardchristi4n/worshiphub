import type { GridBar, ParsedSheet, SectionType, SheetLine } from "@/lib/chord/parse";
import { cn } from "@/lib/utils";

const SECTION_STYLE: Record<SectionType, string> = {
  verse: "bg-accent text-accent-foreground",
  chorus: "bg-primary text-primary-foreground",
  bridge: "bg-ink text-white",
  intro: "border border-primary/30 text-primary",
  other: "bg-muted text-muted-foreground",
};

const SECTION_BAR: Record<SectionType, string> = {
  verse: "border-accent",
  chorus: "border-primary",
  bridge: "border-ink",
  intro: "border-primary/30",
  other: "border-transparent",
};

type RenderChord = (chord: string) => string;

type Props = {
  sheet: ParsedSheet;
  renderChord: RenderChord;
  scale: number;
};

export default function ChordSheetView({ sheet, renderChord, scale }: Props) {
  return (
    <div className="space-y-6" style={{ fontSize: `${scale}rem` }}>
      {sheet.sections.map((section, i) => {
        const columns = Math.max(0, ...section.lines.map((l) => (l.kind === "grid" ? l.bars.length : 0)));
        return (
          <section key={i} className={cn("border-l-[3px] pl-3", SECTION_BAR[section.type])}>
            {section.label && (
              <span
                className={cn(
                  "mb-2 inline-block rounded-md px-2 py-0.5 text-[0.75em] font-bold",
                  SECTION_STYLE[section.type]
                )}
              >
                {section.label}
              </span>
            )}
            <div className="space-y-1">
              {section.lines.map((line, j) => (
                <Line key={j} line={line} renderChord={renderChord} columns={columns} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

type LineProps = { line: SheetLine; renderChord: RenderChord; columns: number };

function Line({ line, renderChord, columns }: LineProps) {
  if (line.kind === "blank") return <div className="h-3" />;
  if (line.kind === "comment") {
    return <p className="text-[0.85em] font-medium italic text-muted-foreground">{line.text}</p>;
  }
  if (line.kind === "grid") return <GridRow bars={line.bars} renderChord={renderChord} columns={columns} />;

  const hasChord = line.segments.some((s) => s.chord);
  return (
    <div className="flex flex-wrap items-end">
      {line.segments.map((seg, k) => (
        <span key={k} className="inline-flex flex-col">
          {hasChord && (
            <span className="min-h-[1.4em] pr-1.5 font-extrabold leading-tight text-primary">
              {seg.chord ? renderChord(seg.chord) : " "}
            </span>
          )}
          <span className="whitespace-pre leading-snug">{seg.lyric || " "}</span>
        </span>
      ))}
    </div>
  );
}

function GridRow({ bars, renderChord, columns }: { bars: GridBar[]; renderChord: RenderChord; columns: number }) {
  return (
    <div className="grid" style={{ gridTemplateColumns: `repeat(${Math.max(columns, bars.length)}, minmax(0, 1fr))` }}>
      {bars.map((bar, i) => (
        <div
          key={i}
          className={cn(
            "flex min-w-0 flex-wrap items-baseline gap-x-1 border-l-2 border-primary/25 px-1 py-1 text-[0.9em] leading-tight sm:gap-x-2 sm:px-2 sm:text-[1em]",
            i === bars.length - 1 && "border-r-2"
          )}
        >
          {bar.map((cell, k) =>
            cell ? (
              <span key={k} className="font-extrabold text-primary">
                {renderChord(cell)}
              </span>
            ) : (
              <span key={k} aria-hidden className="text-muted-foreground/50">
                .
              </span>
            )
          )}
        </div>
      ))}
    </div>
  );
}
