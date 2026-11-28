import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { GalleryView } from "@/features/photos/components/gallery-view";
import { requireUserPage } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Gallery" };

export default async function GalleryPage({ searchParams }: { searchParams: Promise<{ expiry?: string }> }) {
  await requireUserPage();
  const { expiry } = await searchParams;
  const expiring = expiry === "soon";
  return (
    <>
      <PageHeader
        title={expiring ? "Expiring soon" : "Gallery"}
        description={
          expiring ? (
            "Photos that will be deleted within the next 24 hours."
          ) : (
            <span className="hidden sm:inline">All active photos and videos. Tap to view, long-press to select.</span>
          )
        }
      />
      <GalleryView />
    </>
  );
}
