import { cn } from "@/lib/utils";

type Props = {
  value: string | null;
  label: string;
  tone?: "solid" | "soft";
};

export default function KeyBadge({ value, label, tone = "solid" }: Props) {
  return (
    <div
      className={cn(
        "flex h-14 w-12 flex-col items-center justify-center rounded-xl",
        tone === "solid" ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground",
        !value && "bg-muted text-muted-foreground"
      )}
      title={`Nada dasar ${label.toLowerCase()}: ${value ?? "belum diisi"}`}
    >
      <span className="text-lg font-extrabold leading-none tabular-nums">{value ?? "?"}</span>
      <span className="mt-1 text-[10px] font-semibold opacity-85">{label}</span>
    </div>
  );
}
