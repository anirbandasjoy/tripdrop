/**
 * Idempotent super-admin bootstrap. Runs in an isolated process with its own Better Auth
 * instance; the running application never enables sign-up or exposes an admin endpoint.
 *   pnpm admin:seed
 */
import { betterAuth } from "better-auth";
import { z } from "zod";
import { SUPER_ADMIN_ROLE } from "@/config/app";
import { closeMongo, getDb } from "@/db/client";
import { runMigrations } from "@/db/migrate";
import { buildAuthOptions } from "@/lib/auth/options";

const inputSchema = z.object({
  SUPER_ADMIN_NAME: z.string().trim().min(1, "SUPER_ADMIN_NAME is required"),
  SUPER_ADMIN_EMAIL: z.email("SUPER_ADMIN_EMAIL must be a valid email"),
  SUPER_ADMIN_PASSWORD: z.string().min(12, "SUPER_ADMIN_PASSWORD must be at least 12 characters"),
});

async function main() {
  const input = inputSchema.parse(process.env);
  const email = input.SUPER_ADMIN_EMAIL.toLowerCase();
  await runMigrations(console.log);
  const users = getDb().collection<{ email: string; role?: string }>("user");
  const otherAdmin = await users.findOne({ role: SUPER_ADMIN_ROLE, email: { $ne: email } });
  if (otherAdmin) throw new Error("A different super administrator already exists. Refusing to create another.");
  const existing = await users.findOne({ email });
  if (existing) {
    await users.updateOne({ email }, { $set: { role: SUPER_ADMIN_ROLE } });
    console.log(`Super administrator ${email} already exists — nothing to do.`);
    return;
  }
  const auth = betterAuth(buildAuthOptions({ allowSignUp: true }));
  await auth.api.signUpEmail({ body: { name: input.SUPER_ADMIN_NAME, email, password: input.SUPER_ADMIN_PASSWORD } });
  const created = await users.findOneAndUpdate({ email }, { $set: { role: SUPER_ADMIN_ROLE, emailVerified: true } });
  // Sign-up opens a session; the bootstrap process must not leave one behind.
  if (created) await getDb().collection("session").deleteMany({ userId: created._id });
  console.log(`Created super administrator ${email}.`);
  console.log("Remove SUPER_ADMIN_PASSWORD from the application environment now.");
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => closeMongo());
