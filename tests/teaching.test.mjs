import test from "node:test";
import assert from "node:assert/strict";
import {
  getTeacherOverview,
  getCourseStudents,
  getTeacherStudents,
} from "../src/services/teaching.ts";
import { managementRole } from "../src/lib/courses.ts";

test("El panel docente consulta los datos de la sesión sin enviar un id de profesor", async (t) => {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url.pathname, "/api/teaching/dashboard");
    assert.equal(url.search, "");
    assert.equal(options.credentials, "include");
    assert.equal(options.cache, "no-store");
    return Response.json({ students: 4 });
  });
  assert.deepEqual(await getTeacherOverview(new AbortController().signal), {
    students: 4,
  });
});

test("El panel distingue a docentes de alumnos y propaga el rechazo de la API", async (t) => {
  assert.equal(managementRole({ id: "1", role: "teacher" }), "teacher");
  assert.equal(managementRole({ id: "2", role: "user" }), null);
  t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 403 }),
  );
  await assert.rejects(getTeacherOverview(new AbortController().signal), {
    status: 403,
  });
});

test("La lista de alumnos usa la sesión del docente sin pedir el directorio de usuarios", async (t) => {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url.pathname, "/api/teaching/dashboard/students");
    assert.equal(url.search, "");
    assert.equal(options.credentials, "include");
    assert.equal(options.cache, "no-store");
    return Response.json([
      { id: "student", courses: [{ id: 1, title: "Python" }] },
    ]);
  });
  const rows = await getTeacherStudents(new AbortController().signal);
  assert.equal(rows[0].courses[0].title, "Python");
});

test("La ficha solicita solo los inscritos en el curso seleccionado", async (t) => {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url.pathname, "/api/teaching/dashboard/courses/7/students");
    assert.equal(url.search, "");
    assert.equal(options.credentials, "include");
    assert.equal(options.cache, "no-store");
    return Response.json([{ id: "a", name: "Ana" }]);
  });
  assert.deepEqual(await getCourseStudents(7, new AbortController().signal), [
    { id: "a", name: "Ana" },
  ]);
});
