import { getDb } from "@/db/client";
import type { AlbumDoc, AuditLogDoc, CleanupJobDoc, CleanupRunDoc, PhotoDoc } from "@/db/types";

export const COLLECTIONS = {
  photos: "photos",
  albums: "albums",
  cleanupJobs: "cleanup_jobs",
  cleanupRuns: "cleanup_runs",
  auditLogs: "audit_logs",
} as const;

export const photosCollection = () => getDb().collection<PhotoDoc>(COLLECTIONS.photos);
export const albumsCollection = () => getDb().collection<AlbumDoc>(COLLECTIONS.albums);
export const cleanupJobsCollection = () => getDb().collection<CleanupJobDoc>(COLLECTIONS.cleanupJobs);
export const cleanupRunsCollection = () => getDb().collection<CleanupRunDoc>(COLLECTIONS.cleanupRuns);
export const auditLogsCollection = () => getDb().collection<AuditLogDoc>(COLLECTIONS.auditLogs);
