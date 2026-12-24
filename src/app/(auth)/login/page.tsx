import { AuthForm } from "@/components/auth/AuthForm";

export const metadata = { title: "Iniciar sesión | Eduplatform" };

export default function Page() {
  return <AuthForm mode="login" />;
}
