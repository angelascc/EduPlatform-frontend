import test from "node:test";
import assert from "node:assert/strict";
import {
  apiParams,
  canEditCourse,
  courseChanges,
  coursePath,
  managedCoursePath,
  validCourseSlug,
  catalogParams,
  categoryLink,
  pageNumber,
  price,
} from "../src/lib/courses.ts";
import {
  updateCourse,
  getCourseBySlug,
  getManagedCourse,
} from "../src/services/courses.ts";

test("Las fichas de gestión tienen rutas propias independientes del catálogo", () => {
  assert.equal(managedCoursePath("teacher", 7), "/teaching/courses/7");
  assert.equal(managedCoursePath("admin", 7), "/admin/courses/7");
  assert.equal(coursePath("python"), "/courses/python");
});

test("Los filtros del catálogo se traducen a los parámetros públicos de la API", () => {
  const params = catalogParams({
    search: "  Python ",
    categoryId: "1",
    price: "paid",
    minRating: "4",
    sortBy: "price_asc",
  });
  assert.deepEqual(Object.fromEntries(apiParams(params, 2)), {
    search: "Python",
    categoryId: "1",
    minPrice: "0.01",
    minRating: "4",
    sortBy: "price_asc",
    page: "2",
    limit: "8",
  });
  assert.equal(params.get("price"), "paid");
  assert.equal(
    apiParams(catalogParams({ price: "free" }), 1).get("maxPrice"),
    "0",
  );
  assert.equal(price("0.00"), "Gratis");
});

test("Las subcategorías usan su filtro y se descartan los valores no admitidos", () => {
  assert.equal(
    categoryLink({ id: 6, parentId: 2, name: "AI Engineer" }),
    "/courses?subcategoryId=6",
  );
  assert.equal(
    catalogParams({
      categoryId: "-1",
      minRating: "6",
      sortBy: "invalid",
      limit: "999",
    }).size,
    0,
  );
  assert.equal(pageNumber("-2"), 1);
  assert.equal(pageNumber("100001"), 1);
});

test("Solo un administrador o el docente creador puede editar", () => {
  assert.equal(canEditCourse(null, "creator"), false);
  assert.equal(
    canEditCourse({ id: "creator", role: "user" }, "creator"),
    false,
  );
  assert.equal(
    canEditCourse({ id: "creator", role: "teacher" }, "creator"),
    true,
  );
  assert.equal(
    canEditCourse({ id: "other", role: "teacher" }, "creator"),
    false,
  );
  assert.equal(canEditCourse({ id: "other", role: "admin" }, "creator"), true);
  assert.equal(
    canEditCourse({ id: "other", role: "teacher, admin" }, "creator"),
    true,
  );
  assert.equal(
    canEditCourse({ id: "other", role: "notadmin" }, "creator"),
    false,
  );
});

test("La edición solo envía campos modificados y nunca cambia el creador", () => {
  const course = {
    title: "Curso",
    description: "Descripción",
    slug: "curso",
    status: "DRAFT",
    price: "20",
    categories: [{ category: { id: 2 } }],
  };
  const fields = new FormData();
  for (const key of ["title", "description", "slug", "status", "price"])
    fields.set(key, course[key]);
  fields.set("categoryIds", "2");
  fields.set("createdBy", "other");
  assert.deepEqual(courseChanges(course, fields), {});
  fields.set("price", "0");
  fields.delete("categoryIds");
  fields.set("status", "PUBLISHED");
  assert.deepEqual(courseChanges(course, fields), {
    price: 0,
    categoryIds: [],
    status: "PUBLISHED",
  });
  fields.set("price", "5.111");
  assert.throws(() => courseChanges(course, fields), /precio/);
  fields.set("title", " ");
  assert.throws(() => courseChanges(course, fields), /título/);
});

test("PATCH usa la sesión y conserva los errores de permisos del servidor", async (t) => {
  const changes = { title: "Nuevo título" };
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url.pathname, "/api/courses/5");
    assert.equal(options.method, "PATCH");
    assert.equal(options.credentials, "include");
    assert.deepEqual(JSON.parse(options.body), changes);
    return new Response(null, { status: 403 });
  });
  await assert.rejects(updateCourse(5, changes), { status: 403 });
});

test("El catálogo usa el slug y la ficha de gestión conserva el ID", async (t) => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push(url.pathname);
    assert.equal(options.credentials, "include");
    return Response.json({ id: 1, slug: "introduccion-a-python" });
  });
  const course = await getCourseBySlug("introduccion-a-python");
  assert.equal(coursePath(course.slug), "/courses/introduccion-a-python");
  await getManagedCourse("1", new AbortController().signal);
  assert.deepEqual(calls, [
    "/api/courses/slug/introduccion-a-python",
    "/api/courses/1/management",
  ]);
  assert.equal(coursePath("diseño-web"), "/courses/dise%C3%B1o-web");
  for (const slug of ["1", "new", "..", "a/b", "a?b", "a#b", "a b"])
    assert.equal(validCourseSlug(slug), false);
});

test("El enlace numérico abre gestión solo para el administrador o docente propietario", async (t) => {
  const { courseRedirect } = await import("../src/services/courseRedirect.ts");
  let user = { id: "teacher-1", role: "teacher" };
  let status = "PUBLISHED";
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(options.cache, "no-store");
    if (url.pathname === "/api/auth/get-session") {
      assert.equal(options.headers.cookie, "test=session");
      return Response.json({ user });
    }
    assert.equal(url.pathname, "/api/courses/1");
    return Response.json({
      id: 1,
      createdBy: "teacher-1",
      slug: "python",
      status,
    });
  });
  assert.equal(await courseRedirect(1, 1), "/courses/python");
  assert.equal(
    await courseRedirect(1, 1, "test=session"),
    "/teaching/courses/1",
  );
  user = { id: "another", role: "teacher" };
  assert.equal(
    await courseRedirect(1, 2, "test=session"),
    "/courses/python?page=2",
  );
  status = "DRAFT";
  await assert.rejects(courseRedirect(1, 1, "test=session"), { status: 404 });
  user = { id: "admin", role: "admin" };
  assert.equal(await courseRedirect(1, 1, "test=session"), "/admin/courses/1");
});
