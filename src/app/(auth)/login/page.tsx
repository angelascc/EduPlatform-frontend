import { AuthForm } from "@/components/auth/AuthForm";

export const metadata = { title: "Iniciar sesión | Eduplatform" };

export default async function Page({ searchParams }: PageProps<"/login">) {
  const { course } = await searchParams;
  const courseId =
    typeof course === "string" && /^[1-9]\d{0,9}$/.test(course)
      ? Number(course)
      : undefined;
  return <AuthForm mode="login" courseId={courseId} />;
}
