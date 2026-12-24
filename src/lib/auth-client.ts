import { adminClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

const apiOrigin = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

export const authClient = createAuthClient({
  plugins: [adminClient()],
  baseURL: new URL("/api/auth", apiOrigin).href,
  fetchOptions: { credentials: "include" },
});
