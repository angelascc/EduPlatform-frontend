import { courseCoverUrl, type Course } from "@/lib/courses";
import { CoverImage } from "./CoverImage";

export function Cover({ course }: { course: Pick<Course, "id" | "imageUrl"> }) {
  const src = courseCoverUrl(course);
  return src ? <CoverImage key={src} src={src} /> : null;
}
