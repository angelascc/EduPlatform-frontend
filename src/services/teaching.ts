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

export type EnrolledStudent = {
  id: string;
  name: string;
  lastName: string | null;
  maidenName: string | null;
  username: string | null;
  courses: Pick<Course, "id" | "title">[];
};
export function getTeacherStudents(signal: AbortSignal) {
  return getData<EnrolledStudent[]>("teaching/dashboard/students", signal);
}

export function getCourseStudents(courseId: number, signal: AbortSignal) {
  return getData<Omit<EnrolledStudent, "courses">[]>(
    "teaching/dashboard/courses/" + courseId + "/students",
    signal,
  );
}
