import type { List } from "../lib/courses.ts";

export const origin =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number) {
    super("No se pudo consultar la API");
    this.status = status;
  }
}

export async function getData<T>(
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
  if (!response.ok) throw new ApiError(response.status);
  return response.json();
}

export async function getAllPages<T>(path: string, signal?: AbortSignal) {
  const items: T[] = [];
  for (let page = 1; ; page++) {
    const { data, meta } = await getData<List<T>>(
      `${path}${path.includes("?") ? "&" : "?"}limit=100&page=${page}`,
      signal,
    );
    items.push(...data);
    if (page >= meta.totalPages) return items;
  }
}

export function mutateContent(path: string, method: "DELETE"): Promise<void>;
export function mutateContent<T>(
  path: string,
  method: "POST" | "PATCH" | "PUT",
  body: object,
): Promise<T>;
export async function mutateContent(
  path: string,
  method: "POST" | "PATCH" | "PUT" | "DELETE",
  body?: object,
): Promise<unknown> {
  const response = await fetch(new URL("/api/" + path, origin), {
    method,
    credentials: "include",
    signal: AbortSignal.timeout(15000),
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new ApiError(response.status);
  if (method === "DELETE") return;
  return response.json();
}
