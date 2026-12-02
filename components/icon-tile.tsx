import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const TONES = {
  primary: "bg-primary text-primary-foreground",
  soft: "bg-accent text-accent-foreground",
  ink: "bg-ink text-white",
  highlight: "bg-highlight-soft text-highlight",
} as const;

export type TileTone = keyof typeof TONES;

const SIZES = {
  sm: { box: "size-10 rounded-xl", icon: "size-5" },
  md: { box: "size-12 rounded-2xl", icon: "size-6" },
  lg: { box: "size-14 rounded-2xl", icon: "size-7" },
};

type Props = {
  icon: LucideIcon;
  tone?: TileTone;
  size?: keyof typeof SIZES;
  className?: string;
};

export default function IconTile({ icon: Icon, tone = "soft", size = "md", className }: Props) {
  const s = SIZES[size];
  return (
    <span aria-hidden className={cn("flex shrink-0 items-center justify-center", s.box, TONES[tone], className)}>
      <Icon className={s.icon} strokeWidth={2.2} />
    </span>
  );
}
