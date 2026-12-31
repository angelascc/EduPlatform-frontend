import assert from "node:assert/strict";
import test from "node:test";
import { courseChanges, courseCoverUrl, mediaUrl } from "../src/lib/courses.ts";
import { embeddedPlayer } from "../src/lib/video.ts";

test("Los datos del curso excluyen enlaces y archivos de subida", () => {
  const course = {
    title: "Prueba",
    description: "Curso",
    slug: "prueba",
    status: "DRAFT",
    price: "0",
    categories: [],
  };
  const fields = new FormData();
  for (const key of ["title", "slug", "description", "status", "price"])
    fields.set(key, course[key]);
  const media = {
    imageUrl: "https://example.com/cover.jpg",
    videoUrl: "https://example.com/intro.mp4",
  };
  fields.set("imageUrl", media.imageUrl);
  fields.set("videoUrl", media.videoUrl);
  fields.set("image", new Blob(["test"]), "image.png");
  fields.set("video", new Blob(["test"]), "video.mp4");
  assert.deepEqual(courseChanges(course, fields), {});
  assert.deepEqual(courseChanges({ ...course, ...media }, fields), {});
  assert.deepEqual(courseChanges(null, fields), {
    title: "Prueba",
    description: "Curso",
    slug: "prueba",
    price: 0,
    categoryIds: [],
  });
  assert.equal(mediaUrl("https://user:pwd@example.com/file"), null);
});

test("Los videos directos usan el reproductor nativo y solo se incrustan proveedores reconocidos", () => {
  const expected =
    "https://www.youtube-nocookie.com/embed/abcD1234_-5?autoplay=1";
  assert.equal(embeddedPlayer("https://youtu.be/abcD1234_-5"), expected);
  assert.equal(
    embeddedPlayer("https://www.youtube.com/watch?v=abcD1234_-5&t=1"),
    expected,
  );
  assert.equal(
    embeddedPlayer("https://vimeo.com/1234"),
    "https://player.vimeo.com/video/1234?autoplay=1",
  );
  assert.equal(
    embeddedPlayer("https://youtube.com.example.com/watch?v=abcD1234_-5"),
    null,
  );
  assert.equal(embeddedPlayer("https://example.com/course.mp4"), null);
});

test("Solo se muestra la portada subida al curso correspondiente", () => {
  const imageUrl = "http://localhost:3000/api/courses/1/media/image/cover.jpg";
  assert.equal(courseCoverUrl({ id: 1, imageUrl }), imageUrl);
  assert.equal(courseCoverUrl({ id: 2, imageUrl }), null);
  assert.equal(courseCoverUrl({ id: 1, imageUrl: null }), null);
  assert.equal(
    courseCoverUrl({ id: 1, imageUrl: "https://example.com/cover.jpg" }),
    null,
  );
});
