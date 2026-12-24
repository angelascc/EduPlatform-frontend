import assert from "node:assert/strict";
import test from "node:test";
import { getPanel } from "../src/components/account/sections.ts";

test("La cuenta muestra secciones propias de cada rol", () => {
  const items = (role) => getPanel(role).groups.flatMap((group) => group.items);
  assert.ok(items("user").includes("Certificados"));
  assert.ok(!items("user").includes("Cursos que imparto"));
  assert.ok(items("teacher").includes("Cursos que imparto"));
  assert.ok(items("admin").includes("Auditoría"));
  for (const role of ["user", "teacher", undefined, "unknown"]) {
    assert.ok(!items(role).includes("Usuarios"));
    assert.ok(!items(role).includes("Auditoría"));
  }
});
