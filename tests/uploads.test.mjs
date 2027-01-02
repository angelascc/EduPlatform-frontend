import test from "node:test";
import assert from "node:assert/strict";
import { uploadResource, uploadLessonFile } from "../src/services/content.ts";
import { uploadAvatar } from "../src/services/profile.ts";
import { saveCourseMedia } from "../src/services/courses.ts";
import { storageError, uploadFile } from "../src/services/uploads.ts";
import { ApiError, origin } from "../src/services/api.ts";

function mockUploads(t) {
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
  return requests;
}

test("La subida muestra el avance y espera la confirmación del servidor", async (t) => {
  const requests = mockUploads(t);
  const file = new File(["%PDF-1.7 archivo"], "guia.pdf");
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
  assert.deepEqual(
    events.map((e) => e.phase),
    ["sending", "sending", "sending", "saving"],
  );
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

test("Los archivos se envían como binarios autenticados a la API que gestiona Tigris", async (t) => {
  const requests = mockUploads(t);
  const progress = () => {};
  const image = new File([new Uint8Array(16)], "foto.png");
  const video = new File([new Uint8Array(16)], "intro.mp4");
  const audio = new File([new Uint8Array(16)], "audio.mp3");
  const pdf = new File([new Uint8Array(16)], "guia.pdf");
  const course = { id: 7, imageUrl: null, videoUrl: null };
  const info = { name: "Guía", downloadable: true };
  const cases = [
    [
      "PUT",
      "users/me/avatar",
      image,
      "image/png",
      uploadAvatar(image, "image/png", progress),
    ],
    [
      "PUT",
      "courses/7/media/image",
      image,
      "image/png",
      saveCourseMedia(course, "image", image, progress),
    ],
    [
      "PUT",
      "courses/7/media/video",
      video,
      "video/mp4",
      saveCourseMedia(course, "video", video, progress),
    ],
    [
      "POST",
      "lessons/9/file",
      audio,
      "audio/mpeg",
      uploadLessonFile(9, audio, progress),
    ],
    [
      "POST",
      "lessons/9/resources",
      pdf,
      "application/pdf",
      uploadResource("lessons/9/resources", false, pdf, info, progress),
    ],
    [
      "PUT",
      "lesson-resources/4/file",
      pdf,
      "application/pdf",
      uploadResource("lesson-resources/4", true, pdf, info, progress),
    ],
  ];
  assert.equal(requests.length, cases.length);
  for (const [method, path, file, mime, result] of cases) {
    const req = requests.shift();
    assert.equal(req.url.origin, new URL(origin).origin);
    assert.equal(req.url.pathname, "/api/" + path);
    assert.equal(req.method, method);
    assert.equal(req.withCredentials, true);
    assert.equal(req.body, file);
    assert.equal(req["Content-Type"], mime);
    req.status = 200;
    req.response = { id: 7 };
    req.onload();
    await result;
  }
});

test("El envío completo no confirma el guardado si Tigris falla", async (t) => {
  const requests = mockUploads(t);
  const result = uploadLessonFile(
    4,
    new File([new Uint8Array(16)], "audio.mp3"),
    () => {},
  );
  const [req] = requests;
  req.upload.onload();
  req.status = 502;
  req.response = { message: "No se pudo guardar el archivo en Tigris" };
  req.onload();
  await assert.rejects(result, (error) => {
    assert.equal(error.status, 502);
    assert.match(storageError(error), /almacenamiento/);
    return true;
  });
  assert.equal(requests.length, 1);
  assert.equal(storageError(new ApiError(415)), undefined);
});
