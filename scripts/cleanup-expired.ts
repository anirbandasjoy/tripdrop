/** Runs one cleanup pass directly against the database and storage: pnpm cleanup:expired */
import { closeMongo } from "@/db/client";
import { runCleanup } from "@/features/retention/cleanup-service";

runCleanup()
  .then((summary) => console.log(JSON.stringify(summary)))
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => closeMongo());
