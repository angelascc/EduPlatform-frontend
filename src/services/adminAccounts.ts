import {
  initialTable,
  initialUsersTable,
  type TableQuery,
} from "../lib/adminTable.ts";
import { authClient } from "./auth-client.ts";
import { ApiError } from "./api.ts";

export type AccountRole = "teacher" | "user";
export type DirectoryRole = AccountRole | "admin";
export type ManagedAccount = {
  maidenName?: string | null;
  lastName?: string | null;
  id: string;
  name: string;
  email: string;
  role: DirectoryRole;
  createdAt: Date;
  updatedAt: Date;
  emailVerified: boolean;
  banned: boolean | null;
};

export async function listAccounts(
  role: DirectoryRole,
  page: number,
  search: string,
  signal: AbortSignal,
  options: TableQuery = role === "user" ? initialUsersTable : initialTable,
) {
  const pageSize = options.limit;
  const field =
    options.filters.field || (search.includes("@") ? "email" : "name");
  const { data, error } = await authClient.admin.listUsers({
    query: {
      filterField: "role",
      filterValue: role,
      filterOperator: "eq",
      limit: pageSize,
      offset: (page - 1) * pageSize,
      sortBy: options.sort,
      sortDirection: options.descending ? "desc" : "asc",
      ...(search && {
        searchField: field === "email" ? ("email" as const) : ("name" as const),
        searchOperator:
          options.filters.mode === "starts_with"
            ? ("starts_with" as const)
            : options.filters.mode === "ends_with"
              ? ("ends_with" as const)
              : ("contains" as const),
        searchValue: search,
      }),
    },
    fetchOptions: { signal, cache: "no-store", credentials: "include" },
  });
  if (error) throw new ApiError(error.status);
  return {
    total: data.total,
    items: data.users
      .filter((user) => user.role === role)
      .map((user): ManagedAccount => ({ ...user, role })),
  };
}

export async function saveAccount(
  role: AccountRole,
  fields: FormData,
  account?: ManagedAccount,
) {
  if (account?.role === "admin") throw new ApiError(403);
  const name = String(fields.get("name") ?? "").trim();
  const lastName =
    String(fields.get("lastName") ?? account?.lastName ?? "").trim() || null;
  const maidenName =
    String(fields.get("maidenName") ?? account?.maidenName ?? "").trim() ||
    null;
  const email = String(fields.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(fields.get("password") ?? "");
  if (
    !name ||
    !email ||
    (!account && (password.length < 8 || password.length > 128))
  )
    throw new ApiError(400);
  const { error } = account
    ? await authClient.admin.updateUser({
        userId: account.id,
        data: {
          name,
          maidenName,
          lastName,
          ...(email !== account.email.toLowerCase() && {
            email,
            emailVerified: false,
          }),
          ...(role !== account.role && { role }),
        },
      })
    : await authClient.admin.createUser({
        role,
        name,
        email,
        password,
        data: { lastName, maidenName },
      });
  if (error)
    throw new ApiError(
      error.code?.startsWith("USER_ALREADY_EXISTS") ? 409 : error.status,
    );
}

export async function getAccount(
  role: DirectoryRole,
  id: string,
  signal: AbortSignal,
): Promise<ManagedAccount> {
  const { data, error } = await authClient.admin.getUser({
    query: { id },
    fetchOptions: { signal, cache: "no-store", credentials: "include" },
  });
  if (error) throw new ApiError(error.status);
  if (data.role !== role) throw new ApiError(404);
  return { ...data, role };
}
