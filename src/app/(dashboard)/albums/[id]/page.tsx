import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AlbumDetailView } from "@/features/albums/components/album-detail-view";
import { getAlbum } from "@/features/albums/services/album-service";
import { requireUserPage } from "@/lib/auth/session";
import { AppError } from "@/lib/errors/app-error";
import { idSchema } from "@/lib/utils/ids";

export const metadata: Metadata = { title: "Album" };

export default async function AlbumPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUserPage();
  const parsed = idSchema.safeParse((await params).id);
  if (!parsed.success) notFound();
  const album = await getAlbum(parsed.data).catch((error: unknown) => {
    if (error instanceof AppError && error.code === "NOT_FOUND") return null;
    throw error;
  });
  if (!album) notFound();
  return <AlbumDetailView initialAlbum={album} />;
}
