import { getCookie, setCookie, deleteCookie, getRequestUrl, setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { neonExecute, neonQuery, neonBatch } from "./neon.server";

export async function digest(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
export async function passwordHash(password: string, salt: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 600000 }, key, 256);
  return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
const credentialSchema = z.object({ user_id: z.string().uuid(), password_hash: z.string(), salt: z.string() });
export async function credentials() {
  const rows = await neonQuery("select user_id,password_hash,salt from public.cf_admin_credentials where username = $1 limit 1", ["chretienfoot"]);
  return rows[0] ? credentialSchema.parse(rows[0]) : null;
}
export async function adminIdentity() {
  setResponseHeader("Cache-Control", "private, no-store");
  const token = getCookie("cf-admin");
  if (!token) return null;
  const rows = await neonQuery("select s.user_id from public.cf_admin_sessions s join public.cf_admin_credentials c on c.user_id=s.user_id where s.token_hash=$1 and s.expires_at>now() limit 1", [await digest(token)]);
  return rows[0] ? z.object({ user_id: z.string().uuid() }).parse(rows[0]).user_id : null;
}
export async function requireAdmin() {
  const userId = await adminIdentity();
  if (!userId) throw new Error("Accès réservé à l’administrateur. Reconnectez-vous.");
  return userId;
}
export async function openSession(userId: string) {
  const token = crypto.randomUUID() + crypto.randomUUID();
  await neonExecute("insert into public.cf_admin_sessions(token_hash,user_id,expires_at) values($1,$2,now()+interval '7 days')", [await digest(token), userId]);
  const secure = getRequestUrl().protocol === "https:";
  setCookie("cf-admin", token, { httpOnly: true, secure, sameSite: secure ? "none" : "lax", path: "/", maxAge: 604800 });
  setResponseHeader("Cache-Control", "private, no-store");
}
export async function closeSession() {
  const token = getCookie("cf-admin");
  if (token) await neonExecute("delete from public.cf_admin_sessions where token_hash=$1", [await digest(token)]);
  deleteCookie("cf-admin", { path: "/" });
}
export async function configureAccount(token: string, password: string) {
  const expected = process.env["ADMIN_SETUP_TOKEN"];
  if (!expected || expected.length < 32 || await digest(token) !== await digest(expected)) return { ok: false, message: "Le code privé est incorrect ou non configuré." };
  const setupDigest = await digest(token);
  const roles = await neonQuery("select user_id from public.user_roles where role='admin' order by created_at limit 1");
  const userId = roles[0] ? z.object({ user_id: z.string().uuid() }).parse(roles[0]).user_id : crypto.randomUUID();
  const salt = crypto.randomUUID();
  const hash = await passwordHash(password, salt);
  const rows = await neonExecute("insert into public.cf_admin_credentials(username,user_id,password_hash,salt,setup_digest) values('chretienfoot',$1,$2,$3,$4) on conflict(username) do update set password_hash=excluded.password_hash,salt=excluded.salt,setup_digest=excluded.setup_digest,updated_at=now() where cf_admin_credentials.setup_digest<>excluded.setup_digest returning user_id", [userId, hash, salt, setupDigest]);
  if (!rows[0]) return { ok: false, message: "Ce code a déjà été utilisé. Pour récupérer l’accès, remplacez ADMIN_SETUP_TOKEN dans les paramètres privés du projet." };
  await neonExecute("delete from public.cf_admin_sessions where user_id=$1", [userId]);
  await openSession(userId);
  return { ok: true };
}
export async function changePassword(current: string, password: string) {
  const userId = await requireAdmin();
  const account = await credentials();
  if (!account || await passwordHash(current, account.salt) !== account.password_hash) return { ok: false, message: "Le mot de passe actuel est incorrect." };
  const salt = crypto.randomUUID();
  await neonBatch([
    { query: "update public.cf_admin_credentials set password_hash=$1,salt=$2,updated_at=now() where user_id=$3", params: [await passwordHash(password,salt), salt, userId] },
    { query: "delete from public.cf_admin_sessions where user_id=$1", params: [userId] },
  ]);
  await openSession(userId);
  return { ok: true };
}
