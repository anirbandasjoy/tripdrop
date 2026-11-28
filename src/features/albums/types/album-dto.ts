export interface AlbumDto {
  id: string;
  name: string;
  description: string | null;
  coverPhotoId: string | null;
  createdBy: string;
  photoCount: number;
  sizeBytes: number;
  lastUploadAt: string | null;
  createdAt: string;
  updatedAt: string;
}
