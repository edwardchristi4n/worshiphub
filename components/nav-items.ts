import { Disc3, House, ListMusic, Music } from "lucide-react";

export const NAV_ITEMS = [
  { href: "/", label: "Beranda", icon: House },
  { href: "/songs", label: "Daftar Lagu", shortLabel: "Lagu", icon: Music },
  { href: "/albums", label: "Album", icon: Disc3 },
  { href: "/setlists", label: "Setlist", icon: ListMusic },
];

export function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
