"use client";

import { ReviewList } from "@/components/courses/ReviewList";
import { emptyState } from "@/styles/editorStyles";
import { useEditor } from "@/hooks/useEditor";
import { useCollection } from "@/hooks/useCollection";
import { CollectionState } from "@/components/ui/CollectionState";
import type { Reviews } from "@/lib/courses";

function CourseReviews({ id }: { id: number }) {
  const reviews = useCollection<Reviews["data"][number]>(
    `courses/${id}/reviews`,
  );
  if (!reviews.items) return <CollectionState state={reviews} />;
  if (!reviews.items.length)
    return <p className={emptyState}>El curso aún no tiene valoraciones.</p>;
  const average =
    reviews.items.reduce((sum, r) => sum + r.rating, 0) / reviews.items.length;
  return (
    <ReviewList
      items={reviews.items}
      average={average}
      total={reviews.items.length}
    />
  );
}

export default function Page() {
  const { course } = useEditor();
  if (course.status !== "PUBLISHED")
    return (
      <p className={emptyState}>
        Las valoraciones se pueden consultar cuando el curso está publicado.
      </p>
    );
  return <CourseReviews id={course.id} />;
}
