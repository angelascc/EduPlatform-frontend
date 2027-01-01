import { AdminDashboard } from "@/components/admin/AdminDashboard";
export const metadata = {
  title: "Administración | Eduplatform",
  robots: { index: false },
};
export default async function Page({ searchParams }: PageProps<"/admin">) {
  const { view, id } = await searchParams;
  return (
    <main data-admin className="flex min-w-0 flex-1 flex-col bg-[#f7f7fc]">
      <AdminDashboard
        id={typeof id === "string" ? id : undefined}
        view={typeof view === "string" ? view : ""}
      />
    </main>
  );
}
