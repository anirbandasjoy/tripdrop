"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useIsClient } from "@/components/shared/use-client-state";
import { Button } from "@/components/ui/button";

const OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

export function AppearancePicker() {
  const { theme, setTheme } = useTheme();
  const mounted = useIsClient();
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Theme">
      {OPTIONS.map((option) => (
        <Button
          key={option.value}
          role="radio"
          aria-checked={mounted && theme === option.value}
          variant={mounted && theme === option.value ? "secondary" : "outline"}
          onClick={() => setTheme(option.value)}
        >
          <option.icon aria-hidden="true" />
          {option.label}
        </Button>
      ))}
    </div>
  );
}
