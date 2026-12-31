"use client";

import { Search, X } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

export function CourseSearch() {
  const pathname = usePathname();
  const params = useSearchParams();
  const text = pathname === "/courses" ? (params.get("search") ?? "") : "";
  return <SearchControl key={pathname + ":" + text} text={text} />;
}

function SearchControl({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const formId = useId();
  const container = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    function closeOutside(event: Event) {
      if (
        event.target instanceof Node &&
        !container.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, [open]);

  return (
    <div
      ref={container}
      className="ml-auto shrink-0 lg:min-w-0 lg:flex-1"
      onKeyDown={(event) => {
        if (open && event.key === "Escape" && toggle.current?.offsetWidth) {
          event.preventDefault();
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <button
        ref={toggle}
        type="button"
        aria-label={open ? "Cerrar búsqueda" : "Buscar cursos"}
        aria-expanded={open}
        aria-controls={formId}
        onClick={() => setOpen(!open)}
        className="grid size-10 shrink-0 place-items-center rounded-full text-ink transition-colors focus-visible:outline-brand hover:bg-violet-50 hover:text-brand aria-expanded:bg-violet-50 aria-expanded:text-brand lg:hidden"
      >
        {open ? (
          <X aria-hidden="true" className="size-5" />
        ) : (
          <Search aria-hidden="true" className="size-5" />
        )}
      </button>
      <form
        id={formId}
        role="search"
        action="/courses"
        className={`${open ? "flex" : "hidden"} h-12 w-full items-center rounded-full border border-slate-500 bg-white text-muted transition-colors hover:border-ink focus-within:border-brand focus-within:ring-2 focus-within:ring-violet-100 max-lg:absolute max-lg:inset-x-0 max-lg:top-full max-lg:z-40 max-lg:mt-2 max-lg:shadow-lg lg:flex lg:bg-slate-50 lg:focus-within:bg-white`}
      >
        <button
          type="submit"
          aria-label="Buscar"
          className="grid size-11 shrink-0 place-items-center rounded-full hover:text-brand focus-visible:outline-brand"
        >
          <Search aria-hidden="true" className="size-5" />
        </button>
        <input
          ref={input}
          type="search"
          name="search"
          minLength={2}
          maxLength={100}
          defaultValue={text}
          aria-label="Buscar cursos"
          placeholder="¿Qué quieres aprender?"
          className="min-w-0 flex-1 py-2 pr-5 text-base font-normal text-ink outline-none placeholder:text-muted sm:text-sm"
        />
      </form>
    </div>
  );
}
