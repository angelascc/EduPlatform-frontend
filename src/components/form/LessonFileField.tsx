import { useState, useEffect } from "react";
import { loadLessonFile } from "@/services/lessons";
import { type Resource } from "@/lib/curriculum";
import { ResourceFileField } from "./ResourceFileField";
import { CollectionState } from "@/components/ui/CollectionState";
import { editorMessage } from "@/lib/editorMessage";

function ExistingLessonFile({ id }: { id: number }) {
  const [file, setFile] = useState<Resource | null>();
  const [error, setError] = useState("");
  const [version, retry] = useState(0);
  useEffect(() => {
    const ctrl = new AbortController();
    loadLessonFile(id, ctrl.signal)
      .then((value) => {
        if (!ctrl.signal.aborted) setFile(value);
      })
      .catch((reason) => {
        if (!ctrl.signal.aborted) setError(editorMessage(reason));
      });
    return () => ctrl.abort();
  }, [id, version]);
  if (file === undefined)
    return (
      <CollectionState
        state={{
          error,
          reload: () => {
            setError("");
            retry((v) => v + 1);
          },
        }}
      />
    );
  return <ResourceFileField lesson resource={file ?? undefined} />;
}

export function LessonFileField({ id }: { id?: number }) {
  return (
    <div className="border-t border-slate-200 pt-4">
      {id ? <ExistingLessonFile id={id} /> : <ResourceFileField lesson />}
    </div>
  );
}
