import { useState } from "react";
import {
  categorySlug,
  saveCategory,
  type AdminCategory,
} from "@/services/admin";
import { input } from "@/styles/formStyles";
import { RequiredMark } from "./RequiredMark";
import { AdminDialog } from "./AdminDialog";

export function AdminCategoryForm({
  categories,
  category,
  onClose,
  onSaved,
}: {
  categories: AdminCategory[];
  category?: AdminCategory;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [custom, setCustom] = useState(!!category);
  const hasChildren = categories.some((item) => item.parentId === category?.id);
  const parents = categories.filter(
    (item) => item.parentId === null && item.id !== category?.id,
  );
  return (
    <AdminDialog
      title={category ? "Editar categoría" : "Crear categoría"}
      conflict="Ya existe una categoría con ese nombre o identificador."
      onClose={onClose}
      onSave={async (fields) => {
        await saveCategory(fields, category?.id);
        onSaved();
      }}
    >
      <label className="block">
        Nombre
        <RequiredMark />
        <input
          name="name"
          required
          minLength={2}
          maxLength={100}
          className={input}
          defaultValue={category?.name}
          onChange={(e) => {
            if (!custom) setSlug(categorySlug(e.target.value));
          }}
        />
      </label>
      <label className="block">
        Identificador (slug)
        <RequiredMark />
        <input
          name="slug"
          required
          minLength={2}
          maxLength={120}
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          title="Usa letras minúsculas, números y guiones."
          className={input}
          value={slug}
          onChange={(e) => {
            setSlug(e.target.value);
            setCustom(!!e.target.value);
          }}
        />
      </label>
      <label className="block">
        Categoría principal
        <select
          name="parentId"
          className={input}
          disabled={hasChildren}
          defaultValue={category?.parentId ?? ""}
        >
          <option value="">Sin categoría superior</option>
          {parents.map((parent) => (
            <option key={parent.id} value={parent.id}>
              {parent.name}
              {parent.isActive ? "" : " (inactiva)"}
            </option>
          ))}
        </select>
      </label>
      {hasChildren && (
        <p className="text-xs font-normal text-muted">
          Esta categoría tiene subcategorías y debe mantenerse como principal.
        </p>
      )}
      <label className="block">
        Descripción
        <textarea
          name="description"
          rows={3}
          maxLength={500}
          className={input}
          defaultValue={category?.description ?? ""}
        />
      </label>
      <label className="flex items-center gap-2">
        <input
          name="isActive"
          type="checkbox"
          className="size-4 accent-brand"
          defaultChecked={category?.isActive ?? true}
        />
        Categoría activa
      </label>
    </AdminDialog>
  );
}
