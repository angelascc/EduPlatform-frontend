import test from "node:test";
import assert from "node:assert/strict";
import { notificationTitle, personName } from "../src/lib/notifications.ts";
import {
  loadNotifications,
  updateNotification,
} from "../src/services/adminNotifications.ts";

test("Las notificaciones conservan el título predeterminado y distinguen autores desconocidos", () => {
  const row = { type: "payment.confirmed", title: null };
  assert.equal(notificationTitle(row), "Pago confirmado");
  assert.equal(
    notificationTitle({ ...row, title: "Abono recibido" }),
    "Abono recibido",
  );
  assert.equal(personName(null), "No registrado");
  assert.equal(personName({ name: "Ana", lastName: "Rojas" }), "Ana Rojas");
});

test("La edición envía únicamente título y mensaje y preserva al autor original", async (t) => {
  const row = { id: 12, author: { name: "Ana" }, user: { name: "Juan" } };
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(options.credentials, "include");
    if (url.pathname === "/api/notifications/admin")
      return Response.json({ data: [row], meta: { totalPages: 1 } });
    assert.equal(url.pathname, "/api/notifications/admin/12");
    if (options.method !== "PATCH") return Response.json(row);
    const body = JSON.parse(options.body);
    assert.deepEqual(body, { title: "Nuevo título", message: "Mensaje" });
    return Response.json({ ...row, ...body });
  });
  const signal = new AbortController().signal;
  assert.deepEqual(await loadNotifications(undefined, signal), [row]);
  assert.deepEqual(await loadNotifications("12", signal), [row]);
  const fields = new FormData();
  fields.set("title", " Nuevo título ");
  fields.set("message", "Mensaje");
  fields.set("author", "Otro");
  const result = await updateNotification(12, fields);
  assert.deepEqual(result.author, row.author);
  assert.deepEqual(result.user, row.user);
});

test("La publicación general envía un único aviso sin destinatario ni autor elegido", async (t) => {
  const request = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url.pathname, "/api/notifications/admin");
    assert.equal(options.method, "POST");
    assert.deepEqual(JSON.parse(options.body), {
      channel: "PLATFORM",
      roles: ["admin", "teacher", "user"],
      title: "Aviso",
      message: "Hola",
    });
    return Response.json({ id: 2, author: { name: "Ana" } });
  });
  const fields = new FormData();
  fields.set("audience", "all");
  fields.set("channel", "PLATFORM");
  fields.set("title", "Aviso");
  fields.set("message", "Hola");
  fields.set("userId", "otro");
  fields.set("authorId", "otro");
  await updateNotification(undefined, fields);
  assert.equal(request.mock.callCount(), 1);
});

test("Al editar el público se excluyen los datos del alcance anterior", async (t) => {
  const requests = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(options.method, "PATCH");
    requests.push(JSON.parse(options.body));
    return Response.json({});
  });
  const fields = new FormData();
  fields.set("title", "Aviso");
  fields.set("message", "Prueba");
  fields.set("audience", "roles");
  fields.set("channel", "EMAIL");
  fields.append("roles", "teacher");
  fields.append("roles", "admin");
  fields.set("userId", "abc");
  await updateNotification(2, fields);
  fields.set("audience", "person");
  fields.set("channel", "SMS");
  await updateNotification(2, fields);
  assert.deepEqual(requests, [
    {
      title: "Aviso",
      message: "Prueba",
      channel: "EMAIL",
      roles: ["teacher", "admin"],
    },
    { title: "Aviso", message: "Prueba", channel: "SMS", userId: "abc" },
  ]);
});
