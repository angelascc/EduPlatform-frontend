import { useState } from "react";
import { Bell, Mail, Smartphone } from "lucide-react";
import {
  notificationTitle,
  personName,
  roleLabels,
  allRoles,
  scopeLabel,
  type AdminNotification,
  type Channel,
  type AudienceRole,
} from "@/lib/notifications";
import { updateNotification } from "@/services/adminNotifications";
import { useCollection } from "@/hooks/useCollection";
import { CollectionState } from "@/components/ui/CollectionState";
import { input } from "@/styles/formStyles";
import { AdminDialog } from "./AdminDialog";
import { RequiredMark } from "./RequiredMark";

const options = [
  ["PLATFORM", "Plataforma", Bell],
  ["EMAIL", "Correo", Mail],
  ["SMS", "SMS", Smartphone],
] as const;

export function AdminNotificationForm({
  item,
  onClose,
  onSaved,
}: {
  item?: AdminNotification;
  onClose: () => void;
  onSaved: (row: AdminNotification) => void;
}) {
  const manual = !item || item.type === "notification.created";
  const [channel, setChannel] = useState<Channel>(item?.channel ?? "PLATFORM");
  const [audience, setAudience] = useState(
    item?.userId
      ? "person"
      : item && item.roles.length < allRoles.length
        ? "roles"
        : "all",
  );
  const [roles, setRoles] = useState<AudienceRole[]>(
    item?.roles.length === allRoles.length ? [] : (item?.roles ?? []),
  );
  const draft = channel !== "PLATFORM";
  return (
    <AdminDialog
      title={item ? "Editar notificación" : "Crear notificación"}
      submitLabel={
        draft
          ? "Guardar borrador"
          : !item || item.channel !== "PLATFORM"
            ? "Publicar"
            : "Guardar"
      }
      conflict="No se pudo guardar esta notificación."
      onClose={onClose}
      onSave={async (fields) =>
        onSaved(await updateNotification(item?.id, fields))
      }
    >
      {item && (
        <p className="text-sm text-muted wrap-anywhere">
          Autor · {personName(item.author)}
        </p>
      )}
      {manual ? (
        <>
          <fieldset>
            <legend>
              Canal
              <RequiredMark />
            </legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {options.map(([key, label, Icon]) => (
                <label
                  key={key}
                  className="relative flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border border-slate-200 py-3 text-xs text-muted has-checked:border-brand has-checked:bg-violet-50 has-checked:text-brand has-focus-visible:ring-2 has-focus-visible:ring-brand sm:text-sm"
                >
                  <input
                    type="radio"
                    name="channel"
                    className="sr-only"
                    value={key}
                    checked={channel === key}
                    onChange={() => setChannel(key)}
                  />
                  <Icon className="size-5" aria-hidden />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          {draft && (
            <p
              className="rounded-lg bg-amber-50 p-3 text-xs font-medium text-amber-900"
              role="status"
            >
              Se guardará como borrador. No se enviará ningún{" "}
              {channel === "SMS" ? "SMS" : "correo electrónico"}.
              {item?.channel === "PLATFORM" &&
                " El aviso dejará de aparecer en la plataforma."}
            </p>
          )}
          <label className="block">
            Público
            <RequiredMark />
            <select
              name="audience"
              className={input}
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
            >
              <option value="all">Todos los roles</option>
              <option value="roles">Uno o varios roles</option>
              <option value="person">Una cuenta específica</option>
            </select>
          </label>
          {audience === "all" && (
            <p className="text-xs font-normal text-muted">
              Incluye administradores, profesores y usuarios.
            </p>
          )}
          {audience === "roles" && (
            <fieldset className="space-y-2 rounded-lg border border-violet-100 p-3">
              <legend className="px-1 text-xs text-muted">
                Selecciona al menos un rol
                <RequiredMark />
              </legend>
              {allRoles.map((role, i) => (
                <label
                  key={role}
                  className="flex items-center gap-2 font-medium"
                >
                  <input
                    className="size-4 accent-brand"
                    name="roles"
                    type="checkbox"
                    value={role}
                    checked={roles.includes(role)}
                    required={i === 0 && !roles.length}
                    onChange={(e) =>
                      setRoles(
                        e.target.checked
                          ? [...roles, role]
                          : roles.filter((r) => r !== role),
                      )
                    }
                  />
                  {roleLabels[role]}
                </label>
              ))}
            </fieldset>
          )}
          {audience === "person" && (
            <AccountPicker initial={item?.user ?? undefined} />
          )}
        </>
      ) : (
        <p className="rounded-xl bg-violet-50 p-3 text-sm font-normal wrap-anywhere">
          Aviso privado de plataforma · {scopeLabel(item)}
        </p>
      )}
      <label className="block">
        Título
        <RequiredMark />
        <input
          className={input}
          name="title"
          required
          pattern=".*\S.*"
          maxLength={160}
          defaultValue={item ? notificationTitle(item) : ""}
        />
      </label>
      <label className="block">
        Mensaje
        <textarea
          className={input}
          name="message"
          rows={4}
          maxLength={2000}
          defaultValue={item?.message ?? ""}
        />
      </label>
    </AdminDialog>
  );
}

type Recipient = { id: string; name: string; email: string };
function AccountPicker({ initial }: { initial?: Recipient }) {
  const [selected, choose] = useState(initial);
  const [search, setSearch] = useState("");
  const collection = useCollection<Recipient>("users");
  if (selected)
    return (
      <div className="flex items-center justify-between gap-2 rounded-xl bg-violet-50 p-3">
        <div className="min-w-0 wrap-anywhere">
          {selected.name}
          <p className="font-normal text-muted">{selected.email}</p>
        </div>
        <input name="userId" type="hidden" value={selected.id} />
        <button
          type="button"
          className="text-brand"
          onClick={() => choose(undefined)}
        >
          Cambiar
        </button>
      </div>
    );
  const matches = collection.items?.filter((row) =>
    (row.name + " " + row.email)
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  return (
    <div>
      <label className="block">
        Buscar por nombre o correo
        <RequiredMark />
        <input
          type="search"
          value={search}
          className={input}
          onChange={(e) => setSearch(e.target.value)}
        />
      </label>
      <select
        className={input}
        aria-label="Seleccionar cuenta"
        name="userId"
        value=""
        required
        onChange={(e) =>
          choose(matches?.find((row) => row.id === e.target.value))
        }
      >
        <option value="">
          {matches?.length === 0 ? "Sin coincidencias" : "Seleccionar cuenta"}
        </option>
        {matches?.map((row) => (
          <option key={row.id} value={row.id}>
            {row.name} · {row.email}
          </option>
        ))}
      </select>
      {!matches && <CollectionState state={collection} />}
    </div>
  );
}
