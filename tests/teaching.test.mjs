import test from "node:test";
import assert from "node:assert/strict";
import { getTeacherOverview } from "../src/services/teaching.ts";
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
