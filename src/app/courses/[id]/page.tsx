import { EditCourseLink } from "@/components/courses/EditCourseLink";
import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CourseActions } from "@/components/courses/CourseActions";
import { Cover } from "@/components/courses/Cover";
import { Curriculum } from "@/components/courses/Curriculum";
import { Rating } from "@/components/courses/CourseCard";
import { Pagination } from "@/components/courses/Pagination";
import {
  categoryLink,
  CourseError,
  getCourseData,
  pageNumber,
  price,
  type CourseDetail,
  type Reviews,
} from "@/lib/courses";

const findCourse = cache(async (id: string) => {
  if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) notFound();
  try {
    return await getCourseData<CourseDetail>("courses/" + id);
  } catch (error) {
    if (error instanceof CourseError && error.status === 404) notFound();
    return null;
  }
});

type Props = PageProps<"/courses/[id]">;
export async function generateMetadata({ params }: Props) {
  const course = await findCourse((await params).id);
  return {
    title: (course?.title ?? "Curso") + " | Eduplatform",
    description: course?.description.slice(0, 160),
  };
}

export default async function CoursePage({ params, searchParams }: Props) {
  const { id } = await params;
  const page = pageNumber((await searchParams).page);
  const course = await findCourse(id);
  if (!course)
    return (
      <main className="m-auto p-8 text-center">
        <h1 className="mb-4 text-2xl font-bold">No pudimos cargar el curso</h1>
        <a className="text-brand" href={`/courses/${id}`}>
          Volver a intentar
        </a>
      </main>
    );
  const reviews = await getCourseData<Reviews>(
    `courses/${id}/reviews?limit=5&page=${page}`,
  ).catch(() => null);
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
              ← Cursos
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
          <Cover course={course} />
          <div className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-3xl font-bold">{price(course.price)}</p>
              <EditCourseLink id={course.id} createdBy={course.createdBy} />
            </div>
            <CourseActions id={course.id} />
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
            <Curriculum id={course.id} />
          </section>
          <section id="opiniones" className="border-t border-violet-100 pt-7">
            <h2 className="mb-4 text-2xl font-bold">
              Opiniones de estudiantes
            </h2>
            {!reviews ? (
              <p>No pudimos cargar las opiniones.</p>
            ) : !reviews.meta.total ? (
              <p className="text-muted">
                Este curso aún no tiene valoraciones.
              </p>
            ) : (
              <>
                {reviews.data.map((review) => (
                  <article
                    key={review.id}
                    className="border-b border-violet-100 py-4"
                  >
                    <h3 className="font-semibold">
                      {review.user.name}{" "}
                      <span className="ml-2 text-amber-700">
                        ★ {review.rating}/5
                      </span>
                    </h3>
                    {review.comment && (
                      <p className="mt-2 whitespace-pre-line text-muted">
                        {review.comment}
                      </p>
                    )}
                  </article>
                ))}
                <Pagination meta={reviews.meta} base={`/courses/${id}?page=`} />
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
