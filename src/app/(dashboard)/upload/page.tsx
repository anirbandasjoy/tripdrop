import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { UploadView } from "@/features/uploads/components/upload-view";
import { requireUserPage } from "@/lib/auth/session";
import { idSchema } from "@/lib/utils/ids";

export const metadata: Metadata = { title: "Upload" };

export default async function UploadPage({ searchParams }: { searchParams: Promise<{ albumId?: string }> }) {
  await requireUserPage();
  const parsedAlbum = idSchema.safeParse((await searchParams).albumId);
  return (
    <>
      <PageHeader title="Upload photos" description="Original quality, always." />
      <UploadView initialAlbumId={parsedAlbum.success ? parsedAlbum.data : null} />
    </>
  );
}
