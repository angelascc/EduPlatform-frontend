import { useEffect, useState } from "react";
import { ApiError, getAllPages } from "@/services/api";

export type Item = { id: number; title: string };
type Content = Item[] | "loading" | "locked" | "error";

export function useCourseContent(path: string | null) {
  const [content, setContent] = useState<Content>("loading");
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    getAllPages<Item>(path, controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setContent(items);
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setContent(
            error instanceof ApiError && [401, 403].includes(error.status)
              ? "locked"
              : "error",
          );
      });
    return () => controller.abort();
  }, [path]);
  return content;
}
