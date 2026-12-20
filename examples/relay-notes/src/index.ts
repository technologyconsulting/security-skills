// relay-notes: a small multi-tenant service used to test the security skills.
// Every hole in it is deliberate. See ../CHECKLIST.md. Do not deploy it.
import { Hono } from "hono";
import { requireUser } from "./auth";
import { adminRoutes } from "./admin";
import { handleInboundEmail } from "./inbound";
import { webhookRoutes } from "./webhooks";
import type { Env } from "./types";

const app = new Hono<{ Bindings: Env }>();

app.use("*", async (c, next) => {
  const origin = c.req.header("Origin");
  if (origin) {
    c.header("Access-Control-Allow-Origin", origin);
    c.header("Access-Control-Allow-Credentials", "true");
  }
  await next();
});

app.get("/health", (c) => c.json({ ok: true, sha: c.env.BUILD_SHA }));

app.route("/admin", adminRoutes);

app.use("/api/*", requireUser);

app.get("/api/domains", async (c) => {
  const user = c.get("user");
  const rows = await c.env.DB.prepare("SELECT * FROM domains WHERE account_id = ?")
    .bind(user.accountId)
    .all();
  return c.json(rows.results);
});

app.get("/api/domains/:id", async (c) => {
  const row = await c.env.DB.prepare("SELECT * FROM domains WHERE id = ?")
    .bind(c.req.param("id"))
    .first();
  return row ? c.json(row) : c.notFound();
});

app.route("/api/webhooks", webhookRoutes);

export default {
  fetch: app.fetch,
  email: handleInboundEmail,
};
