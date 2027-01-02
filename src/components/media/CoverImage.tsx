"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";

export function CoverImage({
  src,
  children,
}: {
  src: string;
  children?: ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  if (failed)
    return children ? (
      <div className="flex flex-wrap items-center gap-2 bg-violet-50 p-3 text-sm">
        <span role="status">{children}</span>
        <button
          type="button"
          onClick={() => setFailed(false)}
          className="font-semibold text-brand hover:underline"
        >
          Reintentar
        </button>
      </div>
    ) : null;
  return (
    <Image
      src={src}
      unoptimized
      alt=""
      width={960}
      height={540}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="block aspect-video w-full bg-violet-50 object-cover"
    />
  );
}
