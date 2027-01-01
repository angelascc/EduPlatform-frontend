import assert from "node:assert/strict";
import test from "node:test";
import { loadLesson, loadLessonFile } from "../src/services/lessons.ts";
import { getProfileSummary, saveProfile } from "../src/services/profile.ts";
import { loadLibrary } from "../src/services/library.ts";
import { ApiError } from "../src/services/api.ts";

test("La biblioteca combina las páginas de compras y consulta el progreso con la sesión", async (t) => {
  const signal = new AbortController().signal;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(options.credentials, "include");
    if (url.pathname === "/api/subscriptions")
      return Response.json({ data: [], meta: { totalPages: 0 } });
    if (url.pathname === "/api/purchases") {
      const id = Number(url.searchParams.get("page"));
      return Response.json({
        data: [
          {
            status: "PAID",
            items: [{ id, course: { id, title: "Curso " + id } }],
          },
        ],
        meta: { totalPages: 2 },
      });
    }
    assert.match(url.pathname, /^\/api\/courses\/[12]\/progress$/);
    return Response.json({ percentage: 50 });
  });
  const { items, partial } = await loadLibrary(signal);
  assert.equal(partial, false);
  assert.deepEqual(
    items.map(({ id, percentage }) => [id, percentage]),
    [
      [1, 50],
      [2, 50],
    ],
  );
});

test("El aula y el editor distinguen el archivo principal de los recursos adicionales", async (t) => {
  const signal = new AbortController().signal;
  const primary = { id: 7, isPrimary: true, type: "PDF" };
  const extra = { id: 8, isPrimary: false, type: "IMAGE" };
  t.mock.method(globalThis, "fetch", async (url) => {
    if (url.pathname === "/api/lessons/2")
      return Response.json({ id: 2, module: { courseId: 1 } });
    assert.equal(url.pathname, "/api/lessons/2/resources");
    return Response.json({ data: [primary, extra], meta: { totalPages: 1 } });
  });
  const { detail, resources } = await loadLesson(1, 2, signal);
  assert.deepEqual(detail.file, primary);
  assert.deepEqual(resources, [extra]);
  assert.deepEqual(await loadLessonFile(2, signal), primary);
  await assert.rejects(
    loadLesson(3, 2, signal),
    (error) => error instanceof ApiError && error.status === 404,
  );
});

test("El perfil usa rutas privadas y conserva el error de nickname duplicado", async (t) => {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(options.credentials, "include");
    if (url.pathname === "/api/users/me/summary")
      return Response.json({ displayName: "Ana", plan: null });
    assert.equal(url.pathname, "/api/users/me/profile");
    assert.equal(options.method, "PUT");
    assert.deepEqual(JSON.parse(options.body), {
      name: "Ana",
      lastName: "López",
      maidenName: "García",
      username: "ana",
    });
    return new Response(null, { status: 409 });
  });
  assert.deepEqual(await getProfileSummary(new AbortController().signal), {
    displayName: "Ana",
    plan: null,
  });
  await assert.rejects(
    saveProfile({
      name: "Ana",
      lastName: "López",
      maidenName: "García",
      username: "ana",
    }),
    (error) => error instanceof ApiError && error.status === 409,
  );
});
