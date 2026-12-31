export type Module = { id: number; title: string };
export type Lesson = {
  id: number;
  moduleId: number;
  title: string;
  completed: boolean;
};

export function firstLesson(lessons: Lesson[]) {
  return lessons.find((lesson) => !lesson.completed) ?? lessons[0];
}

export function lessonProgress(lessons: Lesson[]) {
  const completed = lessons.filter((lesson) => lesson.completed).length;
  return {
    completed,
    total: lessons.length,
    percentage: lessons.length
      ? Math.floor((completed * 100) / lessons.length)
      : 0,
  };
}

export function lessonLocation(lessons: Lesson[], id: number) {
  const index = lessons.findIndex((lesson) => lesson.id === id);
  if (index < 0) return null;
  return {
    index,
    lesson: lessons[index],
    previous: lessons[index - 1],
    next: lessons[index + 1],
  };
}
