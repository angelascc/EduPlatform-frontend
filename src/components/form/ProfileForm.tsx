import { useEffect, useState, type SubmitEvent } from "react";
import {
  getProfile,
  saveProfile,
  networks,
  type Details,
} from "@/services/profile";
import { ApiError } from "@/services/api";
import { RequiredMark } from "./RequiredMark";
import { input, primary } from "@/styles/formStyles";
import { sectionTitle } from "@/styles/editorStyles";

export function ProfileForm({ refresh }: { refresh: () => void }) {
  const [details, setDetails] = useState<Details>();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [revision, setRevision] = useState(0);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getProfile(controller.signal)
      .then(setDetails)
      .catch(() => {
        if (!controller.signal.aborted)
          setError("No pudimos cargar tu perfil. Vuelve a intentarlo.");
      });
    return () => controller.abort();
  }, []);

  async function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const fields = new FormData(event.currentTarget);
    const values = Object.fromEntries(
      Array.from(fields, ([key, value]) => [key, String(value).trim() || null]),
    );
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const result = await saveProfile(values);
      setDetails(result);
      setRevision((current) => current + 1);
      setSaved(true);
      refresh();
    } catch (reason) {
      const status = reason instanceof ApiError ? reason.status : 0;
      setError(
        status === 409
          ? "Ese nombre de usuario ya está en uso. Elige otro."
          : status === 400
            ? "Revisa el nombre de usuario, la fecha y los enlaces de tus redes."
            : "No pudimos guardar tu perfil. Vuelve a intentarlo.",
      );
    } finally {
      setSaving(false);
    }
  }
  if (!details)
    return error ? (
      <p role="alert">{error}</p>
    ) : (
      <p role="status">Cargando perfil…</p>
    );
  const profile = details.profile;
  const today = new Date();
  const maxDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  return (
    <form
      onSubmit={save}
      onChange={() => {
        setError("");
        setSaved(false);
      }}
      method="post"
    >
      <fieldset
        key={revision}
        disabled={saving}
        className="min-w-0 space-y-6 text-sm font-semibold"
      >
        <legend className={sectionTitle + " mb-4"}>Información personal</legend>
        <div className="grid gap-5 @lg:grid-cols-2">
          <label>
            Nombre
            <RequiredMark />
            <input
              className={input}
              name="name"
              required
              pattern=".*\S.*"
              autoComplete="given-name"
              maxLength={80}
              defaultValue={details.name}
            />
          </label>
          <label>
            Apellido paterno
            <input
              className={input}
              name="lastName"
              autoComplete="family-name"
              maxLength={80}
              defaultValue={profile?.lastName ?? ""}
            />
          </label>
          <label>
            Apellido materno
            <input
              className={input}
              name="maidenName"
              maxLength={80}
              defaultValue={profile?.maidenName ?? ""}
            />
          </label>
          <label>
            Nombre de usuario
            <input
              className={input}
              name="username"
              autoComplete="username"
              minLength={3}
              maxLength={30}
              pattern="[A-Za-z0-9._\-]{3,30}"
              aria-describedby="username-help"
              defaultValue={profile?.username ?? ""}
            />
            <span
              id="username-help"
              className="mt-1 block text-xs font-normal text-muted"
            >
              De 3 a 30 letras sin tildes, números, puntos o guiones.
            </span>
          </label>
          <label>
            Fecha de nacimiento
            <input
              className={input}
              type="date"
              name="birthday"
              autoComplete="bday"
              max={maxDate}
              defaultValue={profile?.birthday?.slice(0, 10) ?? ""}
            />
          </label>
          <label className="@lg:col-span-2">
            Rol de trabajo
            <input
              className={input}
              name="jobTitle"
              autoComplete="organization-title"
              maxLength={100}
              placeholder="Ej. Diseñadora gráfica"
              defaultValue={profile?.jobTitle ?? ""}
            />
          </label>
          <label className="@lg:col-span-2">
            Descríbete
            <textarea
              className={input}
              name="bio"
              rows={4}
              maxLength={1000}
              placeholder="Cuéntanos sobre tus intereses y experiencia."
              defaultValue={profile?.bio ?? ""}
            />
          </label>
        </div>
        <div className="border-t border-violet-100 pt-6">
          <h2 className={sectionTitle}>Redes sociales</h2>
          <div className="mt-4 grid gap-5 @lg:grid-cols-2">
            {(Object.keys(networks) as (keyof typeof networks)[]).map((key) => (
              <label key={key}>
                {networks[key]}
                <input
                  className={input}
                  name={key}
                  type="url"
                  pattern="https?://.+"
                  maxLength={500}
                  placeholder="https://…"
                  defaultValue={profile?.[key] ?? ""}
                />
              </label>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-4 border-t border-violet-100 pt-5">
          {error && (
            <p role="alert" className="mr-auto text-red-700">
              {error}
            </p>
          )}
          {saved && (
            <p role="status" className="mr-auto text-emerald-800">
              Perfil actualizado.
            </p>
          )}
          <button className={primary} type="submit">
            {saving ? "Guardando…" : "Guardar cambios"}
          </button>
        </div>
      </fieldset>
    </form>
  );
}
