import { afterAll, beforeAll, beforeEach } from "vitest";
import { closeMongo, getDb } from "@/db/client";
import { runMigrations } from "@/db/migrate";
import { uploadPhoto } from "@/features/uploads/services/upload-service";
import { makePng, toStream } from "./images";

export const ACTOR = "aaaaaaaaaaaaaaaaaaaaaaaa";
export const OTHER_USER = "bbbbbbbbbbbbbbbbbbbbbbbb";
export const ADMIN = { userId: "cccccccccccccccccccccccc", isSuperAdmin: true };
export const MEMBER = { userId: ACTOR, isSuperAdmin: false };

/** Fresh, migrated database per test file; dropped afterwards. */
export function setupTestDatabase() {
  beforeAll(async () => {
    await runMigrations();
  });
  beforeEach(async () => {
    const db = getDb();
    for (const name of ["photos", "albums", "cleanup_jobs", "cleanup_runs", "audit_logs"]) {
      await db.collection(name).deleteMany({});
    }
  });
  afterAll(async () => {
    await getDb().dropDatabase();
    await closeMongo();
  });
}

export async function uploadTestPhoto(filename = "beach.png", seed = 1, albumId: string | null = null) {
  const bytes = makePng(32, 24, seed);
  const photo = await uploadPhoto({ body: toStream(bytes, 700), filename, albumId, actorId: ACTOR });
  return { photo, bytes };
}
