import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Classroom } from "@/components/learning/Classroom";

export const metadata = {
  title: "Aula virtual | Eduplatform",
  robots: { index: false },
};

export default async function Page({
  params,
}: PageProps<"/courses/[id]/learn">) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) notFound();
  return (
    <main className="flex-1 bg-[#f8f8fc]">
      <Suspense
        fallback={
          <p role="status" className="p-8">
            Cargando aula…
          </p>
        }
      >
        <Classroom id={Number(id)} />
      </Suspense>
    </main>
  );
}
