import { ImagePlus } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import type { PhotoDto } from "@/features/photos/types/photo-dto";

export function RecentPhotos({ photos }: { photos: PhotoDto[] }) {
  return (
    <section className="bg-card rounded-xl border p-4 sm:p-5" aria-labelledby="recent-title">
      <div className="flex items-center justify-between">
        <h2 id="recent-title" className="text-sm font-semibold">
          Recently uploaded
        </h2>
        {photos.length > 0 && (
          <Link href="/gallery" className="text-primary text-sm font-medium hover:underline">
            View all
          </Link>
        )}
      </div>
      {photos.length === 0 ? (
        <EmptyState
          icon={ImagePlus}
          title="No photos uploaded yet"
          description="Upload your first batch of trip photos. They stay available for 7 days."
          action={
            <Button asChild>
              <Link href="/upload">Upload photos</Link>
            </Button>
          }
          className="py-10"
        />
      ) : (
        <ul className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-8 lg:grid-cols-4 xl:grid-cols-8">
          {photos.map((photo) => (
            <li key={photo.id}>
              <Link
                href={`/gallery?photo=${photo.id}`}
                className="bg-muted block aspect-square overflow-hidden rounded-lg"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- authenticated preview proxy */}
                <img
                  src={`/api/photos/${photo.id}/preview?w=320`}
                  alt={photo.filename}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
