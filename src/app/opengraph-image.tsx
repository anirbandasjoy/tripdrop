import { ImageResponse } from "next/og";
import { APP_NAME, APP_TAGLINE } from "@/config/app";

export const alt = `${APP_NAME} — ${APP_TAGLINE} Private photo sharing for trips and group events.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const TILE_COLORS = ["#6366f1", "#22c55e", "#f97316", "#0ea5e9", "#e11d48", "#a855f7", "#eab308", "#14b8a6", "#f43f5e"];

/** Link preview (WhatsApp, Messenger, Slack, X…): brand, promise, and a photo-grid motif. */
export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{ width: "100%", height: "100%", display: "flex", background: "#14131a", color: "#fafafc", padding: 72 }}
    >
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 640 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="72" height="72" viewBox="0 0 32 32">
            <rect width="32" height="32" rx="9" fill="#4f46e5" />
            <path
              d="M16 6.5c-3.9 0-7 3-7 6.9 0 4.9 5.3 10.2 6.4 11.3.3.3.9.3 1.2 0 1.1-1.1 6.4-6.4 6.4-11.3 0-3.9-3.1-6.9-7-6.9Z"
              fill="#fafafc"
            />
            <path
              d="m11.8 15.6 2.6-2.7 1.9 1.9 1.4-1.3 2.5 2.1"
              fill="none"
              stroke="#4f46e5"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span style={{ fontSize: 44, fontWeight: 700, letterSpacing: -1 }}>{APP_NAME}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <span style={{ fontSize: 72, fontWeight: 800, letterSpacing: -2, lineHeight: 1.05 }}>{APP_TAGLINE}</span>
          <span style={{ fontSize: 30, color: "#b4b2c4", lineHeight: 1.4 }}>
            Private trip photos in full quality, shared with your group and gone after a week.
          </span>
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          {["Original quality", "Photos & videos", "7-day auto-delete"].map((label) => (
            <span
              key={label}
              style={{
                display: "flex",
                fontSize: 21,
                padding: "10px 18px",
                borderRadius: 999,
                background: "#25233a",
                color: "#c7c5ff",
                whiteSpace: "nowrap",
              }}
            >
              {label}
            </span>
          ))}
        </div>
      </div>
      <div
        style={{ display: "flex", flexWrap: "wrap", width: 420, marginLeft: "auto", gap: 12, alignContent: "center" }}
      >
        {TILE_COLORS.map((color, index) => (
          <div
            key={index}
            style={{ width: 132, height: 132, borderRadius: 20, background: color, opacity: index === 4 ? 1 : 0.85 }}
          />
        ))}
      </div>
    </div>,
    size,
  );
}
