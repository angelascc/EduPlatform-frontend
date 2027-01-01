"use client";

import { ReviewList } from "@/components/courses/ReviewList";
import { useCollection } from "@/hooks/useCollection";
import { CollectionState } from "@/components/ui/CollectionState";
import type { Reviews } from "@/lib/courses";

export function CourseReviews({ id }: { id: number }) {
  const reviews = useCollection<Reviews["data"][number]>(
    `courses/${id}/reviews`,
  );
  if (!reviews.items) return <CollectionState state={reviews} />;
  if (!reviews.items.length)
    return <p className="text-muted">El curso aún no tiene valoraciones.</p>;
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
