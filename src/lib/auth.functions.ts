import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { normalizeUsername, strongPasswordSchema } from "./auth";

export const signInAdmin = createServerFn({ method: "POST" })
  .inputValidator((value) => z.object({ username: z.string().max(40), password: z.string().min(1).max(256) }).parse(value))
  .handler(async ({ data }) => {
    const { credentials, passwordHash, openSession } = await import("./admin-auth.server");
    const account = await credentials();
    if (normalizeUsername(data.username) !== "chretienfoot" || !account || await passwordHash(data.password, account.salt) !== account.password_hash) return { ok: false, message: "Nom d’utilisateur ou mot de passe incorrect." };
    await openSession(account.user_id);
    return { ok: true };
  });
export const getAdminSession = createServerFn({ method: "GET" }).handler(async () => {
  const { adminIdentity } = await import("./admin-auth.server");
  const userId = await adminIdentity();
  return userId ? { userId } : null;
});
export const signOutAdmin = createServerFn({ method: "POST" }).handler(async () => {
  const { closeSession } = await import("./admin-auth.server");
  await closeSession(); return { ok: true };
});
export const setupAdminAccount = createServerFn({ method: "POST" })
  .inputValidator((value) => z.object({ token: z.string().min(32).max(256), password: strongPasswordSchema }).parse(value))
  .handler(async ({ data }) => {
    const { configureAccount } = await import("./admin-auth.server");
    return configureAccount(data.token, data.password);
  });
export const updateAdminPassword = createServerFn({ method: "POST" })
  .inputValidator((value) => z.object({ current: z.string().min(1).max(256), password: strongPasswordSchema }).parse(value))
  .handler(async ({ data }) => {
    const { changePassword } = await import("./admin-auth.server");
    return changePassword(data.current, data.password);
  });
