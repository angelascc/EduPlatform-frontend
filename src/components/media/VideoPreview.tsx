"use client";

import { Play, X } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { mediaUrl } from "@/lib/courses";
import { VideoPlayer } from "./VideoPlayer";

type Props = { videoUrl?: string | null; title: string; children: ReactNode };

export function VideoPreview({ videoUrl, title, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState(false);
  const source = mediaUrl(videoUrl);
  if (!source) return children;
  return (
    <>
      <button
        type="button"
        className="group relative block aspect-video w-full overflow-hidden bg-ink text-white"
        aria-label="Ver video de presentación"
        onClick={() => {
          setPlaying(true);
          dialog.current?.showModal();
        }}
      >
        {children}
        <span className="absolute inset-0 grid place-items-center bg-linear-to-t from-black/80 via-black/15 to-transparent">
          <span className="grid size-14 place-items-center rounded-full bg-white text-brand shadow-lg transition-transform group-hover:scale-110">
            <Play
              aria-hidden="true"
              className="ml-1 size-7"
              fill="currentColor"
            />
          </span>
          <span className="absolute bottom-3 text-sm font-semibold">
            Ver presentación
          </span>
        </span>
      </button>
      <dialog
        ref={dialog}
        aria-label="Video de presentación"
        onClose={() => setPlaying(false)}
        className="m-auto w-[94%] max-w-4xl overflow-hidden rounded-2xl bg-ink text-white shadow-2xl backdrop:bg-black/70"
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <h2 className="truncate font-semibold">{title}</h2>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="shrink-0 text-sm font-semibold hover:underline"
          >
            Cerrar{" "}
            <X aria-hidden="true" className="inline size-4 align-text-bottom" />
          </button>
        </div>
        {playing && (
          <VideoPlayer
            source={source}
            title={"Presentación de " + title}
            autoplay
          />
        )}
      </dialog>
    </>
  );
}
