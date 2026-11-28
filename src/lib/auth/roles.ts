import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements, userAc } from "better-auth/plugins/admin/access";
import { SUPER_ADMIN_ROLE, USER_ROLE } from "@/config/app";

/** Better Auth access control: SUPER_ADMIN manages users; USER has no user-management rights. */
export const accessControl = createAccessControl(defaultStatements);

export const authRoles = {
  [SUPER_ADMIN_ROLE]: accessControl.newRole(adminAc.statements),
  [USER_ROLE]: accessControl.newRole(userAc.statements),
};
