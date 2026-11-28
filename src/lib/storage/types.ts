import type { Readable } from "node:stream";

export type StorageProviderName = "cloudinary" | "local";

export interface StorageRef {
  storagePublicId: string;
  resourceType: string;
  deliveryType: string;
  format: string;
}

export interface StoredAsset {
  assetId: string | null;
  publicId: string;
  resourceType: string;
  deliveryType: string;
  width: number;
  height: number;
  bytes: number;
}

export interface MediaStream {
  body: ReadableStream<Uint8Array>;
  contentType: string | null;
  contentLength: number | null;
}

/** Storage boundary. Originals are stored and returned byte-for-byte; previews may be transformed. */
export interface StorageProvider {
  readonly name: StorageProviderName;
  uploadOriginal(input: { publicId: string; folder: string; body: Readable }): Promise<StoredAsset>;
  openOriginal(ref: StorageRef, signal?: AbortSignal): Promise<MediaStream>;
  openPreview(ref: StorageRef, width: number, accept: string | null, signal?: AbortSignal): Promise<MediaStream>;
  /** Idempotent: deleting a missing asset succeeds. Also removes derived assets and invalidates CDN caches. */
  deleteAsset(ref: Omit<StorageRef, "format">): Promise<void>;
}

export class StorageError extends Error {
  constructor(
    message: string,
    readonly retryable: boolean,
  ) {
    super(message);
    this.name = "StorageError";
  }
}
