"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, BookOpen, Eye, Star, Users } from "lucide-react";
import {
  courseStatuses,
  coursePath,
  managedCoursePath,
  price,
  type Course,
  type CourseDetail,
} from "@/lib/courses";
import { getManagedCourse } from "@/services/courses";
import { toolbarButton } from "@/styles/adminStyles";
import { editorMessage } from "@/lib/editorMessage";
import { CollectionState } from "@/components/ui/CollectionState";
import { StudentList } from "@/components/teaching/StudentList";
import { TeacherCertificates } from "@/components/teaching/TeacherCertificates";
import { CourseReviews } from "./CourseReviews";
import { RecordTabs } from "./RecordTabs";
import { dateLabel, RecordDetail, RecordFields, Status } from "./AdminRecords";
import { AdminTable } from "./AdminTable";
import { useCollection } from "@/hooks/useCollection";
import { initialTable } from "@/lib/adminTable";

export function AdminCourses({ id }: { id?: string }) {
  const [query, setQuery] = useState(initialTable);
  if (id) return <CourseDetailView key={id} id={id} />;
  return <CourseList query={query} onChange={setQuery} />;
}

export function TeacherCourses({ userId }: { userId: string }) {
  const [query, onChange] = useState(initialTable);
  return <CourseList creator={userId} query={query} onChange={onChange} />;
}

export function MyCourseList() {
  const [query, onChange] = useState(initialTable);
  return <CourseList personal query={query} onChange={onChange} />;
}

function CourseList({
  personal = false,
  creator,
  query,
  onChange,
}: {
  personal?: boolean;
  creator?: string;
  query: typeof initialTable;
  onChange: (q: typeof initialTable) => void;
}) {
  const collection = useCollection<Course>(
    "courses/my-courses" +
      (creator ? "?createdBy=" + encodeURIComponent(creator) : ""),
  );
  if (!collection.items) return <CollectionState state={collection} />;
  if (creator && !collection.items.length)
    return (
      <p className="p-6 text-muted">Este profesor aún no ha creado cursos.</p>
    );
  return (
    <AdminTable
      embedded={!!creator}
      title={personal ? "Mis cursos" : creator ? "Cursos creados" : "Cursos"}
      detailHref={(course) =>
        managedCoursePath(personal ? "teacher" : "admin", course.id)
      }
      icon={BookOpen}
      create={creator ? undefined : "/courses/new"}
      createLabel="Crear curso"
      edit={(c) => "/courses/" + c.id + "/edit"}
      query={query}
      onChange={onChange}
      items={collection.items}
      columns={[
        {
          key: "id",
          label: "ID",
          value: (c) => c.id,
          render: (course) => (
            <Link
              href={`/courses/${course.id}`}
              prefetch={false}
              aria-label={`Abrir curso ${course.id}: ${course.title}`}
              className="font-semibold text-brand hover:underline"
            >
              {course.id}
            </Link>
          ),
        },
        { key: "name", label: "Curso", value: (c) => c.title },
        {
          key: "state",
          label: "Estado",
          value: (c) => courseStatuses[c.status],
          filter: true,
          render: (c) => (
            <Status active={c.status === "PUBLISHED"}>
              {courseStatuses[c.status]}
            </Status>
          ),
        },
        {
          key: "price",
          label: "Precio",
          value: (c) => Number(c.price),
          render: (c) => price(c.price),
        },
        {
          key: "type",
          label: "Acceso",
          value: (c) => (Number(c.price) ? "De pago" : "Gratis"),
          filter: true,
        },
        {
          key: "updatedAt",
          label: "Actualización",
          value: (c) => new Date(c.updatedAt),
          render: (c) => dateLabel(c.updatedAt),
        },
      ]}
    />
  );
}

export function CourseDetailView({
  id,
  teacher = false,
}: {
  id: string;
  teacher?: boolean;
}) {
  const back = teacher ? "/teaching/courses" : "/admin?view=courses";
  const [selected, select] = useState("general");
  const [version, setVersion] = useState(0);
  const [detail, setDetail] = useState<CourseDetail>();
  const [error, setError] = useState("");
  useEffect(() => {
    if (!/^[1-9]\d*$/.test(id)) return;
    const ctrl = new AbortController();
    getManagedCourse(id, ctrl.signal)
      .then((course) => {
        if (!ctrl.signal.aborted) setDetail(course);
      })
      .catch((reason) => {
        if (!ctrl.signal.aborted) setError(editorMessage(reason));
      });
    return () => ctrl.abort();
  }, [id, version]);
  if (detail)
    return (
      <RecordDetail
        view="courses"
        back={back}
        actions={
          detail.status === "PUBLISHED" ? (
            <Link className={toolbarButton} href={coursePath(detail.slug)}>
              <Eye aria-hidden className="size-4" />
              Vista del curso
            </Link>
          ) : (
            <span className="text-xs text-muted">
              La vista pública estará disponible al publicar.
            </span>
          )
        }
        title={detail.title}
        subtitle="Curso"
        edit={`/courses/${detail.id}/edit`}
      >
        <RecordTabs
          label="Ficha del curso"
          selected={selected}
          select={select}
          tabs={[
            {
              id: "general",
              name: "General",
              Icon: BookOpen,
              content: (
                <RecordFields
                  fields={{
                    Autor: detail.creator.name,
                    Slug: detail.slug,
                    Estado: courseStatuses[detail.status],
                    Precio: price(detail.price),
                    "Última actualización": dateLabel(detail.updatedAt),
                    Categorías:
                      detail.categories
                        .map((c) => c.category.name)
                        .join(", ") || "Sin categorías",
                    ID: detail.id,
                    Descripción: detail.description,
                  }}
                />
              ),
            },
            {
              id: "students",
              name: "Alumnos",
              Icon: Users,
              content: <StudentList key={detail.id} course={detail} />,
            },
            {
              id: "reviews",
              name: "Valoraciones",
              Icon: Star,
              content: (
                <div className="p-4 sm:p-6">
                  {detail.status === "PUBLISHED" ? (
                    <CourseReviews key={detail.id} id={detail.id} />
                  ) : (
                    <p className="text-muted">
                      Las valoraciones se pueden consultar cuando el curso está
                      publicado.
                    </p>
                  )}
                </div>
              ),
            },
            {
              id: "certificates",
              name: "Certificados",
              Icon: Award,
              content: (
                <TeacherCertificates key={detail.id} courseId={detail.id} />
              ),
            },
          ]}
        />
      </RecordDetail>
    );
  return (
    <>
      <Link className="text-sm font-semibold text-brand" href={back}>
        Volver al listado
      </Link>
      <CollectionState
        state={{
          error: /^[1-9]\d*$/.test(id) ? error : "Curso no disponible.",
          reload: () => {
            setError("");
            setVersion((v) => v + 1);
          },
        }}
      />
    </>
  );
}
