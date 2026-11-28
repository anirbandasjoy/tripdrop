"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useAlbumMutations } from "@/features/albums/hooks/use-albums";
import type { AlbumDto } from "@/features/albums/types/album-dto";
import { errorMessage } from "@/lib/http/api-client";

const schema = z.object({
  name: z.string().trim().min(1, "Album name is required").max(80, "Keep album names under 80 characters"),
  description: z.string().trim().max(500, "Keep descriptions under 500 characters"),
});
type Values = z.infer<typeof schema>;

interface Options {
  open: boolean;
  album?: AlbumDto;
  onSaved?: (album: AlbumDto) => void;
  onClose: () => void;
}

/** Form state + submit for creating or editing an album. */
export function useAlbumForm({ open, album, onSaved, onClose }: Options) {
  const { create, update } = useAlbumMutations();
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", description: "" } });
  const initialName = album?.name ?? "";
  const initialDescription = album?.description ?? "";
  useEffect(() => {
    if (open) form.reset({ name: initialName, description: initialDescription });
  }, [open, initialName, initialDescription, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const body = { name: values.name, description: values.description || null };
      const saved = album ? await update.mutateAsync({ id: album.id, ...body }) : await create.mutateAsync(body);
      toast.success(album ? "Album updated" : `Album “${saved.name}” created`);
      onSaved?.(saved);
      onClose();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  });
  return { form, onSubmit };
}
