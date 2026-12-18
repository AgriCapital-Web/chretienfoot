import { createClient } from "@neon/neon-js/supabase";
import type { Database } from "./types";

const serverEnv = typeof process !== "undefined" ? process.env : undefined;
const authUrl = import.meta.env["VITE_NEON_AUTH_URL"] || serverEnv?.["NEON_AUTH_URL"];
const dataApiUrl = import.meta.env["VITE_NEON_DATA_API_URL"] || serverEnv?.["NEON_DATA_API_URL"];

function createNeonClient() {
  if (!authUrl || !dataApiUrl) {
    throw new Error("La connexion à la base Neon n’est pas configurée.");
  }
  return createClient<Database>({
    auth: { url: authUrl, allowAnonymous: true },
    dataApi: { url: dataApiUrl },
  });
}

let instance: ReturnType<typeof createNeonClient> | undefined;

export const supabase = new Proxy({} as ReturnType<typeof createNeonClient>, {
  get(_target, property, receiver) {
    instance ??= createNeonClient();
    return Reflect.get(instance, property, receiver);
  },
});
