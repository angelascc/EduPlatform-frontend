import { sectionTitle } from "@/styles/editorStyles";
import { CategoryPicker } from "./CategoryPicker";
import { useState } from "react";
import type { Category } from "@/lib/courses";

type Props = {
  categories: Category[];
  assigned: Category[];
  onChange: () => void;
};

export function CourseCategories({ categories, assigned, onChange }: Props) {
  // Preserve assignments that are missing from the public catalog.
  const options = new Map([...assigned, ...categories].map((c) => [c.id, c]));
  const all = [...options.values()].sort((a, b) =>
    a.name.localeCompare(b.name, "es"),
  );
  const parents = all.filter((c) => c.parentId === null);
  const [ids, setIds] = useState(() => new Set(assigned.map((c) => c.id)));
  // Older courses can have a child assigned without an explicit parent.
  const selected = parents.filter(
    (p) =>
      ids.has(p.id) || all.some((c) => c.parentId === p.id && ids.has(c.id)),
  );
  const groups = selected.map((parent) => ({
    parent,
    children: all.filter((c) => c.parentId === parent.id),
  }));
  const orphans = all.filter(
    (c) => c.parentId !== null && !options.has(c.parentId),
  );

  function toggle(category: Category, checked: boolean) {
    const next = new Set(ids);
    if (category.parentId !== null && options.has(category.parentId))
      next.add(category.parentId);
    if (checked) next.add(category.id);
    else {
      next.delete(category.id);
      for (const child of all)
        if (child.parentId === category.id) next.delete(child.id);
    }
    setIds(next);
    onChange();
  }

  function checkboxes(items: Category[]) {
    return (
      <div className="mt-2 grid gap-x-4 gap-y-2 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((child) => (
          <label
            key={child.id}
            className="flex cursor-pointer items-center gap-2.5 py-1 font-normal wrap-anywhere"
          >
            <input
              type="checkbox"
              name="categoryIds"
              value={child.id}
              className="size-4 shrink-0 accent-brand"
              checked={ids.has(child.id)}
              onChange={(e) => toggle(child, e.target.checked)}
            />
            {child.name}
          </label>
        ))}
      </div>
    );
  }

  return (
    <fieldset className="min-w-0 space-y-4">
      <legend className={"mb-1 " + sectionTitle}>Categorías</legend>
      {parents.length ? (
        <>
          <p className="font-normal text-muted">
            Elige una o varias categorías y marca las subcategorías que
            correspondan.
          </p>
          <CategoryPicker
            parents={parents}
            selected={selected}
            onToggle={toggle}
          />
          {groups.map(({ parent, children }) => (
            <div key={parent.id}>
              {ids.has(parent.id) && (
                <input type="hidden" name="categoryIds" value={parent.id} />
              )}
              {!!children.length && (
                <fieldset>
                  <legend>Subcategorías de {parent.name}</legend>
                  {checkboxes(children)}
                </fieldset>
              )}
            </div>
          ))}
        </>
      ) : (
        <p className="font-normal text-muted">
          No hay categorías principales disponibles.
        </p>
      )}
      {!!orphans.length && (
        <fieldset>
          <legend>Otras subcategorías asignadas</legend>
          {checkboxes(orphans)}
        </fieldset>
      )}
    </fieldset>
  );
}
