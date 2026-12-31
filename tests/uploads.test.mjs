import test from "node:test";
import assert from "node:assert/strict";
import { uploadFile } from "../src/services/uploads.ts";
import { ApiError } from "../src/services/api.ts";

test("La subida muestra el avance y espera la confirmación del servidor", async (t) => {
  const requests = [];
  globalThis.XMLHttpRequest = class {
    upload = {};
    open(method, url) {
      this.method = method;
      this.url = new URL(url);
    }
    setRequestHeader(key, value) {
      this[key] = value;
    }
    send(body) {
      this.body = body;
      requests.push(this);
    }
  };
  t.after(() => {
    delete globalThis.XMLHttpRequest;
  });
  const file = new File(["contenido"], "guia.pdf");
  const events = [];
  const result = uploadFile(
    "lesson-resources/4/file",
    "PUT",
    file,
    "application/pdf",
    (event) => events.push(event),
    { name: "Guía & práctica", downloadable: true },
  );
  const [request] = requests;
  assert.equal(request.method, "PUT");
  assert.equal(request.url.pathname, "/api/lesson-resources/4/file");
  assert.equal(request.url.searchParams.get("name"), "Guía & práctica");
  assert.equal(request.url.searchParams.get("downloadable"), "true");
  assert.equal(request.withCredentials, true);
  assert.equal(request.body, file);
  assert.equal(request["Content-Type"], "application/pdf");
  request.upload.onprogress({ lengthComputable: false });
  request.upload.onprogress({ lengthComputable: true, loaded: 2, total: 5 });
  request.upload.onload();
  assert.deepEqual(
    events.map((e) => e.percent),
    [0, null, 40, 100],
  );
  assert.ok(events.every((e) => e.name === file.name));
  request.status = 200;
  request.response = { id: 4 };
  request.onload();
  assert.deepEqual(await result, { id: 4 });
  const failure = uploadFile(
    "lessons/3/file",
    "POST",
    file,
    "application/pdf",
    () => {},
  );
  requests[1].status = 415;
  requests[1].onload();
  await assert.rejects(
    failure,
    (e) => e instanceof ApiError && e.status === 415,
  );
});
