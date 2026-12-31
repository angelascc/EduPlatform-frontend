import assert from "node:assert/strict";
import test from "node:test";
import { sections, accountView } from "../src/lib/account.ts";

test("La navegación de cuenta incluye solo las cuatro secciones personales", () => {
  assert.deepEqual(Object.values(sections), [
    "Editar perfil",
    "Mi cuenta",
    "Mi plan",
    "Mis pagos",
  ]);
  for (const view of Object.keys(sections))
    assert.equal(accountView(view), view);
});

test("Los enlaces directos se conservan y la vista inicial es Mi cuenta", () => {
  for (const view of ["password", "notifications", "certificates"])
    assert.equal(accountView(view), view);
  for (const view of ["", "unknown", "constructor"])
    assert.equal(accountView(view), "account");
});
