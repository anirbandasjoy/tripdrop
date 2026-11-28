import { FolderHeart } from "lucide-react";
import Link from "next/link";
import type { AlbumDto } from "@/features/albums/types/album-dto";
import { formatBytes, formatDate } from "@/lib/utils/format";

export function AlbumCard({ album }: { album: AlbumDto }) {
  return (
    <Link href={`/albums/${album.id}`} className="group block rounded-xl focus-visible:outline-2">
      <div className="bg-muted aspect-[4/3] overflow-hidden rounded-xl">
        {album.coverPhotoId ? (
          // eslint-disable-next-line @next/next/no-img-element -- authenticated preview proxy
          <img
            src={`/api/photos/${album.coverPhotoId}/preview?w=640`}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="text-muted-foreground flex size-full items-center justify-center">
            <FolderHeart className="size-8" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="mt-2 px-0.5">
        <p className="truncate text-sm font-medium">{album.name}</p>
        <p className="text-muted-foreground text-xs">
          {album.photoCount} photo{album.photoCount === 1 ? "" : "s"} · {formatBytes(album.sizeBytes)}
          {album.lastUploadAt ? ` · ${formatDate(album.lastUploadAt)}` : ""}
        </p>
      </div>
    </Link>
  );
}
