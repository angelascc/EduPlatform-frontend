export const sections = {
  profile: "Editar perfil",
  account: "Mi cuenta",
  subscriptions: "Mi plan",
  purchases: "Mis pagos",
};

export const titles = {
  ...sections,
  password: "Cambiar contraseña",
  notifications: "Notificaciones",
  certificates: "Mis certificados",
};

export function accountView(requested: string) {
  return Object.hasOwn(titles, requested)
    ? (requested as keyof typeof titles)
    : "account";
}
