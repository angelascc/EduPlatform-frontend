import { notFound } from "next/navigation";
import { CourseManagement } from "@/components/courses/CourseManagement";

export const metadata = {
  title: "Editar curso | Eduplatform",
  robots: { index: false },
};

export default async function Page({
  params,
}: PageProps<"/courses/[id]/edit">) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) notFound();
  return <CourseManagement id={Number(id)} />;
}
