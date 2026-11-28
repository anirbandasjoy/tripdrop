"use client";

import { FolderHeart, FolderPlus, Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { useDebouncedValue } from "@/components/shared/use-debounced-value";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { AlbumCard } from "@/features/albums/components/album-card";
import { AlbumFormDialog } from "@/features/albums/components/album-form-dialog";
import { useAlbums } from "@/features/albums/hooks/use-albums";
import { errorMessage } from "@/lib/http/api-client";

const GRID = "grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6";

export function AlbumsView() {
  const router = useRouter();
  const params = useSearchParams();
  const [search, setSearch] = useState("");
  const query = useAlbums(useDebouncedValue(search.trim(), 300));
  const [creating, setCreating] = useState(params.get("new") === "1");

  return (
    <>
      <PageHeader
        title="Albums"
        description="Organise photos by trip or event."
        actions={
          <Button onClick={() => setCreating(true)}>
            <FolderPlus aria-hidden="true" />
            New album
          </Button>
        }
      />
      <div className="relative mb-5 max-w-md">
        <Search
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search albums"
          aria-label="Search albums"
          className="h-10 pl-9"
        />
      </div>
      {query.isPending ? (
        <div className={GRID}>
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton key={index} className="aspect-[4/3] rounded-xl" />
          ))}
        </div>
      ) : query.isError ? (
        <EmptyState
          icon={FolderHeart}
          title="Albums could not be loaded"
          description={errorMessage(query.error)}
          action={<Button onClick={() => query.refetch()}>Try again</Button>}
        />
      ) : query.data.length === 0 ? (
        <EmptyState
          icon={FolderHeart}
          title={search ? "No albums match your search" : "No albums yet"}
          description={
            search
              ? "Try another name."
              : "Create an album for your next trip, like “Weekend Trip” or “University Picnic”."
          }
          action={
            !search && (
              <Button onClick={() => setCreating(true)}>
                <FolderPlus aria-hidden="true" />
                Create album
              </Button>
            )
          }
        />
      ) : (
        <ul className={GRID}>
          {query.data.map((album) => (
            <li key={album.id}>
              <AlbumCard album={album} />
            </li>
          ))}
        </ul>
      )}
      <AlbumFormDialog
        open={creating}
        onOpenChange={setCreating}
        onSaved={(album) => router.push(`/albums/${album.id}`)}
      />
    </>
  );
}
