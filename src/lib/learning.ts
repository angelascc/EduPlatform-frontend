import type { Course } from "./courses.ts";

export type CourseRef = Pick<Course, "id" | "slug" | "title" | "imageUrl">;
export type Purchase = {
  id: number;
  status: string;
  total: string;
  currency: string;
  items: {
    id: number;
    course: CourseRef | null;
    membershipPlan: { id: number; name: string } | null;
  }[];
};
export type Subscription = {
  id: number;
  purchaseItemId: number;
  status: string;
  startDate: string;
  endDate: string;
  purchaseItem: { membershipPlan: { id: number; name: string } | null };
};
export type Plan = { id: number; courses: { course: CourseRef }[] };

export function activePlanIds(
  purchases: Purchase[],
  subscriptions: Subscription[],
  now = Date.now(),
) {
  const paid = new Set(
    purchases
      .filter((p) => p.status === "PAID")
      .flatMap((p) => p.items.map((item) => item.id)),
  );
  const plans = new Set<number>();
  for (const sub of subscriptions) {
    const id = sub.purchaseItem.membershipPlan?.id;
    if (
      id &&
      paid.has(sub.purchaseItemId) &&
      sub.status === "ACTIVE" &&
      Date.parse(sub.startDate) <= now &&
      now < Date.parse(sub.endDate)
    )
      plans.add(id);
  }
  return [...plans];
}

export function mergeCourses(purchases: Purchase[], plans: Plan[]) {
  const entries = new Map<
    number,
    CourseRef & { purchased: boolean; membership: boolean }
  >();
  function include(course: CourseRef, access: "purchased" | "membership") {
    const item = entries.get(course.id) ?? {
      ...course,
      purchased: false,
      membership: false,
    };
    item[access] = true;
    entries.set(course.id, item);
  }
  for (const purchase of purchases) {
    if (purchase.status !== "PAID") continue;
    for (const item of purchase.items)
      if (item.course) include(item.course, "purchased");
  }
  for (const plan of plans)
    for (const { course } of plan.courses) include(course, "membership");
  return [...entries.values()];
}
