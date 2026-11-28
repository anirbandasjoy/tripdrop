import type { AlbumDoc } from "@/db/types";
import { activeCoverIds, albumStats, findAlbum, listAlbumDocs } from "@/features/albums/repositories/album-repository";
import type { AlbumDto } from "@/features/albums/types/album-dto";
import { AppError, notFound } from "@/lib/errors/app-error";

async function toDtos(albums: AlbumDoc[]): Promise<AlbumDto[]> {
  const ids = albums.map((album) => album._id);
  const [statsFor, covers] = await Promise.all([
    albumStats(ids),
    activeCoverIds(albums.flatMap((album) => (album.coverPhotoId ? [album.coverPhotoId] : []))),
  ]);
  return albums.map((album) => {
    const stats = statsFor(album._id);
    const cover = album.coverPhotoId && covers.has(album.coverPhotoId) ? album.coverPhotoId : stats.latestPhotoId;
    return {
      id: album._id,
      name: album.name,
      description: album.description,
      coverPhotoId: cover,
      createdBy: album.createdBy,
      photoCount: stats.photoCount,
      sizeBytes: stats.sizeBytes,
      lastUploadAt: stats.lastUploadAt?.toISOString() ?? null,
      createdAt: album.createdAt.toISOString(),
      updatedAt: album.updatedAt.toISOString(),
    };
  });
}

export async function listAlbums(search?: string) {
  return toDtos(await listAlbumDocs(search));
}

export async function getAlbum(id: string) {
  const album = await findAlbum(id);
  if (!album) throw notFound("Album");
  const [dto] = await toDtos([album]);
  return dto;
}

export async function assertAlbumExists(id: string) {
  if (!(await findAlbum(id))) throw new AppError("VALIDATION_FAILED", "The selected album no longer exists");
}
