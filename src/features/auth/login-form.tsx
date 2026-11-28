"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasskeySignIn } from "@/features/auth/passkey-sign-in";
import { TwoFactorStep } from "@/features/auth/two-factor-step";
import { authClient } from "@/lib/auth/client";

const schema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

type Values = z.infer<typeof schema>;

export function LoginForm({ sessionExpired, banned }: { sessionExpired: boolean; banned?: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(
    banned
      ? "Your account has been suspended. Contact the trip organiser."
      : sessionExpired
        ? "Your session has expired. Please sign in again."
        : null,
  );
  const [needsTwoFactor, setNeedsTwoFactor] = useState(false);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" } });
  const { errors, isSubmitting } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    setError(null);
    const { data, error: signInError } = await authClient.signIn.email(values);
    if (signInError) {
      setError(
        signInError.status === 429
          ? "Too many attempts. Please wait a minute and try again."
          : signInError.status === 403
            ? (signInError.message ?? "Your account has been suspended.")
            : "Incorrect email or password.",
      );
      return;
    }
    if (data && "twoFactorRedirect" in data && data.twoFactorRedirect) {
      setNeedsTwoFactor(true);
      return;
    }
    router.replace("/dashboard");
    router.refresh();
  });

  if (needsTwoFactor) return <TwoFactorStep onBack={() => setNeedsTwoFactor(false)} />;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="username webauthn"
          inputMode="email"
          className="h-11"
          aria-invalid={Boolean(errors.email)}
          {...form.register("email")}
        />
        {errors.email && <p className="text-destructive text-xs">{errors.email.message}</p>}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          className="h-11"
          aria-invalid={Boolean(errors.password)}
          {...form.register("password")}
        />
        {errors.password && <p className="text-destructive text-xs">{errors.password.message}</p>}
      </div>
      {error && (
        <p role="alert" className="bg-destructive/10 text-destructive rounded-lg px-3 py-2 text-sm">
          {error}
        </p>
      )}
      <Button type="submit" className="h-11 w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="animate-spin" aria-hidden="true" />}
        Sign in
      </Button>
      <PasskeySignIn onError={setError} />
    </form>
  );
}
