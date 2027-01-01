import { TeacherNotifications } from "@/components/teaching/TeacherNotifications";

export const metadata = {
  title: "Notificaciones | Panel docente",
  robots: { index: false },
};

export default function Page() {
  return <TeacherNotifications />;
}
