import { RequiredMark } from "./RequiredMark";
import { useState } from "react";

type FieldProps = {
  name: string;
  label: string;
  autoComplete: "name" | "email" | "current-password" | "new-password";
};

export function Field({ name, label, autoComplete }: FieldProps) {
  const [visible, setVisible] = useState(false);
  const password = autoComplete.endsWith("-password");
  const isNew = autoComplete === "new-password";

  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-semibold">
        {label}
        <RequiredMark />
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          required
          autoComplete={autoComplete}
          type={
            password && !visible
              ? "password"
              : autoComplete === "email"
                ? "email"
                : "text"
          }
          minLength={isNew ? 8 : undefined}
          maxLength={isNew ? 128 : undefined}
          className={`w-full rounded-xl border border-slate-300 py-2.5 pl-3 focus:outline-2 focus:outline-brand ${password ? "pr-20" : "pr-3"}`}
        />
        {password && (
          <button
            type="button"
            aria-controls={name}
            aria-label={`${visible ? "Ocultar" : "Mostrar"} ${label.toLowerCase()}`}
            className="absolute inset-y-0 right-3 text-sm font-medium text-brand"
            onClick={() => setVisible(!visible)}
          >
            {visible ? "Ocultar" : "Mostrar"}
          </button>
        )}
      </div>
    </div>
  );
}
