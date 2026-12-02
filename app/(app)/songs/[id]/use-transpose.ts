"use client";

import { useState } from "react";
import { semitonesBetween, shiftKey } from "@/lib/chord/transpose";

export function useTranspose(sourceKey: string, initialKey: string) {
  const [targetKey, setTargetKey] = useState(initialKey);

  return {
    sourceKey,
    targetKey,
    semitones: semitonesBetween(sourceKey, targetKey),
    setTargetKey,
    step: (delta: number) => setTargetKey((k) => shiftKey(k, delta)),
  };
}
