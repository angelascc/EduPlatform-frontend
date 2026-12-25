import { CourseManagement } from "@/components/courses/CourseManagement";
export const metadata = {
  title: "Crear curso | Eduplatform",
  robots: { index: false },
};
export default function Page() {
  return <CourseManagement create />;
}
