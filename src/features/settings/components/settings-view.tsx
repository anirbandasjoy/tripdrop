"use client";

import { ChevronRight, LogOut, Users } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/features/auth/current-user";
import { useSignOut } from "@/features/auth/use-sign-out";
import { AppearancePicker } from "@/features/settings/components/appearance-picker";
import { ChangePasswordForm } from "@/features/settings/components/change-password-form";
import { InstallAppCard } from "@/features/settings/components/install-app-card";
import { PasskeysCard } from "@/features/settings/components/passkeys-card";
import { SessionsCard } from "@/features/settings/components/sessions-card";
import { SettingsSection } from "@/features/settings/components/settings-section";
import { TwoFactorCard } from "@/features/settings/components/two-factor-card";

interface SettingsViewProps {
  name: string;
  email: string;
  sessionId: string;
  twoFactorEnabled: boolean;
  retentionDays: number;
}

export function SettingsView({ name, email, sessionId, twoFactorEnabled, retentionDays }: SettingsViewProps) {
  const { signOut, pending } = useSignOut();
  const me = useCurrentUser();
  return (
    <div className="grid max-w-3xl gap-4">
      <SettingsSection
        title="Account"
        description={
          me.isSuperAdmin ? "Super admin · full access" : "Member · upload, view, download, delete your own photos"
        }
      >
        <p className="text-sm font-medium">{name}</p>
        <p className="text-muted-foreground text-sm">{email}</p>
        <p className="text-muted-foreground mt-3 text-sm">
          Photos are deleted automatically {retentionDays} days after upload.
        </p>
      </SettingsSection>
      {me.isSuperAdmin && (
        <Link
          href="/users"
          className="bg-card hover:bg-muted/50 flex items-center gap-3 rounded-2xl border p-4 lg:hidden"
        >
          <Users className="text-primary size-5" aria-hidden="true" />
          <span className="flex-1">
            <span className="block font-semibold">People</span>
            <span className="text-muted-foreground block text-sm">Add, ban or remove members</span>
          </span>
          <ChevronRight className="text-muted-foreground size-5" aria-hidden="true" />
        </Link>
      )}
      <SettingsSection title="Passkeys" description="Sign in with Face ID, fingerprint or your device screen lock.">
        <PasskeysCard />
      </SettingsSection>
      <SettingsSection title="Password">
        <ChangePasswordForm />
      </SettingsSection>
      <SettingsSection
        title="Two-factor authentication"
        description="Require a code from an authenticator app when signing in."
      >
        <TwoFactorCard enabled={twoFactorEnabled} />
      </SettingsSection>
      <SettingsSection title="Active sessions">
        <SessionsCard currentSessionId={sessionId} />
      </SettingsSection>
      <SettingsSection title="Appearance">
        <AppearancePicker />
      </SettingsSection>
      <SettingsSection title="Install the app">
        <InstallAppCard />
      </SettingsSection>
      <Button variant="outline" className="h-11 justify-self-start" onClick={signOut} disabled={pending}>
        <LogOut aria-hidden="true" />
        Log out
      </Button>
    </div>
  );
}
