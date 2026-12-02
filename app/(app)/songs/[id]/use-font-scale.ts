"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "worshiphub:chord-font-scale";
const MIN = 0.85;
const MAX = 1.6;
const STEP = 0.15;

const listeners = new Set<() => void>();
let memory = 1;

function clamp(n: number) {
  return Math.min(MAX, Math.max(MIN, Math.round(n * 100) / 100));
}

function read(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? clamp(Number(raw) || 1) : memory;
  } catch {
    return memory;
  }
}

function write(value: number) {
  memory = value;
  try {
    localStorage.setItem(STORAGE_KEY, String(value));
  } catch {}
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

export function useFontScale() {
  const scale = useSyncExternalStore(subscribe, read, () => 1);

  return {
    scale,
    bigger: () => write(clamp(scale + STEP)),
    smaller: () => write(clamp(scale - STEP)),
    canBigger: scale < MAX,
    canSmaller: scale > MIN,
  };
}
