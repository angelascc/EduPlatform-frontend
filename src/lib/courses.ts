export type Category = { id: number; name: string; parentId: number | null };
export const courseStatuses = {
  DRAFT: "Borrador",
  PUBLISHED: "Publicado",
  ARCHIVED: "Archivado",
};

export type Course = {
  createdBy: string;
  slug: string;
  status: keyof typeof courseStatuses;
  id: number;
  title: string;
  description: string;
  price: string;
  updatedAt: string;
  categories: { category: Category }[];
};
export type CourseDetail = Course & { creator: { name: string } };
export type List<T> = {
  data: T[];
  meta: { total: number; page: number; totalPages: number };
};
export type Reviews = List<{
  id: number;
  user: { name: string };
  rating: number;
  comment: string | null;
}> & { averageRating: number | null };

export const origin =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
export const price = (value: string) =>
  Number(value) === 0
    ? "Gratis"
    : new Intl.NumberFormat("es-PE", {
        style: "currency",
        currency: "PEN",
      }).format(Number(value));

export class CourseError extends Error {
  readonly status: number;
  constructor(status: number) {
    super("No se pudo consultar la API de cursos");
    this.status = status;
  }
}

export async function getCourseData<T>(
  path: string,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(new URL("/api/" + path, origin), {
    cache: "no-store",
    credentials: "include",
    signal: signal
      ? AbortSignal.any([signal, AbortSignal.timeout(8000)])
      : AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new CourseError(response.status);
  return response.json();
}

export async function getAllPages<T>(path: string, signal?: AbortSignal) {
  const items: T[] = [];
  for (let page = 1; ; page++) {
    const { data, meta } = await getCourseData<List<T>>(
      `${path}?limit=100&page=${page}`,
      signal,
    );
    items.push(...data);
    if (page >= meta.totalPages) return items;
  }
}

export const orders = [
  ["newest", "Más recientes"],
  ["oldest", "Más antiguos"],
  ["price_asc", "Menor precio"],
  ["price_desc", "Mayor precio"],
] as const;

export type Query = Record<string, string | string[] | undefined>;

export function pageNumber(raw: Query[string]) {
  return typeof raw === "string" &&
    /^[1-9]\d*$/.test(raw) &&
    Number(raw) <= 100000
    ? Number(raw)
    : 1;
}

export function catalogParams(query: Query) {
  const params = new URLSearchParams();
  const search = typeof query.search === "string" ? query.search.trim() : "";
  if (search) params.set("search", search);
  for (const key of ["categoryId", "subcategoryId"]) {
    const id = query[key];
    if (
      typeof id === "string" &&
      /^[1-9]\d*$/.test(id) &&
      Number(id) <= 2147483647
    ) {
      params.set(key, id);
      break;
    }
  }
  if (query.price === "paid" || query.price === "free")
    params.set("price", query.price);
  if (query.minRating === "4" || query.minRating === "4.5")
    params.set("minRating", query.minRating);
  if (orders.some(([value]) => value === query.sortBy))
    params.set("sortBy", String(query.sortBy));
  return params;
}

export function categoryLink(category: Category) {
  return `/courses?${category.parentId ? "subcategoryId" : "categoryId"}=${category.id}`;
}

export function apiParams(filters: URLSearchParams, page: number) {
  const params = new URLSearchParams(filters);
  if (params.get("price") === "paid") params.set("minPrice", "0.01");
  if (params.get("price") === "free") params.set("maxPrice", "0");
  params.delete("price");
  params.set("limit", "8");
  params.set("page", String(page));
  return params;
}

type Viewer = { id: string; role?: string | string[] | null };

export function managementRole(user?: Viewer | null) {
  if (!user?.id) return null;
  const roles = (
    Array.isArray(user.role) ? user.role : (user.role ?? "").split(",")
  ).map((role) => role.trim());
  if (roles.includes("admin")) return "admin";
  return roles.includes("teacher") ? "teacher" : null;
}

export function canEditCourse(
  user: Viewer | null | undefined,
  createdBy: string,
) {
  const role = managementRole(user);
  return role === "admin" || (role === "teacher" && user?.id === createdBy);
}

export function courseChanges(course: Course | null, fields: FormData) {
  const changes: Partial<
    Pick<Course, "title" | "slug" | "description" | "status"> & {
      price: number;
      categoryIds: number[];
    }
  > = {};
  for (const key of ["title", "slug", "description"] as const) {
    const raw = String(fields.get(key) ?? "");
    if (!raw.trim())
      throw new Error("Completa el título, el slug y la descripción.");
    if (raw.trim() !== course?.[key].trim()) changes[key] = raw.trim();
  }
  const amount = String(fields.get("price") ?? "");
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(amount))
    throw new Error(
      "Ingresa un precio de 0 a 99999999.99 con hasta dos decimales.",
    );
  if (Number(amount) !== Number(course?.price)) changes.price = Number(amount);
  const ids = fields.getAll("categoryIds").map(Number);
  if (!course) return { ...changes, categoryIds: ids };
  const status = fields.get("status");
  if (status !== "PUBLISHED" && status !== "DRAFT" && status !== "ARCHIVED")
    throw new Error("Selecciona un estado válido.");
  if (status !== course.status) changes.status = status;
  const current = course.categories.map((c) => c.category.id);
  if (ids.length !== current.length || ids.some((id) => !current.includes(id)))
    changes.categoryIds = ids;
  return changes;
}

export async function updateCourse(
  id: number | undefined,
  changes: ReturnType<typeof courseChanges>,
) {
  const response = await fetch(
    new URL(id ? `/api/courses/${id}` : "/api/courses", origin),
    {
      method: id ? "PATCH" : "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(changes),
      signal: AbortSignal.timeout(15000),
    },
  );
  if (!response.ok) throw new CourseError(response.status);
  return response.json() as Promise<Course>;
}
