import test from "node:test";
import assert from "node:assert/strict";
import {
  moveItem,
  nextPosition,
  webUrl,
  resourceFormat,
  acceptedFiles,
  lessonFiles,
  additionalResources,
} from "../src/lib/curriculum.ts";
import { mutateContent } from "../src/services/api.ts";

const items = [
  { id: 3, title: "Primero", position: 2 },
  { id: 7, title: "Segundo", position: 5 },
  { id: 6, title: "Tercero", position: 6 },
];

function store(failAt = 0) {
  const positions = new Map(items.map((i) => [i.id, i.position]));
  let count = 0;
  async function save(id, position) {
    if (++count === failAt) throw new Error("Interrumpido");
    assert.ok(![...positions.values()].includes(position));
    positions.set(id, position);
  }
  return { positions, save };
}

test("Las nuevas posiciones y los movimientos respetan la unicidad incluso con huecos", async () => {
  assert.equal(nextPosition([]), 1);
  assert.equal(nextPosition(items), 7);
  const { positions, save } = store();
  const moved = await moveItem(items, 1, -1, save);
  assert.deepEqual(
    moved.map((i) => i.id),
    [7, 3, 6],
  );
  assert.deepEqual([...positions.values()], [5, 2, 6]);
  assert.deepEqual(await moveItem(moved, 0, 1, save), items);
  assert.equal(await moveItem(items, 0, -1, save), items);
});

test("Si falla una escritura se intenta recuperar el orden inicial", async () => {
  for (const step of [1, 2, 3]) {
    const { positions, save } = store(step);
    await assert.rejects(moveItem(items, 0, 1, save), /Interrumpido/);
    assert.deepEqual([...positions.values()], [2, 5, 6]);
  }
});

test("Los enlaces de los recursos aceptan HTTP y HTTPS sin credenciales", () => {
  assert.ok(webUrl("https://example.com/archivo.pdf"));
  for (const url of [
    "javascript:alert(1)",
    "https://user:password@example.com",
    "/relativo",
    "file:///tmp/file",
    "",
  ])
    assert.equal(webUrl(url), false);
});

test("El editor usa la cookie de sesión al crear, cambiar y borrar contenido", async (t) => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, opts) => {
    assert.equal(opts.credentials, "include");
    calls.push([opts.method, url.pathname, opts.body]);
    if (opts.method === "DELETE") return new Response(null, { status: 204 });
    return Response.json({ id: 1, ...JSON.parse(opts.body) });
  });
  const body = { title: "Módulo", position: 1 };
  const created = await mutateContent("courses/5/modules", "POST", body);
  assert.equal(created.id, 1);
  await mutateContent("modules/1", "PATCH", { position: 2 });
  await mutateContent("modules/1", "DELETE");
  assert.deepEqual(calls, [
    ["POST", "/api/courses/5/modules", JSON.stringify(body)],
    ["PATCH", "/api/modules/1", '{"position":2}'],
    ["DELETE", "/api/modules/1", undefined],
  ]);
});

test("Los recursos se clasifican por archivo y se limita el tamaño por tipo", () => {
  for (const [name, type, mb] of [
    ["foto.PNG", "IMAGE", 10],
    ["curso.webm", "VIDEO", 500],
    ["guia.pdf", "PDF", 50],
    ["clase.mp3", "AUDIO", 50],
    ["tarea.docx", "DOCUMENT", 50],
    ["ejemplos.zip", "OTHER", 50],
  ]) {
    const size = mb * 1024 * 1024;
    assert.equal(resourceFormat({ name, size }).type, type);
    assert.throws(() => resourceFormat({ name, size: size + 1 }), /límite/);
  }
  assert.throws(() => resourceFormat({ name: "vacío.png", size: 0 }), /vacío/);
  assert.throws(
    () => resourceFormat({ name: "corto.pdf", size: 11 }),
    /incompleto/,
  );
  assert.throws(
    () => resourceFormat({ name: "foto.png.html", size: 256 }),
    /formatos/,
  );
});

test("El selector de recursos admite imágenes, audio, video y documentos", () => {
  const allowed = acceptedFiles.split(",");
  for (const ext of [
    ".png",
    ".jpg",
    ".mp3",
    ".pdf",
    ".docx",
    ".xlsx",
    ".pptx",
    ".mp4",
    ".webm",
  ])
    assert.ok(allowed.includes(ext));
});

test("La lección admite un archivo principal y mantiene separados los materiales", () => {
  const types = lessonFiles.split(",");
  for (const ext of [".jpg", ".png", ".mp3", ".mp4", ".pdf", ".doc", ".docx"])
    assert.ok(types.includes(ext));
  assert(!types.includes(".zip"));
  assert.equal(
    resourceFormat({ name: "Guía.DOC", size: 1000 }).mime,
    "application/msword",
  );
  const video = { type: "VIDEO" },
    pdf = { type: "PDF" },
    image = { type: "IMAGE", isPrimary: true };
  assert.deepEqual(additionalResources([image]), []);
  assert.deepEqual(additionalResources([video, image, pdf]), [video, pdf]);
  assert.deepEqual(
    additionalResources([{ ...image, downloadable: true }, video]),
    [video],
  );
});
