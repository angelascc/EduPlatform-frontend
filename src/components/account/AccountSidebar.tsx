import { useState, type ReactElement } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import type { getPanel } from "./sections";

export type AccountView = "profile" | "password";

const option =
  "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold hover:bg-violet-50 aria-pressed:bg-violet-100 aria-pressed:text-brand";

function SidebarGroup({
  title,
  items,
}: {
  title: string;
  items: (string | ReactElement)[];
}) {
  return (
    <section>
      <h2 className="mb-1 px-3 text-xs font-bold tracking-widest text-muted uppercase">
        {title}
      </h2>
      <ul className="text-sm text-muted">
        {items.map((item) => (
          <li
            key={typeof item === "string" ? item : item.key}
            className="flex items-center gap-3 px-3 py-2"
          >
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-violet-300"
            />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function AccountSidebar({
  panel,
  view,
  onSelect,
}: {
  panel: ReturnType<typeof getPanel>;
  view: AccountView;
  onSelect: (view: AccountView) => void;
}) {
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  function selectView(next: AccountView) {
    onSelect(next);
    setOpen(false);
  }

  async function signOut() {
    setSigningOut(true);
    setError("");
    try {
      const result = await authClient.signOut();
      if (result.error) throw result.error;
      router.replace("/login");
    } catch {
      setError("No pudimos cerrar la sesión. Vuelve a intentarlo.");
      setSigningOut(false);
    }
  }

  return (
    <aside className="border-b border-violet-100 bg-white md:border-r md:border-b-0">
      <div className="px-4 py-4 md:px-5 md:py-8">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="account-sections"
          onClick={() => setOpen(!open)}
          className="group flex w-full items-center justify-between px-3 font-semibold md:hidden"
        >
          Secciones de mi cuenta
          <svg
            className="size-5 transition-transform group-aria-expanded:rotate-180"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        <div
          id="account-sections"
          className={`space-y-5 pt-5 md:block md:pt-0 ${open ? "block" : "hidden"}`}
        >
          <div>
            <button
              type="button"
              aria-pressed={view === "profile"}
              onClick={() => selectView("profile")}
              className={option}
            >
              <svg
                className="size-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21v-1a8 6 0 0 1 16 0v1" />
              </svg>
              Mi cuenta
            </button>
            <p className="mt-5 border-t border-violet-100 px-3 pt-5 text-xs text-muted">
              Próximas secciones
            </p>
          </div>
          {[
            ...panel.groups,
            { title: "Personal", items: ["Notificaciones"] },
          ].map(({ title, items }) => (
            <SidebarGroup key={title} title={title} items={items} />
          ))}
          <SidebarGroup
            title="Configuración"
            items={[
              <button
                key="password"
                type="button"
                aria-pressed={view === "password"}
                onClick={() => selectView("password")}
                className="flex-1 text-left hover:text-brand aria-pressed:text-brand"
              >
                Cambiar contraseña
              </button>,
            ]}
          />
          <div className="border-t border-violet-100 pt-4">
            <button
              onClick={signOut}
              disabled={signingOut}
              className="flex items-center gap-3 px-3 py-2 text-sm font-semibold text-rose-700 hover:underline"
            >
              <svg
                className="size-5"
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5" />
              </svg>
              {signingOut ? "Cerrando sesión…" : "Cerrar sesión"}
            </button>
            {error && (
              <p className="px-3 text-sm text-red-700" role="alert">
                {error}
              </p>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
