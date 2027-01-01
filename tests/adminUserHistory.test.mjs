import test from "node:test";
import assert from "node:assert/strict";
import {
  purchasedCourses,
  userPlans,
  userPayments,
} from "../src/services/adminUserHistory.ts";

test("Los cursos se consultan por usuario y pedido pagado, excluyendo planes", async (t) => {
  t.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(url.pathname, "/api/purchases/admin/user-7");
    assert.equal(url.searchParams.get("status"), "PAID");
    const page = Number(url.searchParams.get("page"));
    return Response.json({
      meta: { totalPages: 2 },
      data: [
        {
          id: page,
          currency: "PEN",
          payments: [{ paidAt: "2026-03-01" }],
          items: [
            { course: null },
            { id: page + 10, course: { id: 9 }, unitPrice: "25.50" },
          ],
        },
      ],
    });
  });
  const rows = await purchasedCourses("user-7", new AbortController().signal);
  assert.deepEqual(
    rows.map((r) => r.id),
    [11, 12],
  );
  assert.equal(rows[0].price, 25.5);
  assert.equal(rows[0].date, "2026-03-01");
});

test("La suscripción vigente y pagada se muestra antes del historial", async (t) => {
  t.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(url.pathname, "/api/subscriptions/admin/user-7");
    return Response.json({
      meta: { totalPages: 1 },
      data: [4, 3, 2, 1].map((id) => ({
        id,
        status: id === 4 ? "CANCELLED" : "ACTIVE",
        startDate: "2020-01-01",
        endDate: id === 3 ? "2021-01-01" : "2100-01-01",
        purchaseItem: { purchase: { status: id === 2 ? "REFUNDED" : "PAID" } },
      })),
    });
  });
  const rows = await userPlans("user-7", new AbortController().signal);
  assert.equal(rows[0].id, 1);
  assert.equal(rows.filter((r) => r.active).length, 1);
});

test("Pagos conserva cada intento y omite pedidos sin transacciones", async (t) => {
  t.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(url.pathname, "/api/purchases/admin/user-7");
    assert.equal(url.searchParams.has("status"), false);
    return Response.json({
      meta: { totalPages: 1 },
      data: [
        { id: 1, items: [], payments: [] },
        {
          id: 2,
          currency: "PEN",
          items: [
            { course: { title: "Python" } },
            { membershipPlan: { name: "Premium" } },
          ],
          payments: [
            { id: 3, status: "FAILED" },
            { id: 4, status: "SUCCEEDED" },
          ],
        },
      ],
    });
  });
  const rows = await userPayments("user-7", new AbortController().signal);
  assert.deepEqual(
    rows.map((r) => r.status),
    ["FAILED", "SUCCEEDED"],
  );
  assert.equal(rows[0].concept, "Python, Premium");
  assert.equal(rows[1].orderId, 2);
  assert.equal(rows[1].currency, "PEN");
});
