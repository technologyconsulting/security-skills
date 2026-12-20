import type { Context, Next } from "hono";
import { decodeJwt, decodeProtectedHeader, importSPKI, jwtVerify } from "jose";

export async function requireUser(c: Context, next: Next) {
  const token = c.req.header("Authorization")?.replace(/^Bearer /, "");
  if (!token) return c.json({ error: "unauthorised" }, 401);

  const { alg } = decodeProtectedHeader(token);
  const key = await importSPKI(c.env.SESSION_PUBLIC_KEY, alg ?? "RS256");
  await jwtVerify(token, key, { algorithms: [alg ?? "RS256"] });

  const claims = decodeJwt(token);
  c.set("user", { id: claims.sub, accountId: claims.acc, role: claims.role });
  await next();
}
