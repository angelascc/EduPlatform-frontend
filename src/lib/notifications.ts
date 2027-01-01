const messages: Record<string, string> = {
  "payment.confirmed": "Pago confirmado",
  "payment.refunded": "Pago reembolsado",
  "certificate.issued": "Certificado emitido",
  "subscription.activated": "Membresía activada",
  "subscription.revoked": "Membresía revocada",
  "subscription.cancelled": "Membresía cancelada",
};

export type NotificationRecord = {
  id: number;
  title: string | null;
  message: string | null;
  type: string;
  createdAt: string;
  readAt: string | null;
};
export function notificationTitle(item: NotificationRecord) {
  return item.title || messages[item.type] || item.type;
}
type Person = {
  name: string;
  lastName: string | null;
  maidenName: string | null;
};
export type AdminNotification = NotificationRecord & {
  entityId: number;
  channel: Channel;
  roles: AudienceRole[];
  userId: string | null;
  user: (Person & { id: string; email: string }) | null;
  author: Person | null;
};
export function personName(person: Person | null) {
  return person
    ? [person.name, person.lastName, person.maidenName]
        .filter(Boolean)
        .join(" ")
    : "No registrado";
}

export const channels = {
  PLATFORM: "Plataforma",
  EMAIL: "Correo electrónico",
  SMS: "SMS",
};
export const roleLabels = {
  admin: "Administradores",
  teacher: "Profesores",
  user: "Usuarios",
};
export type Channel = keyof typeof channels;
export type AudienceRole = keyof typeof roleLabels;
export const allRoles = Object.keys(roleLabels) as AudienceRole[];
export function scopeLabel(row: AdminNotification) {
  if (row.userId)
    return row.user
      ? personName(row.user) + " · " + row.user.email
      : "Cuenta específica";
  return roleScope(row.roles);
}
export function roleScope(roles: AudienceRole[]) {
  if (!roles.length) return "Cuenta específica";
  return roles.length === allRoles.length
    ? "Todos los roles"
    : roles.map((role) => roleLabels[role]).join(", ");
}
export function publicationStatus(row: Pick<AdminNotification, "channel">) {
  return row.channel === "PLATFORM" ? "Publicada" : "Borrador";
}
