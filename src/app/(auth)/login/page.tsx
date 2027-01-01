import { validCourseSlug } from "@/lib/courses";
import { AuthForm } from "@/components/form/AuthForm";

export const metadata = { title: "Iniciar sesión | Eduplatform" };

export default async function Page({ searchParams }: PageProps<"/login">) {
  const { course } = await searchParams;
  const courseKey =
    typeof course === "string" &&
    (validCourseSlug(course) || /^[1-9]\d{0,9}$/.test(course))
      ? course
      : undefined;
  return <AuthForm mode="login" courseKey={courseKey} />;
}
