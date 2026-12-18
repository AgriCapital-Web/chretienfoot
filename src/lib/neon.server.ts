import { z } from "zod";

const resultSchema = z.object({ rows: z.array(z.record(z.string(), z.unknown())) });
export type Statement = { query: string; params?: unknown[] };

async function request(body: unknown, write: boolean) {
  const key = process.env["LOVABLE_API_KEY"];
  const connection = process.env["NEON_API_KEY"];
  if (!key || !connection) throw new Error("La connexion Neon n’est pas configurée.");
  const response = await fetch("https://connector-gateway.lovable.dev/neon/sql", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "X-Connection-Api-Key": connection, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    ...(write ? {} : { signal: AbortSignal.timeout(30000) }),
  });
  const text = await response.text();
  if (!response.ok) {
    // Never log parameters: authentication and contact values are private.
    console.error("Neon request rejected", response.status, text);
    throw new Error(response.status === 400 ? "Neon a refusé la demande. Vérifiez la connexion et les valeurs saisies." : "Neon est momentanément indisponible. Une modification peut avoir été enregistrée : actualisez avant de réessayer.");
  }
  const value: unknown = JSON.parse(text);
  return value;
}
export async function neonQuery(query: string, params: unknown[] = []) {
  return resultSchema.parse(await request({ query, params }, false)).rows;
}
export async function neonExecute(query: string, params: unknown[] = []) {
  return resultSchema.parse(await request({ query, params }, true)).rows;
}
export async function neonBatch(queries: Statement[]) {
  return z.object({ results: z.array(resultSchema) }).parse(await request({ queries }, true)).results;
}
