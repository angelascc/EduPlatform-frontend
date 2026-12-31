import { TeacherDashboard } from "@/components/teaching/TeacherDashboard";

export const metadata = {
  title: "Panel docente | Eduplatform",
  robots: { index: false },
};

export default function Page() {
  return (
    <main className="mx-auto w-[92%] max-w-site flex-1 py-8 sm:py-12">
      <TeacherDashboard />
    </main>
  );
}
