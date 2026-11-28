import { getDb } from "@/db/client";
import { migrations } from "@/db/migrations";

interface MigrationRecord {
  _id: string;
  appliedAt: Date;
}

/** Applies pending migrations in order and records them in `_migrations`. */
export async function runMigrations(log: (message: string) => void = () => {}) {
  const db = getDb();
  const applied = db.collection<MigrationRecord>("_migrations");
  for (const migration of migrations) {
    const existing = await applied.findOne({ _id: migration.id });
    if (existing) continue;
    log(`Applying migration ${migration.id}`);
    await migration.up(db);
    await applied.insertOne({ _id: migration.id, appliedAt: new Date() });
  }
  log("Migrations up to date");
}
