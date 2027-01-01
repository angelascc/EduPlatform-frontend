import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminAccountForm } from "@/components/form/AdminAccountForm";
import { CollectionState } from "@/components/ui/CollectionState";
import {
  getAccount,
  listAccounts,
  type ManagedAccount,
  type DirectoryRole,
} from "@/services/adminAccounts";
import { editorMessage } from "@/lib/editorMessage";
import { dateLabel, RecordDetail, Status } from "./AdminRecords";
import { UserTabs } from "./UserTabs";
import { AdminTable } from "./AdminTable";
import {
  initialTable,
  initialUsersTable,
  type TableQuery,
} from "@/lib/adminTable";
import { field } from "@/styles/adminStyles";
import { Presentation, ShieldCheck, Users } from "lucide-react";

export function AdminAccounts({
  role,
  id,
}: {
  role: DirectoryRole;
  id?: string;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<ManagedAccount | "new">();
  const defaults = role === "user" ? initialUsersTable : initialTable;
  const [query, setQuery] = useState(defaults);
  const [version, setVersion] = useState(0);
  const [notice, setNotice] = useState("");
  return (
    <div className="space-y-3">
      {notice && (
        <p role="status" className="text-sm text-emerald-800">
          {notice}
        </p>
      )}
      <AccountRecords
        key={JSON.stringify([id, version])}
        id={id}
        role={role}
        query={query}
        onChange={setQuery}
        onEdit={setEditing}
        reload={() => setVersion((v) => v + 1)}
      />
      {editing && role !== "admin" && (
        <AdminAccountForm
          role={role}
          account={editing === "new" ? undefined : editing}
          onClose={() => setEditing(undefined)}
          onSaved={(selected) => {
            if (selected !== role && editing !== "new") {
              router.replace(
                "/admin?view=" +
                  (selected === "teacher" ? "teachers" : "users") +
                  "&id=" +
                  encodeURIComponent(editing.id),
              );
            }
            setNotice(
              editing === "new" ? "Cuenta creada." : "Cuenta actualizada.",
            );
            setEditing(undefined);
            if (editing === "new" || selected !== role) {
              setQuery(defaults);
            }
            setVersion((v) => v + 1);
          }}
        />
      )}
    </div>
  );
}

function AccountRecords({
  role,
  id,
  query,
  onChange,
  onEdit,
  reload,
}: {
  role: DirectoryRole;
  id?: string;
  query: TableQuery;
  onChange: (q: TableQuery) => void;
  onEdit: (item: ManagedAccount | "new") => void;
  reload: () => void;
}) {
  const [data, setData] = useState<{
    items: ManagedAccount[];
    total: number;
    query: TableQuery;
  }>();
  const [error, setError] = useState("");
  const { view, label, title, icon } = {
    teacher: {
      view: "teachers",
      label: "Profesor",
      title: "Profesores",
      icon: Presentation,
    },
    user: { view: "users", label: "Usuario", title: "Usuarios", icon: Users },
    admin: {
      view: "admins",
      label: "Administrador",
      title: "Administradores",
      icon: ShieldCheck,
    },
  }[role];
  useEffect(() => {
    const ctrl = new AbortController();
    const timer = setTimeout(
      () => {
        const request = id
          ? getAccount(role, id, ctrl.signal).then((account) => ({
              items: [account],
              total: 1,
            }))
          : listAccounts(
              role,
              query.page,
              query.search.trim(),
              ctrl.signal,
              query,
            );
        request
          .then((result) => {
            if (ctrl.signal.aborted) return;
            if (!id && query.page > 1 && !result.items.length) {
              onChange({ ...query, page: 1 });
              return;
            }
            setData({ ...result, query });
          })
          .catch((reason) => {
            if (!ctrl.signal.aborted) setError(editorMessage(reason));
          });
      },
      query.search && !id ? 250 : 0,
    );
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [role, id, query, onChange]);
  if (error || (!data && id))
    return (
      <>
        {id && error && (
          <Link
            className="text-sm font-semibold text-brand"
            href={"/admin?view=" + view}
          >
            Volver al listado
          </Link>
        )}
        <CollectionState state={{ error, reload }} />
      </>
    );
  const status = (account: ManagedAccount) => (
    <Status active={!account.banned}>
      {account.banned ? "Suspendida" : "Activa"}
    </Status>
  );
  if (id && data) {
    const account = data.items[0];
    const fields = {
      Nombre: account.name,
      "Apellido paterno": account.lastName || "—",
      "Apellido materno": account.maidenName || "—",
      "Correo electrónico": account.email,
      "Estado de cuenta": status(account),
      "Verificación de correo": account.emailVerified
        ? "Verificado"
        : "Pendiente",
      Rol: label,
      "Fecha de registro": dateLabel(account.createdAt),
      "Última actualización": dateLabel(account.updatedAt),
      "ID de cuenta": account.id,
    };
    return (
      <RecordDetail
        view={view}
        title={account.name}
        subtitle={label}
        edit={role === "admin" ? undefined : () => onEdit(account)}
        fields={role === "admin" ? fields : undefined}
      >
        {role !== "admin" && (
          <UserTabs role={role} userId={account.id} fields={fields} />
        )}
      </RecordDetail>
    );
  }
  const loading = data?.query !== query;
  return (
    <AdminTable
      view={view}
      title={title}
      icon={icon}
      createLabel={"Crear " + label.toLowerCase()}
      create={role === "admin" ? undefined : () => onEdit("new")}
      edit={role === "admin" ? undefined : (account) => () => onEdit(account)}
      items={loading ? [] : data.items}
      remote={{ total: data?.total ?? 0, loading }}
      query={query}
      onChange={onChange}
      columns={[
        { key: "id", label: "ID", value: (c) => c.id },
        { key: "name", label: "Nombre", value: (c) => c.name },
        {
          key: "lastName",
          label: "Apellido paterno",
          value: (c) => c.lastName || "—",
        },
        {
          key: "maidenName",
          label: "Apellido materno",
          value: (c) => c.maidenName || "—",
        },
        { key: "email", label: "Correo electrónico", value: (c) => c.email },
        {
          key: "banned",
          label: "Estado",
          value: (c) => (c.banned ? "Suspendida" : "Activa"),
          render: status,
        },
        {
          key: "emailVerified",
          label: "Verificación",
          value: (c) => (c.emailVerified ? "Verificado" : "Pendiente"),
        },
        {
          key: "createdAt",
          label: "Registro",
          value: (c) => dateLabel(c.createdAt),
        },
      ]}
    >
      <label className="min-w-0 flex-[1_1_8rem] flex flex-col gap-1.5 sm:max-w-52">
        Buscar en
        <select
          className={field}
          value={query.filters.field ?? ""}
          onChange={(e) =>
            onChange({
              ...query,
              page: 1,
              filters: { ...query.filters, field: e.target.value },
            })
          }
        >
          <option value="">Automático</option>
          <option value="name">Nombre</option>
          <option value="email">Correo electrónico</option>
        </select>
      </label>
      <label className="min-w-0 flex-[1_1_8rem] flex flex-col gap-1.5 sm:max-w-52">
        Coincidencia
        <select
          className={field}
          value={query.filters.mode ?? "contains"}
          onChange={(e) =>
            onChange({
              ...query,
              page: 1,
              filters: { ...query.filters, mode: e.target.value },
            })
          }
        >
          <option value="contains">Contiene</option>
          <option value="starts_with">Empieza por</option>
          <option value="ends_with">Termina en</option>
        </select>
      </label>
    </AdminTable>
  );
}
