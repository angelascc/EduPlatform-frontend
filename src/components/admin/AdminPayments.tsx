import { useEffect, useState } from "react";
import Link from "next/link";
import { ReceiptText } from "lucide-react";
import { initialTable, type TableQuery } from "@/lib/adminTable";
import { field } from "@/styles/adminStyles";
import { CollectionState } from "@/components/ui/CollectionState";
import { AdminTable } from "./AdminTable";
import { RecordDetail, Status, dateLabel } from "./AdminRecords";
import {
  listPayments,
  getPayment,
  paymentStatuses,
  type AdminPayment,
  type PaymentPage,
} from "@/services/adminPayments";

function buyer({ purchase: { user } }: AdminPayment) {
  return [user.name, user.lastName, user.maidenName].filter(Boolean).join(" ");
}
function amount(row: AdminPayment) {
  return Number(row.amount).toLocaleString("es-PE", {
    style: "currency",
    currency: row.purchase.currency,
  });
}
function paymentStatus(row: AdminPayment) {
  return (
    <Status active={row.status === "SUCCEEDED"}>
      {paymentStatuses[row.status] ?? row.status}
    </Status>
  );
}
export function AdminPayments({ id }: { id?: string }) {
  const [query, change] = useState(initialTable);
  const [version, retry] = useState(0);
  return (
    <PaymentRecords
      key={JSON.stringify([id, version])}
      id={id}
      query={query}
      change={change}
      reload={() => retry((v) => v + 1)}
    />
  );
}
function PaymentRecords({
  id,
  query,
  change,
  reload,
}: {
  id?: string;
  query: TableQuery;
  change: (q: TableQuery) => void;
  reload: () => void;
}) {
  const [page, setPage] = useState<PaymentPage & { query: TableQuery }>();
  const [detail, setDetail] = useState<AdminPayment>();
  const [error, setError] = useState("");
  useEffect(() => {
    const ctrl = new AbortController();
    const timer = setTimeout(
      async () => {
        try {
          if (id) {
            const record = await getPayment(id, ctrl.signal);
            if (!ctrl.signal.aborted) setDetail(record);
          } else {
            const result = await listPayments(query, ctrl.signal);
            if (ctrl.signal.aborted) return;
            if (!result.data.length && query.page > 1)
              change({ ...query, page: 1 });
            else setPage({ ...result, query });
          }
        } catch {
          if (!ctrl.signal.aborted)
            setError(
              id
                ? "No se pudo cargar el pago."
                : "No se pudieron cargar los pagos.",
            );
        }
      },
      query.search && !id ? 250 : 0,
    );
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [query, id, change]);
  if (error || (id && !detail))
    return (
      <div className="space-y-4">
        {id && (
          <Link
            className="block text-sm font-semibold text-brand"
            href="/admin?view=payments"
          >
            Volver al listado
          </Link>
        )}
        <CollectionState state={{ error, reload }} />
      </div>
    );
  if (detail)
    return (
      <RecordDetail
        view="payments"
        title={"Pago #" + detail.id}
        subtitle="Pagos"
        fields={{
          Comprador: buyer(detail),
          "Correo electrónico": detail.purchase.user.email,
          Estado: paymentStatus(detail),
          Importe: amount(detail),
          Pedido: "#" + detail.purchaseId,
          Concepto:
            detail.purchase.items
              .map((item) => item.course?.title ?? item.membershipPlan?.name)
              .filter(Boolean)
              .join("\n") || "—",
          Proveedor: detail.provider,
          "Referencia de transacción": detail.transactionReference || "—",
          Registro: dateLabel(detail.createdAt),
          "Fecha de pago": dateLabel(detail.paidAt ?? undefined),
        }}
      />
    );
  const loading = page?.query !== query;
  function filter(key: string, label: string, options: [string, string][]) {
    return (
      <label className="flex min-w-0 flex-[1_1_8rem] flex-col gap-1.5 sm:max-w-52">
        {label}
        <select
          className={field}
          value={query.filters[key] ?? ""}
          onChange={(e) =>
            change({
              ...query,
              page: 1,
              filters: { ...query.filters, [key]: e.target.value },
            })
          }
        >
          <option value="">Todos</option>
          {options.map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <AdminTable
      view="payments"
      title="Pagos"
      icon={ReceiptText}
      query={query}
      onChange={change}
      items={loading ? [] : page.data}
      remote={{
        loading,
        total: page?.meta.total ?? 0,
        placeholder: "Comprador, pedido, concepto o referencia",
      }}
      columns={[
        { key: "id", label: "ID", value: (r) => r.id },
        { key: "name", label: "Comprador", value: buyer },
        { key: "purchaseId", label: "Pedido", value: (r) => r.purchaseId },
        { key: "amount", label: "Importe", value: amount },
        {
          key: "status",
          label: "Estado",
          value: (r) => paymentStatuses[r.status] ?? r.status,
          render: paymentStatus,
        },
        { key: "provider", label: "Proveedor", value: (r) => r.provider },
        {
          key: "paidAt",
          label: "Fecha de pago",
          value: (r) => dateLabel(r.paidAt ?? undefined),
        },
        {
          key: "createdAt",
          label: "Registro",
          value: (r) => dateLabel(r.createdAt),
        },
        {
          key: "email",
          label: "Correo electrónico",
          value: (r) => r.purchase.user.email,
        },
      ]}
    >
      {filter("status", "Estado", Object.entries(paymentStatuses))}
      {filter(
        "provider",
        "Proveedor",
        (page?.providers ?? []).map((p) => [p, p]),
      )}
    </AdminTable>
  );
}
