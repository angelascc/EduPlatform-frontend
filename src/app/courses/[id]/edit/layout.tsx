import { notFound } from "next/navigation";
import { EditorLayout } from "@/components/editor/EditorLayout";

export const metadata = {
  title: "Editar curso | Eduplatform",
  robots: { index: false },
};

export default async function Layout({
  params,
  children,
}: LayoutProps<"/courses/[id]/edit">) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) notFound();
  return <EditorLayout id={Number(id)}>{children}</EditorLayout>;
}
