import type { LucideIcon } from "lucide-react";
import IconTile from "@/components/icon-tile";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  subtitle?: React.ReactNode;
  icon: LucideIcon;
  action?: React.ReactNode;
  className?: string;
};

export default function PageHero({ title, subtitle, icon, action, className }: Props) {
  return (
    <section className={cn("flex flex-wrap items-center gap-4 rounded-3xl border bg-card p-5 md:p-6", className)}>
      <IconTile icon={icon} size="lg" />
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground md:text-base">{subtitle}</p>}
      </div>
      {action}
    </section>
  );
}
