import assert from "node:assert/strict";
import test from "node:test";
import { getMyReview, saveReview } from "../src/services/reviews.ts";
import { ApiError } from "../src/services/api.ts";

test("La valoración usa la sesión del estudiante y admite comentarios opcionales", async (t) => {
  let review = null;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url.pathname, "/api/courses/7/reviews/me");
    assert.equal(options.credentials, "include");
    if (options.method === "PUT") {
      review = JSON.parse(options.body);
      return Response.json(review);
    }
    return Response.json({ completed: true, review });
  });
  const signal = new AbortController().signal;
  assert.deepEqual(await getMyReview(7, signal), {
    completed: true,
    review: null,
  });
  const first = await saveReview(7, 4, "  Muy claro  ");
  assert.deepEqual(first, { rating: 4, comment: "Muy claro" });
  assert.deepEqual((await getMyReview(7, signal)).review, first);
  assert.deepEqual(await saveReview(7, 5, " "), { rating: 5, comment: null });
});

test("El formulario recibe el rechazo si el curso dejó de estar completo", async (t) => {
  t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 409 }),
  );
  await assert.rejects(
    saveReview(7, 5, ""),
    (e) => e instanceof ApiError && e.status === 409,
  );
});
