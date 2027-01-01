import { getData, getAllPages, ApiError } from "./api.ts";
import type { Course } from "../lib/courses.ts";
import {
  activePlanIds,
  mergeCourses,
  type Purchase,
  type Subscription,
  type Plan,
} from "../lib/learning.ts";

export async function loadLibrary(signal: AbortSignal) {
  const [orders, subscriptions] = await Promise.all([
    getAllPages<Purchase>("purchases", signal),
    getAllPages<Subscription>("subscriptions", signal),
  ]);
  const plans = await Promise.all(
    activePlanIds(orders, subscriptions).map((id) =>
      getData<Plan>("membership-plans/" + id, signal).catch(() => null),
    ),
  );
  const courses = mergeCourses(
    orders,
    plans.filter((plan) => plan !== null),
  );
  const items = await Promise.all(
    courses.map(async (course) => {
      try {
        const progress = await getData<{ percentage: number }>(
          `courses/${course.id}/progress?limit=1`,
          signal,
        );
        return { ...course, percentage: progress.percentage };
      } catch (error) {
        if (error instanceof ApiError && error.status === 403) return null;
        return { ...course, percentage: null };
      }
    }),
  );
  return {
    items: items.filter((item) => item !== null),
    partial: plans.includes(null) || items.includes(null),
  };
}

export async function loadSaved(signal: AbortSignal) {
  const keys = Object.keys(localStorage).filter(
    (k) =>
      /^eduplatform:saved:[1-9]\d*$/.test(k) && localStorage.getItem(k) === "1",
  );
  const courses = await Promise.all(
    keys.map((k) =>
      getData<Course>("courses/" + k.split(":").pop(), signal).catch(
        () => null,
      ),
    ),
  );
  return {
    items: courses
      .filter((c) => c !== null)
      .map(({ id, slug, title, imageUrl }) => ({
        slug,
        id,
        title,
        imageUrl,
        percentage: null,
        membership: false,
        purchased: false,
      })),
    partial: courses.includes(null),
  };
}
