import { Suspense } from "react";
import BottomNav from "@/components/bottom-nav";
import MobileHeader, { MobileHeaderSkeleton } from "@/components/mobile-header";
import Sidebar, { SidebarSkeleton } from "@/components/sidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Suspense fallback={<SidebarSkeleton />}>
        <Sidebar />
      </Suspense>
      <div className="flex min-w-0 flex-1 flex-col">
        <Suspense fallback={<MobileHeaderSkeleton />}>
          <MobileHeader />
        </Suspense>
        <div className="flex flex-1 flex-col pb-24 md:pb-10">{children}</div>
      </div>
      <Suspense>
        <BottomNav />
      </Suspense>
    </div>
  );
}
