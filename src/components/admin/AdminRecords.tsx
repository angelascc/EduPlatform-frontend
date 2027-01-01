import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, Pencil } from "lucide-react";
import { heading, panel } from "@/styles/adminStyles";
import { primary } from "@/styles/formStyles";
export function dateLabel(value?: Date | string) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "America/Lima",
  });
}

export function Status({
  active,
  children,
}: {
  active: boolean;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${active ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"}`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

type Action = string | (() => void);
export function Control({
  target,
  label,
  children,
  className,
}: {
  target: Action;
  label: string;
  children: ReactNode;
  className: string;
}) {
  return typeof target === "string" ? (
    <Link href={target} aria-label={label} title={label} className={className}>
      {children}
    </Link>
  ) : (
    <button
      type="button"
      onClick={target}
      aria-label={label}
      title={label}
      className={className}
    >
      {children}
    </button>
  );
}

export function RecordDetail({
  view,
  back,
  actions,
  title,
  subtitle,
  edit,
  fields,
  children,
}: {
  view: string;
  back?: string;
  actions?: ReactNode;
  title: string;
  subtitle: string;
  edit?: Action;
  fields?: Record<string, ReactNode>;
  children?: ReactNode;
}) {
  return (
    <div className="space-y-5">
      <Link
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
        href={back ?? "/admin?view=" + view}
      >
        <ArrowLeft className="size-4" />
        Volver al listado
      </Link>
      <article className={panel}>
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5 sm:p-7">
          <div className="min-w-0 wrap-anywhere">
            <p className="mb-1 text-xs font-bold uppercase tracking-widest text-brand">
              {subtitle}
            </p>
            <h1 className={heading}>{title}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {actions}
            {edit && (
              <Control
                target={edit}
                label={"Editar " + title}
                className={primary + " inline-flex items-center gap-2"}
              >
                <Pencil className="size-4" />
                Editar
              </Control>
            )}
          </div>
        </header>
        {fields && <RecordFields fields={fields} />}
        {children}
      </article>
    </div>
  );
}

export function RecordFields({
  fields,
}: {
  fields: Record<string, ReactNode>;
}) {
  return (
    <dl className="grid gap-6 p-5 sm:grid-cols-2 sm:p-7">
      {Object.entries(fields).map(([key, value]) => (
        <div key={key} className="min-w-0">
          <dt className="mb-1.5 text-xs font-semibold text-muted">{key}</dt>
          <dd className="whitespace-pre-line wrap-anywhere">{value ?? "—"}</dd>
        </div>
      ))}
    </dl>
  );
}
