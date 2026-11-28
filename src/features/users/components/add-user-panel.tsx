"use client";

import { Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { TextField } from "@/components/shared/text-field";
import { ResponsivePanel } from "@/components/shared/responsive-panel";
import { Button } from "@/components/ui/button";
import { generatePassword, PasswordField } from "@/features/users/components/password-field";
import { useUserActions } from "@/features/users/hooks/use-users";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Super admin adds a member and shares the sign-in details with them. */
export function AddUserPanel({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { create } = useUserActions();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState(generatePassword);
  const [submitted, setSubmitted] = useState(false);
  const errors = {
    name: name.trim() ? undefined : "Enter a name",
    email: EMAIL.test(email.trim()) ? undefined : "Enter a valid email",
    password: password.length >= 12 ? undefined : "Use at least 12 characters",
  };
  const valid = !errors.name && !errors.email && !errors.password;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (!valid) return;
    create.mutate(
      { name: name.trim(), email: email.trim().toLowerCase(), password },
      {
        onSuccess: () => {
          setName("");
          setEmail("");
          setPassword(generatePassword());
          setSubmitted(false);
          onOpenChange(false);
        },
      },
    );
  };
  const show = (key: keyof typeof errors) => (submitted ? errors[key] : undefined);

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      title="Add member"
      description="Members can upload, view and download photos, and delete only their own uploads."
      onSubmit={submit}
      locked={create.isPending}
      className="space-y-4 py-4"
      footer={
        <>
          <Button type="submit" disabled={create.isPending}>
            {create.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
            Add member
          </Button>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
        </>
      }
    >
      <TextField
        id="member-name"
        label="Name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        autoComplete="off"
        error={show("name")}
      />
      <TextField
        id="member-email"
        label="Email"
        type="email"
        inputMode="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        autoComplete="off"
        error={show("email")}
      />
      <PasswordField
        id="member-password"
        label="Temporary password"
        value={password}
        onChange={setPassword}
        error={show("password")}
      />
      <p className="text-muted-foreground bg-muted/60 rounded-lg p-3 text-xs">
        Copy the password and share it privately. The member can change it and add a passkey in Settings.
      </p>
    </ResponsivePanel>
  );
}
