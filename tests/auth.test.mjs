import test from "node:test";
import { betterAuth } from "better-auth";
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
    plugins: [admin()],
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
});
