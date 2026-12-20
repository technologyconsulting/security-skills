export interface Env {
  DB: D1Database;
  ADMIN_TOKEN?: string;
  BUILD_SHA: string;
  SESSION_PUBLIC_KEY: string;
}

export interface User {
  id: string;
  accountId: string;
  role: "owner" | "member";
}
