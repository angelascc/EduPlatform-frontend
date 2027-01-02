import { Camera } from "lucide-react";
import { useState, type ChangeEvent } from "react";
import { Avatar } from "@/components/media/Avatar";
import { UploadStatus } from "./UploadStatus";
import { resourceFormat } from "@/lib/curriculum";
import { uploadAvatar } from "@/services/profile";
import { storageError, type UploadProgress } from "@/services/uploads";

export function AvatarField({
  user,
  refresh,
}: {
  user: { name: string; image?: string | null };
  refresh: () => void;
}) {
  const [upload, setUpload] = useState<UploadProgress>();
  const [error, setError] = useState("");
  const [photo, setPhoto] = useState<string>();
  async function changePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = "";
    setError("");
    let mime;
    try {
      const format = resourceFormat(file);
      if (format.type !== "IMAGE") throw new Error("Selecciona una imagen.");
      mime = format.mime;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Archivo no válido.");
      return;
    }
    try {
      const result = await uploadAvatar(file, mime, setUpload);
      setPhoto(result.image);
      refresh();
    } catch (reason) {
      setError(
        storageError(reason) ??
          "No se pudo subir la foto. Revisa la imagen y vuelve a intentarlo.",
      );
    } finally {
      setUpload(undefined);
    }
  }
  return (
    <div className="mx-5 flow-root border-b border-slate-100 pb-5 md:mx-6 md:pb-6">
      <div className="-mt-8 flex items-end gap-4 md:-mt-14 md:flex-col md:items-center md:gap-4 md:text-center lg:-mt-16">
        <label className="group relative grid size-22 shrink-0 cursor-pointer place-items-center rounded-full border-4 border-white bg-violet-100 text-brand shadow-md shadow-violet-950/10 focus-within:ring-2 focus-within:ring-brand md:size-28 md:border-[5px] lg:size-32">
          <Avatar image={photo ?? user.image} />
          <span className="absolute right-0 bottom-0 grid size-8 place-items-center rounded-full border-[3px] border-white bg-brand text-white shadow-sm transition-colors group-hover:bg-violet-800 md:size-10">
            <Camera aria-hidden="true" className="size-4 md:size-5" />
          </span>
          <input
            type="file"
            className="sr-only"
            accept=".jpg,.jpeg,.png,.gif,.webp"
            disabled={!!upload}
            onChange={changePhoto}
            id="account-photo"
            aria-label={photo || user.image ? "Cambiar foto" : "Subir foto"}
          />
        </label>
        <div className="min-w-0 max-w-full pt-10 md:pt-0">
          <p className="mb-1 text-lg leading-tight font-bold tracking-tight wrap-anywhere md:text-xl lg:text-2xl">
            {user.name}
          </p>
          <label
            htmlFor="account-photo"
            className="cursor-pointer text-sm font-semibold text-brand hover:underline"
          >
            {photo || user.image ? "Cambiar foto" : "Subir foto"}
          </label>
        </div>
      </div>
      {upload && (
        <div className="mt-4 text-sm">
          <UploadStatus {...upload} />
        </div>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
