import type { Env } from "./types";

// Customers publish reports+<token>@relay-notes.example in a DNS TXT record
// so that mail providers send them reports. The token identifies the account.
export async function handleInboundEmail(message: ForwardableEmailMessage, env: Env) {
  const token = message.to.split("+")[1]?.split("@")[0];
  if (!token) return message.setReject("unknown recipient");

  const account = await env.DB.prepare("SELECT id FROM accounts WHERE inbound_token = ?")
    .bind(token)
    .first<{ id: string }>();
  if (!account) return message.setReject("unknown recipient");

  const report = await new Response(message.raw).text();
  const domain = report.match(/<domain>(.+?)<\/domain>/s)?.[1];
  if (!domain) return;

  await env.DB.prepare("INSERT OR IGNORE INTO domains (account_id, name) VALUES (?, ?)")
    .bind(account.id, domain)
    .run();

  await sendAlert(env, account.id, `New domain seen in a report: <b>${domain}</b>`);
}

async function sendAlert(env: Env, accountId: string, html: string) {
  await env.DB.prepare("INSERT INTO outbox (account_id, html) VALUES (?, ?)").bind(accountId, html).run();
}
