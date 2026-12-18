import postgres from "postgres";

const resultRows = (rows: unknown) => rows as Record<string, unknown>[];

let connection: ReturnType<typeof postgres> | undefined;

function database() {
  const connectionString = process.env["DATABASE_URL"];
  if (!connectionString) {
    throw new Error("La connexion directe à la base Neon n’est pas configurée.");
  }
  connection ??= postgres(connectionString, {
    max: 1,
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: false,
  });
  return connection;
}

export type Statement = { query: string; params?: unknown[] };

export async function neonQuery(query: string, params: unknown[] = []) {
  const rows = await database().unsafe(query, params as never[]);
  return resultRows(rows);
}

export async function neonExecute(query: string, params: unknown[] = []) {
  const rows = await database().unsafe(query, params as never[]);
  return resultRows(rows);
}

export async function neonBatch(queries: Statement[]) {
  return database().begin(async (transaction) => {
    const results: Record<string, unknown>[][] = [];
    for (const statement of queries) {
      const rows = await transaction.unsafe(
        statement.query,
        (statement.params ?? []) as never[],
      );
      results.push(resultRows(rows));
    }
    return results;
  });
}
