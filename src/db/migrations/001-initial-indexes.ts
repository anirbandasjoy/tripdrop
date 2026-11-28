import type { Db } from "mongodb";
import { COLLECTIONS } from "@/db/collections";
import type { Migration } from "@/db/migrations";

const TOMBSTONE_TTL_SECONDS = 30 * 24 * 60 * 60;
const AUDIT_TTL_SECONDS = 180 * 24 * 60 * 60;

async function up(db: Db) {
  const photos = db.collection(COLLECTIONS.photos);
  await photos.createIndex({ status: 1, expiresAt: 1 });
  await photos.createIndex({ status: 1, uploadedAt: -1, _id: -1 });
  await photos.createIndex({ albumId: 1, status: 1, uploadedAt: -1 });
  await photos.createIndex({ storagePublicId: 1 }, { unique: true });
  await photos.createIndex(
    { storageAssetId: 1 },
    { unique: true, partialFilterExpression: { storageAssetId: { $type: "string" } } },
  );
  await photos.createIndex({ deletedAt: 1 }, { expireAfterSeconds: TOMBSTONE_TTL_SECONDS });

  const albums = db.collection(COLLECTIONS.albums);
  await albums.createIndex({ nameLower: 1 });
  await albums.createIndex({ updatedAt: -1 });

  const jobs = db.collection(COLLECTIONS.cleanupJobs);
  await jobs.createIndex({ photoId: 1 }, { unique: true });
  await jobs.createIndex({ status: 1, nextAttemptAt: 1 });
  await jobs.createIndex({ status: 1, lockedUntil: 1 });

  await db.collection(COLLECTIONS.cleanupRuns).createIndex({ startedAt: -1 });
  const audit = db.collection(COLLECTIONS.auditLogs);
  await audit.createIndex({ createdAt: -1 });
  await audit.createIndex({ createdAt: 1 }, { expireAfterSeconds: AUDIT_TTL_SECONDS, name: "audit_ttl" });
}

export const migration001Indexes: Migration = { id: "001-initial-indexes", up };
