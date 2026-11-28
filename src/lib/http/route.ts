import { errorResponse } from "@/lib/http/responses";
import { assertSameOrigin } from "@/lib/security/origin";

type Params = Record<string, string | string[]>;
interface Context<P extends Params> {
  params: Promise<P>;
}

/** Wraps a Route Handler with CSRF origin checks and consistent error responses. */
export function route<P extends Params = Params>(handler: (request: Request, params: P) => Promise<Response>) {
  return async (request: Request, context: Context<P>) => {
    try {
      assertSameOrigin(request);
      return await handler(request, await context.params);
    } catch (error) {
      return errorResponse(error);
    }
  };
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

export function clientKey(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}
