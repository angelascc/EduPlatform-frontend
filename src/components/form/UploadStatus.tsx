import { LoaderCircle } from "lucide-react";
import type { UploadProgress } from "@/services/uploads";

export function UploadStatus({ name, percent }: UploadProgress) {
  return (
    <div className="mb-3 rounded-xl bg-violet-50 p-3">
      <div
        role="status"
        className="flex items-center justify-between gap-3 text-brand"
      >
        <span className="flex items-center gap-2">
          <LoaderCircle
            aria-hidden="true"
            className="size-4 shrink-0 motion-safe:animate-spin"
          />
          {percent === 100 ? "Guardando en el servidor…" : "Subiendo archivo…"}
        </span>
        {percent !== null && (
          <span aria-hidden="true" className="tabular-nums">
            {percent}%
          </span>
        )}
      </div>
      <p className="mt-1 truncate text-xs font-normal text-muted" title={name}>
        {name}
      </p>
      <progress
        aria-label={"Subida de " + name}
        value={percent ?? undefined}
        max={100}
        className="mt-2 block h-1.5 w-full overflow-hidden rounded-full accent-brand"
      />
    </div>
  );
}
