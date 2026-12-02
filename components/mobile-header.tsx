import Link from "next/link";
import BrandMark from "@/components/brand-mark";
import UserMenu from "@/components/user-menu";
import { requireProfile } from "@/lib/auth";

export default async function MobileHeader() {
  const { profile } = await requireProfile();

  return (
    <header className="sticky top-0 z-30 border-b bg-card/90 backdrop-blur md:hidden">
      <div className="flex h-16 items-center justify-between gap-3 px-4">
        <Link href="/" className="flex items-center gap-2.5 rounded-lg">
          <BrandMark />
          <span className="text-[17px] font-extrabold tracking-tight">WorshipHub</span>
        </Link>
        <UserMenu profile={profile} />
      </div>
    </header>
  );
}

export function MobileHeaderSkeleton() {
  return <div className="h-16 border-b bg-card md:hidden" />;
}
