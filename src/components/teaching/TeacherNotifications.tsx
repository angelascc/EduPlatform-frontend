"use client";

import { useState } from "react";
import { Bell } from "lucide-react";
import { AdminTable } from "@/components/admin/AdminTable";
import { dateLabel, Status } from "@/components/admin/AdminRecords";
import { CollectionState } from "@/components/ui/CollectionState";
import { useCollection } from "@/hooks/useCollection";
import { initialTable } from "@/lib/adminTable";
import {
  channels,
  personName,
  publicationStatus,
  roleScope,
  type AdminNotification,
} from "@/lib/notifications";

type AuthoredNotification = Pick<
  AdminNotification,
  "id" | "title" | "message" | "channel" | "roles" | "author" | "createdAt"
>;

export function TeacherNotifications() {
  const [query, onChange] = useState(initialTable);
  const collection = useCollection<AuthoredNotification>(
    "notifications/authored",
  );
  if (!collection.items) return <CollectionState state={collection} />;
  return (
    <AdminTable
      title="Mis notificaciones"
      icon={Bell}
      items={collection.items}
      query={query}
      onChange={onChange}
      columns={[
        { key: "id", label: "ID", value: (r) => r.id },
        {
          key: "name",
          label: "Título",
          value: (r) => r.title || "Sin título",
          render: (r) => (
            <span className="block min-w-36 font-semibold whitespace-normal wrap-anywhere">
              {r.title || "Sin título"}
            </span>
          ),
        },
        { key: "author", label: "Autor", value: (r) => personName(r.author) },
        {
          key: "channel",
          label: "Canal",
          value: (r) => channels[r.channel],
          filter: true,
        },
        { key: "scope", label: "Alcance", value: (r) => roleScope(r.roles) },
        {
          key: "status",
          label: "Estado",
          value: (r) => publicationStatus(r),
          filter: true,
          render: (r) => (
            <Status active={r.channel === "PLATFORM"}>
              {publicationStatus(r)}
            </Status>
          ),
        },
        {
          key: "createdAt",
          label: "Creación",
          value: (r) => new Date(r.createdAt),
          render: (r) => dateLabel(r.createdAt),
        },
        {
          key: "message",
          label: "Mensaje",
          value: (r) => r.message || "—",
          render: (r) =>
            r.message ? (
              <details className="min-w-40">
                <summary className="cursor-pointer font-medium text-brand">
                  Ver mensaje
                </summary>
                <p className="mt-2 whitespace-pre-line wrap-anywhere">
                  {r.message}
                </p>
              </details>
            ) : (
              "—"
            ),
        },
      ]}
    />
  );
}
