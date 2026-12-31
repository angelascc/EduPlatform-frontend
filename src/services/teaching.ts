import type { Course } from "../lib/courses.ts";
import { getData } from "./api.ts";

type Metrics = {
  students: number;
  certificates: number;
  reviews: number;
  averageRating: number | null;
};

export type TeacherOverview = Metrics & {
  published: number;
  courses: (Pick<Course, "id" | "title" | "status"> & Metrics)[];
};

export function getTeacherOverview(signal: AbortSignal) {
  return getData<TeacherOverview>("teaching/dashboard", signal);
}
