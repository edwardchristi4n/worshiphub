import Image from "next/image";
import { cn } from "@/lib/utils";

type Props = { className?: string };

/** Logo WorshipHub. Ukuran bawaan 36px; atur lewat className. */
export default function BrandMark({ className }: Props) {
  return (
    <Image
      src="/icons/logo.png"
      alt="Logo WorshipHub"
      width={36}
      height={36}
      priority
      className={cn("size-9 shrink-0 rounded-xl", className)}
    />
  );
}
