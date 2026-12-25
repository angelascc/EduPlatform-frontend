import Link from "next/link";
import { CatalogFilters } from "@/components/courses/CatalogFilters";
import { CourseCard } from "@/components/courses/CourseCard";
import { Pagination } from "@/components/courses/Pagination";
import {
  apiParams,
  catalogParams,
  getAllPages,
  getCourseData,
  pageNumber,
  type Category,
  type Course,
  type List,
} from "@/lib/courses";

export const metadata = { title: "Cursos | Eduplatform" };

export default async function Courses({ searchParams }: PageProps<"/courses">) {
  const query = await searchParams;
  const params = catalogParams(query);
  const page = pageNumber(query.page);
  const length = params.get("search")?.length ?? 0;
  const invalid = length === 1 || length > 100;
  const [categories, results] = await Promise.all([
    getAllPages<Category>("categories").catch(() => []),
    invalid
      ? null
      : getCourseData<List<Course>>(`courses?${apiParams(params, page)}`).catch(
          () => null,
        ),
  ]);
  return (
    <main className="mx-auto w-[88%] max-w-site flex-1 pt-7 pb-16 sm:pt-12">
      <h1 className="mb-6 wrap-anywhere text-4xl font-bold tracking-tight sm:text-5xl">
        {params.has("search") ? (
          <>Resultados para «{params.get("search")}»</>
        ) : (
          "Explora los cursos"
        )}
      </h1>
      <CatalogFilters params={params} categories={categories} />
      <div className="mt-8 mb-5 flex items-center justify-between gap-3">
        {results && (
          <p className="font-semibold">
            {results.meta.total} {results.meta.total === 1 ? "curso" : "cursos"}
          </p>
        )}
        {(params.size > 0 || page > 1) && (
          <Link
            href="/courses"
            className="text-sm font-semibold text-brand hover:underline"
          >
            Limpiar filtros
          </Link>
        )}
      </div>
      {results?.data.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.data.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-violet-50 p-10 text-center">
          <p>
            {invalid
              ? "Busca un título de entre 2 y 100 caracteres."
              : results
                ? "No encontramos cursos con estos filtros."
                : "No pudimos cargar el catálogo."}
          </p>
          <Link
            href="/courses"
            className="mt-4 inline-block font-bold text-brand"
          >
            {results || invalid ? "Ver todos los cursos" : "Volver a intentar"}
          </Link>
        </div>
      )}
      {results && (
        <Pagination
          meta={results.meta}
          base={`/courses?${params.size ? params + "&" : ""}page=`}
        />
      )}
    </main>
  );
}
