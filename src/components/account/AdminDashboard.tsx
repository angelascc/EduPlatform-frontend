"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { getCourseData, managementRole } from "@/lib/courses";

const metrics = {
  users: "Usuarios",
  publishedCourses: "Cursos publicados",
  activePlans: "Planes activos",
  activeSubscriptions: "Membresías activas",
  completedLessons: "Lecciones completadas",
  reviews: "Valoraciones",
  certificates: "Certificados",
};
type Dashboard = Record<keyof typeof metrics, number> & {
  paidSales: { currency: string; total: string }[];
};

function Metrics() {
  const [data, setData] = useState<Dashboard>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    getCourseData<Dashboard>("admin/dashboard", controller.signal)
      .then(setData)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, []);
  if (failed) return <p role="alert">No pudimos consultar el panel.</p>;
  if (!data) return <p role="status">Cargando indicadores…</p>;
  return (
    <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Object.entries(metrics).map(([key, label]) => (
        <div
          key={key}
          className="rounded-2xl border border-violet-100 p-5 shadow-sm"
        >
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="mt-2 text-3xl font-bold">
            {data[key as keyof typeof metrics]}
          </dd>
        </div>
      ))}
      <div className="rounded-2xl bg-ink p-5 text-white">
        <dt>Ventas pagadas</dt>
        <dd className="mt-2 text-xl font-bold">
          {data.paidSales.map((s) => s.currency + " " + s.total).join(" · ") ||
            "Sin ventas"}
        </dd>
      </div>
    </dl>
  );
}

export function AdminDashboard() {
  const { data, isPending, error } = authClient.useSession();
  if (isPending) return <p role="status">Comprobando sesión…</p>;
  if (error || managementRole(data?.user) !== "admin")
    return (
      <p role="alert">Esta sección requiere una cuenta de administrador.</p>
    );
  return (
    <div className="grid gap-8 md:grid-cols-[14rem_1fr]">
      <aside className="space-y-3 text-sm font-semibold">
        <p className="rounded-lg bg-violet-100 p-3 text-brand">Panel general</p>
        <Link className="block p-3 hover:text-brand" href="/account/courses">
          Gestionar cursos
        </Link>
        <Link className="block p-3 hover:text-brand" href="/courses/new">
          Crear curso
        </Link>
      </aside>
      <section>
        <h1 className="mb-6 text-3xl font-bold">Administración</h1>
        <Metrics key={data?.user.id} />
      </section>
    </div>
  );
}
