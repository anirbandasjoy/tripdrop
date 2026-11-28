import { EXPIRING_SOON_MS, MS_PER_DAY } from "@/config/app";
import {
  albumsCollection,
  auditLogsCollection,
  cleanupJobsCollection,
  cleanupRunsCollection,
  photosCollection,
} from "@/db/collections";
import { activePhotoFilter } from "@/features/photos/repositories/photo-filters";
import { toPhotoDtos } from "@/features/photos/services/photo-service";

const ACTIVITY_DAYS = 7;

async function uploadActivity(now: Date) {
  const since = new Date(now.getTime() - (ACTIVITY_DAYS - 1) * MS_PER_DAY);
  since.setUTCHours(0, 0, 0, 0);
  const rows = await photosCollection()
    .aggregate<{ _id: string; count: number }>([
      { $match: { uploadedAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$uploadedAt" } }, count: { $sum: 1 } } },
    ])
    .toArray();
  const counts = new Map(rows.map((row) => [row._id, row.count]));
  return Array.from({ length: ACTIVITY_DAYS }, (_, index) => {
    const day = new Date(since.getTime() + index * MS_PER_DAY).toISOString().slice(0, 10);
    return { day, count: counts.get(day) ?? 0 };
  });
}

/** Real, actionable dashboard figures — no synthetic data. */
export async function getDashboard(now = new Date()) {
  const active = activePhotoFilter(now);
  const soon = new Date(now.getTime() + EXPIRING_SOON_MS);
  const dayAgo = new Date(now.getTime() - MS_PER_DAY);
  const [
    activePhotos,
    albums,
    storage,
    expiringSoon,
    recent,
    activity,
    lastRun,
    pendingJobs,
    failedJobs,
    failedUploads,
  ] = await Promise.all([
    photosCollection().countDocuments(active),
    albumsCollection().countDocuments(),
    photosCollection()
      .aggregate<{ total: number }>([{ $match: active }, { $group: { _id: null, total: { $sum: "$sizeBytes" } } }])
      .toArray(),
    photosCollection().countDocuments({ status: "ACTIVE", expiresAt: { $gt: now, $lte: soon } }),
    photosCollection().find(active).sort({ uploadedAt: -1 }).limit(8).toArray(),
    uploadActivity(now),
    cleanupRunsCollection().findOne({}, { sort: { startedAt: -1 } }),
    cleanupJobsCollection().countDocuments({ status: { $in: ["PENDING", "PROCESSING"] } }),
    cleanupJobsCollection().countDocuments({ status: "FAILED" }),
    auditLogsCollection().countDocuments({ action: "upload.failed", createdAt: { $gte: dayAgo } }),
  ]);
  return {
    activePhotos,
    albums,
    storageBytes: storage[0]?.total ?? 0,
    expiringSoon,
    recentPhotos: await toPhotoDtos(recent),
    activity,
    cleanup: {
      lastRunAt: lastRun?.startedAt.toISOString() ?? null,
      lastRunOk: lastRun ? lastRun.error === null : null,
      lastRunProcessed: lastRun?.processed ?? 0,
      pendingJobs,
      failedJobs,
    },
    failedUploads24h: failedUploads,
  };
}

export type DashboardData = Awaited<ReturnType<typeof getDashboard>>;
