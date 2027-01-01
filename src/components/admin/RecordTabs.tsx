import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export function RecordTabs({
  label,
  tabs,
  selected,
  select,
  children,
}: {
  label: string;
  tabs: { id: string; name: string; Icon: LucideIcon; content: ReactNode }[];
  selected: string;
  select: (id: string) => void;
  children?: ReactNode;
}) {
  return (
    <>
      <div
        role="tablist"
        aria-label={label}
        className={`border-b border-violet-100 px-1 @xl:flex @xl:px-4 ${tabs.length <= 3 ? "flex" : "grid grid-cols-2"}`}
      >
        {tabs.map(({ id, name, Icon }, i) => (
          <button
            key={id}
            type="button"
            id={"tab-" + id}
            role="tab"
            aria-selected={id === selected}
            aria-controls={"panel-" + id}
            tabIndex={id === selected ? 0 : -1}
            onClick={() => select(id)}
            onKeyDown={(event) => {
              const next = (
                {
                  ArrowRight: (i + 1) % tabs.length,
                  ArrowLeft: (i + tabs.length - 1) % tabs.length,
                  Home: 0,
                  End: tabs.length - 1,
                } as Record<string, number>
              )[event.key];
              if (next === undefined) return;
              event.preventDefault();
              select(tabs[next].id);
              document.getElementById("tab-" + tabs[next].id)?.focus();
            }}
            className="flex flex-1 items-center justify-center gap-2 border-b-2 border-transparent px-1 py-4 text-xs font-semibold text-muted hover:text-brand aria-selected:border-brand aria-selected:text-brand @xl:flex-none @xl:px-3 @xl:text-sm"
          >
            <Icon aria-hidden className="hidden size-4 @2xl:block" />
            {name}
          </button>
        ))}
      </div>
      {children}
      {tabs.map(({ id, content }) => (
        <div
          key={id}
          role="tabpanel"
          id={"panel-" + id}
          aria-labelledby={"tab-" + id}
          hidden={selected !== id}
          tabIndex={0}
        >
          {selected === id && content}
        </div>
      ))}
    </>
  );
}
