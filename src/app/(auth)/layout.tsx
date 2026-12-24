import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid flex-1 place-items-center bg-landscape bg-size-[175%_28%,cover] bg-bottom bg-no-repeat px-4 py-10 sm:bg-size-[100%_40%,cover]">
      <section className="w-full max-w-md rounded-3xl border border-violet-100 bg-white p-6 shadow-xl shadow-violet-950/10 sm:p-9">
        {children}
      </section>
    </main>
  );
}
