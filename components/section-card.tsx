import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  description?: string;
  action?: { href: string; label: string };
  className?: string;
  children: React.ReactNode;
};

export default function SectionCard({ title, description, action, className, children }: Props) {
  return (
    <section className={cn("rounded-3xl border bg-card p-5", className)}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
        </div>
        {action && (
          <Link
            href={action.href}
            className="flex shrink-0 items-center gap-0.5 rounded-lg text-sm font-semibold text-primary hover:underline"
          >
            {action.label}
            <ChevronRight className="size-4" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
