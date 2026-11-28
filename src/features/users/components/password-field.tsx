"use client";

import { Copy, Eye, EyeOff, Wand2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";

/** Readable 16-character password from the Web Crypto RNG. */
export function generatePassword(length = 16) {
  const bytes = crypto.getRandomValues(new Uint32Array(length));
  return Array.from(bytes, (value) => ALPHABET[value % ALPHABET.length]).join("");
}

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export function PasswordField({ id, label, value, onChange, error }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(value);
    toast.success("Password copied");
  };
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex gap-1.5">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete="new-password"
          aria-invalid={Boolean(error)}
          className="h-11 flex-1 font-mono text-base md:text-sm"
        />
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          className="h-11"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          className="h-11"
          onClick={copy}
          disabled={!value}
          aria-label="Copy password"
        >
          <Copy aria-hidden="true" />
        </Button>
      </div>
      <div className="flex items-center justify-between">
        <p className={error ? "text-destructive text-xs" : "text-muted-foreground text-xs"}>
          {error ?? "At least 12 characters."}
        </p>
        <Button
          type="button"
          variant="link"
          size="sm"
          className="h-auto px-0"
          onClick={() => {
            onChange(generatePassword());
            setVisible(true);
          }}
        >
          <Wand2 aria-hidden="true" /> Generate
        </Button>
      </div>
    </div>
  );
}
