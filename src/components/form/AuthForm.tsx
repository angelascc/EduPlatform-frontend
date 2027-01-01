"use client";

import { coursePath } from "@/lib/courses";
import { link } from "@/styles/formStyles";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { authClient } from "@/services/auth-client";
import { Field } from "./Field";

const titles = {
  login: "Iniciar sesión",
  register: "Crear cuenta",
  "forgot-password": "Recuperar contraseña",
  "reset-password": "Restablecer contraseña",
  account: "Cambiar contraseña",
};

type Props = { courseKey?: string } & (
  | { mode: "reset-password"; token: string }
  | { mode: Exclude<keyof typeof titles, "reset-password">; token?: never }
);

const errors: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "El correo o la contraseña son incorrectos.",
  INVALID_PASSWORD: "La contraseña actual es incorrecta.",
  INVALID_EMAIL: "Ingresa un correo válido.",
  INVALID_TOKEN: "El enlace ya no es válido. Solicita uno nuevo.",
  USER_ALREADY_EXISTS:
    "Este correo ya está registrado. Intenta iniciar sesión.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "Este correo ya está registrado. Intenta iniciar sesión.",
  BANNED_USER: "Tu cuenta está suspendida.",
  SESSION_EXPIRED: "Tu sesión venció. Vuelve a iniciar sesión.",
};

export function AuthForm({ mode, token, courseKey }: Props) {
  const router = useRouter();
  const { data, isPending } = authClient.useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const account = mode === "account";
  const login = mode === "login";
  const register = mode === "register";
  const forgot = mode === "forgot-password";
  const reset = mode === "reset-password";

  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      await action();
    } catch {
      setError("No pudimos conectar con el servidor. Vuelve a intentarlo.");
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const value = (key: string) => String(fields.get(key) ?? "");
    const name = value("name").trim();
    const email = value("email").trim();
    const password = value("password");

    await run(async () => {
      if (register && !name) return setError("Ingresa tu nombre.");
      if (!login && !forgot && password !== value("confirm")) {
        return setError("Las contraseñas no coinciden.");
      }

      function request() {
        switch (mode) {
          case "login":
            return authClient.signIn.email({ email, password });
          case "register":
            return authClient.signUp.email({ name, email, password });
          case "forgot-password":
            return authClient.requestPasswordReset({
              email,
              redirectTo: new URL("/reset-password", window.location.origin)
                .href,
            });
          case "reset-password":
            return authClient.resetPassword({ token, newPassword: password });
          case "account":
            return authClient.changePassword({
              currentPassword: value("currentPassword"),
              newPassword: password,
              revokeOtherSessions: true,
            });
        }
      }

      const { error } = await request();
      if (error) {
        if (error.status === 429)
          return setError("Demasiados intentos. Espera unos minutos.");
        return setError(
          errors[error.code ?? ""] ??
            "No pudimos completar la solicitud. Vuelve a intentarlo.",
        );
      }

      form.reset();
      if (forgot) {
        setSuccess(
          "Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.",
        );
      } else if (reset || account) {
        setSuccess("Tu contraseña se actualizó correctamente.");
      } else {
        router.replace(courseKey ? coursePath(courseKey) : "/account");
      }
    });
  }

  if ((login || register) && isPending) {
    return <p role="status">Comprobando sesión…</p>;
  }

  if ((login || register) && data) {
    return (
      <>
        <p className="mb-4 break-words">
          Ya iniciaste sesión como {data.user.email}.
        </p>
        <Link href="/account" className={link}>
          Ir a mi cuenta
        </Link>
      </>
    );
  }

  return (
    <>
      {!account && (
        <h1 className="mb-5 text-3xl font-bold tracking-tight">
          {titles[mode]}
        </h1>
      )}
      {success && (
        <p
          role="status"
          className="mb-4 rounded-xl bg-emerald-50 p-3 text-emerald-900"
        >
          {success}
        </p>
      )}
      {(!(forgot || reset) || !success) && (
        <form method="post" onSubmit={submit} className="space-y-4">
          {account && <h2 className="text-lg font-semibold">{titles[mode]}</h2>}
          {forgot && (
            <p className="text-muted">
              Ingresa tu correo para recibir un enlace de recuperación.
            </p>
          )}
          {register && (
            <Field name="name" label="Nombre completo" autoComplete="name" />
          )}
          {!reset && !account && (
            <Field
              name="email"
              label="Correo electrónico"
              autoComplete="email"
            />
          )}
          {account && (
            <Field
              name="currentPassword"
              label="Contraseña actual"
              autoComplete="current-password"
            />
          )}
          {!forgot && (
            <Field
              name="password"
              label={login || register ? "Contraseña" : "Nueva contraseña"}
              autoComplete={login ? "current-password" : "new-password"}
            />
          )}
          {!forgot && !login && (
            <>
              <p className="text-sm text-muted">
                Usa entre 8 y 128 caracteres.
              </p>
              <Field
                name="confirm"
                label="Confirmar contraseña"
                autoComplete="new-password"
              />
            </>
          )}
          {login && (
            <Link
              href="/forgot-password"
              className={`block text-right text-sm ${link}`}
            >
              ¿Olvidaste tu contraseña?
            </Link>
          )}
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <button
            disabled={busy}
            type="submit"
            className={`${account ? "w-full sm:w-auto" : "w-full"} rounded-xl bg-brand px-4 py-3 font-semibold text-white hover:bg-violet-800 disabled:opacity-60`}
          >
            {busy
              ? "Procesando…"
              : forgot
                ? "Enviar enlace"
                : account || reset
                  ? "Guardar contraseña"
                  : titles[mode]}
          </button>
        </form>
      )}
      {reset && error && (
        <Link href="/forgot-password" className={`mt-4 block ${link}`}>
          Solicitar otro enlace
        </Link>
      )}
      {!account && (
        <p className="mt-6 text-center text-sm text-muted">
          {login
            ? "¿Aún no tienes cuenta? "
            : register
              ? "¿Ya tienes cuenta? "
              : ""}
          <Link
            href={login ? "/register" : "/login"}
            replace={reset}
            className={link}
          >
            {login ? "Crear cuenta" : "Iniciar sesión"}
          </Link>
        </p>
      )}
    </>
  );
}
