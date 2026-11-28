export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

let signingOut = false;

/** Called on deliberate sign-out so late 401s don't show a misleading "session expired" page. */
export function markSigningOut() {
  signingOut = true;
}

const OFFLINE_MESSAGE = "Your internet connection is unavailable.";

/** Same-origin JSON fetch that turns error envelopes into ApiError and expired sessions into a redirect. */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      credentials: "same-origin",
      headers: {
        Accept: "application/json",
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...init.headers,
      },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(OFFLINE_MESSAGE, 0, "NETWORK_ERROR");
  }
  if (response.status === 401 && typeof window !== "undefined" && !signingOut) {
    // Full reload on purpose: discards all in-memory private state after session expiry.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/login?expired=1");
  }
  const body: unknown = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const envelope = body as { error?: { message?: string; code?: string; details?: unknown } } | null;
    throw new ApiError(
      envelope?.error?.message ?? "Something went wrong. Please try again.",
      response.status,
      envelope?.error?.code ?? "UNKNOWN",
      envelope?.error?.details,
    );
  }
  return body as T;
}

export function errorMessage(error: unknown) {
  if (error instanceof ApiError) return error.message;
  if (typeof navigator !== "undefined" && !navigator.onLine) return OFFLINE_MESSAGE;
  return "Something went wrong. Please try again.";
}
