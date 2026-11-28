import { Clock3, FolderHeart, HardDrive, Images, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { DashboardData } from "@/features/dashboard/services/dashboard-service";
import { formatBytes } from "@/lib/utils/format";
import { cn } from "@/lib/utils";

interface Tile {
  label: string;
  value: string;
  icon: LucideIcon;
  href: string;
  warn?: boolean;
}

export function StatTiles({ data }: { data: DashboardData }) {
  const tiles: Tile[] = [
    { label: "Active photos", value: data.activePhotos.toLocaleString(), icon: Images, href: "/gallery" },
    { label: "Albums", value: data.albums.toLocaleString(), icon: FolderHeart, href: "/albums" },
    { label: "Original storage", value: formatBytes(data.storageBytes), icon: HardDrive, href: "/gallery?sort=size" },
    {
      label: "Expiring in 24 h",
      value: data.expiringSoon.toLocaleString(),
      icon: Clock3,
      href: "/gallery?expiry=soon",
      warn: data.expiringSoon > 0,
    },
  ];
  return (
    <section aria-label="Summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map((tile) => (
        <Link
          key={tile.label}
          href={tile.href}
          className="group bg-card hover:border-primary/40 rounded-xl border p-4 transition-colors"
        >
          <div className="text-muted-foreground flex items-center justify-between">
            <span className="text-xs font-medium sm:text-sm">{tile.label}</span>
            <tile.icon className={cn("size-4", tile.warn && "text-warning")} aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{tile.value}</p>
        </Link>
      ))}
    </section>
  );
}
