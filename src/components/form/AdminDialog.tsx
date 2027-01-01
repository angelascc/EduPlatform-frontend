import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type SubmitEvent,
} from "react";
import { ApiError } from "@/services/api";
import { editorMessage } from "@/lib/editorMessage";
import { action, primary } from "@/styles/formStyles";

export function AdminDialog({
  title,
  children,
  conflict,
  submitLabel = "Guardar",
  onClose,
  onSave,
}: {
  title: string;
  children: ReactNode;
  conflict: string;
  submitLabel?: string;
  onClose: () => void;
  onSave: (fields: FormData) => Promise<void>;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await onSave(new FormData(event.currentTarget));
    } catch (reason) {
      setError(
        reason instanceof ApiError && reason.status === 409
          ? conflict
          : editorMessage(reason),
      );
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={ref}
      aria-labelledby="admin-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      className="m-auto max-h-[90svh] w-[92%] max-w-lg rounded-2xl p-6 text-ink shadow-xl backdrop:bg-ink/50 sm:p-8"
    >
      <h2 id="admin-title" className="mb-5 text-xl font-bold">
        {title}
      </h2>
      <form method="post" onSubmit={submit}>
        <fieldset
          disabled={busy}
          className="min-w-0 space-y-4 text-sm font-semibold"
        >
          {children}
          {error && (
            <p role="alert" className="text-red-700">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <button type="button" className={action} onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className={primary}>
              {busy ? "Guardando…" : submitLabel}
            </button>
          </div>
        </fieldset>
      </form>
    </dialog>
  );
}
