"use client";

import { useEditor } from "@/hooks/useEditor";
import { ContentList } from "@/components/editor/ContentList";

export default function CurriculumPage() {
  const { course } = useEditor();
  return <ContentList courseId={course.id} />;
}
