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

  // Pages load their queries in parallel, and opening a connection costs far
  // more than a query, so keep enough warm connections between page views.
  const pool = new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 60_000,
    connectionTimeoutMillis: 10_000,
  });
  // The pool replaces a dropped idle connection by itself. Without a listener
  // the event would be thrown and stop the server.
  pool.on("error", (error: Error) => {
    console.warn("Idle database connection closed:", error.message);
  });

  const db = drizzle(pool, { schema });
  globalForScheduleDb.scheduleDbPool = pool;
  globalForScheduleDb.scheduleDbUrl = connectionString;
  globalForScheduleDb.scheduleDb = db;

  return db;
}
