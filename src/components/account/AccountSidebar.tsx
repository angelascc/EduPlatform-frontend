import Link from "next/link";
import { useState, type ReactElement } from "react";

import { SignOut } from "@/components/auth/SignOut";
import type { getPanel } from "./sections";

const destinations: Record<string, string> = {
  Cursos: "/account/courses",
  "Cursos que imparto": "/teaching/courses",
  "Panel general": "/admin",
  "Mis cursos": "/my-learning",
  "Mi progreso": "/my-learning",
  Certificados: "/account?view=certificates",
  "Mis compras": "/account?view=purchases",
  "Mis suscripciones": "/account?view=subscriptions",
  Notificaciones: "/account?view=notifications",
};

const option =
  "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold hover:bg-violet-50 aria-current:bg-violet-100 aria-current:text-brand";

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
}: {
  panel: ReturnType<typeof getPanel>;
  view: string;
}) {
  const [open, setOpen] = useState(false);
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
            <Link
              href="/account"
              aria-current={view === "profile" ? "page" : undefined}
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
            </Link>
            <p className="mt-5 border-t border-violet-100 px-3 pt-5 text-xs text-muted">
              Secciones
            </p>
          </div>
          {[
            ...panel.groups,
            { title: "Personal", items: ["Notificaciones"] },
          ].map(({ title, items }) => (
            <SidebarGroup
              key={title}
              title={title}
              items={items.map((item) =>
                destinations[item] ? (
                  <Link
                    key={item}
                    href={destinations[item]}
                    className="flex-1 text-brand hover:underline"
                  >
                    {item}
                  </Link>
                ) : (
                  item
                ),
              )}
            />
          ))}
          <SidebarGroup
            title="Configuración"
            items={[
              <Link
                key="password"
                href="/account?view=password"
                aria-current={view === "password" ? "page" : undefined}
                className="flex-1 text-left hover:text-brand aria-current:text-brand"
              >
                Cambiar contraseña
              </Link>,
            ]}
          />
          <SignOut />
        </div>
      </div>
    </aside>
  );
}
