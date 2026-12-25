import Link from "next/link";
import { useRef, useState, useEffect } from "react";
import { SignOut } from "./SignOut";

const options = [
  ["/account", "Mi perfil"],
  ["/account?view=certificates", "Mis certificados"],
  ["/account?view=purchases", "Mis compras"],
  ["/account?view=subscriptions", "Mis membresías"],
  ["/account?view=password", "Configuración"],
];

export function ProfileMenu({
  user,
  links,
}: {
  user: { name: string; email: string };
  links: { href: string; label: string }[];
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
        {user.name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((word) => word[0])
          .join("")
          .toUpperCase()}
      </button>
      {open && (
        <div className="absolute top-full right-0 z-30 mt-3 w-64 rounded-xl border border-violet-100 bg-white p-2 shadow-xl">
          <div className="mb-1 border-b border-violet-100 p-3 wrap-anywhere">
            {user.name}
            <p className="text-xs font-normal text-muted">{user.email}</p>
          </div>
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={item + " md:hidden"}
            >
              {label}
            </Link>
          ))}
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
