import { allRoles, type AdminNotification } from "../lib/notifications.ts";
import { getAllPages, getData, mutateContent } from "./api.ts";

export function loadNotifications(id: string | undefined, signal: AbortSignal) {
  if (id)
    return getData<AdminNotification>(
      "notifications/admin/" + encodeURIComponent(id),
      signal,
    ).then((row) => [row]);
  return getAllPages<AdminNotification>("notifications/admin", signal);
}

export function updateNotification(id: number | undefined, fields: FormData) {
  const audience = fields.get("audience");
  const target =
    audience === "person"
      ? { userId: fields.get("userId") }
      : { roles: audience === "all" ? allRoles : fields.getAll("roles") };
  return mutateContent<AdminNotification>(
    id ? "notifications/admin/" + id : "notifications/admin",
    id ? "PATCH" : "POST",
    {
      ...(audience ? { channel: fields.get("channel"), ...target } : {}),
      title: String(fields.get("title") ?? "").trim(),
      message: String(fields.get("message") ?? "").trim(),
    },
  );
}
