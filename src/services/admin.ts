import { getData } from "./api.ts";

export const metrics = {
  users: "Usuarios",
  publishedCourses: "Cursos publicados",
  activePlans: "Planes activos",
  activeSubscriptions: "Membresías activas",
  completedLessons: "Lecciones completadas",
  reviews: "Valoraciones",
  certificates: "Certificados",
};
export type Dashboard = Record<keyof typeof metrics, number> & {
  paidSales: { currency: string; total: string }[];
};

export function getDashboard(signal: AbortSignal) {
  return getData<Dashboard>("admin/dashboard", signal);
}
