import Link from "next/link";
import BrandMark from "@/components/brand-mark";
import SidebarNav from "@/components/sidebar-nav";
import UserMenu from "@/components/user-menu";
import { requireProfile } from "@/lib/auth";

export default async function Sidebar() {
  const { profile } = await requireProfile();

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r bg-card px-4 py-5 md:flex">
      <Link href="/" className="mb-8 flex items-center gap-2.5 rounded-lg px-1">
        <BrandMark />
        <span className="text-[17px] font-extrabold tracking-tight">WorshipHub</span>
      </Link>
      <SidebarNav />
      <div className="mt-auto border-t pt-4">
        <UserMenu profile={profile} placement="sidebar" />
      </div>
    </aside>
  );
}

export function SidebarSkeleton() {
  return <div className="hidden h-screen w-64 shrink-0 border-r bg-card md:block" />;
}
