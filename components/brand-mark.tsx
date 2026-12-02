import { Music2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground",
        className
      )}
    >
      <Music2 className="size-[18px]" strokeWidth={2.5} />
    </span>
  );
}
