import { ArrowLeft } from "lucide-react";
import { EditCourseLink } from "@/components/courses/EditCourseLink";
import { cookies } from "next/headers";
import { courseRedirect } from "@/services/courseRedirect";
import { cache } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CourseActions } from "@/components/courses/CourseActions";
import { VideoPreview } from "@/components/media/VideoPreview";
import { Cover } from "@/components/media/Cover";
import { Curriculum } from "@/components/courses/Curriculum";
import { Rating } from "@/components/courses/CourseCard";
import { ReviewList } from "@/components/courses/ReviewList";
import { Pagination } from "@/components/ui/Pagination";
import {
  categoryLink,
  coursePath,
  validCourseSlug,
  pageNumber,
  price,
} from "@/lib/courses";
import { CourseReviewForm } from "@/components/form/CourseReviewForm";
import { getReviews } from "@/services/reviews";
import { getCourseBySlug } from "@/services/courses";
import { ApiError } from "@/services/api";

const findCourse = cache(async (id: string) => {
  try {
    return await getCourseBySlug(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    return null;
  }
});

type Props = PageProps<"/courses/[id]">;
export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  if (/^\d+$/.test(id)) return { title: "Curso | Eduplatform" };
  const course = await findCourse(id);
  return {
    title: (course?.title ?? "Curso") + " | Eduplatform",
    description: course?.description.slice(0, 160),
  };
}

export default async function CoursePage({ params, searchParams }: Props) {
  const { id } = await params;
  const page = pageNumber((await searchParams).page);
  const numeric = /^\d+$/.test(id);
  if (numeric) {
    if (id.startsWith("0") || Number(id) > 2147483647) notFound();
    const jar = await cookies();
    const token =
      jar.get("__Secure-better-auth.session_token") ??
      jar.get("better-auth.session_token");
    const destination = await courseRedirect(
      Number(id),
      page,
      token ? `${token.name}=${encodeURIComponent(token.value)}` : undefined,
    ).catch((error) => {
      if (error instanceof ApiError && error.status === 404) notFound();
      return null;
    });
    if (destination) redirect(destination);
  }
  const course = numeric ? null : await findCourse(id);
  if (!course)
    return (
      <main className="m-auto p-8 text-center">
        <h1 className="mb-4 text-2xl font-bold">No pudimos cargar el curso</h1>
        <a className="text-brand" href={coursePath(id)}>
          Volver a intentar
        </a>
      </main>
    );
  if (!validCourseSlug(course.slug)) notFound();
  const path = coursePath(course.slug);
  if (id !== course.slug) redirect(path + (page > 1 ? "?page=" + page : ""));
  const reviews = await getReviews(course.id, 5, page).catch(() => null);
  const date = new Intl.DateTimeFormat("es-PE", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(course.updatedAt));
  return (
    <main className="flex-1">
      <div className="bg-ink text-white">
        <div className="mx-auto w-[88%] max-w-site py-10 lg:py-14 lg:pr-[410px]">
          <nav
            aria-label="Ruta del curso"
            className="flex flex-wrap items-center gap-3 text-sm font-semibold text-violet-200"
          >
            <Link href="/courses" className="hover:underline">
              <ArrowLeft
                aria-hidden="true"
                className="inline size-4 align-text-bottom"
              />{" "}
              Cursos
            </Link>
            {course.categories.map(({ category }) => (
              <Link
                key={category.id}
                href={categoryLink(category)}
                className="hover:underline"
              >
                / {category.name}
              </Link>
            ))}
          </nav>
          <h1 className="mt-7 mb-5 text-4xl font-bold tracking-tight wrap-anywhere sm:text-5xl">
            {course.title}
          </h1>
          <p className="text-lg wrap-anywhere">
            Creado por <strong>{course.creator.name}</strong>
          </p>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-violet-100">
            {reviews && (
              <a
                className="hover:underline [&_strong]:text-amber-300"
                href="#opiniones"
              >
                <Rating reviews={reviews} />
              </a>
            )}
            <span>Actualizado en {date}</span>
          </div>
        </div>
      </div>
      <div className="mx-auto grid w-[88%] max-w-site gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_350px] lg:gap-16">
        <aside className="mx-auto w-full max-w-md self-start overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-lg lg:sticky lg:top-6 lg:col-start-2 lg:row-start-1 lg:-mt-64">
          <VideoPreview videoUrl={course.videoUrl} title={course.title}>
            <Cover course={course} />
          </VideoPreview>
          <div className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-3xl font-bold">{price(course.price)}</p>
              <EditCourseLink id={course.id} createdBy={course.createdBy} />
            </div>
            <CourseActions id={course.id} slug={course.slug} />
            <p className="mt-5 border-t border-violet-100 pt-4 text-sm text-muted">
              Curso en línea · A tu ritmo
            </p>
          </div>
        </aside>
        <div className="min-w-0 space-y-9 wrap-anywhere lg:col-start-1 lg:row-start-1">
          <section>
            <h2 className="mb-4 text-2xl font-bold">Acerca del curso</h2>
            <p className="leading-7 whitespace-pre-line text-muted">
              {course.description}
            </p>
          </section>
          <section>
            <h2 className="mb-4 text-2xl font-bold">Contenido del curso</h2>
            <Curriculum id={course.id} slug={course.slug} />
          </section>
          <section id="opiniones" className="border-t border-violet-100 pt-7">
            <h2 className="mb-4 text-2xl font-bold">
              Opiniones de estudiantes
            </h2>
            <CourseReviewForm
              courseId={course.id}
              authorId={course.createdBy}
            />
            {!reviews ? (
              <p>No pudimos cargar las opiniones.</p>
            ) : !reviews.meta.total ? (
              <p className="text-muted">
                Este curso aún no tiene valoraciones.
              </p>
            ) : (
              <>
                <ReviewList
                  items={reviews.data}
                  average={reviews.averageRating}
                  total={reviews.meta.total}
                />
                <Pagination meta={reviews.meta} base={path + "?page="} />
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
