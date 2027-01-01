import { adminAc, defaultAc } from "better-auth/plugins/admin/access";
import { adminClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

import { origin } from "./api.ts";

export const authClient = createAuthClient({
  plugins: [
    adminClient({
      roles: {
        admin: adminAc,
        teacher: defaultAc.newRole({}),
        user: defaultAc.newRole({}),
      },
    }),
  ],
  baseURL: new URL("/api/auth", origin).href,
  fetchOptions: { credentials: "include" },
});
