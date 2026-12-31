import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { getProfileSummary, type Summary } from "@/services/profile";
import { useRef, useState, useEffect } from "react";
import { Avatar } from "@/components/media/Avatar";
import { SignOut } from "./SignOut";

const options = [
  ["/my-learning", "Mi progreso"],
  ["/account", "Mi cuenta"],
];

function ProfileSummary({ name }: { name: string }) {
  const [summary, setSummary] = useState<Summary | null>();
  useEffect(() => {
    const controller = new AbortController();
    getProfileSummary(controller.signal)
      .then(setSummary)
      .catch(() => {
        if (!controller.signal.aborted) setSummary(null);
      });
    return () => controller.abort();
  }, []);

  const displayName =
    summary?.displayName?.trim() || name.trim().split(/\s+/)[0];
  return (
    <div className="mb-1 border-b border-violet-100 px-3 pt-2 pb-4 wrap-anywhere">
      <p
        aria-live="polite"
        className="text-lg font-bold tracking-tight text-ink"
      >
        {summary === undefined ? "¡Hola!" : `¡Hola, ${displayName}!`}
      </p>
      {summary?.plan && (
        <div
          className="mt-3 rounded-lg bg-violet-50 px-3 py-2.5"
          aria-live="polite"
        >
          <p className="text-xs font-semibold text-muted">Tu plan actual es:</p>
          <p className="mt-1 flex items-center gap-1.5 font-bold text-brand">
            <BadgeCheck aria-hidden="true" className="size-4 shrink-0" />
            {summary.plan}
          </p>
        </div>
      )}
    </div>
  );
}

export function ProfileMenu({
  user,
}: {
  user: { name: string; image?: string | null };
}) {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      if (
        event.target instanceof Node &&
        !container.current?.contains(event.target)
      )
        setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);
  const item =
    "block rounded-lg px-3 py-2.5 hover:bg-violet-50 hover:text-brand";
  return (
    <div
      ref={container}
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <button
        ref={trigger}
        aria-label="Menú de perfil"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="grid size-9 place-items-center rounded-full bg-brand text-white sm:size-10"
      >
        <Avatar image={user.image} />
      </button>
      {open && (
        <div className="absolute top-full right-0 z-30 mt-3 w-64 rounded-xl border border-violet-100 bg-white p-2 shadow-xl">
          <ProfileSummary name={user.name} />
          {options.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={item}
            >
              {label}
            </Link>
          ))}
          <SignOut />
        </div>
      )}
    </div>
  );
}
