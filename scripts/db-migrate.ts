/** Applies pending MongoDB migrations (indexes): pnpm db:migrate */
import { closeMongo } from "@/db/client";
import { runMigrations } from "@/db/migrate";

runMigrations(console.log)
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => closeMongo());
