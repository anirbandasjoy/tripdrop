import { SearchX } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <EmptyState
      icon={SearchX}
      title="Page not found"
      description="This page does not exist, or the photos it pointed to have expired."
      action={
        <Button asChild>
          <Link href="/">Go home</Link>
        </Button>
      }
      className="min-h-dvh"
    />
  );
}
