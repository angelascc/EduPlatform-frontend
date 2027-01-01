import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import {
  courseStatuses,
  price,
  type Course,
  type CourseDetail,
} from "@/lib/courses";
import { getCourse } from "@/services/courses";
import { editorMessage } from "@/lib/editorMessage";
import { CollectionState } from "@/components/ui/CollectionState";
import { dateLabel, RecordDetail, Status } from "./AdminRecords";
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

function CourseList({
  creator,
  query,
  onChange,
}: {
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
      title={creator ? "Cursos creados" : "Cursos"}
      view="courses"
      icon={BookOpen}
      create={creator ? undefined : "/courses/new"}
      createLabel="Crear curso"
      edit={(c) => "/courses/" + c.id + "/edit"}
      query={query}
      onChange={onChange}
      items={collection.items}
      columns={[
        { key: "id", label: "ID", value: (c) => c.id },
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

function CourseDetailView({ id }: { id: string }) {
  const [version, setVersion] = useState(0);
  const [detail, setDetail] = useState<CourseDetail>();
  const [error, setError] = useState("");
  useEffect(() => {
    if (!/^[1-9]\d*$/.test(id)) return;
    const ctrl = new AbortController();
    getCourse(id, ctrl.signal)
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
        title={detail.title}
        subtitle="Curso"
        edit={`/courses/${detail.id}/edit`}
        fields={{
          Autor: detail.creator.name,
          Estado: courseStatuses[detail.status],
          Precio: price(detail.price),
          "Última actualización": dateLabel(detail.updatedAt),
          Categorías:
            detail.categories.map((c) => c.category.name).join(", ") ||
            "Sin categorías",
          ID: detail.id,
          Descripción: detail.description,
        }}
      />
    );
  return (
    <>
      <Link
        className="text-sm font-semibold text-brand"
        href="/admin?view=courses"
      >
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
