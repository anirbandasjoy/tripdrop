"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth/client";

const schema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z.string().min(12, "Use at least 12 characters").max(128),
    confirmPassword: z.string(),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });
type Values = z.infer<typeof schema>;

const FIELDS = [
  { name: "currentPassword", label: "Current password", autoComplete: "current-password" },
  { name: "newPassword", label: "New password", autoComplete: "new-password" },
  { name: "confirmPassword", label: "Confirm new password", autoComplete: "new-password" },
] as const;

/** Changing the password also signs out every other session. */
export function ChangePasswordForm() {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  const { errors, isSubmitting } = form.formState;
  const onSubmit = form.handleSubmit(async (values) => {
    const { error } = await authClient.changePassword({
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
      revokeOtherSessions: true,
    });
    if (error) {
      toast.error(
        error.status === 429 ? "Too many attempts. Try again shortly." : "Your current password is incorrect.",
      );
      return;
    }
    form.reset();
    toast.success("Password changed. Other devices have been signed out.");
  });
  return (
    <form onSubmit={onSubmit} noValidate className="grid max-w-md gap-3">
      {FIELDS.map((field) => (
        <div key={field.name} className="space-y-1.5">
          <Label htmlFor={field.name}>{field.label}</Label>
          <Input
            id={field.name}
            type="password"
            autoComplete={field.autoComplete}
            className="h-11"
            aria-invalid={Boolean(errors[field.name])}
            {...form.register(field.name)}
          />
          {errors[field.name] && <p className="text-destructive text-xs">{errors[field.name]?.message}</p>}
        </div>
      ))}
      <Button type="submit" disabled={isSubmitting} className="justify-self-start">
        {isSubmitting && <Loader2 className="animate-spin" aria-hidden="true" />}
        Update password
      </Button>
    </form>
  );
}
