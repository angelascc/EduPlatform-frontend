import { dailySales, salesWindow } from "../lib/adminSales.ts";
import { origin, getData, mutateContent, ApiError } from "./api.ts";

export const metrics = {
  users: "Usuarios",
  publishedCourses: "Cursos publicados",
  activePlans: "Planes activos",
  activeSubscriptions: "Membresías activas",
  completedLessons: "Lecciones completadas",
  reviews: "Valoraciones",
  certificates: "Certificados",
};
export type Dashboard = Record<keyof typeof metrics, number> & {
  orders: {
    status: "PENDING" | "PAID" | "FAILED" | "CANCELLED" | "REFUNDED";
    count: number;
  }[];
  paidSales: { currency: string; total: string }[];
};

export function getDashboard(signal: AbortSignal) {
  return getData<Dashboard>("admin/dashboard", signal);
}

export const salesReport = new URL("/api/admin/reports/sales.csv", origin).href;

export async function getSalesTrend(days: number, signal: AbortSignal) {
  const range = salesWindow(days);
  const params = new URLSearchParams({
    status: "PAID",
    from: range.from,
    to: range.to,
  });
  const response = await fetch(salesReport + "?" + params, {
    credentials: "include",
    cache: "no-store",
    signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
  });
  if (!response.ok) throw new ApiError(response.status);
  return dailySales(await response.text(), range);
}

export type AdminCategory = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  parentId: number | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export function categorySlug(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function saveCategory(fields: FormData, id?: number) {
  const name = String(fields.get("name") ?? "").trim();
  const slug = String(fields.get("slug") ?? "").trim();
  if (name.length < 2 || slug.length < 2 || categorySlug(slug) !== slug)
    throw new ApiError(400);
  return mutateContent<AdminCategory>(
    id ? "categories/" + id : "categories",
    id ? "PATCH" : "POST",
    {
      name,
      slug,
      description: String(fields.get("description") ?? "").trim() || null,
      parentId: Number(fields.get("parentId")) || null,
      isActive: fields.has("isActive"),
    },
  );
}
