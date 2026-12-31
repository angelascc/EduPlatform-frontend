"use client";

import { Award, BookOpenCheck, Plus, Star, UsersRound } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { managementRole } from "@/lib/courses";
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
      detail: `${data.courses.length} en total`,
    },
    {
      label: "Alumnos únicos",
      value: data.students,
      icon: UsersRound,
      style: "bg-sky-100 text-sky-700",
      detail: "Por compra o membresía activa",
    },
    {
      label: "Certificados emitidos",
      value: data.certificates,
      icon: Award,
      style: "bg-emerald-100 text-emerald-700",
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
      detail: data.reviews === 1 ? "1 opinión" : `${data.reviews} opiniones`,
    },
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 sm:gap-5">
      {cards.map(({ label, value, icon: Icon, style, detail }) => (
        <div
          key={label}
          className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
        >
          <dt className="mb-3 flex flex-1 flex-col-reverse items-start justify-end gap-2 sm:flex-row sm:items-center sm:justify-between text-sm font-semibold text-muted">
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
  const { data, isPending, error } = authClient.useSession();
  if (isPending) return <p role="status">Comprobando sesión…</p>;
  if (error) return <p role="alert">No pudimos comprobar tu sesión.</p>;
  if (!data)
    return (
      <Link className="font-semibold text-brand" href="/login">
        Inicia sesión para ver tu panel docente
      </Link>
    );
  if (managementRole(data.user) !== "teacher")
    return <p role="alert">Este panel es exclusivo para docentes.</p>;
  return (
    <div className="space-y-7 text-ink">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-widest text-brand">
            Enseñanza
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Panel docente
          </h1>
        </div>
        <div className="flex flex-wrap gap-3 text-sm font-semibold">
          <Link
            href="/teaching/courses"
            className="rounded-xl border border-violet-200 px-4 py-3 text-brand hover:bg-violet-50"
          >
            Gestionar cursos
          </Link>
          <Link
            href="/courses/new"
            className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-3 text-white hover:bg-violet-800"
          >
            <Plus aria-hidden="true" className="size-4" />
            Crear curso
          </Link>
        </div>
      </header>
      <DashboardContent key={data.user.id} />
    </div>
  );
}
