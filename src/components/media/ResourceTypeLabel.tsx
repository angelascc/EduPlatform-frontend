import {
  FileMusic,
  FileText,
  FileArchive,
  FileImage,
  FileVideoCamera,
  File,
  Link2,
  type LucideIcon,
} from "lucide-react";
import { resourceTypes, type Resource } from "@/lib/curriculum";

const icons: Record<Resource["type"], LucideIcon> = {
  IMAGE: FileImage,
  VIDEO: FileVideoCamera,
  PDF: FileText,
  DOCUMENT: File,
  AUDIO: FileMusic,
  LINK: Link2,
  OTHER: FileArchive,
};

export function ResourceTypeLabel({ type }: { type: Resource["type"] }) {
  const Icon = icons[type];
  return (
    <span className="inline-flex items-center gap-1.5 align-middle">
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      {resourceTypes[type]}
    </span>
  );
}
