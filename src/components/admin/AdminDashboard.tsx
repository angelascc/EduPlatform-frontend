"use client";
import { AdminOverview } from "./AdminOverview";
import { AdminCategories } from "./AdminCategories";
import { AdminAccounts } from "./AdminAccounts";
import { AdminSidebar } from "./AdminSidebar";
import { AdminNotifications } from "./AdminNotifications";
import { AdminPayments } from "./AdminPayments";
import { AdminCourses } from "./AdminCourses";
import { authClient } from "@/services/auth-client";
import { managementRole } from "@/lib/courses";

export function AdminDashboard({ view, id }: { view: string; id?: string }) {
  const { data, isPending, error } = authClient.useSession();
  if (isPending)
    return (
      <p className="p-8" role="status">
        Comprobando sesión…
      </p>
    );
  if (error || managementRole(data?.user) !== "admin")
    return (
      <p className="p-8" role="alert">
        Esta sección requiere una cuenta de administrador.
      </p>
    );
  return (
    <div className="flex w-full flex-1 flex-col md:flex-row">
      <AdminSidebar view={view} />
      <section
        className="@container min-w-0 flex-1 p-[var(--admin-gutter)]"
        key={JSON.stringify([data?.user.id, view])}
      >
        {view === "categories" ? (
          <AdminCategories id={id} />
        ) : view === "teachers" || view === "users" || view === "admins" ? (
          <AdminAccounts
            id={id}
            role={
              view === "admins"
                ? "admin"
                : view === "teachers"
                  ? "teacher"
                  : "user"
            }
          />
        ) : view === "notifications" ? (
          <AdminNotifications id={id} />
        ) : view === "payments" ? (
          <AdminPayments id={id} />
        ) : view === "courses" ? (
          <AdminCourses id={id} />
        ) : (
          <AdminOverview name={data?.user.name ?? ""} />
        )}
      </section>
    </div>
  );
}
