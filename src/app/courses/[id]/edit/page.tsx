"use client";

import { EditCourseForm } from "@/components/form/EditCourseForm";
import { useEditor } from "@/hooks/useEditor";
import { useCollection } from "@/hooks/useCollection";
import { CollectionState } from "@/components/ui/CollectionState";
import type { Category } from "@/lib/courses";

export default function General() {
  const { course, back, setCourse } = useEditor();
  const categories = useCollection<Category>("categories");
  if (!categories.items) return <CollectionState state={categories} />;
  return (
    <EditCourseForm
      initial={course}
      categories={categories.items}
      back={back}
      onSaved={setCourse}
    />
  );
}
