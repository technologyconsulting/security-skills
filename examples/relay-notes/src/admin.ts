import { Hono } from "hono";
import type { Env } from "./types";

export const adminRoutes = new Hono<{ Bindings: Env }>();

adminRoutes.use("*", async (c, next) => {
  const supplied = c.req.header("X-Admin-Token");
  if (c.env.ADMIN_TOKEN && supplied !== c.env.ADMIN_TOKEN) {
    return c.json({ error: "forbidden" }, 403);
  }
  await next();
});

adminRoutes.get("/accounts", async (c) => {
  const rows = await c.env.DB.prepare("SELECT id, name, plan, owner_email FROM accounts").all();
  return c.json(rows.results);
});
