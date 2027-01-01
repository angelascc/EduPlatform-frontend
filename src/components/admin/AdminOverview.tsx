import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpenCheck,
  CheckCircle2,
  CreditCard,
  Layers,
  Star,
  Users,
  Wallet,
  Download,
  Plus,
  ShoppingBag,
  ShoppingCart,
  type LucideIcon,
} from "lucide-react";
import {
  getDashboard,
  metrics,
  salesReport,
  type Dashboard,
} from "@/services/admin";
import { panel, createButton, toolbarButton } from "@/styles/adminStyles";
import { CollectionState } from "@/components/ui/CollectionState";
import { SalesTrend } from "./SalesTrend";

const summary = [
  ["users", Users],
  ["publishedCourses", BookOpenCheck],
  ["activePlans", Layers],
  ["activeSubscriptions", CreditCard],
] as const;

const orderStates = [
  ["PAID", "Pagados", "bg-brand"],
  ["PENDING", "Pendientes", "bg-amber-500"],
  ["FAILED", "Fallidos", "bg-rose-500"],
  ["CANCELLED", "Cancelados", "bg-slate-400"],
  ["REFUNDED", "Reembolsados", "bg-violet-400"],
] as const;
const number = new Intl.NumberFormat("es-PE");
const today = new Intl.DateTimeFormat("es-PE", {
  dateStyle: "full",
  timeZone: "America/Lima",
});

function OrderBreakdown({ orders }: { orders: Dashboard["orders"] }) {
  const total = orders.reduce((sum, item) => sum + item.count, 0);
  return (
    <section className={panel + " p-5 sm:p-6"}>
      <h2 className="text-lg font-bold">Estado de los pedidos</h2>
      <p className="mt-1 text-sm text-muted">
        {number.format(total)}{" "}
        {total === 1 ? "pedido registrado" : "pedidos registrados"}
      </p>
      <ul className="mt-6 space-y-5">
        {orderStates.map(([status, label, color]) => {
          const count =
            orders.find((item) => item.status === status)?.count ?? 0;
          const percent = total ? (count * 100) / total : 0;
          return (
            <li key={status}>
              <div className="mb-2 flex items-center justify-between gap-2">
                <span>{label}</span>
                <span className="tabular-nums">
                  <strong>{number.format(count)}</strong>{" "}
                  <span className="ml-1 text-xs text-muted">
                    {Math.round(percent)}%
                  </span>
                </span>
              </div>
              <div className="h-2 rounded-full bg-violet-50">
                <div
                  className={"h-full rounded-full " + color}
                  style={{ width: percent + "%" }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Indicators({ data }: { data: Dashboard }) {
  const orders = data.orders.reduce((sum, item) => sum + item.count, 0);
  const paid = data.orders.find((item) => item.status === "PAID")?.count ?? 0;
  const revenue =
    data.paidSales
      .map(({ currency, total }) =>
        new Intl.NumberFormat("es-PE", { style: "currency", currency }).format(
          Number(total),
        ),
      )
      .join(" · ") || "Sin ventas";
  const cards: [string, string, LucideIcon, string][] = [
    [
      "Ventas pagadas",
      revenue,
      Wallet,
      "border-l-brand bg-violet-50 text-brand",
    ],
    [
      "Pedidos totales",
      number.format(orders),
      ShoppingCart,
      "border-l-indigo-500 bg-indigo-50 text-indigo-700",
    ],
    [
      "Pedidos pagados",
      number.format(paid),
      ShoppingBag,
      "border-l-emerald-500 bg-emerald-50 text-emerald-700",
    ],
    [
      metrics.completedLessons,
      number.format(data.completedLessons),
      CheckCircle2,
      "border-l-violet-400 bg-violet-50 text-violet-700",
    ],
    [
      metrics.reviews,
      number.format(data.reviews),
      Star,
      "border-l-amber-400 bg-amber-50 text-amber-700",
    ],
    [
      metrics.certificates,
      number.format(data.certificates),
      Award,
      "border-l-brand bg-violet-50 text-brand",
    ],
  ];
  return (
    <>
      <dl
        className={
          panel + " grid grid-cols-2 gap-y-5 py-5 @[48rem]:grid-cols-4"
        }
      >
        {summary.map(([key, Icon]) => (
          <div
            key={key}
            className="flex min-w-0 flex-col justify-center gap-1 px-4 even:border-l border-violet-100 @[38rem]:relative @[38rem]:pl-14 @[48rem]:not-first:border-l"
          >
            <dt className="text-xs font-medium text-muted sm:text-sm">
              <Icon
                className="mb-2 size-5 text-brand @[38rem]:absolute @[38rem]:top-1/2 @[38rem]:left-5 @[38rem]:-translate-y-1/2"
                aria-hidden
              />
              {metrics[key]}
            </dt>
            <dd className="text-xl font-bold tabular-nums wrap-anywhere sm:text-2xl">
              {number.format(data[key])}
            </dd>
          </div>
        ))}
      </dl>
      <dl className="grid gap-3 @[30rem]:grid-cols-2 @[48rem]:grid-cols-3 sm:gap-4">
        {cards.map(([label, value, Icon, tone]) => (
          <div
            key={label}
            className={
              panel + " relative flex flex-col justify-between gap-2 p-5"
            }
          >
            <span
              aria-hidden
              className={"absolute inset-y-0 left-0 border-l-4 " + tone}
            />
            <dt className="flex items-center justify-between gap-2 text-xs font-semibold tracking-wide text-muted uppercase">
              {label}
              <span
                className={
                  "grid size-9 shrink-0 place-items-center rounded-xl " + tone
                }
              >
                <Icon aria-hidden className="size-5" />
              </span>
            </dt>
            <dd className="text-2xl font-bold tracking-tight tabular-nums wrap-anywhere @[64rem]:text-3xl">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-4 @[52rem]:grid-cols-[minmax(0,2fr)_minmax(17rem,1fr)]">
        <SalesTrend />
        <OrderBreakdown orders={data.orders} />
      </div>
    </>
  );
}

export function AdminOverview({ name }: { name: string }) {
  const [data, setData] = useState<Dashboard>();
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    getDashboard(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setData(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [version]);
  return (
    <div className="space-y-5 @[48rem]:space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight wrap-anywhere sm:text-3xl">
            {name ? `¡Hola, ${name}!` : "Panel general"}
          </h1>
          <p className="mt-1 text-sm text-muted first-letter:uppercase">
            {today.format(new Date())}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            className={toolbarButton}
            href={salesReport}
            title="Descargar el informe de ventas en CSV"
          >
            <Download className="size-4" aria-hidden />
            Informe de ventas
          </a>
          <Link className={createButton} href="/courses/new">
            <Plus className="size-4" aria-hidden />
            Crear curso
          </Link>
        </div>
      </header>
      {data ? (
        <Indicators data={data} />
      ) : (
        <CollectionState
          state={{
            error: failed ? "No pudimos consultar el panel." : "",
            reload: () => {
              setFailed(false);
              setVersion((v) => v + 1);
            },
          }}
        />
      )}
    </div>
  );
}
