import { MongoClient, type Db } from "mongodb";
import { getEnv } from "@/env";

type MongoGlobal = typeof globalThis & { __tripdropMongo?: MongoClient };

/** Returns a pooled MongoClient, reused across hot reloads in development. */
export function getMongoClient(): MongoClient {
  const globalRef = globalThis as MongoGlobal;
  if (!globalRef.__tripdropMongo) {
    globalRef.__tripdropMongo = new MongoClient(getEnv().MONGODB_URI, {
      maxPoolSize: 20,
      minPoolSize: 1,
      serverSelectionTimeoutMS: 5000,
      appName: "tripdrop",
    });
  }
  return globalRef.__tripdropMongo;
}

export function getDb(): Db {
  return getMongoClient().db(getEnv().MONGODB_DB_NAME);
}

export async function closeMongo() {
  const globalRef = globalThis as MongoGlobal;
  await globalRef.__tripdropMongo?.close();
  globalRef.__tripdropMongo = undefined;
}
