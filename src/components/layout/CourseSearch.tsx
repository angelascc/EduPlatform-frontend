"use client";

import { usePathname, useSearchParams } from "next/navigation";

export function CourseSearch() {
  const pathname = usePathname();
  const params = useSearchParams();
  const text = pathname === "/courses" ? (params.get("search") ?? "") : "";
  return (
    <form
      role="search"
      key={pathname + ":" + text}
      action="/courses"
      className="order-last flex basis-full items-center rounded-full border border-slate-300 bg-slate-50 focus-within:outline-2 focus-within:outline-brand lg:order-none lg:min-w-40 lg:flex-1"
    >
      <input
        type="search"
        name="search"
        minLength={2}
        maxLength={100}
        defaultValue={text}
        aria-label="Buscar cursos"
        placeholder="Buscar cursos"
        className="min-w-0 flex-1 py-3 pl-5 font-normal outline-none"
      />
      <button
        aria-label="Buscar"
        className="px-4 py-3 text-muted hover:text-brand"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="10" cy="10" r="7" />
          <path d="m15 15 6 6" />
        </svg>
      </button>
    </form>
  );
}
