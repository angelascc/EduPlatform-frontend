import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata = {
  title: "Restablecer contraseña | Eduplatform",
  referrer: "no-referrer" as const,
};

export default async function Page({
  searchParams,
}: PageProps<"/reset-password">) {
  const { token, error } = await searchParams;

  if (error || typeof token !== "string" || !token.trim()) {
    return (
      <>
        <h1 className="text-2xl font-bold">Enlace no válido o vencido</h1>
        <Link
          href="/forgot-password"
          className="mt-4 block font-semibold text-brand"
        >
          Solicitar un nuevo enlace
        </Link>
      </>
    );
  }

  return <AuthForm mode="reset-password" token={token} />;
}
