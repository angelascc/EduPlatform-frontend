import { Star } from "lucide-react";
import { Avatar } from "@/components/media/Avatar";
import type { Reviews } from "@/lib/courses";

const reviewDate = new Intl.DateTimeFormat("es-PE", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "America/Lima",
});

function ReviewItem({ review }: { review: Reviews["data"][number] }) {
  return (
    <article className="grid grid-cols-[auto_1fr] items-start gap-x-3 gap-y-3 py-5 wrap-anywhere sm:gap-x-4 sm:py-6">
      <span className="grid size-11 place-items-center overflow-hidden rounded-full bg-violet-50 text-brand ring-1 ring-violet-100">
        <Avatar image={review.user.image} />
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
          <h3 className="font-semibold text-ink">{review.user.name}</h3>
          <time dateTime={review.createdAt} className="text-xs text-muted">
            {reviewDate.format(new Date(review.createdAt))}
          </time>
        </div>
        <div className="mt-1 flex gap-0.5">
          <span className="sr-only">{review.rating} de 5 estrellas</span>
          {[1, 2, 3, 4, 5].map((value) => (
            <Star
              key={value}
              aria-hidden="true"
              className={`size-4 ${value <= review.rating ? "fill-amber-400 text-amber-500" : "text-slate-300"}`}
            />
          ))}
        </div>
      </div>
      {review.comment && (
        <p className="col-span-full text-sm leading-6 whitespace-pre-line text-muted sm:col-start-2">
          {review.comment}
        </p>
      )}
    </article>
  );
}

export function ReviewList({
  items,
  average,
  total,
}: {
  items: Reviews["data"];
  average: number | null;
  total: number;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-6">
        {average !== null && (
          <p className="flex items-center gap-2 text-sm text-muted">
            <Star
              aria-hidden="true"
              className="size-5 fill-amber-400 text-amber-500"
            />
            <strong className="text-xl text-ink">{average.toFixed(1)}</strong>
            de 5
          </p>
        )}
        <p className="text-sm font-medium text-muted">
          {total} {total === 1 ? "opinión" : "opiniones"}
        </p>
      </div>
      <div className="divide-y divide-slate-200 px-4 sm:px-6">
        {items.map((review) => (
          <ReviewItem key={review.id} review={review} />
        ))}
      </div>
    </div>
  );
}
