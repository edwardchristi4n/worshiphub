"use client";

import { useSyncExternalStore } from "react";

export type ChordNotation = "huruf" | "angka";

const STORAGE_KEY = "worshiphub:chord-notation";

const listeners = new Set<() => void>();
let memory: ChordNotation = "huruf";

function read(): ChordNotation {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw === "angka" || raw === "huruf" ? raw : memory;
  } catch {
    return memory;
  }
}

function write(value: ChordNotation) {
  memory = value;
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {}
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

/** Pilihan tampilan chord (huruf atau not angka), diingat per perangkat. */
export function useChordNotation() {
  const notation = useSyncExternalStore(subscribe, read, (): ChordNotation => "huruf");
  return { notation, setNotation: write };
}
