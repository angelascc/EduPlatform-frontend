import { AuthForm } from "@/components/form/AuthForm";

export const metadata = { title: "Recuperar contraseña | Eduplatform" };

export default function Page() {
  return <AuthForm mode="forgot-password" />;
}
