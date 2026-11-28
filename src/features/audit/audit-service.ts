import { auditLogsCollection } from "@/db/collections";
import type { AuditLogDoc } from "@/db/types";
import { logger } from "@/lib/logger";
import { newId } from "@/lib/utils/ids";

type AuditInput = Pick<AuditLogDoc, "action"> & Partial<Omit<AuditLogDoc, "_id" | "action" | "createdAt">>;

/**
 * Records a minimal, non-sensitive audit entry. Never pass filenames or image data in `meta`.
 * Failures are logged and swallowed so auditing never breaks the user's action.
 */
export async function recordAudit(input: AuditInput) {
  try {
    await auditLogsCollection().insertOne({
      _id: newId(),
      action: input.action,
      actorId: input.actorId ?? null,
      targetType: input.targetType ?? null,
      targetId: input.targetId ?? null,
      meta: input.meta ?? null,
      createdAt: new Date(),
    });
  } catch (error) {
    logger.error("Failed to write audit log", { action: input.action, error });
  }
}
