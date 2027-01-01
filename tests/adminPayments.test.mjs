import test from "node:test";
import assert from "node:assert/strict";
import { initialTable } from "../src/lib/adminTable.ts";
import { listPayments, getPayment } from "../src/services/adminPayments.ts";

test("Pagos consulta todas las cuentas y pagina con filtros en el servidor", async (t) => {
  const requests = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(options.credentials, "include");
    requests.push(url);
    return Response.json({});
  });
  const signal = new AbortController().signal;
  await listPayments(initialTable, signal);
  await listPayments(
    {
      ...initialTable,
      page: 2,
      search: " Ana ",
      filters: { status: "FAILED", provider: "A & B" },
    },
    signal,
  );
  await getPayment("72", signal);
  assert.equal(requests[0].pathname, "/api/admin/payments");
  assert.deepEqual(Object.fromEntries(requests[0].searchParams), {
    page: "1",
    limit: "10",
    sort: "id",
    direction: "desc",
  });
  assert.deepEqual(Object.fromEntries(requests[1].searchParams), {
    page: "2",
    limit: "10",
    sort: "id",
    direction: "desc",
    search: "Ana",
    status: "FAILED",
    provider: "A & B",
  });
  assert.equal(requests[2].pathname, "/api/admin/payments/72");
});
