import { Suspense } from "react";
import BrandMark from "@/components/brand-mark";
import LoginForm from "./login-form";

export const metadata = { title: "Masuk | WorshipHub" };

export default function LoginPage() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="relative overflow-hidden bg-primary px-6 pb-20 pt-14 text-white">
        <svg
          aria-hidden
          viewBox="0 0 200 60"
          className="pointer-events-none absolute -right-6 top-16 h-16 w-48 text-white/20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          {[10, 20, 30, 40, 50].map((y) => (
            <line key={y} x1="0" x2="200" y1={y} y2={y} />
          ))}
        </svg>
        <div className="relative mx-auto max-w-sm">
          <BrandMark className="size-12 bg-none bg-white text-primary shadow-none" />
          <h1 className="mt-6 text-[28px] font-extrabold leading-tight tracking-tight">
            Selamat datang di WorshipHub
          </h1>
          <p className="mt-2 text-white/85">Lagu, key, dan chord tim musik dalam satu tempat.</p>
        </div>
      </section>
      <section className="-mt-10 flex-1 px-4 pb-12">
        <div className="relative mx-auto max-w-sm rounded-3xl border bg-card p-6">
          <Suspense>
            <LoginForm />
          </Suspense>
          <p className="mt-6 border-t pt-5 text-center text-sm text-muted-foreground">
            Belum punya akun? Minta admin tim musik untuk mengundangmu.
          </p>
        </div>
      </section>
    </main>
  );
}
