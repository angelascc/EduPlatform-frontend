import test from "node:test";
import { betterAuth } from "better-auth";
import { adminAc, userAc } from "better-auth/plugins/admin/access";
import { admin } from "better-auth/plugins";
import assert from "node:assert/strict";
test("Registro, sesión, cambio de contraseña y recuperación con Better Auth", async (t) => {
  process.env.NEXT_PUBLIC_API_URL = "http://localhost:3000";
  const origin = "http://localhost:3001";
  let link;
  const api = betterAuth({
    baseURL: "http://localhost:3000",
    secret: crypto.randomUUID(),
    trustedOrigins: [origin],
    user: {
      additionalFields: {
        maidenName: { type: "string", required: false, input: false },
        lastName: { type: "string", required: false, input: false },
      },
    },
    plugins: [
      admin({ roles: { admin: adminAc, teacher: userAc, user: userAc } }),
    ],
    emailAndPassword: {
      enabled: true,
      sendResetPassword: async ({ url }) => {
        link = url;
      },
    },
  });
  let cookies = new Map();
  t.mock.method(globalThis, "fetch", async (url, opts) => {
    const request = new Request(url, opts);
    assert.equal(request.credentials, "include");
    assert.equal(new URL(request.url).origin, "http://localhost:3000");
    request.headers.set("origin", origin);
    request.headers.set(
      "cookie",
      [...cookies].map(([k, v]) => k + "=" + v).join("; "),
    );
    const res = await api.handler(request);

    for (const cookie of res.headers.getSetCookie()) {
      const [key, val] = cookie.split(";")[0].split("=");
      if (val) cookies.set(key, val);
      else cookies.delete(key);
    }
    return res;
  });
  const { authClient: client } = await import("../src/services/auth-client.ts");
  const email = "test@example.com",
    password = crypto.randomUUID(),
    next = crypto.randomUUID();
  const expectSuccess = async (promise) => {
    const { data, error } = await promise;
    assert.equal(error, null);
    return data;
  };
  await expectSuccess(client.signUp.email({ name: "Test", email, password }));
  assert.equal((await expectSuccess(client.getSession())).user.email, email);
  await expectSuccess(
    client.changePassword({
      currentPassword: password,
      newPassword: next,
      revokeOtherSessions: true,
    }),
  );
  await expectSuccess(client.signOut());
  assert.equal(await expectSuccess(client.getSession()), null);
  await expectSuccess(client.signIn.email({ email, password: next }));
  await expectSuccess(client.signOut());
  await expectSuccess(
    client.requestPasswordReset({
      email,
      redirectTo: origin + "/reset-password",
    }),
  );
  assert.ok(link);
  const result = await api.handler(new Request(link));
  const target = new URL(result.headers.get("location"));
  assert.equal(target.origin + target.pathname, origin + "/reset-password");
  const token = target.searchParams.get("token");
  assert.ok(token);
  await expectSuccess(client.resetPassword({ token, newPassword: password }));
  assert.ok((await client.resetPassword({ token, newPassword: next })).error);
  await expectSuccess(client.signIn.email({ email, password }));

  const { listAccounts, saveAccount, getAccount } =
    await import("../src/services/adminAccounts.ts");
  const list = (role) =>
    listAccounts(role, 1, "", new AbortController().signal);
  await t.test(
    "Un usuario sin permisos no puede listar profesores",
    async () => {
      await assert.rejects(list("teacher"), { status: 403 });
    },
  );
  await t.test(
    "El administrador crea, filtra y modifica cuentas de profesores y usuarios",
    async () => {
      const current = (await expectSuccess(client.getSession())).user;
      const ctx = await api.$context;
      await ctx.internalAdapter.updateUser(current.id, { role: "admin" });
      await expectSuccess(client.signOut());
      await expectSuccess(client.signIn.email({ email, password }));
      const fields = new FormData();
      const admins = await list("admin");
      assert.equal(admins.total, 1);
      assert.equal(admins.items[0].id, current.id);
      assert.equal(admins.items[0].name, "Test");
      fields.set("name", "Ana María");
      fields.set("lastName", "De la Cruz");
      fields.set("maidenName", "Rojas");
      fields.set("email", "ana@example.org");
      fields.set("password", crypto.randomUUID());
      await saveAccount("teacher", fields);
      const teacher = (await list("teacher")).items[0];
      assert.equal(teacher.maidenName, "Rojas");
      assert.equal(teacher.lastName, "De la Cruz");
      assert.equal(teacher.name, "Ana María");
      assert.equal(teacher.email, "ana@example.org");
      const signal = new AbortController().signal;
      const detail = await getAccount("teacher", teacher.id, signal);
      assert.equal(detail.email, teacher.email);
      assert.equal(detail.maidenName, "Rojas");
      assert.equal(detail.lastName, "De la Cruz");
      const admin = await getAccount("admin", current.id, signal);
      assert.equal(admin.email, email);
      await assert.rejects(saveAccount("user", fields, admin), { status: 403 });
      assert.equal(detail.emailVerified, false);
      await assert.rejects(getAccount("user", teacher.id, signal), {
        status: 404,
      });
      assert.equal((await list("user")).total, 0);
      await assert.rejects(saveAccount("user", fields), { status: 409 });
      fields.set("name", "Ana");
      fields.set("lastName", "López");
      fields.set("maidenName", "García");
      fields.set("email", "ana2@example.org");
      await saveAccount("user", fields, teacher);
      assert.equal((await list("teacher")).total, 0);
      const [updated] = (await list("user")).items;
      assert.equal(updated.id, teacher.id);
      assert.equal(updated.lastName, "López");
      assert.equal(updated.maidenName, "García");
      assert.equal(updated.name, "Ana");
      assert.equal(updated.email, "ana2@example.org");
      assert.equal(updated.role, "user");
      fields.set("email", "user@example.org");
      await saveAccount("user", fields);
      assert.equal((await list("user")).total, 2);
      assert.equal((await list("admin")).items.length, 1);
      const options = {
        limit: 1,
        sort: "email",
        descending: false,
        filters: { field: "email", mode: "starts_with" },
      };
      const second = await listAccounts("user", 2, "", signal, options);
      assert.equal(second.items[0].email, "user@example.org");
      const filtered = await listAccounts("user", 1, "ana2", signal, options);
      assert.equal(filtered.total, 1);
      assert.equal(filtered.items[0].email, "ana2@example.org");
    },
  );
});
