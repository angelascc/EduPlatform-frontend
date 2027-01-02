export type SectionItem = {
  id: number;
  title: string;
  position: number;
  description?: string | null;
};

export const resourceTypes = {
  IMAGE: "Imagen",
  VIDEO: "Video",
  PDF: "PDF",
  DOCUMENT: "Documento",
  AUDIO: "Audio",
  LINK: "Enlace",
  OTHER: "Otro",
};
export type Resource = {
  id: number;
  name: string;
  url: string;
  type: keyof typeof resourceTypes;
  downloadable: boolean;
  isPrimary?: boolean;
};

export function additionalResources(resources: Resource[]) {
  return resources.filter((resource) => !resource.isPrimary);
}

export function webUrl(value: string) {
  try {
    const url = new URL(value);
    return (
      ["http:", "https:"].includes(url.protocol) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

export function nextPosition(items: SectionItem[]) {
  return items.reduce((max, item) => Math.max(max, item.position), 0) + 1;
}

// Positions are unique within each parent. Free one before swapping neighbors.
export async function moveItem(
  items: SectionItem[],
  index: number,
  step: -1 | 1,
  save: (id: number, position: number) => Promise<void>,
) {
  const current = items[index];
  const neighbor = items[index + step];
  if (!current || !neighbor) return items;
  const spare = nextPosition(items);
  await save(current.id, spare);
  let movedNeighbor = false;
  try {
    await save(neighbor.id, current.position);
    movedNeighbor = true;
    await save(current.id, neighbor.position);
  } catch (error) {
    // A failed request may still have reached the server. The caller reloads
    // authoritative positions even if the compensating requests fail.
    if (movedNeighbor) await save(neighbor.id, neighbor.position);
    await save(current.id, current.position);
    throw error;
  }
  const updated = items.slice();
  updated[index] = { ...neighbor, position: current.position };
  updated[index + step] = { ...current, position: neighbor.position };
  return updated;
}

const formats = {
  IMAGE: {
    limit: 10,
    extensions: {
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      webp: "image/webp",
      gif: "image/gif",
    },
  },
  VIDEO: { limit: 500, extensions: { mp4: "video/mp4", webm: "video/webm" } },
  PDF: { limit: 50, extensions: { pdf: "application/pdf" } },
  AUDIO: {
    limit: 50,
    extensions: { mp3: "audio/mpeg", wav: "audio/wav", ogg: "audio/ogg" },
  },
  DOCUMENT: {
    limit: 50,
    extensions: {
      doc: "application/msword",
      docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    },
  },
  OTHER: { limit: 50, extensions: { zip: "application/zip" } },
} as const;

const uploads = Object.entries(formats).flatMap(([type, format]) =>
  Object.entries(format.extensions).map(([ext, mime]) => ({
    ext: "." + ext,
    mime,
    type: type as Resource["type"],
    limit: format.limit,
  })),
);
export const acceptedFiles = uploads.map((f) => f.ext).join(",");
export const lessonFiles = uploads
  .filter((f) => f.type !== "OTHER")
  .map((f) => f.ext)
  .join(",");
export function resourceFormat(file: Pick<File, "name" | "size">) {
  const format = uploads.find((f) => file.name.toLowerCase().endsWith(f.ext));
  if (!format)
    throw new Error("Selecciona un archivo de los formatos admitidos.");
  if (!file.size) throw new Error("El archivo está vacío.");
  if (file.size < 12)
    throw new Error("El archivo está incompleto. Selecciona otro archivo.");
  if (file.size > format.limit * 1024 * 1024)
    throw new Error("El archivo supera el límite de " + format.limit + " MB.");
  return format;
}
