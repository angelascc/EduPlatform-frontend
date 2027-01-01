import Link from "next/link";
import { useState } from "react";
import { FolderTree } from "lucide-react";
import { useCollection } from "@/hooks/useCollection";
import { CollectionState } from "@/components/ui/CollectionState";
import { AdminCategoryForm } from "@/components/form/AdminCategoryForm";
import type { AdminCategory } from "@/services/admin";
import { AdminTable } from "./AdminTable";
import { initialTable } from "@/lib/adminTable";
import { dateLabel, RecordDetail, Status } from "./AdminRecords";

export function AdminCategories({ id }: { id?: string }) {
  const collection = useCollection<AdminCategory>(
    "categories?includeInactive=true",
  );
  const [editing, setEditing] = useState<AdminCategory | "new">();
  const [query, setQuery] = useState(initialTable);
  const [notice, setNotice] = useState("");
  const categories = collection.items;
  if (!categories) return <CollectionState state={collection} />;
  const byId = new Map(categories.map((item) => [item.id, item]));
  const selected = id ? byId.get(Number(id)) : undefined;
  if (id && !selected)
    return (
      <p role="alert">
        Categoría no disponible.{" "}
        <Link className="text-brand" href="/admin?view=categories">
          Volver al listado
        </Link>
      </p>
    );
  const parentOf = (item: AdminCategory) =>
    item.parentId ? byId.get(item.parentId) : undefined;
  const children = selected
    ? categories.filter((c) => c.parentId === selected.id)
    : [];
  const status = (item: AdminCategory) => (
    <Status active={item.isActive}>
      {item.isActive ? "Activa" : "Inactiva"}
    </Status>
  );
  const link = (item: AdminCategory) => (
    <Link
      key={item.id}
      href={"/admin?view=categories&id=" + item.id}
      className="text-brand hover:underline"
    >
      {item.name}
    </Link>
  );

  return (
    <div className="space-y-5">
      {notice && (
        <p role="status" className="text-sm text-emerald-800">
          {notice}
        </p>
      )}
      {selected ? (
        <RecordDetail
          title={selected.name}
          view="categories"
          subtitle={selected.parentId ? "Subcategoría" : "Categoría"}
          edit={() => setEditing(selected)}
          fields={{
            Identificador: selected.slug,
            Estado: status(selected),
            "Categoría principal": selected.parentId
              ? link(byId.get(selected.parentId)!)
              : "Sin categoría superior",
            ID: selected.id,
            Creación: dateLabel(selected.createdAt),
            "Última actualización": dateLabel(selected.updatedAt),
            Descripción: selected.description || "Sin descripción",
            ...(!selected.parentId && {
              Subcategorías: children.length ? (
                <div className="flex flex-wrap gap-3">{children.map(link)}</div>
              ) : (
                "Sin subcategorías"
              ),
            }),
          }}
        />
      ) : (
        <AdminTable
          view="categories"
          title="Categorías"
          icon={FolderTree}
          createLabel="Crear categoría"
          create={() => setEditing("new")}
          edit={(item) => () => setEditing(item)}
          query={query}
          onChange={setQuery}
          items={categories}
          columns={[
            { key: "id", label: "ID", value: (c) => c.id },
            { key: "name", label: "Categoría", value: (c) => c.name },
            { key: "slug", label: "Slug", value: (c) => c.slug },
            {
              key: "parent",
              label: "Principal",
              value: (c) => parentOf(c)?.name ?? "Sin superior",
              filter: true,
            },
            {
              key: "state",
              label: "Estado",
              value: (c) => (c.isActive ? "Activa" : "Inactiva"),
              filter: true,
              render: status,
            },
            {
              key: "updatedAt",
              label: "Actualización",
              value: (c) => new Date(c.updatedAt),
              render: (c) => dateLabel(c.updatedAt),
            },
          ]}
        />
      )}
      {editing && (
        <AdminCategoryForm
          categories={categories}
          category={editing === "new" ? undefined : editing}
          onClose={() => setEditing(undefined)}
          onSaved={() => {
            setNotice(
              editing === "new"
                ? "Categoría creada."
                : "Categoría actualizada.",
            );
            setEditing(undefined);
            setQuery(initialTable);
            collection.reload();
          }}
        />
      )}
    </div>
  );
}
