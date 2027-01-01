import { AdminDashboard } from "@/components/admin/AdminDashboard";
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
  return (
    <main data-admin className="flex min-w-0 flex-1 flex-col bg-[#f7f7fc]">
      <AdminDashboard view="courses" id={id} />
    </main>
  );
}
