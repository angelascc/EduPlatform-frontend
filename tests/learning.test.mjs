import test from "node:test";
import assert from "node:assert/strict";
import { activePlanIds, mergeCourses } from "../src/lib/learning.ts";
import { courseChanges } from "../src/lib/courses.ts";
import { updateCourse } from "../src/services/courses.ts";

const course = { id: 5, title: "Curso" };
const orders = [
  {
    status: "PAID",
    items: [
      { id: 1, course },
      { id: 2, course: null },
    ],
  },
  {
    status: "REFUNDED",
    items: [{ id: 3, course: { id: 10, title: "Reembolsado" } }],
  },
  {
    status: "PENDING",
    items: [{ id: 4, course: { id: 11, title: "Pendiente" } }],
  },
];
const subscription = {
  purchaseItemId: 2,
  status: "ACTIVE",
  startDate: "2026-01-01",
  endDate: "2027-01-01",
  purchaseItem: { membershipPlan: { id: 9 } },
};
test("Las membresías requieren pago, estado activo y fechas vigentes", () => {
  const now = Date.parse("2026-06-01");
  assert.deepEqual(
    activePlanIds(orders, [subscription, subscription], now),
    [9],
  );
  for (const changes of [
    { purchaseItemId: 3 },
    { purchaseItemId: 4 },
    { status: "CANCELLED" },
    { startDate: "2026-08-01" },
    { endDate: "2026-06-01" },
  ]) {
    assert.deepEqual(
      activePlanIds(orders, [{ ...subscription, ...changes }], now),
      [],
    );
  }
});
test("Un curso con dos vías de acceso aparece una vez y conserva los dos filtros", () => {
  assert.deepEqual(
    mergeCourses(orders, [
      { courses: [{ course }, { course: { id: 6, title: "Otro" } }] },
    ]),
    [
      { ...course, purchased: true, membership: true },
      { id: 6, title: "Otro", purchased: false, membership: true },
    ],
  );
});
test("Crear un borrador envía los campos iniciales incluso con precio cero", async (t) => {
  const fields = new FormData();
  const values = {
    title: "Ejemplo",
    slug: "ejemplo",
    description: "Introducción",
    price: 0,
  };
  for (const [key, value] of Object.entries(values))
    fields.set(key, String(value));
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url.pathname, "/api/courses");
    assert.equal(options.method, "POST");
    assert.deepEqual(JSON.parse(options.body), { ...values, categoryIds: [] });
    return Response.json({ id: 4, status: "DRAFT" });
  });
  const draft = await updateCourse(undefined, courseChanges(null, fields));
  assert.equal(draft.status, "DRAFT");
});
