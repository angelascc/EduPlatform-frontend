"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  getCourseData,
  getAllPages,
  type Course,
  CourseError,
} from "@/lib/courses";
import {
  activePlanIds,
  mergeCourses,
  type Purchase,
  type Subscription,
  type Plan,
} from "@/lib/learning";
import { Cover } from "@/components/courses/Cover";

async function loadLibrary(signal: AbortSignal) {
  const [orders, subscriptions] = await Promise.all([
    getAllPages<Purchase>("purchases", signal),
    getAllPages<Subscription>("subscriptions", signal),
  ]);
  const plans = await Promise.all(
    activePlanIds(orders, subscriptions).map((id) =>
      getCourseData<Plan>("membership-plans/" + id, signal).catch(() => null),
    ),
  );
  const courses = mergeCourses(
    orders,
    plans.filter((plan) => plan !== null),
  );
  const items = await Promise.all(
    courses.map(async (course) => {
      try {
        const progress = await getCourseData<{ percentage: number }>(
          `courses/${course.id}/progress?limit=1`,
          signal,
        );
        return { ...course, percentage: progress.percentage };
      } catch (error) {
        if (error instanceof CourseError && error.status === 403) return null;
        return { ...course, percentage: null };
      }
    }),
  );
  return {
    items: items.filter((item) => item !== null),
    partial: plans.includes(null) || items.includes(null),
  };
}

async function loadSaved(signal: AbortSignal) {
  const keys = Object.keys(localStorage).filter(
    (k) =>
      /^eduplatform:saved:[1-9]\d*$/.test(k) && localStorage.getItem(k) === "1",
  );
  const courses = await Promise.all(
    keys.map((k) =>
      getCourseData<Course>("courses/" + k.split(":").pop(), signal).catch(
        () => null,
      ),
    ),
  );
  return {
    items: courses
      .filter((c) => c !== null)
      .map(({ id, title }) => ({
        id,
        title,
        percentage: null,
        membership: false,
        purchased: false,
      })),
    partial: courses.includes(null),
  };
}

const tabs = ["Todos los cursos", "En progreso", "Completados", "Guardados"];

function Shelf({ tab, access }: { tab: string; access: string }) {
  const saved = tab === "Guardados";
  const [result, setResult] =
    useState<Awaited<ReturnType<typeof loadLibrary>>>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const control = new AbortController();
    const load = saved ? loadSaved : loadLibrary;
    load(control.signal)
      .then((data) => {
        if (!control.signal.aborted) setResult(data);
      })
      .catch(() => {
        if (!control.signal.aborted) setFailed(true);
      });
    return () => control.abort();
  }, [saved]);
  if (failed)
    return (
      <p role="alert">No pudimos cargar tus cursos. Vuelve a intentarlo.</p>
    );
  if (!result) return <p role="status">Cargando cursos…</p>;
  const courses = result.items.filter((item) => {
    if (saved) return true;
    if (
      (access === "purchased" && !item.purchased) ||
      (access === "membership" && !item.membership)
    )
      return false;
    if (tab === "En progreso")
      return (
        item.percentage !== null && item.percentage > 0 && item.percentage < 100
      );
    return tab !== "Completados" || item.percentage === 100;
  });
  return (
    <>
      {result.partial && (
        <p className="mb-5 text-amber-800">
          No se pudieron consultar todos los cursos o planes.
        </p>
      )}
      {!courses.length && (
        <div className="rounded-2xl bg-violet-50 p-10 text-center">
          <p className="mb-3">
            {saved
              ? "Todavía no hay cursos guardados en este navegador."
              : "No hay cursos en esta selección."}
          </p>
          <Link href="/courses" className="font-semibold text-brand">
            Explorar catálogo →
          </Link>
        </div>
      )}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {courses.map((item) => (
          <Link
            key={item.id}
            href={`/courses/${item.id}`}
            className="overflow-hidden rounded-2xl border border-violet-100 shadow-sm hover:shadow-lg"
          >
            <Cover
              course={{ id: item.id, title: item.title, categories: [] }}
            />
            <div className="space-y-3 p-5">
              <p className="text-sm font-semibold text-brand">
                {saved
                  ? "Guardado en este navegador"
                  : [
                      item.purchased && "Compra individual",
                      item.membership && "Membresía",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
              </p>
              <h2 className="text-xl font-bold wrap-anywhere">{item.title}</h2>
              {!saved &&
                (item.percentage === null ? (
                  <p>Progreso no disponible</p>
                ) : (
                  <>
                    <progress
                      aria-label="Progreso"
                      className="block h-2 w-full accent-brand"
                      value={item.percentage}
                      max={100}
                    />
                    <p className="text-sm text-muted">
                      {item.percentage}% completado
                    </p>
                  </>
                ))}
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}

export function Library() {
  const { data, isPending, error } = authClient.useSession();
  const [tab, setTab] = useState(tabs[0]);
  const [access, setAccess] = useState("");
  if (isPending) return <p role="status">Comprobando sesión…</p>;
  if (error) return <p role="alert">No pudimos comprobar tu sesión.</p>;
  if (!data)
    return (
      <Link href="/login" className="text-brand">
        Inicia sesión para consultar tus cursos
      </Link>
    );
  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-violet-100">
        <div className="flex flex-wrap gap-x-5">
          {tabs.map((label) => (
            <button
              key={label}
              aria-pressed={label === tab}
              onClick={() => setTab(label)}
              className="border-b-3 border-transparent py-4 text-sm font-semibold text-muted aria-pressed:border-brand aria-pressed:text-brand"
            >
              {label}
            </button>
          ))}
        </div>
        {tab !== "Guardados" && (
          <select
            className="mb-2 rounded-lg border border-slate-300 p-2 text-sm"
            aria-label="Tipo de acceso"
            value={access}
            onChange={(e) => setAccess(e.target.value)}
          >
            <option value="">Todo tipo de acceso</option>
            <option value="purchased">Compra individual</option>
            <option value="membership">Membresía</option>
          </select>
        )}
      </div>
      <Shelf
        key={data.user.id + ":" + (tab === "Guardados")}
        tab={tab}
        access={access}
      />
    </>
  );
}
