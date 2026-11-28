import { attachDatabasePool } from "@vercel/functions";
import { MongoClient, type Db } from "mongodb";
import { getEnv } from "@/env";

type MongoGlobal = typeof globalThis & { __tripdropMongo?: MongoClient };

function createClient(): MongoClient {
  const client = new MongoClient(getEnv().MONGODB_URI, {
    maxPoolSize: 20,
    minPoolSize: 0,
    maxIdleTimeMS: 60_000,
    serverSelectionTimeoutMS: 8000,
    appName: "tripdrop",
  });
  // A closed client can never serve queries again; forget it so the next call builds a fresh one.
  const originalClose = client.close.bind(client);
  client.close = async (force?: boolean) => {
    const globalRef = globalThis as MongoGlobal;
    if (globalRef.__tripdropMongo === client) globalRef.__tripdropMongo = undefined;
    await originalClose(force);
  };
  // The driver closes its topology by itself when the first connection attempt fails (e.g. Atlas
  // unreachable). Drop such a client so the next request reconnects instead of failing forever.
  const forget = () => {
    const globalRef = globalThis as MongoGlobal;
    if (globalRef.__tripdropMongo === client) globalRef.__tripdropMongo = undefined;
  };
  client.once("close", forget);
  client.once("topologyClosed", forget);
  // On Vercel, releases idle connections before the function is suspended. No-op elsewhere.
  attachDatabasePool(client);
  return client;
}

/** Returns a pooled MongoClient, reused across hot reloads and recreated if it was ever closed. */
export function getMongoClient(): MongoClient {
  const globalRef = globalThis as MongoGlobal;
  globalRef.__tripdropMongo ??= createClient();
  return globalRef.__tripdropMongo;
}

export function getDb(): Db {
  return getMongoClient().db(getEnv().MONGODB_DB_NAME);
}

/**
 * A stand-in that forwards every call to the *current* client. Long-lived objects (the Better Auth
 * adapter) hold this instead of a concrete client, so they survive the client being recreated.
 */
export function lazyMongo<T extends object>(resolve: () => T): T {
  return new Proxy({} as T, {
    get(_target, property) {
      const target = resolve();
      const value = Reflect.get(target, property, target);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
}

export async function closeMongo() {
  const globalRef = globalThis as MongoGlobal;
  await globalRef.__tripdropMongo?.close();
  globalRef.__tripdropMongo = undefined;
}
