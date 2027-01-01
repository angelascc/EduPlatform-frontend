import { MyCourseList } from "@/components/admin/AdminCourses";
export const metadata = {
  title: "Mis cursos | Eduplatform",
  robots: { index: false },
};
export default function Page() {
  return <MyCourseList />;
}
