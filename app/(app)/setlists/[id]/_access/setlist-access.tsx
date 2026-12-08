"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Crown, Loader2, Plus, Search, UserRound, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { normalizeText } from "@/lib/song-filter";
import { ROLE_LABEL, type ProfileOption } from "@/lib/types";
import { addSetlistCollaborator, removeSetlistCollaborator } from "../../actions";

const MAX_RESULTS = 6;

type Props = {
  setlistId: string;
  myId: string;
  creator: ProfileOption | null;
  collaborators: ProfileOption[];
  options: ProfileOption[];
  canManage: boolean;
};

/** Daftar orang yang boleh membuka setlist, plus pencarian untuk mengundang anggota baru. */
export default function SetlistAccess({ setlistId, myId, creator, collaborators, options, canManage }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [busy, startBusy] = useTransition();

  const members = useMemo(() => {
    const excluded = new Set([creator?.id, ...collaborators.map((c) => c.id)].filter(Boolean) as string[]);
    const results = query.trim()
      ? options
          .filter((o) => !excluded.has(o.id) && normalizeText(o.nama).includes(normalizeText(query.trim())))
          .slice(0, MAX_RESULTS)
      : [];
    return { excluded, results };
  }, [creator, collaborators, options, query]);

  async function invite(profile: ProfileOption) {
    setPendingId(profile.id);
    try {
      const result = await addSetlistCollaborator({ setlistId, profileId: profile.id });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success(`${profile.nama} bisa membuka setlist ini`);
      setQuery("");
      startBusy(() => {
        router.refresh();
      });
    } finally {
      setPendingId(null);
    }
  }

  function revoke(profile: ProfileOption) {
    startBusy(async () => {
      const result = await removeSetlistCollaborator({ setlistId, profileId: profile.id });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success(`${profile.nama} dikeluarkan dari setlist`);
      router.refresh();
    });
  }

  return (
    <section className="mt-4 rounded-3xl border bg-card p-5" aria-labelledby="anggota-setlist">
      <h2 id="anggota-setlist" className="flex items-center gap-2 font-extrabold">
        <UserRound className="size-5 text-primary" />
        Anggota setlist
      </h2>
      <p className="mt-0.5 text-sm text-muted-foreground">
        Setlist ini hanya terlihat oleh admin, pembuatnya, dan anggota yang terdaftar di bawah.
      </p>

      <ul className="mt-4 divide-y rounded-2xl border" aria-label="Anggota yang bisa membuka setlist">
        {creator && (
          <li className="flex items-center gap-3 px-3 py-2.5">
            <Crown className="size-4 shrink-0 text-primary" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">
                {creator.nama}
                {creator.id === myId && <span className="ml-1.5 font-normal text-muted-foreground">(Anda)</span>}
              </p>
            </div>
            <Badge className="border-transparent bg-primary/10 font-semibold text-primary">
              {ROLE_LABEL[creator.role]} · Pembuat
            </Badge>
          </li>
        )}
        {collaborators.map((member) => (
          <li key={member.id} className="flex items-center gap-3 px-3 py-2.5">
            <UserRound className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">
                {member.nama}
                {member.id === myId && <span className="ml-1.5 font-normal text-muted-foreground">(Anda)</span>}
              </p>
            </div>
            <Badge variant="outline" className="font-semibold text-muted-foreground">
              {ROLE_LABEL[member.role]}
            </Badge>
            {canManage && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-7 shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
                disabled={busy || pendingId === member.id}
                onClick={() => revoke(member)}
                aria-label={`Keluarkan ${member.nama} dari setlist`}
              >
                {pendingId === member.id ? <Loader2 className="size-4 animate-spin" /> : <X />}
              </Button>
            )}
          </li>
        ))}
        {!creator && collaborators.length === 0 && (
          <li className="px-4 py-3 text-sm text-muted-foreground">Belum ada anggota yang terdaftar.</li>
        )}
      </ul>

      {canManage && (
        <div className="mt-4 space-y-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama untuk diundang"
              aria-label="Cari anggota untuk diundang ke setlist"
              className="h-11 rounded-xl bg-background pl-9"
            />
          </div>
          {query.trim() && (
            <ul className="divide-y rounded-xl border bg-card">
              {members.results.length === 0 ? (
                <li className="px-4 py-3 text-sm text-muted-foreground">Tidak ada anggota tim yang cocok.</li>
              ) : (
                members.results.map((profile) => (
                  <li key={profile.id} className="flex items-center gap-3 px-3 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{profile.nama}</p>
                      <p className="truncate text-xs text-muted-foreground">{ROLE_LABEL[profile.role]}</p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={busy || pendingId === profile.id}
                      onClick={() => invite(profile)}
                      className="gap-1 rounded-lg font-semibold text-primary"
                    >
                      {pendingId === profile.id ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
                      Undang
                    </Button>
                  </li>
                ))
              )}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
