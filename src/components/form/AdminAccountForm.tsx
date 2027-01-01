import { useState } from "react";
import {
  saveAccount,
  type AccountRole,
  type ManagedAccount,
} from "@/services/adminAccounts";
import { input } from "@/styles/formStyles";
import { RequiredMark } from "./RequiredMark";
import { Field } from "./Field";
import { AdminDialog } from "./AdminDialog";

export function AdminAccountForm({
  role,
  account,
  onClose,
  onSaved,
}: {
  role: AccountRole;
  account?: ManagedAccount;
  onClose: () => void;
  onSaved: (role: AccountRole) => void;
}) {
  const [selected, setSelected] = useState(role);
  const title =
    (account ? "Editar " : "Crear ") +
    (role === "teacher" ? "profesor" : "usuario");
  return (
    <AdminDialog
      title={title}
      conflict="Ya existe una cuenta con ese correo."
      onClose={onClose}
      onSave={async (fields) => {
        await saveAccount(selected, fields, account);
        onSaved(selected);
      }}
    >
      <label className="block">
        Nombre
        <RequiredMark />
        <input
          name="name"
          maxLength={80}
          required
          className={input}
          autoComplete="off"
          defaultValue={account?.name}
        />
      </label>
      <label className="block">
        Apellido paterno
        <input
          name="lastName"
          maxLength={80}
          className={input}
          autoComplete="off"
          defaultValue={account?.lastName ?? ""}
        />
      </label>
      <label className="block">
        Apellido materno
        <input
          name="maidenName"
          maxLength={80}
          className={input}
          autoComplete="off"
          defaultValue={account?.maidenName ?? ""}
        />
      </label>
      <label className="block">
        Correo electrónico
        <RequiredMark />
        <input
          name="email"
          type="email"
          required
          className={input}
          autoComplete="off"
          defaultValue={account?.email}
        />
      </label>
      {account ? (
        <>
          <label className="block">
            Rol
            <RequiredMark />
            <select
              className={input}
              value={selected}
              onChange={(e) =>
                setSelected(e.target.value === "teacher" ? "teacher" : "user")
              }
            >
              <option value="teacher">Profesor</option>
              <option value="user">Usuario</option>
            </select>
          </label>
          {role !== selected && (
            <p className="rounded-lg bg-amber-50 p-3 text-amber-900">
              {selected === "teacher"
                ? "Esta cuenta podrá crear y gestionar sus propios cursos."
                : "Esta cuenta perderá el acceso al panel docente y a la edición de sus cursos."}
            </p>
          )}
        </>
      ) : (
        <>
          <Field
            name="password"
            label="Contraseña inicial"
            autoComplete="new-password"
          />
          <p className="text-xs font-normal text-muted">
            Usa entre 8 y 128 caracteres.
          </p>
        </>
      )}
    </AdminDialog>
  );
}
