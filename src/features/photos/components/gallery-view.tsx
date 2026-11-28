"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { DeletePhotosDialog } from "@/features/photos/components/delete-photos-dialog";
import { GalleryResults } from "@/features/photos/components/gallery-results";
import { GalleryToolbar } from "@/features/photos/components/gallery-toolbar";
import { PhotoTilesSkeleton } from "@/components/skeletons/photo-skeletons";
import { SelectionBar } from "@/features/photos/components/selection-bar";
import { useGalleryData } from "@/features/photos/hooks/use-gallery-data";
import { useGalleryFilters } from "@/features/photos/hooks/use-gallery-filters";
import { usePhotoActions } from "@/features/photos/hooks/use-photo-actions";
import { useSelection } from "@/features/photos/hooks/use-selection";
import type { SelectionInput } from "@/features/photos/schemas/gallery-query";

const Lightbox = dynamic(() => import("@/features/photos/components/lightbox/lightbox"), { ssr: false });

export function GalleryView({ albumId, uploadHref = "/upload" }: { albumId?: string; uploadHref?: string }) {
  const { filter, layout, openPhotoId, setParams } = useGalleryFilters(albumId);
  const closePhoto = useCallback(() => setParams({ photo: null }), [setParams]);
  const { query, total, loadMore, sentinel, openPhoto } = useGalleryData(filter, openPhotoId, closePhoto);
  const selection = useSelection(total ?? 0);
  const actions = usePhotoActions();
  const [pendingDelete, setPendingDelete] = useState<SelectionInput | null>(null);
  const { clear } = selection;
  useEffect(() => clear(), [filter, clear]);

  const confirmDelete = () => {
    if (!pendingDelete) return;
    actions.remove.mutate(pendingDelete, {
      onSuccess: () => {
        setPendingDelete(null);
        selection.clear();
        if (openPhotoId) setParams({ photo: null });
      },
    });
  };
  const selectionRequest = () => selection.toRequest(filter);
  const filtered = Boolean(
    filter.q || filter.from || filter.to || filter.expiry !== "all" || (!albumId && filter.albumId),
  );

  return (
    <>
      <GalleryToolbar filter={filter} layout={layout} lockedAlbum={Boolean(albumId)} onChange={setParams} />
      {total !== null && total > 0 && !(filter.sort === "newest" || filter.sort === "oldest") && (
        <p className="text-muted-foreground mb-3 text-sm" aria-live="polite">
          {total.toLocaleString()} photo{total === 1 ? "" : "s"}
        </p>
      )}
      <GalleryResults
        query={query}
        masonry={layout === "masonry"}
        grouped={filter.sort === "newest" || filter.sort === "oldest"}
        selection={selection}
        emptyProps={{
          filtered,
          inAlbum: Boolean(albumId),
          uploadHref,
          onClearFilters: () => setParams({ q: null, from: null, to: null, expiry: null, albumId: null }),
        }}
        onOpen={(id) => setParams({ photo: id }, "push")}
      />
      <div ref={sentinel} aria-hidden="true" className="h-px" />
      {query.isFetchingNextPage && (
        <div className="mt-2">
          <PhotoTilesSkeleton count={6} />
        </div>
      )}
      <SelectionBar
        selection={selection}
        total={total}
        zipPending={actions.zipPending}
        onDownload={() => {
          const request = selectionRequest();
          if (request) void actions.downloadZip(request);
        }}
        onDelete={() => setPendingDelete(selectionRequest())}
      />
      {openPhoto && (
        <Lightbox
          photos={query.photos}
          photo={openPhoto}
          onNavigate={(id) => setParams({ photo: id })}
          onClose={() => setParams({ photo: null })}
          onNearEnd={loadMore}
          onDelete={(photo) => setPendingDelete({ ids: [photo.id] })}
        />
      )}
      <DeletePhotosDialog
        pending={pendingDelete}
        selectedCount={selection.count}
        busy={actions.remove.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </>
  );
}
