import { useEffect, useState } from "react";
import { accountRecords, type Payment } from "@/services/account";

const statuses: Record<string, string> = {
  ACTIVE: "Activa",
  PAST_DUE: "Pago vencido",
  EXPIRED: "Vencida",
  SUCCEEDED: "Confirmado",
  PROCESSING: "En proceso",
  PAID: "Pagada",
  REFUNDED: "Reembolsada",
  FAILED: "Fallida",
  PENDING: "Pendiente",
  CANCELLED: "Cancelada",
};
const messages: Record<string, string> = {
  "payment.confirmed": "Pago confirmado",
  "payment.refunded": "Pago reembolsado",
  "certificate.issued": "Certificado emitido",
  "subscription.activated": "Membresía activada",
  "subscription.revoked": "Membresía revocada",
  "subscription.cancelled": "Membresía cancelada",
};
type Row = {
  id: number;
  title: string;
  detail: string;
  payments?: Payment[];
  currency?: string;
};
type View = keyof typeof accountRecords;
function date(value: string) {
  return new Date(value).toLocaleDateString("es-PE");
}
async function load(view: View, signal: AbortSignal): Promise<Row[]> {
  switch (view) {
    case "purchases":
      return (await accountRecords[view](signal)).map((p) => ({
        id: p.id,
        title: p.items
          .map((i) => i.course?.title ?? i.membershipPlan?.name)
          .join(", "),
        payments: p.payments,
        currency: p.currency,
        detail: `Orden #${p.id} · ${date(p.createdAt)} · ${p.currency} ${p.total} · ${statuses[p.status] ?? p.status}`,
      }));
    case "subscriptions":
      return (await accountRecords[view](signal)).map((s) => ({
        id: s.id,
        title: s.purchaseItem.membershipPlan?.name ?? "Membresía",
        detail: `${statuses[s.status] ?? s.status} · ${date(s.startDate)} – ${date(s.endDate)}`,
      }));
    case "certificates":
      return (await accountRecords[view](signal)).map((c) => ({
        id: c.id,
        title: c.course.title,
        detail: `Código de certificado: ${c.certificateCode}`,
      }));
    case "notifications":
      return (await accountRecords[view](signal)).map((n) => ({
        id: n.id,
        title: messages[n.type] ?? n.type,
        detail: date(n.createdAt),
      }));
  }
}
export function AccountRecords({ view }: { view: View }) {
  const [rows, setRows] = useState<Row[]>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    load(view, controller.signal)
      .then(setRows)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [view]);
  if (failed) return <p role="alert">No se pudo cargar esta sección.</p>;
  if (!rows) return <p role="status">Cargando…</p>;
  if (!rows.length && view === "subscriptions")
    return (
      <p className="text-muted">
        No tienes un plan de membresía. Tus cursos comprados por separado siguen
        disponibles en Mi aprendizaje.
      </p>
    );
  if (!rows.length && view === "purchases")
    return <p className="text-muted">Todavía no tienes pagos ni compras.</p>;
  if (!rows.length && view === "certificates")
    return (
      <p className="rounded-2xl bg-violet-50 p-10 text-center">
        Todavía no tienes certificados.
      </p>
    );
  if (!rows.length) return <p>Todavía no hay registros en esta sección.</p>;
  return (
    <ul className="divide-y divide-violet-100">
      {rows.map((row) => (
        <li key={row.id} className="py-4 wrap-anywhere">
          <h2 className="font-semibold">{row.title}</h2>
          <p className="mt-1 text-sm text-muted">{row.detail}</p>
          {row.payments?.map((payment) => (
            <p
              key={payment.id}
              className="mt-3 rounded-lg bg-violet-50 px-4 py-3 text-sm"
            >
              {date(payment.paidAt ?? payment.createdAt)} · {payment.provider} ·{" "}
              {row.currency} {payment.amount} ·{" "}
              {statuses[payment.status] ?? payment.status}
            </p>
          ))}
        </li>
      ))}
    </ul>
  );
}
