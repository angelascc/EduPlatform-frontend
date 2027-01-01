import { Star } from "lucide-react";
import { EditCourseLink } from "./EditCourseLink";
import Link from "next/link";
import { getReviews } from "@/services/reviews";
import { coursePath, price, type Course, type Reviews } from "@/lib/courses";
import { Cover } from "@/components/media/Cover";

export function Rating({ reviews }: { reviews: Reviews }) {
  return reviews.averageRating === null ? (
    <span>Sin valoraciones</span>
  ) : (
    <span>
      <strong className="text-amber-700">
        <Star
          aria-hidden="true"
          className="inline size-4 fill-current align-text-bottom"
        />
        {reviews.averageRating.toFixed(1)} / 5
      </strong>{" "}
      ({reviews.meta.total})
    </span>
  );
}

export async function CourseCard({ course }: { course: Course }) {
  const reviews = await getReviews(course.id, 1).catch(() => null);
  return (
    <article className="group/card relative flex flex-col">
      <Link
        href={coursePath(course.slug)}
        className="group flex flex-1 flex-col overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline-brand"
      >
        <Cover course={course} />
        <div className="flex flex-1 flex-col p-5">
          <p className="text-xs font-bold tracking-wide text-brand uppercase">
            {course.categories[0]?.category.name ?? "Curso en línea"}
          </p>
          <h2 className="mt-2 text-xl leading-tight font-bold wrap-anywhere group-hover:text-brand">
            {course.title}
          </h2>
          <p className="mt-2 mb-5 line-clamp-2 text-sm wrap-anywhere text-muted">
            {course.description}
          </p>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
            <span className="text-xs text-muted">
              {reviews && <Rating reviews={reviews} />}
            </span>
            <strong className="text-lg">{price(course.price)}</strong>
          </div>
        </div>
      </Link>
      <div className="top-3 right-3 mt-2 self-end empty:hidden group-has-[img]/card:absolute group-has-[img]/card:mt-0">
        <EditCourseLink id={course.id} createdBy={course.createdBy} />
      </div>
    </article>
  );
}
