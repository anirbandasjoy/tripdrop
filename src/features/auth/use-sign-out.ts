"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { clearDeviceData } from "@/features/auth/clear-device-data";
import { authClient } from "@/lib/auth/client";
import { markSigningOut } from "@/lib/http/api-client";
import { abortAllUploads } from "@/features/uploads/lib/upload-request";
import { useUploadStore } from "@/features/uploads/store/upload-store";

/** Signs out and wipes every piece of sensitive client state (queries, upload queue, previews). */
export function useSignOut() {
  const queryClient = useQueryClient();
  const [pending, setPending] = useState(false);
  const signOut = useCallback(async () => {
    setPending(true);
    markSigningOut();
    abortAllUploads();
    useUploadStore.getState().reset();
    queryClient.cancelQueries();
    queryClient.clear();
    const { error } = await authClient.signOut();
    setPending(false);
    if (error) {
      toast.error("Could not sign out. Please try again.");
      return;
    }
    await clearDeviceData();
    // Full page load: guarantees no private data or in-memory state survives the session.
    window.location.replace("/login");
  }, [queryClient]);
  return { signOut, pending };
}
