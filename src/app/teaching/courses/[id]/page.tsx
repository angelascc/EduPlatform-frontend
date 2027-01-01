import { CourseDetailView } from "@/components/admin/AdminCourses";
import { notFound } from "next/navigation";
export const metadata = {
  title: "Ficha del curso | Eduplatform",
  robots: { index: false },
};
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) notFound();
  return <CourseDetailView key={id} id={id} teacher />;
}
