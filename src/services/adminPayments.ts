import type { Payment } from "./account.ts";
import type { List } from "../lib/courses.ts";
import type { TableQuery } from "../lib/adminTable.ts";
import { getData } from "./api.ts";

export const paymentStatuses: Record<string, string> = {
  SUCCEEDED: "Confirmado",
  PROCESSING: "En proceso",
  PENDING: "Pendiente",
  FAILED: "Fallido",
  CANCELLED: "Cancelado",
  REFUNDED: "Reembolsado",
};

export type AdminPayment = Payment & {
  purchaseId: number;
  transactionReference: string | null;
  purchase: {
    currency: string;
    user: {
      name: string;
      lastName: string | null;
      maidenName: string | null;
      email: string;
    };
    items: {
      course: { title: string } | null;
      membershipPlan: { name: string } | null;
    }[];
  };
};

export type PaymentPage = List<AdminPayment> & { providers: string[] };

export function listPayments(query: TableQuery, signal: AbortSignal) {
  const params = new URLSearchParams({
    page: String(query.page),
    limit: String(query.limit),
    sort: query.sort,
    direction: query.descending ? "desc" : "asc",
  });
  if (query.search.trim()) params.set("search", query.search.trim());
  for (const key of ["status", "provider"]) {
    if (query.filters[key]) params.set(key, query.filters[key]);
  }
  return getData<PaymentPage>("admin/payments?" + params, signal);
}

export function getPayment(id: string, signal: AbortSignal) {
  return getData<AdminPayment>(
    "admin/payments/" + encodeURIComponent(id),
    signal,
  );
}
