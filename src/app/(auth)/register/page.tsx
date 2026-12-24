import { AuthForm } from "@/components/auth/AuthForm";

export const metadata = { title: "Crear cuenta | Eduplatform" };

export default function Page() {
  return <AuthForm mode="register" />;
}
