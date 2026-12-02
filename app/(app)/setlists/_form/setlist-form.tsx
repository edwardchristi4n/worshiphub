"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useUnsavedGuard } from "@/hooks/use-unsaved-guard";
import { saveSetlist } from "../actions";

export type SetlistFormInitial = {
  id: string | null;
  namaIbadah: string;
  tanggal: string;
  catatan: string;
};

type Props = { initial: SetlistFormInitial };

export default function SetlistForm({ initial }: Props) {
  const router = useRouter();
  const [namaIbadah, setNamaIbadah] = useState(initial.namaIbadah);
  const [tanggal, setTanggal] = useState(initial.tanggal);
  const [catatan, setCatatan] = useState(initial.catatan);
  const [saving, startSaving] = useTransition();
  const [saved, setSaved] = useState(false);

  const dirty = !saved && (namaIbadah !== initial.namaIbadah || tanggal !== initial.tanggal || catatan !== initial.catatan);
  useUnsavedGuard(dirty);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!namaIbadah.trim()) {
      toast.error("Nama ibadah wajib diisi.");
      return;
    }
    if (!tanggal) {
      toast.error("Tanggal ibadah wajib diisi.");
      return;
    }

    startSaving(async () => {
      const result = await saveSetlist({ id: initial.id, namaIbadah, tanggal, catatan });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      setSaved(true);
      toast.success(initial.id ? "Setlist diperbarui" : "Setlist dibuat");
      router.push(`/setlists/${result.id}`);
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-4">
      <section className="space-y-5 rounded-3xl border bg-card p-5">
        <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
          <div className="space-y-1.5">
            <Label htmlFor="setlist-nama" className="font-semibold">
              Nama ibadah
            </Label>
            <Input
              id="setlist-nama"
              value={namaIbadah}
              onChange={(e) => setNamaIbadah(e.target.value)}
              placeholder="Contoh: Ibadah Minggu, 3 Desember"
              maxLength={120}
              required
              className="h-11 rounded-xl bg-background"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="setlist-tanggal" className="font-semibold">
              Tanggal
            </Label>
            <Input
              id="setlist-tanggal"
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              required
              className="h-11 rounded-xl bg-background"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="setlist-catatan" className="font-semibold">
            Catatan <span className="font-normal text-muted-foreground">(opsional)</span>
          </Label>
          <Textarea
            id="setlist-catatan"
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            placeholder="Contoh: tim musik siap pukul 07.00, sound check 06.30"
            className="min-h-20 rounded-xl bg-card"
            maxLength={1000}
          />
        </div>
      </section>

      <Button type="submit" disabled={saving} className="h-11 rounded-xl px-6 font-bold">
        {saving ? <Loader2 className="animate-spin" /> : <Save />}
        {saving ? "Menyimpan..." : initial.id ? "Simpan setlist" : "Buat setlist"}
      </Button>
    </form>
  );
}
