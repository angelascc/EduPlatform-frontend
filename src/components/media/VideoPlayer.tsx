"use client";

import { useState } from "react";
import { embeddedPlayer } from "@/lib/video";

export function VideoPlayer({
  source,
  title,
  autoplay = false,
}: {
  source: string;
  title: string;
  autoplay?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const embed = embeddedPlayer(source, autoplay);
  return (
    <div className="grid aspect-video max-h-[72svh] w-full place-items-center bg-black text-white">
      {embed ? (
        <iframe
          src={embed}
          title={title}
          allow="autoplay; fullscreen; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="size-full border-0"
        />
      ) : failed ? (
        <p className="p-5 text-center">
          No se pudo reproducir el video.{" "}
          <button
            type="button"
            className="mr-3 underline"
            onClick={() => setFailed(false)}
          >
            Reintentar
          </button>
          <a
            className="underline"
            href={source}
            target="_blank"
            rel="noopener noreferrer"
          >
            Abrir enlace original
          </a>
        </p>
      ) : (
        <video
          className="size-full max-h-[72svh]"
          src={source}
          controls
          aria-label={title}
          preload="metadata"
          autoPlay={autoplay}
          playsInline
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
