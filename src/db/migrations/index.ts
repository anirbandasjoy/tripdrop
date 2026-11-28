import type { Db } from "mongodb";
import { migration001Indexes } from "@/db/migrations/001-initial-indexes";

export interface Migration {
  id: string;
  up: (db: Db) => Promise<void>;
}

/** Ordered, append-only list of migrations. Never edit an applied migration. */
export const migrations: Migration[] = [migration001Indexes];
