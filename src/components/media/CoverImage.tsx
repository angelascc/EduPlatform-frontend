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
  if (failed) return children ?? null;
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
