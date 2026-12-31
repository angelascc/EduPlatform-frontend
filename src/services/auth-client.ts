import { adminClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

import { origin } from "./api.ts";

export const authClient = createAuthClient({
  plugins: [adminClient()],
  baseURL: new URL("/api/auth", origin).href,
  fetchOptions: { credentials: "include" },
});
