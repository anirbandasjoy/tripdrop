"use client";

import { ImagePlus, SearchX, WifiOff } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/http/api-client";

export function GalleryError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <EmptyState
      icon={WifiOff}
      title="Photos could not be loaded"
      description={errorMessage(error)}
      action={<Button onClick={onRetry}>Try again</Button>}
    />
  );
}

interface GalleryEmptyProps {
  filtered: boolean;
  inAlbum: boolean;
  uploadHref: string;
  onClearFilters: () => void;
}

export function GalleryEmpty({ filtered, inAlbum, uploadHref, onClearFilters }: GalleryEmptyProps) {
  if (filtered) {
    return (
      <EmptyState
        icon={SearchX}
        title="No matching photos"
        description="Try a different search or clear your filters."
        action={
          <Button variant="outline" onClick={onClearFilters}>
            Clear filters
          </Button>
        }
      />
    );
  }
  return (
    <EmptyState
      icon={ImagePlus}
      title={inAlbum ? "Your album is empty" : "No photos uploaded yet"}
      description="Uploaded photos appear here and stay available for 7 days."
      action={
        <Button asChild>
          <Link href={uploadHref}>Upload photos</Link>
        </Button>
      }
    />
  );
}
