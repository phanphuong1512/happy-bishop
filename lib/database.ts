import { getCloudflareContext } from "@opennextjs/cloudflare";

export type Statement = {
  bind(...values: unknown[]): Statement;
  all<T>(): Promise<{ results: T[] }>;
  first<T>(): Promise<T | null>;
  run(): Promise<{ meta: { changes: number } }>;
};

export type Database = {
  prepare(sql: string): Statement;
  batch(statements: Statement[]): Promise<unknown>;
};

export class NoDatabaseError extends Error {}

/** null outside the Workers runtime, e.g. under plain `next start`. */
export async function getDatabase(): Promise<Database | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    return (env as unknown as { DB?: Database }).DB ?? null;
  } catch {
    return null;
  }
}
