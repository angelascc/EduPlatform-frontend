import type { Purchase, Subscription } from "../lib/learning.ts";
import type { Payment } from "./account.ts";
import { getAllPages } from "./api.ts";

type Order = Omit<Purchase, "items"> & {
  createdAt: string;
  payments: Payment[];
  items: (Purchase["items"][number] & { unitPrice: string })[];
};

export async function purchasedCourses(userId: string, signal: AbortSignal) {
  const orders = await getAllPages<Order>(
    "purchases/admin/" + encodeURIComponent(userId) + "?status=PAID",
    signal,
  );
  return orders.flatMap((order) => {
    const date =
      order.payments.find((payment) => payment.paidAt)?.paidAt ??
      order.createdAt;
    return order.items.flatMap((item) =>
      item.course
        ? [
            {
              id: item.id,
              course: item.course,
              orderId: order.id,
              date,
              price: Number(item.unitPrice),
              currency: order.currency,
            },
          ]
        : [],
    );
  });
}

type PlanRecord = Subscription & {
  autoRenew: boolean;
  purchaseItem: {
    unitPrice: string;
    membershipDurationDays: number | null;
    purchase: { currency: string; status: string };
  };
};

export async function userPlans(userId: string, signal: AbortSignal) {
  const plans = await getAllPages<PlanRecord>(
    "subscriptions/admin/" + encodeURIComponent(userId),
    signal,
  );
  const now = Date.now();
  return plans
    .map((plan) => {
      const active =
        plan.status === "ACTIVE" &&
        plan.purchaseItem.purchase.status === "PAID" &&
        Date.parse(plan.startDate) <= now &&
        now < Date.parse(plan.endDate);
      return { ...plan, active };
    })
    .sort((a, b) => Number(b.active) - Number(a.active) || b.id - a.id);
}

export async function userPayments(userId: string, signal: AbortSignal) {
  const orders = await getAllPages<Order>(
    "purchases/admin/" + encodeURIComponent(userId),
    signal,
  );
  return orders.flatMap((order) => {
    const concept =
      order.items
        .map((item) => item.course?.title ?? item.membershipPlan?.name)
        .filter(Boolean)
        .join(", ") || "Pedido #" + order.id;
    return order.payments.map((payment) => ({
      ...payment,
      orderId: order.id,
      currency: order.currency,
      concept,
    }));
  });
}
