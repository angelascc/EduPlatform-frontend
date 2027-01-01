import { StudentList } from "@/components/teaching/StudentList";
export const metadata = {
  title: "Alumnos inscritos | Eduplatform",
  robots: { index: false },
};
export default function Page() {
  return <StudentList />;
}
