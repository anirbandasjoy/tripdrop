"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { UploadLimits } from "@/features/uploads/lib/validate-files";

export interface UploadConfig extends UploadLimits {
  concurrency: number;
  /** True when files go straight from the browser to Cloudinary. */
  directUpload: boolean;
}

const UploadConfigContext = createContext<UploadConfig | null>(null);

/** Server-validated upload limits made available to every upload entry point. */
export function UploadConfigProvider({ value, children }: { value: UploadConfig; children: ReactNode }) {
  return <UploadConfigContext.Provider value={value}>{children}</UploadConfigContext.Provider>;
}

export function useUploadConfig() {
  const config = useContext(UploadConfigContext);
  if (!config) throw new Error("useUploadConfig must be used inside UploadConfigProvider");
  return config;
}
