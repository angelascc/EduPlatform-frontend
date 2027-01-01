"use client";

import { Award, BookOpenCheck, Plus, Star, UsersRound } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toolbarButton, createButton, panel } from "@/styles/adminStyles";
import { authClient } from "@/services/auth-client";
import { getTeacherOverview, type TeacherOverview } from "@/services/teaching";
import { CoursePerformance } from "./CoursePerformance";

function Summary({ data }: { data: TeacherOverview }) {
  const cards = [
    {
      label: "Cursos publicados",
      value: data.published,
      icon: BookOpenCheck,
      style: "bg-violet-100 text-brand",
      accent: "border-l-brand",
      detail: `${data.courses.length} en total`,
    },
    {
      label: "Alumnos únicos",
      value: data.students,
      icon: UsersRound,
      style: "bg-sky-100 text-sky-700",
      accent: "border-l-sky-500",
      detail: "Por compra o membresía activa",
    },
    {
      label: "Certificados emitidos",
      value: data.certificates,
      icon: Award,
      style: "bg-emerald-100 text-emerald-700",
      accent: "border-l-emerald-500",
      detail: "En todos tus cursos",
    },
    {
      label: "Valoración media",
      value:
        data.averageRating === null
          ? "—"
          : data.averageRating.toFixed(1) + " / 5",
      icon: Star,
      style: "bg-amber-100 text-amber-700",
      accent: "border-l-amber-400",
      detail: data.reviews === 1 ? "1 opinión" : `${data.reviews} opiniones`,
    },
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 @[52rem]:grid-cols-4 @[36rem]:gap-4">
      {cards.map(({ label, value, icon: Icon, style, detail, accent }) => (
        <div
          key={label}
          className={
            panel +
            " flex min-w-0 flex-col border-l-4 p-3 @[36rem]:p-5 " +
            accent
          }
        >
          <dt className="mb-3 flex flex-1 flex-col-reverse items-start justify-end gap-2 @[40rem]:flex-row @[40rem]:items-center @[40rem]:justify-between text-sm font-semibold text-muted">
            {label}
            <span
              className={`grid size-9 place-items-center rounded-xl ${style}`}
            >
              <Icon aria-hidden="true" className="size-5" />
            </span>
          </dt>
          <dd className="text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">
            {value}
            <span className="mt-1 block min-h-8 text-xs font-normal tracking-normal text-muted sm:min-h-0">
              {detail}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function DashboardContent() {
  const [data, setData] = useState<TeacherOverview>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    getTeacherOverview(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setData(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [attempt]);

  if (failed)
    return (
      <p role="alert">
        No pudimos cargar las estadísticas.{" "}
        <button
          className="font-semibold text-brand hover:underline"
          onClick={() => {
            setFailed(false);
            setAttempt((n) => n + 1);
          }}
        >
          Reintentar
        </button>
      </p>
    );
  if (!data) return <p role="status">Cargando estadísticas…</p>;
  return (
    <>
      <Summary data={data} />
      <CoursePerformance courses={data.courses} />
    </>
  );
}

export function TeacherDashboard() {
  const { data } = authClient.useSession();
  return (
    <div className="space-y-5 @[48rem]:space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight wrap-anywhere sm:text-3xl">
            ¡Hola, {data?.user.name}!
          </h1>
          <p className="mt-1 text-sm text-muted first-letter:uppercase">
            {new Intl.DateTimeFormat("es-PE", {
              dateStyle: "full",
              timeZone: "America/Lima",
            }).format(new Date())}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/teaching/students" className={toolbarButton}>
            <UsersRound className="size-4" aria-hidden />
            Alumnos inscritos
          </Link>
          <Link href="/courses/new" className={createButton}>
            <Plus className="size-4" aria-hidden />
            Crear curso
          </Link>
        </div>
      </header>
      <DashboardContent />
    </div>
  );
}
