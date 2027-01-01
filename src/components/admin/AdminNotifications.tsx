import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { initialTable, type TableQuery } from "@/lib/adminTable";
import {
  notificationTitle,
  channels,
  scopeLabel,
  publicationStatus,
  personName,
  type AdminNotification,
} from "@/lib/notifications";
import { loadNotifications } from "@/services/adminNotifications";
import { AdminNotificationForm } from "@/components/form/AdminNotificationForm";
import { CollectionState } from "@/components/ui/CollectionState";
import { AdminTable } from "./AdminTable";
import { RecordDetail, dateLabel, Status } from "./AdminRecords";

export function AdminNotifications({ id }: { id?: string }) {
  const [query, onChange] = useState(initialTable);
  const [version, retry] = useState(0);
  return (
    <Notifications
      key={JSON.stringify([id, version])}
      id={id}
      query={query}
      onChange={onChange}
      reload={() => retry((v) => v + 1)}
    />
  );
}
function Notifications({
  id,
  query,
  onChange,
  reload,
}: {
  id?: string;
  query: TableQuery;
  onChange: (q: TableQuery) => void;
  reload: () => void;
}) {
  const [items, setItems] = useState<AdminNotification[]>();
  const [editing, edit] = useState<AdminNotification | "new">();
  const [saved, setSaved] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    loadNotifications(id, controller.signal)
      .then((rows) => {
        if (!controller.signal.aborted) setItems(rows);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError(
            id
              ? "No se pudo cargar la notificación."
              : "No se pudieron cargar las notificaciones.",
          );
      });
    return () => controller.abort();
  }, [id]);
  if (!items)
    return (
      <div className="space-y-3">
        {id && error && (
          <Link
            className="block text-sm font-semibold text-brand"
            href="/admin?view=notifications"
          >
            Volver al listado
          </Link>
        )}
        <CollectionState state={{ error, reload }} />
      </div>
    );
  const item = items[0];
  return (
    <div className="space-y-4">
      {saved && (
        <p role="status" className="text-sm text-emerald-800">
          {saved}
        </p>
      )}
      {id ? (
        <RecordDetail
          title={notificationTitle(item)}
          subtitle={"Notificación #" + item.id}
          view="notifications"
          edit={() => edit(item)}
          fields={{
            Autor: personName(item.author),
            Canal: channels[item.channel],
            Alcance: scopeLabel(item),
            Estado: publicationStatus(item),
            Creación: dateLabel(item.createdAt),
            Evento: item.type,
            ...(item.type !== "notification.created" && {
              "ID relacionado": item.entityId,
            }),
            Mensaje: item.message || "Sin mensaje adicional",
          }}
        />
      ) : (
        <AdminTable
          title="Notificaciones"
          view="notifications"
          icon={Bell}
          createLabel="Crear notificación"
          create={() => edit("new")}
          items={items}
          query={query}
          onChange={onChange}
          edit={(row) => () => edit(row)}
          columns={[
            { key: "id", label: "ID", value: (r) => r.id },
            { key: "name", label: "Título", value: notificationTitle },
            {
              key: "author",
              label: "Autor",
              value: (r) => personName(r.author),
            },
            {
              key: "channel",
              label: "Canal",
              value: (r) => channels[r.channel],
              filter: true,
            },
            { key: "scope", label: "Alcance", value: scopeLabel },
            {
              key: "status",
              label: "Estado",
              filter: true,
              value: publicationStatus,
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
          ]}
        />
      )}
      {editing && (
        <AdminNotificationForm
          item={editing === "new" ? undefined : editing}
          onClose={() => edit(undefined)}
          onSaved={(row) => {
            if (editing === "new") {
              setItems([row, ...items]);
              onChange(initialTable);
            } else setItems(items.map((n) => (n.id === row.id ? row : n)));
            edit(undefined);
            setSaved(
              row.channel !== "PLATFORM"
                ? "Borrador guardado."
                : editing === "new" || editing.channel !== "PLATFORM"
                  ? "Notificación publicada en la plataforma."
                  : "Notificación actualizada.",
            );
          }}
        />
      )}
    </div>
  );
}
