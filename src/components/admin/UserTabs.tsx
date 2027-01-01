import { paymentStatuses } from "@/services/adminPayments";
import { useEffect, useState, type ReactNode } from "react";
import { TeacherCourses } from "./AdminCourses";
import {
  Presentation,
  BookOpen,
  CreditCard,
  ReceiptText,
  UserRound,
} from "lucide-react";
import {
  purchasedCourses,
  userPlans,
  userPayments,
} from "@/services/adminUserHistory";
import { CollectionState } from "@/components/ui/CollectionState";
import { initialTable } from "@/lib/adminTable";
import { AdminTable } from "./AdminTable";
import { dateLabel, RecordFields, Status } from "./AdminRecords";

export function UserTabs({
  userId,
  fields,
  role,
}: {
  userId: string;
  fields: Record<string, ReactNode>;
  role: "teacher" | "user";
}) {
  const teacher = role === "teacher";
  const [selected, select] = useState("general");
  const courses = useHistory(
    userId,
    purchasedCourses,
    teacher || selected === "courses",
  );
  const plans = useHistory(userId, userPlans, teacher || selected === "plans");
  const tabs = [
    {
      id: "general",
      name: "General",
      Icon: UserRound,
      content: <RecordFields fields={fields} />,
    },
    {
      id: "created",
      name: "Cursos creados",
      Icon: Presentation,
      content: <TeacherCourses userId={userId} />,
      hidden: !teacher,
    },
    {
      id: "courses",
      name: "Cursos comprados",
      Icon: BookOpen,
      content: <Courses {...courses} />,
      hidden: teacher && !courses.rows?.length,
    },
    {
      id: "plans",
      name: "Suscripción",
      Icon: CreditCard,
      content: <Plans {...plans} />,
      hidden: teacher && !plans.rows?.length,
    },
    {
      id: "payments",
      name: "Pagos",
      Icon: ReceiptText,
      content: <Payments userId={userId} />,
      hidden: teacher,
    },
  ].filter((tab) => !tab.hidden);
  return (
    <>
      <div
        role="tablist"
        aria-label={teacher ? "Ficha de profesor" : "Ficha de usuario"}
        className="grid grid-cols-2 border-b border-violet-100 px-1 @xl:flex @xl:px-4"
      >
        {tabs.map(({ id, name, Icon }, i) => (
          <button
            key={id}
            type="button"
            id={"tab-" + id}
            role="tab"
            aria-selected={id === selected}
            aria-controls={"panel-" + id}
            tabIndex={id === selected ? 0 : -1}
            onClick={() => select(id)}
            onKeyDown={(event) => {
              const next = (
                {
                  ArrowRight: (i + 1) % tabs.length,
                  ArrowLeft: (i + tabs.length - 1) % tabs.length,
                  Home: 0,
                  End: tabs.length - 1,
                } as Record<string, number>
              )[event.key];
              if (next === undefined) return;
              event.preventDefault();
              select(tabs[next].id);
              document.getElementById("tab-" + tabs[next].id)?.focus();
            }}
            className="flex flex-1 items-center justify-center gap-2 border-b-2 border-transparent px-1 py-4 text-xs font-semibold text-muted hover:text-brand aria-selected:border-brand aria-selected:text-brand @xl:flex-none @xl:px-3 @xl:text-sm"
          >
            <Icon aria-hidden className="hidden size-4 @2xl:block" />
            {name}
          </button>
        ))}
      </div>
      {teacher && (courses.state.error || plans.state.error) && (
        <div role="alert" className="px-5 pt-4 text-sm text-red-800">
          No se pudo comprobar el historial de{" "}
          {[
            courses.state.error && "compras",
            plans.state.error && "suscripciones",
          ]
            .filter(Boolean)
            .join(" y ")}
          .{" "}
          <button
            type="button"
            className="font-semibold underline"
            onClick={() => {
              if (courses.state.error) courses.state.reload();
              if (plans.state.error) plans.state.reload();
            }}
          >
            Reintentar
          </button>
        </div>
      )}
      {tabs.map(({ id, content }) => (
        <div
          key={id}
          role="tabpanel"
          id={"panel-" + id}
          aria-labelledby={"tab-" + id}
          hidden={selected !== id}
          tabIndex={0}
        >
          {selected === id && content}
        </div>
      ))}
    </>
  );
}

function useHistory<T>(
  userId: string,
  load: (id: string, signal: AbortSignal) => Promise<T[]>,
  enabled = true,
) {
  const [rows, setRows] = useState<T[]>();
  const [error, setError] = useState("");
  const [version, retry] = useState(0);
  useEffect(() => {
    if (!enabled || rows) return;
    const ctrl = new AbortController();
    load(userId, ctrl.signal)
      .then((data) => {
        if (!ctrl.signal.aborted) setRows(data);
      })
      .catch(() => {
        if (!ctrl.signal.aborted)
          setError("No se pudo cargar la información del usuario.");
      });
    return () => ctrl.abort();
  }, [userId, load, version, enabled, rows]);
  return {
    rows,
    state: {
      error,
      reload: () => {
        setError("");
        retry((v) => v + 1);
      },
    },
  };
}

