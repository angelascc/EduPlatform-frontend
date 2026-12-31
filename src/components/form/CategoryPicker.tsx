import { Search, X } from "lucide-react";
import { useId, useRef, useState } from "react";
import type { Category } from "@/lib/courses";

function normalize(value: string) {
  return value.trim().normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

type Props = {
  parents: Category[];
  selected: Category[];
  onToggle: (category: Category, checked: boolean) => void;
};

export function CategoryPicker({ parents, selected, onToggle }: Props) {
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const search = normalize(query);
  const results = parents.filter(
    (parent) =>
      !selected.includes(parent) && normalize(parent.name).includes(search),
  );
  const active = results[index];

  function reset() {
    setOpen(false);
    setQuery("");
    setIndex(0);
  }

  function select(category: Category, checked: boolean) {
    onToggle(category, checked);
    input.current?.focus({ preventScroll: true });
    reset();
  }

  return (
    <div
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) reset();
      }}
    >
      <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-300 bg-white p-1.5 focus-within:border-brand focus-within:ring-2 focus-within:ring-violet-100">
        {selected.map((parent) => (
          <button
            key={parent.id}
            type="button"
            aria-label={"Quitar " + parent.name}
            onClick={() => select(parent, false)}
            className="flex max-w-full items-center gap-2 rounded-md bg-violet-50 px-2.5 py-1.5 text-brand hover:bg-violet-100"
          >
            <span className="truncate">{parent.name}</span>
            <X aria-hidden="true" className="size-4 shrink-0" />
          </button>
        ))}
        <div className="flex min-w-0 flex-1 basis-48 items-center gap-2 px-2 text-muted">
          <Search aria-hidden="true" className="size-4 shrink-0" />
          <input
            ref={input}
            type="text"
            role="combobox"
            aria-label="Buscar categorías"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={
              open && active ? listId + "-" + active.id : undefined
            }
            placeholder="Buscar categorías…"
            autoComplete="off"
            value={query}
            className="min-h-8 min-w-0 flex-1 font-normal text-ink outline-none"
            onFocus={() => setOpen(true)}
            onClick={() => setOpen(true)}
            onChange={(event) => {
              event.stopPropagation();
              setQuery(event.target.value);
              setIndex(0);
              setOpen(true);
            }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === "Escape") reset();
              if (event.key === "Enter") {
                event.preventDefault();
                if (open && active) select(active, true);
              }
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                setOpen(true);
                if (!results.length) return;
                const step = event.key === "ArrowDown" ? 1 : -1;
                const next = open
                  ? (index + step + results.length) % results.length
                  : 0;
                setIndex(next);
                document
                  .getElementById(listId + "-" + results[next].id)
                  ?.scrollIntoView({ block: "nearest" });
              }
            }}
          />
        </div>
      </div>
      <div
        hidden={!open}
        className="mt-1 rounded-lg border border-slate-200 bg-white p-1.5"
      >
        <ul
          id={listId}
          role="listbox"
          aria-label="Categorías disponibles"
          className="scrollbar-hidden max-h-44 overflow-y-auto"
        >
          {results.map((parent, i) => (
            <li
              key={parent.id}
              id={listId + "-" + parent.id}
              role="option"
              aria-selected={i === index}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => select(parent, true)}
              className="cursor-pointer rounded-md px-3 py-2.5 font-normal wrap-anywhere hover:bg-slate-50 aria-selected:bg-violet-50 aria-selected:font-semibold aria-selected:text-brand"
            >
              {parent.name}
            </li>
          ))}
        </ul>
        {!results.length && (
          <p role="status" className="px-3 py-2 font-normal text-muted">
            {selected.length === parents.length
              ? "Ya seleccionaste todas las categorías."
              : "No se encontraron categorías."}
          </p>
        )}
      </div>
    </div>
  );
}
