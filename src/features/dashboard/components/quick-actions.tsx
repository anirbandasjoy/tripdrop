import { Clock3, FolderPlus, Images, Upload } from "lucide-react";
import Link from "next/link";

const ACTIONS = [
  { href: "/upload", label: "Upload photos", icon: Upload, primary: true },
  { href: "/albums?new=1", label: "Create album", icon: FolderPlus },
  { href: "/gallery", label: "Open gallery", icon: Images },
  { href: "/gallery?expiry=soon", label: "Expiring photos", icon: Clock3 },
];

export function QuickActions() {
  return (
    <nav aria-label="Quick actions" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {ACTIONS.map((action) => (
        <Link
          key={action.href}
          href={action.href}
          className={
            action.primary
              ? "bg-primary text-primary-foreground hover:bg-primary/90 flex h-12 items-center justify-center gap-2 rounded-xl px-3 text-sm font-medium"
              : "bg-card hover:bg-muted flex h-12 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-medium"
          }
        >
          <action.icon className="size-4" aria-hidden="true" />
          {action.label}
        </Link>
      ))}
    </nav>
  );
}
