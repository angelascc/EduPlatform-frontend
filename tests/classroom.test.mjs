import test from "node:test";
import assert from "node:assert/strict";
import {
  firstLesson,
  lessonLocation,
  lessonProgress,
} from "../src/lib/classroom.ts";
import { setLessonProgress } from "../src/services/lessons.ts";
import { embeddedPlayer } from "../src/lib/video.ts";

const lessons = [
  { id: 8, moduleId: 4, completed: true },
  { id: 3, moduleId: 5, completed: false },
  { id: 6, moduleId: 5, completed: false },
];
test("El aula respeta el orden del temario y cruza los límites de cada módulo", () => {
  assert.equal(firstLesson(lessons).id, 3);
  assert.equal(lessonLocation(lessons, 3).previous.id, 8);
  assert.equal(lessonLocation(lessons, 3).next.id, 6);
  assert.equal(lessonLocation(lessons, 8).previous, undefined);
  assert.equal(lessonLocation(lessons, 6).next, undefined);
  assert.equal(lessonLocation(lessons, 99), null);
});
test("El porcentaje y la reanudación usan solo las lecciones completadas", () => {
  assert.deepEqual(lessonProgress(lessons), {
    completed: 1,
    total: 3,
    percentage: 33,
  });
  const done = lessons.map((l) => ({ ...l, completed: true }));
  assert.equal(lessonProgress(done).percentage, 100);
  assert.equal(firstLesson(done).id, 8);
  assert.equal(lessonProgress([]).percentage, 0);
});
test("Marcar y desmarcar una lección envía PUT con la sesión y el estado solicitado", async (t) => {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url.pathname, "/api/lessons/3/progress");
    assert.equal(options.credentials, "include");
    assert.equal(options.method, "PUT");
    return Response.json(JSON.parse(options.body));
  });
  for (const completed of [true, false]) {
    assert.deepEqual(await setLessonProgress(3, completed), { completed });
  }
});
test("El reproductor de lecciones no inicia los videos automáticamente", () => {
  assert.equal(
    embeddedPlayer("https://youtu.be/abcD1234_-5", false),
    "https://www.youtube-nocookie.com/embed/abcD1234_-5",
  );
  assert.equal(
    embeddedPlayer("https://vimeo.com/1234", false),
    "https://player.vimeo.com/video/1234",
  );
});
