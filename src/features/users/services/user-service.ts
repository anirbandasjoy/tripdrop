import { SUPER_ADMIN_ROLE, USER_ROLE } from "@/config/app";
import { countUploadsByUser } from "@/features/users/repositories/user-directory";
import type { UserDto } from "@/features/users/types/user-dto";
import { getAuth } from "@/lib/auth/server";

/** Lists members via Better Auth's admin API (which re-checks the caller's admin role). */
export async function listUsers(requestHeaders: Headers): Promise<UserDto[]> {
  const [result, uploads] = await Promise.all([
    getAuth().api.listUsers({
      headers: requestHeaders,
      query: { limit: 500, sortBy: "createdAt", sortDirection: "asc" },
    }),
    countUploadsByUser(),
  ]);
  return result.users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role === SUPER_ADMIN_ROLE ? SUPER_ADMIN_ROLE : USER_ROLE,
    banned: Boolean(user.banned),
    banReason: user.banReason ?? null,
    createdAt: new Date(user.createdAt).toISOString(),
    activeUploads: uploads[user.id] ?? 0,
  }));
}
