export const PHOTO_STATUSES = ["PENDING", "ACTIVE", "FAILED", "DELETING", "DELETION_FAILED", "DELETED"] as const;
export type PhotoStatus = (typeof PHOTO_STATUSES)[number];

export interface PhotoDoc {
  _id: string;
  albumId: string | null;
  uploadedBy: string;
  storageProvider: "cloudinary" | "local";
  storageAssetId: string | null;
  storagePublicId: string;
  resourceType: string;
  deliveryType: string;
  originalFilename: string;
  mimeType: string;
  format: string;
  width: number;
  height: number;
  /** Videos only. */
  durationSec?: number | null;
  sizeBytes: number;
  checksum: string | null;
  status: PhotoStatus;
  failureReason?: string | null;
  deletionToken?: string;
  uploadedAt: Date | null;
  expiresAt: Date | null;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AlbumDoc {
  _id: string;
  name: string;
  nameLower: string;
  description: string | null;
  coverPhotoId: string | null;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export type CleanupJobStatus = "PENDING" | "PROCESSING" | "DONE" | "FAILED";

export interface CleanupJobDoc {
  _id: string;
  photoId: string;
  reason: "EXPIRED" | "USER_DELETED" | "UPLOAD_FAILED";
  storageProvider: "cloudinary" | "local";
  storagePublicId: string;
  resourceType: string;
  deliveryType: string;
  status: CleanupJobStatus;
  attempts: number;
  nextAttemptAt: Date;
  lockedUntil: Date | null;
  lastError: string | null;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CleanupRunDoc {
  _id: string;
  startedAt: Date;
  finishedAt: Date | null;
  expiredQueued: number;
  processed: number;
  failed: number;
  reconciled: number;
  error: string | null;
}

export interface AuditLogDoc {
  _id: string;
  action: string;
  actorId: string | null;
  targetType: string | null;
  targetId: string | null;
  meta: Record<string, string | number | boolean> | null;
  createdAt: Date;
}
