import { Download } from "lucide-react";
import Image from "next/image";
import { type Resource } from "@/lib/curriculum";
import { VideoPlayer } from "./VideoPlayer";

export function LessonMedia({
  type,
  source,
  title,
}: {
  type: Resource["type"];
  source: string;
  title: string;
}) {
  switch (type) {
    case "VIDEO":
      return <VideoPlayer source={source} title={title} />;
    case "IMAGE":
      return (
        <Image
          unoptimized
          src={source}
          width={960}
          height={540}
          alt={title}
          className="max-h-[50svh] w-full rounded-lg bg-slate-50 object-contain"
        />
      );
    case "AUDIO":
      return (
        <div className="bg-violet-50 p-4">
          <audio
            controls
            preload="metadata"
            aria-label={title}
            src={source}
            className="w-full"
          />
        </div>
      );
    case "PDF":
      return (
        <object
          data={source}
          type="application/pdf"
          aria-label={`PDF de la lección: ${title}`}
          className="block h-[70svh] w-full rounded-lg bg-slate-100"
        >
          <p className="p-4 text-sm">
            Este navegador no puede mostrar el PDF integrado.{" "}
            <a href={source} className="font-semibold text-brand underline">
              Ver {title} en esta pestaña
            </a>
          </p>
        </object>
      );
    case "DOCUMENT":
      return (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-violet-50 p-4 text-sm">
          <span className="min-w-0 font-semibold wrap-anywhere">{title}</span>
          <a
            href={source}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-brand hover:underline"
          >
            Descargar documento{" "}
            <Download
              aria-hidden="true"
              className="inline size-4 align-text-bottom"
            />
          </a>
        </div>
      );
    default:
      return null;
  }
}