function amount(value: number, currency: string) {
  return value.toLocaleString("es-PE", { style: "currency", currency });
}

function Courses({
  rows,
  state,
}: {
  rows?: Awaited<ReturnType<typeof purchasedCourses>>;
  state: { error: string; reload: () => void };
}) {
  const [query, onChange] = useState(initialTable);
  if (!rows)
    return (
      <div className="p-6">
        <CollectionState state={state} />
      </div>
    );
  if (!rows.length)
    return (
      <p className="p-6 text-muted">Este usuario aún no ha comprado cursos.</p>
    );
  return (
    <AdminTable
      embedded
      title="Cursos comprados"
      view="courses"
      icon={BookOpen}
      items={rows}
      query={query}
      onChange={onChange}
      detailId={(row) => row.course.id}
      columns={[
        { key: "id", label: "ID", value: (r) => r.id },
        { key: "name", label: "Curso", value: (r) => r.course.title },
        { key: "order", label: "Pedido", value: (r) => r.orderId },
        {
          key: "date",
          label: "Fecha de compra",
          value: (r) => new Date(r.date),
          render: (r) => dateLabel(r.date),
        },
        {
          key: "price",
          label: "Precio pagado",
          value: (r) => r.price,
          render: (r) => amount(r.price, r.currency),
        },
      ]}
    />
  );
}

const statuses: Record<string, string> = {
  CANCELLED: "Cancelada",
  PAST_DUE: "Pago pendiente",
  EXPIRED: "Vencida",
  ACTIVE: "Sin acceso",
};
function Plans({
  rows,
  state,
}: {
  rows?: Awaited<ReturnType<typeof userPlans>>;
  state: { error: string; reload: () => void };
}) {
  if (!rows)
    return (
      <div className="p-6">
        <CollectionState state={state} />
      </div>
    );
  if (!rows.length)
    return (
      <p className="p-6 text-muted">
        Este usuario no tiene suscripciones registradas.
      </p>
    );
  return (
    <div className="divide-y divide-violet-100">
      {!rows.some((row) => row.active) && (
        <p className="p-5 text-muted sm:px-7">
          Este usuario no tiene una suscripción activa.
        </p>
      )}
      {rows.map(
        ({
          id,
          active,
          status,
          startDate,
          endDate,
          autoRenew,
          purchaseItem: item,
        }) => (
          <section key={id}>
            <div className="flex flex-wrap items-center gap-3 px-5 pt-5 sm:px-7">
              <h2 className="text-lg font-bold text-ink wrap-anywhere">
                {item.membershipPlan?.name ?? "Suscripción #" + id}
              </h2>
              <Status active={active}>
                {active ? "Activa" : (statuses[status] ?? status)}
              </Status>
            </div>
            <RecordFields
              fields={{
                "Precio contratado": amount(
                  Number(item.unitPrice),
                  item.purchase.currency,
                ),
                Duración: item.membershipDurationDays
                  ? item.membershipDurationDays + " días"
                  : "—",
                "Fecha de inicio": dateLabel(startDate),
                "Fecha de vencimiento": dateLabel(endDate),
                "Renovación automática": autoRenew ? "Sí" : "No",
                "ID de suscripción": id,
              }}
            />
          </section>
        ),
      )}
    </div>
  );
}

function Payments({ userId }: { userId: string }) {
  const { rows, state } = useHistory(userId, userPayments);
  const [query, onChange] = useState(initialTable);
  if (!rows)
    return (
      <div className="p-6">
        <CollectionState state={state} />
      </div>
    );
  if (!rows.length)
    return (
      <p className="p-6 text-muted">Este usuario no tiene pagos registrados.</p>
    );
  return (
    <AdminTable
      embedded
      title="Pagos"
      icon={ReceiptText}
      items={rows}
      query={query}
      onChange={onChange}
      columns={[
        { key: "id", label: "ID", value: (r) => r.id },
        { key: "name", label: "Concepto", value: (r) => r.concept },
        { key: "order", label: "Pedido", value: (r) => r.orderId },
        {
          key: "amount",
          label: "Importe",
          value: (r) => Number(r.amount),
          render: (r) => amount(Number(r.amount), r.currency),
        },
        {
          key: "status",
          label: "Estado",
          filter: true,
          value: (r) => paymentStatuses[r.status] ?? r.status,
          render: (r) => (
            <Status active={r.status === "SUCCEEDED"}>
              {paymentStatuses[r.status] ?? r.status}
            </Status>
          ),
        },
        {
          key: "provider",
          label: "Proveedor",
          filter: true,
          value: (r) => r.provider,
        },
        {
          key: "createdAt",
          label: "Registro",
          value: (r) => new Date(r.createdAt),
          render: (r) => dateLabel(r.createdAt),
        },
        {
          key: "paidAt",
          label: "Fecha de pago",
          value: (r) => r.paidAt ?? "",
          render: (r) => dateLabel(r.paidAt ?? undefined),
        },
      ]}
    />
  );
}
