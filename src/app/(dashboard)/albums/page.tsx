import type { Metadata } from "next";
import { AlbumsView } from "@/features/albums/components/albums-view";
import { requireUserPage } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Albums" };

export default async function AlbumsPage() {
  await requireUserPage();
  return <AlbumsView />;
}
