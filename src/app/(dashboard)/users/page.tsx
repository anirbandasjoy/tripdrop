import type { Metadata } from "next";
import { UsersView } from "@/features/users/components/users-view";
import { requireSuperAdminPage } from "@/lib/auth/session";

export const metadata: Metadata = { title: "People" };

export default async function UsersPage() {
  await requireSuperAdminPage();
  return <UsersView />;
}
