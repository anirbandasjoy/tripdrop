import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";
import { APP_NAME, APP_TAGLINE } from "@/config/app";
import { InstallGate } from "@/components/pwa/install-gate";
import { INSTALL_GATE_SCRIPT } from "@/components/pwa/install-gate-script";
import { AppProviders } from "@/providers/app-providers";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const DESCRIPTION =
  "Private trip photos in original quality. Shared with your group, deleted automatically after 7 days.";

/** Absolute URLs for link previews come from the configured public origin. */
export async function generateMetadata(): Promise<Metadata> {
  const origin = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  return {
    metadataBase: new URL(origin),
    title: { default: `${APP_NAME} — ${APP_TAGLINE}`, template: `%s · ${APP_NAME}` },
    description: DESCRIPTION,
    applicationName: APP_NAME,
    robots: { index: false, follow: false },
    appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: "default" },
    formatDetection: { telephone: false },
    openGraph: {
      type: "website",
      siteName: APP_NAME,
      title: `${APP_NAME} — ${APP_TAGLINE}`,
      description: DESCRIPTION,
      url: "/",
    },
    twitter: { card: "summary_large_image", title: `${APP_NAME} — ${APP_TAGLINE}`, description: DESCRIPTION },
    icons: {
      icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafc" },
    { media: "(prefers-color-scheme: dark)", color: "#18181d" },
  ],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: INSTALL_GATE_SCRIPT }} />
      </head>
      <body className="bg-background text-foreground min-h-full">
        <AppProviders nonce={nonce}>
          <div id="app-root">{children}</div>
          <InstallGate />
        </AppProviders>
      </body>
    </html>
  );
}
