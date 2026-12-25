import { AccountPanel } from "@/components/account/AccountPanel";

export const metadata = { title: "Mi cuenta | Eduplatform" };

export default async function Page({ searchParams }: PageProps<"/account">) {
  const { view } = await searchParams;
  return (
    <main className="flex flex-1 border-y border-violet-100 bg-[#f7f7fc]">
      <AccountPanel requested={typeof view === "string" ? view : "profile"} />
    </main>
  );
}
