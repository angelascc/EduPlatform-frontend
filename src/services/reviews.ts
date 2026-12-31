import { getData, mutateContent } from "./api.ts";
import type { Reviews } from "../lib/courses.ts";

export type CourseReview = { rating: number; comment: string | null };
export type ReviewState = { completed: boolean; review: CourseReview | null };

export function getMyReview(id: number, signal: AbortSignal) {
  return getData<ReviewState>(`courses/${id}/reviews/me`, signal);
}

export function saveReview(id: number, rating: number, comment: string) {
  return mutateContent<CourseReview>(`courses/${id}/reviews/me`, "PUT", {
    rating,
    comment: comment.trim() || null,
  });
}

export function getReviews(id: number | string, limit: number, page?: number) {
  const query = "limit=" + limit + (page === undefined ? "" : "&page=" + page);
  return getData<Reviews>(`courses/${id}/reviews?${query}`);
}
