"use client";

import { useEffect } from "react";

/** Pasang service worker hanya di build produksi, supaya tidak mengganggu HMR saat dev. */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch((error) => {
      console.error("ServiceWorkerRegister", error);
    });
  }, []);
  return null;
}
