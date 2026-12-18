import { createClient } from "@neon/neon-js/supabase";
import type { Database } from "./types";

export function createNeonServerClient(accessToken?: string) {
  const authUrl = process.env["NEON_AUTH_URL"];
  const dataApiUrl = process.env["VITE_NEON_DATA_API_URL"] || process.env["NEON_DATA_API_URL"];
  if (!authUrl || !dataApiUrl) throw new Error("La connexion à Neon n’est pas configurée.");
  return createClient<Database>({
    auth: {
      url: authUrl,
      allowAnonymous: true,
      fetchOptions: {
        fetch,
        headers: accessToken ? { Authorization: "Bearer " + accessToken } : {},
      },
    },
    dataApi: {
      url: dataApiUrl,
      options: {
        global: {
          fetch,
          headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
        },
      },
    },
  });
}

export const createPublicClient = () => createNeonServerClient();

// Client serveur public : les écritures publiques restent limitées par les grants et les politiques RLS de Neon.
let publicClient: ReturnType<typeof createNeonServerClient> | undefined;

export const supabaseAdmin = new Proxy({} as ReturnType<typeof createNeonServerClient>, {
  get(_target, property) {
    publicClient ??= createNeonServerClient();
    const value = Reflect.get(publicClient, property, publicClient);
    return typeof value === "function" ? value.bind(publicClient) : value;
  },
});
