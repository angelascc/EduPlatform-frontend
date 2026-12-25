import { CourseManagement } from "@/components/courses/CourseManagement";
export const metadata = {
  title: "Enseñanza | Eduplatform",
  robots: { index: false },
};
export default function Page() {
  return <CourseManagement teaching />;
}
