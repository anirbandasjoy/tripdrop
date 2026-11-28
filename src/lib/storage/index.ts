import "server-only";
import { getEnv } from "@/env";
import { createCloudinaryProvider } from "@/lib/storage/cloudinary-provider";
import { createLocalProvider } from "@/lib/storage/local-provider";
import type { StorageProvider, StorageProviderName } from "@/lib/storage/types";

const providers = new Map<StorageProviderName, StorageProvider>();

/** Returns the provider that owns an asset (or the configured default for new uploads). */
export function getStorage(name: StorageProviderName = getEnv().STORAGE_DRIVER): StorageProvider {
  const existing = providers.get(name);
  if (existing) return existing;
  const provider = name === "cloudinary" ? createCloudinaryProvider() : createLocalProvider();
  providers.set(name, provider);
  return provider;
}

export type { StorageProvider, StorageRef, StoredAsset } from "@/lib/storage/types";
export { StorageError } from "@/lib/storage/types";
