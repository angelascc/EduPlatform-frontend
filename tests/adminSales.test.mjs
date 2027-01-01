import test from "node:test";
import assert from "node:assert/strict";
import { dailySales, salesWindow } from "../src/lib/adminSales.ts";
import { getSalesTrend } from "../src/services/admin.ts";

const header = "purchase_id,created_at,status,currency,total";
test("Las ventas diarias separan monedas, comparan fechas y suman céntimos", () => {
  const range = salesWindow(7, new Date("2026-01-07T12:00:00Z"));
  assert.equal(range.from, "2025-12-25");
  const data = dailySales(
    [
      header,
      '"1","2025-12-31T23:59:59.000Z","PAID","PEN","14.35"',
      '"2","2026-01-07T01:01:00.000Z","PAID","PEN","0.10"',
      '"3","2026-01-07T02:01:00.000Z","PAID","PEN","0.20"',
      '"4","2026-01-07T02:02:00.000Z","PAID","USD","50.00"',
    ].join("\r\n"),
    range,
  );
  assert.equal(data.length, 2);
  assert.equal(data[0].points[0].value, 0);
  assert.deepEqual(data[0].points[6], {
    date: "2026-01-07",
    previousDate: "2025-12-31",
    value: 0.3,
    previous: 14.35,
  });
  assert.equal(data[1].points[6].value, 50);
  assert.throws(() => dailySales("bad data", range));
});
test("Se descarga el informe de ventas pagadas con la sesión y se admiten períodos sin ventas", async (t) => {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const parsed = new URL(url);
    assert.equal(parsed.pathname, "/api/admin/reports/sales.csv");
    assert.equal(parsed.searchParams.get("status"), "PAID");
    assert.equal(options.credentials, "include");
    return new Response(header + "\r\n");
  });
  assert.deepEqual(await getSalesTrend(30, new AbortController().signal), []);
});
