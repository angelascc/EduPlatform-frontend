import { AdminDashboard } from "@/components/account/AdminDashboard";
export const metadata = {
  title: "Administración | Eduplatform",
  robots: { index: false },
};
export default function Page() {
  return (
    <main className="mx-auto w-[88%] max-w-site flex-1 py-10">
      <AdminDashboard />
    </main>
  );
}
