import test from "node:test";
import assert from "node:assert/strict";
import { getAllPages } from "../src/services/api.ts";
import { categorySlug, saveCategory } from "../src/services/admin.ts";

test("Administración conserva las categorías inactivas en todas las páginas", async (t) => {
  t.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(url.searchParams.get("includeInactive"), "true");
    return Response.json({
      data: [Number(url.searchParams.get("page"))],
      meta: { totalPages: 2 },
    });
  });
  assert.deepEqual(
    await getAllPages("categories?includeInactive=true"),
    [1, 2],
  );
});

test("Crea una subcategoría y permite volver a hacerla principal e inactiva", async (t) => {
  const fields = new FormData();
  fields.set("name", "Programación básica");
  fields.set("slug", categorySlug(fields.get("name")));
  fields.set("parentId", "2");
  fields.set("isActive", "on");
  const requests = [];
  t.mock.method(globalThis, "fetch", async (url, opts) => {
    requests.push([url.pathname, opts.method, JSON.parse(opts.body)]);
    return Response.json({});
  });
  await saveCategory(fields);
  fields.delete("isActive");
  fields.delete("parentId");
  await saveCategory(fields, 4);
  assert.deepEqual(
    requests.map(([url, method, { slug, parentId, isActive }]) => [
      url,
      method,
      slug,
      parentId,
      isActive,
    ]),
    [
      ["/api/categories", "POST", "programacion-basica", 2, true],
      ["/api/categories/4", "PATCH", "programacion-basica", null, false],
    ],
  );
});

import {
  initialTable,
  initialUsersTable,
  tablePage,
} from "../src/lib/adminTable.ts";

test("Las tablas ordenan y filtran todos los registros antes de paginar", () => {
  const rows = Array.from({ length: 29 }, (_, i) => ({
    id: i + 1,
    name: "Programación " + (i + 1),
    active: i % 2 === 0,
  }));
  const columns = [
    { key: "id", value: (row) => row.id },
    { key: "name", value: (row) => row.name },
    { key: "state", value: (row) => (row.active ? "Activa" : "Inactiva") },
  ];
  const query = {
    ...initialTable,
    search: "programacion",
    filters: { state: "Activa" },
    page: 2,
  };
  const result = tablePage(rows, columns, query);
  assert.equal(result.total, 15);
  assert.deepEqual(
    result.items.map((row) => row.id),
    [9, 7, 5, 3, 1],
  );
  assert.equal(tablePage(rows, columns, { ...query, limit: 25 }).page, 1);
  assert.equal(tablePage(rows, columns, { ...query, search: "Ruby" }).total, 0);
  assert.equal(rows[0].id, 1);
});

test("Usuarios muestra primero las altas más recientes y las demás listas el ID mayor", () => {
  const rows = [
    { id: 3, createdAt: new Date("2026-12-10") },
    { id: 1, createdAt: new Date("2026-12-25") },
    { id: 12, createdAt: new Date("2026-12-20") },
  ];
  const columns = ["id", "createdAt"].map((key) => ({
    key,
    value: (row) => row[key],
  }));
  const ids = (query) =>
    tablePage(rows, columns, query).items.map((row) => row.id);
  assert.deepEqual(ids(initialTable), [12, 3, 1]);
  assert.deepEqual(ids(initialUsersTable), [1, 12, 3]);
});
