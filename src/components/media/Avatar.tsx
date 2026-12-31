"use client";

import { UserRound } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { mediaUrl } from "@/lib/courses";

export function Avatar({ image }: { image?: string | null }) {
  const [failed, setFailed] = useState("");
  const src = mediaUrl(image);
  return src && src !== failed ? (
    <Image
      unoptimized
      src={src}
      alt=""
      width={192}
      height={192}
      className="size-full rounded-full object-cover"
      onError={() => setFailed(src)}
    />
  ) : (
    <UserRound aria-hidden="true" className="size-1/2" strokeWidth={1.7} />
  );
}
