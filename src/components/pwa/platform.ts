export type InstallPlatform = "ios-safari" | "ios-other" | "in-app" | "android" | "other";

/** Best-effort browser detection to show the right install instructions. */
export function detectInstallPlatform(ua: string, maxTouchPoints: number): InstallPlatform {
  if (/FBAN|FBAV|Instagram|Line\/|Twitter|Messenger|WhatsApp|; wv\)/i.test(ua)) return "in-app";
  const ios = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && maxTouchPoints > 1);
  if (ios) return /CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(ua) ? "ios-other" : "ios-safari";
  if (/Android/i.test(ua)) return "android";
  return "other";
}
