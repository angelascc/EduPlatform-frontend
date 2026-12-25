import { CourseManagement } from "@/components/courses/CourseManagement";
import { pageNumber } from "@/lib/courses";

export const metadata = {
  title: "Gestionar cursos | Eduplatform",
  robots: { index: false },
};

export default async function Page({
  searchParams,
}: PageProps<"/account/courses">) {
  return <CourseManagement page={pageNumber((await searchParams).page)} />;
}
