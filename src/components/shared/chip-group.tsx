"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ChipOption {
  value: string;
  label: string;
}

interface ChipGroupProps {
  label: string;
  value: string;
  options: ChipOption[];
  onChange: (value: string) => void;
}

/** Single-choice chips: thumb-friendly replacement for dropdowns inside drawers and sheets. */
export function ChipGroup({ label, value, options, onChange }: ChipGroupProps) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div role="radiogroup" aria-label={label} className="flex max-h-48 flex-wrap gap-2 overflow-y-auto">
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option.value)}
              className={cn(
                "inline-flex h-10 max-w-full items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors",
                selected ? "border-primary bg-accent text-accent-foreground font-medium" : "hover:bg-muted",
              )}
            >
              {selected && <Check className="size-3.5 shrink-0" aria-hidden="true" />}
              <span className="truncate">{option.label}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
