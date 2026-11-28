"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { EXPIRY_FILTERS, SORT_OPTIONS } from "@/features/photos/schemas/gallery-query";
import type { ClientFilter } from "@/features/photos/lib/photo-api";

export type GalleryLayout = "grid" | "masonry";

const pick = <T extends string>(value: string | null, allowed: readonly T[], fallback: T): T =>
  allowed.find((option) => option === value) ?? fallback;

/** Gallery filters live in the URL so they survive reloads and can be shared between tabs. */
export function useGalleryFilters(lockedAlbumId?: string) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const filter = useMemo<ClientFilter>(
    () => ({
      q: params.get("q") ?? undefined,
      albumId: lockedAlbumId ?? params.get("albumId") ?? undefined,
      from: params.get("from") ?? undefined,
      to: params.get("to") ?? undefined,
      expiry: pick(params.get("expiry"), EXPIRY_FILTERS, "all"),
      sort: pick(params.get("sort"), SORT_OPTIONS, "newest"),
      mine: params.get("mine") === "1" ? "1" : undefined,
    }),
    [params, lockedAlbumId],
  );
  const layout = pick<GalleryLayout>(params.get("view"), ["grid", "masonry"], "grid");
  const openPhotoId = params.get("photo");

  const setParams = useCallback(
    (patch: Record<string, string | null | undefined>, mode: "replace" | "push" = "replace") => {
      const next = new URLSearchParams(params.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value === null || value === undefined || value === "" || value === "all") next.delete(key);
        else next.set(key, value);
      }
      const query = next.toString();
      router[mode](query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [params, pathname, router],
  );

  return { filter, layout, openPhotoId, setParams };
}
