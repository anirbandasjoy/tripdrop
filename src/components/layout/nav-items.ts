import { Clock3, FolderHeart, Home, Images, Settings, Upload, Users, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  match: (pathname: string, search: URLSearchParams) => boolean;
}

const startsWith = (prefix: string) => (pathname: string) => pathname === prefix || pathname.startsWith(`${prefix}/`);

export const NAV = {
  dashboard: { href: "/dashboard", label: "Home", icon: Home, match: startsWith("/dashboard") },
  gallery: {
    href: "/gallery",
    label: "Gallery",
    icon: Images,
    match: (pathname: string, search: URLSearchParams) =>
      startsWith("/gallery")(pathname) && search.get("expiry") !== "soon",
  },
  upload: { href: "/upload", label: "Upload", icon: Upload, match: startsWith("/upload") },
  albums: { href: "/albums", label: "Albums", icon: FolderHeart, match: startsWith("/albums") },
  expiring: {
    href: "/gallery?expiry=soon",
    label: "Expiring soon",
    icon: Clock3,
    match: (pathname: string, search: URLSearchParams) =>
      startsWith("/gallery")(pathname) && search.get("expiry") === "soon",
  },
  people: { href: "/users", label: "People", icon: Users, match: startsWith("/users") },
  settings: { href: "/settings", label: "Settings", icon: Settings, match: startsWith("/settings") },
} satisfies Record<string, NavItem>;

export const SIDEBAR_ITEMS: NavItem[] = [
  NAV.dashboard,
  NAV.gallery,
  NAV.albums,
  NAV.upload,
  NAV.expiring,
  NAV.settings,
];
/** Shown only to the super admin, before Settings. */
export const ADMIN_ITEMS: NavItem[] = [NAV.people];
export const BOTTOM_ITEMS: NavItem[] = [NAV.dashboard, NAV.gallery, NAV.upload, NAV.albums, NAV.settings];
