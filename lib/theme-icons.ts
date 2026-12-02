import {
  Crown,
  DoorOpen,
  Flame,
  Footprints,
  Gift,
  HandHeart,
  HandHelping,
  Heart,
  HeartHandshake,
  LifeBuoy,
  type LucideIcon,
  Megaphone,
  Music,
  Shield,
  ShieldCheck,
  Smile,
  Sparkles,
  Sunrise,
  ThumbsUp,
} from "lucide-react";
import LatinCross from "@/components/latin-cross-icon";

const THEME_ICONS: Record<string, LucideIcon> = {
  Ajakan: Megaphone,
  Berserah: HandHeart,
  Bersyukur: Sparkles,
  Kasih: Heart,
  Kebaikan: ThumbsUp,
  Kekuatan: Shield,
  Keselamatan: ShieldCheck,
  "Masuk Hadirat": DoorOpen,
  Melayani: HeartHandshake,
  Mendekat: Footprints,
  Menyembah: Crown,
  Mujizat: Sparkles,
  Pengharapan: Sunrise,
  Pengorbanan: LatinCross,
  Penyertaan: Footprints,
  Permohonan: HandHelping,
  Persembahan: Gift,
  Pertolongan: LifeBuoy,
  Pujian: Music,
  "Roh Kudus": Flame,
  Sukacita: Smile,
};

export function themeIcon(theme: string): LucideIcon {
  return THEME_ICONS[theme] ?? Music;
}
