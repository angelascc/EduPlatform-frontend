import { useEffect, useState } from "react";
import { ChartNoAxesCombined } from "lucide-react";
import { getSalesTrend } from "@/services/admin";
import { panel } from "@/styles/adminStyles";
import { CollectionState } from "@/components/ui/CollectionState";

type Series = Awaited<ReturnType<typeof getSalesTrend>>[number];
const dateFormat = new Intl.DateTimeFormat("es-PE", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const date = (iso: string) => dateFormat.format(new Date(iso));

function RevenueChart({ points, currency }: Series) {
  const [focus, setFocus] = useState<number>();
  const money = new Intl.NumberFormat("es-PE", { style: "currency", currency });
  const num = new Intl.NumberFormat("es-PE", {
    maximumFractionDigits: 2,
    notation: "compact",
  });
  const max = Math.max(1, ...points.flatMap((p) => [p.value, p.previous]));
  const unit = 10 ** Math.floor(Math.log10(max / 4));
  const ceiling = Math.ceil(max / 4 / unit) * unit * 4;
  const x = (i: number) => (i * 100) / (points.length - 1);
  const y = (amount: number) => 100 - (100 * amount) / ceiling;
  const line = (key: "value" | "previous") =>
    points.map((point, i) => `${x(i)},${y(point[key])}`).join(" ");
  const row = focus === undefined ? undefined : points[focus];
  const sum = (key: "value" | "previous") =>
    points.reduce((n, p) => n + p[key], 0);
  return (
    <>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
        <span>
          <span className="mr-2 inline-block w-5 border-t-2 border-brand align-middle" />
          Actual{" "}
          <strong className="text-ink">{money.format(sum("value"))}</strong>
        </span>
        <span>
          <span className="mr-2 inline-block w-5 border-t-2 border-dashed border-teal-600 align-middle" />
          Anterior{" "}
          <strong className="text-ink">{money.format(sum("previous"))}</strong>
        </span>
      </div>
      <div className="mt-8 mb-8 mr-4 flex h-48 min-w-0 gap-3 text-[11px] text-muted sm:h-52">
        <div
          aria-hidden
          className="flex flex-col justify-between text-right tabular-nums -my-2"
        >
          {[4, 3, 2, 1, 0].map((n) => (
            <span key={n}>{num.format((ceiling * n) / 4)}</span>
          ))}
        </div>
        <div
          className="relative min-w-0 flex-1 rounded focus-visible:outline-brand"
          role="slider"
          tabIndex={0}
          aria-label="Ventas por día"
          aria-valuemin={1}
          aria-valuemax={points.length}
          aria-valuenow={(focus ?? 0) + 1}
          aria-valuetext={
            date((row ?? points[0]).date) +
            " " +
            money.format((row ?? points[0]).value) +
            ", anterior " +
            money.format((row ?? points[0]).previous)
          }
          onPointerMove={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            setFocus(
              Math.round(
                Math.min(
                  1,
                  Math.max(0, (event.clientX - rect.left) / rect.width),
                ) *
                  (points.length - 1),
              ),
            );
          }}
          onPointerLeave={() => setFocus(undefined)}
          onBlur={() => setFocus(undefined)}
          onFocus={() => setFocus(0)}
          onKeyDown={(e) => {
            const index = focus ?? 0;
            const keys: Record<string, number> = {
              ArrowLeft: index - 1,
              ArrowDown: index - 1,
              ArrowRight: index + 1,
              ArrowUp: index + 1,
              Home: 0,
              End: points.length - 1,
            };
            if (Object.hasOwn(keys, e.key)) {
              e.preventDefault();
              setFocus(Math.min(points.length - 1, Math.max(0, keys[e.key])));
            }
          }}
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="size-full overflow-visible text-brand"
            aria-hidden
          >
            <defs>
              <linearGradient id="revenue-fill" x1="0" x2="0" y1="0" y2="1">
                <stop stopColor="currentColor" stopOpacity=".18" />
                <stop
                  offset="100%"
                  stopColor="currentColor"
                  stopOpacity=".02"
                />
              </linearGradient>
            </defs>
            {[0, 25, 50, 75, 100].map((n) => (
              <line
                key={n}
                x1="0"
                x2="100"
                y1={n}
                y2={n}
                stroke="currentColor"
                opacity=".14"
                vectorEffect="non-scaling-stroke"
                strokeDasharray="4 4"
              />
            ))}
            <polygon
              points={`0,100 ${line("value")} 100,100`}
              fill="url(#revenue-fill)"
            />
            <polyline
              points={line("previous")}
              fill="none"
              stroke="currentColor"
              className="text-teal-600"
              strokeDasharray="5 5"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
            <polyline
              points={line("value")}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
              strokeLinejoin="round"
            />
          </svg>
          {[0, 1, 2, 3, 4, 5, 6].map((n) => {
            const i = Math.round((n * (points.length - 1)) / 6);
            return (
              <span
                key={n}
                className={`absolute top-full mt-2 -translate-x-1/2 whitespace-nowrap ${n % 2 ? "max-lg:hidden" : ""}`}
                style={{ left: x(i) + "%" }}
              >
                {date(points[i].date)}
              </span>
            );
          })}
          {row && focus !== undefined && (
            <div
              className="pointer-events-none absolute inset-y-0 border-l border-brand/50"
              style={{ left: x(focus) + "%" }}
            >
              <span
                className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-brand"
                style={{ top: y(row.value) + "%" }}
              />
              <div
                className={`absolute top-1 space-y-1 rounded-lg bg-ink p-3 text-xs whitespace-nowrap text-white shadow-lg ${focus < points.length / 2 ? "left-2" : "right-2"}`}
              >
                <p>
                  {date(row.date)} · {money.format(row.value)}
                </p>
                <p className="text-violet-200">
                  {date(row.previousDate)} · {money.format(row.previous)}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function SalesData({ days }: { days: number }) {
  const [series, setSeries] = useState<Series[]>();
  const [selected, setSelected] = useState("");
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const ctrl = new AbortController();
    getSalesTrend(days, ctrl.signal)
      .then((data) => {
        if (!ctrl.signal.aborted) setSeries(data);
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setError("No pudimos cargar las ventas.");
      });
    return () => ctrl.abort();
  }, [days, retry]);
  if (!series)
    return (
      <CollectionState
        state={{
          error,
          reload: () => {
            setError("");
            setRetry((i) => i + 1);
          },
        }}
      />
    );
  if (!series.length)
    return (
      <div className="grid min-h-52 place-content-center justify-items-center gap-3 text-center text-muted">
        <ChartNoAxesCombined aria-hidden className="size-9 text-violet-300" />
        Sin ventas pagadas en ambos períodos.
      </div>
    );
  const current = series.find((row) => row.currency === selected) ?? series[0];
  return (
    <>
      {series.length > 1 && (
        <select
          aria-label="Moneda"
          className="mt-3 rounded-lg border border-violet-200 p-1"
          value={current.currency}
          onChange={(e) => setSelected(e.target.value)}
        >
          {series.map((row) => (
            <option key={row.currency}>{row.currency}</option>
          ))}
        </select>
      )}
      <RevenueChart {...current} />
    </>
  );
}

export function SalesTrend() {
  const [days, setDays] = useState(30);
  return (
    <section className={panel + " min-w-0 p-5 sm:p-6"}>
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">Evolución de ventas</h2>
          <p className="mt-1 text-muted">
            Últimos {days} días frente a los {days} anteriores · UTC
          </p>
        </div>
        <div className="inline-flex rounded-lg bg-violet-50 p-1">
          {[7, 30, 90].map((n) => (
            <button
              key={n}
              className="rounded-md px-3 py-1.5 text-xs font-semibold text-muted hover:text-brand aria-pressed:bg-white aria-pressed:text-brand aria-pressed:shadow-sm"
              onClick={() => setDays(n)}
              aria-pressed={days === n}
            >
              {n} días
            </button>
          ))}
        </div>
      </header>
      <SalesData key={days} days={days} />
    </section>
  );
}
