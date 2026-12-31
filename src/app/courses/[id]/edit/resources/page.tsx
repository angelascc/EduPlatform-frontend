import { ResourceEditor } from "@/components/editor/ResourceEditor";

export default async function Page({
  searchParams,
}: PageProps<"/courses/[id]/edit/resources">) {
  const query = await searchParams;
  const moduleId = Number(query.module) || 0;
  const lessonId = Number(query.lesson) || 0;
  return (
    <ResourceEditor
      key={moduleId + ":" + lessonId}
      moduleId={moduleId}
      lessonId={lessonId}
    />
  );
}
