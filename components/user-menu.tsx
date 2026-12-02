import { LogOut } from "lucide-react";
import { signOut } from "@/app/actions";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROLE_LABEL, type Profile } from "@/lib/types";
import { cn } from "@/lib/utils";

function initials(nama: string) {
  const parts = nama.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[1][0] : (parts[0] ?? "?").slice(0, 2);
  return letters.toUpperCase();
}

type Props = { profile: Profile; placement?: "header" | "sidebar" };

export default function UserMenu({ profile, placement = "header" }: Props) {
  const inSidebar = placement === "sidebar";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "flex items-center gap-2.5 rounded-full p-1 outline-none transition hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50",
          inSidebar ? "w-full rounded-xl pr-3" : "pr-1 sm:pr-3"
        )}
        aria-label="Menu akun"
      >
        <Avatar className="size-9">
          <AvatarFallback className="bg-primary text-sm font-bold text-primary-foreground">
            {initials(profile.nama)}
          </AvatarFallback>
        </Avatar>
        <span className={cn("min-w-0 text-left leading-tight", inSidebar ? "block" : "hidden sm:block")}>
          <span className="block max-w-[10rem] truncate text-sm font-semibold">{profile.nama}</span>
          <span className="block text-xs text-muted-foreground">{ROLE_LABEL[profile.role]}</span>
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={inSidebar ? "start" : "end"}
        side={inSidebar ? "top" : "bottom"}
        className="w-56"
      >
        <DropdownMenuLabel className="font-normal">
          <p className="truncate font-semibold">{profile.nama}</p>
          <p className="text-xs text-muted-foreground">{ROLE_LABEL[profile.role]}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <form action={signOut}>
          <DropdownMenuItem asChild variant="destructive">
            <button type="submit" className="w-full">
              <LogOut />
              Keluar
            </button>
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
