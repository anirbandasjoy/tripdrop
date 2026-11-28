import { redirect } from "next/navigation";
import { getOptionalUser } from "@/lib/auth/session";

export default async function HomePage() {
  const admin = await getOptionalUser();
  redirect(admin ? "/dashboard" : "/login");
}
