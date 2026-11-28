const MAX_FILENAME_LENGTH = 180;
const UNSAFE_CHARACTERS = /[\u0000-\u001f\u007f<>:"/\\|?*]/g;
const RESERVED_WINDOWS_NAMES = /^(con|prn|aux|nul|com\d|lpt\d)$/i;

/** Produces a filename that is safe for Content-Disposition headers and ZIP entries. */
export function sanitizeFilename(input: string, fallback = "photo") {
  const base = input.split(/[\\/]/).pop() ?? "";
  let cleaned = base.normalize("NFC").replace(UNSAFE_CHARACTERS, "_").replace(/\s+/g, " ").trim();
  cleaned = cleaned.replace(/^\.+/, "").replace(/\.+$/, "");
  if (!cleaned) cleaned = fallback;
  const dot = cleaned.lastIndexOf(".");
  const stem = dot > 0 ? cleaned.slice(0, dot) : cleaned;
  const extension = dot > 0 ? cleaned.slice(dot) : "";
  const safeStem = RESERVED_WINDOWS_NAMES.test(stem) ? `${stem}_` : stem;
  return `${safeStem.slice(0, MAX_FILENAME_LENGTH - extension.length)}${extension}`;
}

/** Ensures every name in a set is unique: "a.jpg", "a (1).jpg", "a (2).jpg". */
export function createUniqueNamer() {
  const used = new Set<string>();
  return (name: string) => {
    const dot = name.lastIndexOf(".");
    const stem = dot > 0 ? name.slice(0, dot) : name;
    const extension = dot > 0 ? name.slice(dot) : "";
    let candidate = name;
    for (let index = 1; used.has(candidate.toLowerCase()); index += 1) {
      candidate = `${stem} (${index})${extension}`;
    }
    used.add(candidate.toLowerCase());
    return candidate;
  };
}

/** RFC 6266 / RFC 5987 Content-Disposition value. */
export function contentDisposition(filename: string) {
  const ascii = filename.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(filename)}`;
}
