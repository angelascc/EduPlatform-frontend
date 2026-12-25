import { Library } from "@/components/learning/Library";

export const metadata = { title: "Mi aprendizaje | Eduplatform" };
export default function Page() {
  return (
    <main className="mx-auto w-[88%] max-w-site flex-1 py-10">
      <h1 className="mb-6 text-4xl font-bold tracking-tight">Mi aprendizaje</h1>
      <Library />
    </main>
  );
}
