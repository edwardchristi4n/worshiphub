"use client";

import { useState } from "react";
import { Hash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { convertNumberSheet, type NumberSheetResult } from "@/lib/chord/number-notation";

const EXAMPLE = `Sgala Puji Syukur
Do = F

Intro
|1..2m|3m..3m|4|2.5.|

Bait
|1|3m|4|1.4/1.|
|1|6m|6#|5|`;

type Props = {
  fallbackKey: string;
  onImport: (result: NumberSheetResult) => void;
};

export default function NumberImport({ fallbackKey, onImport }: Props) {
  const [text, setText] = useState("");

  function convert() {
    onImport(convertNumberSheet(text, fallbackKey));
    setText("");
  }

  return (
    <details className="group rounded-2xl border bg-card">
      <summary className="flex h-12 cursor-pointer list-none items-center gap-2 px-4 text-sm font-semibold [&::-webkit-details-marker]:hidden">
        <Hash className="size-4 text-primary" />
        Impor dari not angka
        <span className="ml-auto text-xs font-medium text-muted-foreground group-open:hidden">Buka</span>
      </summary>
      <div className="space-y-3 border-t px-4 py-4">
        <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          <li>Baris pertama boleh judul lagu. Baris <code className="font-mono text-foreground">Do = F</code> menentukan key.</li>
          <li>Nama bagian (Intro, Bait, Reff) ditulis di baris sendiri.</li>
          <li>
            Bar dipisah garis tegak, titik berarti ketukan lanjutan. Contoh{" "}
            <code className="font-mono text-foreground">|1..2m|6#|3/5#|</code>
          </li>
          <li>Baris Do berikutnya dianggap modulasi untuk bagian sesudahnya.</li>
        </ul>
        <div className="space-y-1.5">
          <Label htmlFor="number-source" className="font-semibold">
            Tempel not angka
          </Label>
          <Textarea
            id="number-source"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={EXAMPLE}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            maxLength={20000}
            className="min-h-48 rounded-xl bg-background font-mono text-[15px] leading-relaxed md:text-[15px]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={convert} disabled={!text.trim()} className="h-11 rounded-xl px-5 font-bold">
            Ubah jadi chord
          </Button>
          <p className="text-sm text-muted-foreground">Isi editor akan diganti, dan bisa dibatalkan setelahnya.</p>
        </div>
      </div>
    </details>
  );
}
