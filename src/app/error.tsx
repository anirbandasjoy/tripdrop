"use client";

import { AlertTriangle } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <EmptyState
      icon={AlertTriangle}
      title="Something went wrong"
      description="An unexpected error occurred. Your photos are safe — please try again."
      action={<Button onClick={reset}>Try again</Button>}
      className="min-h-dvh"
    />
  );
}
