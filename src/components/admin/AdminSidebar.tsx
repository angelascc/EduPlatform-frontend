import { useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Bell,
  ReceiptText,
  Settings,
  FolderTree,
  Presentation,
  ShieldCheck,
  Star,
  Award,
  Users,
  BookOpen,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
} from "lucide-react";

const adminGroups = [
  {
    label: "Resumen",
    links: [
      { label: "Panel general", href: "/admin", icon: LayoutDashboard },
      {
        label: "Notificaciones",
        href: "/admin?view=notifications",
        icon: Bell,
      },
    ],
  },
  {
    label: "Contenido",
    links: [
      { label: "Cursos", href: "/admin?view=courses", icon: BookOpen },
      { label: "Categorías", href: "/admin?view=categories", icon: FolderTree },
    ],
  },
  {
    label: "Personas",
    links: [
      {
        label: "Administradores",
        href: "/admin?view=admins",
        icon: ShieldCheck,
      },
      { label: "Profesores", href: "/admin?view=teachers", icon: Presentation },
      { label: "Usuarios", href: "/admin?view=users", icon: Users },
    ],
  },
  {
    label: "Finanzas",
    links: [
      { label: "Pagos", href: "/admin?view=payments", icon: ReceiptText },
    ],
  },
  {
    label: "Cuenta",
    links: [{ label: "Mi cuenta", href: "/account", icon: Settings }],
  },
];

const teacherGroups = [
  {
    label: "Resumen",
    links: [
      { label: "Panel general", href: "/teaching", icon: LayoutDashboard },
      { label: "Notificaciones", href: "/teaching/notifications", icon: Bell },
    ],
  },
  {
    label: "Enseñanza",
    links: [
      { label: "Mis cursos", href: "/teaching/courses", icon: BookOpen },
      { label: "Alumnos inscritos", href: "/teaching/students", icon: Users },
      { label: "Valoraciones", href: "/teaching/reviews", icon: Star },
      { label: "Certificados", href: "/teaching/certificates", icon: Award },
    ],
  },
];

export function AdminSidebar({ view }: { view: string }) {
  return (
    <DashboardSidebar
      current={view ? "/admin?view=" + view : "/admin"}
      title="Administración"
      groups={adminGroups}
    />
  );
}

export function TeacherSidebar({ current }: { current: string }) {
  return (
    <DashboardSidebar
      current={current}
      title="Panel docente"
      groups={teacherGroups}
    />
  );
}

export function DashboardSidebar({
  current,
  title,
  groups,
  contained = false,
}: {
  current: string;
  title: string;
  groups: typeof adminGroups;
  contained?: boolean;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);

  const Toggle = collapsed ? PanelLeftOpen : PanelLeftClose;
  const MobileToggle = open ? X : Menu;
  return (
    <aside
      className={`${contained ? "min-h-0 max-md:relative max-md:z-20" : ""} shrink-0 border-violet-100 bg-white text-ink transition-[width] motion-reduce:transition-none max-md:border-b md:border-r ${collapsed ? "md:w-20" : "md:w-52 lg:w-56 xl:w-64"}`}
    >
      <div
        className={`${contained ? "scrollbar-hidden md:max-h-full md:overflow-y-auto" : "sticky top-0 max-h-dvh overflow-y-auto"} space-y-2 p-2 md:space-y-4 md:px-3 md:py-[var(--admin-gutter)]`}
      >
        <div
          className={`flex items-center justify-between px-2 ${collapsed ? "md:justify-center" : ""}`}
        >
          <span
            className={`text-xs font-bold uppercase tracking-widest text-muted ${collapsed ? "md:sr-only" : ""}`}
          >
            {title}
          </span>
          <button
            aria-label={
              collapsed ? "Expandir barra lateral" : "Plegar barra lateral"
            }
            aria-expanded={!collapsed}
            aria-controls="admin-navigation"
            onClick={() => setCollapsed(!collapsed)}
            className="hidden rounded-lg p-2 text-muted hover:bg-violet-50 hover:text-brand md:block"
          >
            <Toggle className="size-5" />
          </button>
          <button
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-controls="admin-navigation"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="rounded-lg p-2 hover:bg-violet-50 hover:text-brand md:hidden"
          >
            <MobileToggle className="size-5" />
          </button>
        </div>
        <nav
          id="admin-navigation"
          aria-label={title}
          className={`divide-y divide-violet-100 ${contained ? "scrollbar-hidden max-md:absolute max-md:inset-x-0 max-md:top-full max-md:max-h-[65dvh] max-md:overflow-y-auto max-md:border-y max-md:border-violet-100 max-md:bg-white max-md:p-3 max-md:shadow-lg" : ""} ${open ? "" : "max-md:hidden"}`}
        >
          {groups.map((group) => (
            <div key={group.label} className="space-y-1 py-3 first:pt-0">
              <p
                className={`px-3 pb-1 text-xs font-medium text-muted ${collapsed ? "md:sr-only" : ""}`}
              >
                {group.label}
              </p>
              {group.links.map(({ label, href, icon: Icon }) => (
                <Link
                  key={href}
                  title={label}
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={current === href ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 transition-colors text-sm font-semibold ${current === href ? "bg-violet-100 text-brand" : "text-muted hover:bg-violet-50 hover:text-brand"} ${collapsed ? "md:justify-center" : ""}`}
                >
                  <Icon className="size-5 shrink-0" aria-hidden />
                  <span className={collapsed ? "md:sr-only" : ""}>{label}</span>
                </Link>
              ))}
            </div>
          ))}
        </nav>
      </div>
    </aside>
  );
}
