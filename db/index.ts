import "server-only";

import { neonConfig, Pool } from "@neondatabase/serverless";
import { drizzle, type NeonDatabase } from "drizzle-orm/neon-serverless";
import ws from "ws";

import * as schema from "@/db/schema";

neonConfig.webSocketConstructor = ws;

const globalForScheduleDb = globalThis as typeof globalThis & {
  scheduleDb?: NeonDatabase<typeof schema>;
  scheduleDbPool?: Pool;
  scheduleDbUrl?: string;
};

function getRuntimeDatabaseUrl() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is required for Schedule data access.");
  }
  return url;
}

export function getScheduleDb() {
  const connectionString = getRuntimeDatabaseUrl();
  if (
    globalForScheduleDb.scheduleDb &&
    globalForScheduleDb.scheduleDbUrl === connectionString
  ) {
    return globalForScheduleDb.scheduleDb;
  }

  const pool = new Pool({
    connectionString,
    max: 5,
    idleTimeoutMillis: 20_000,
    connectionTimeoutMillis: 10_000,
  });

  const db = drizzle(pool, { schema });
  globalForScheduleDb.scheduleDbPool = pool;
  globalForScheduleDb.scheduleDbUrl = connectionString;
  globalForScheduleDb.scheduleDb = db;

  return db;
}
