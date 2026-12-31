import { useEffect, useState } from "react";
import { getAllPages } from "@/services/api";
import { editorMessage } from "@/lib/editorMessage";
export function useCollection<T>(path: string) {
  const [items, setItems] = useState<T[]>();
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  function reload() {
    setItems(undefined);
    setError("");
    setVersion((v) => v + 1);
  }
  useEffect(() => {
    const ctrl = new AbortController();
    getAllPages<T>(path, ctrl.signal)
      .then((data) => {
        if (!ctrl.signal.aborted) setItems(data);
      })
      .catch((err) => {
        if (!ctrl.signal.aborted) setError(editorMessage(err));
      });
    return () => ctrl.abort();
  }, [path, version]);
  return { items, setItems, error, reload };
}
