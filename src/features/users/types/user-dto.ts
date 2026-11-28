import type { AppRole } from "@/config/app";

export interface UserDto {
  id: string;
  name: string;
  email: string;
  role: AppRole;
  banned: boolean;
  banReason: string | null;
  createdAt: string;
  activeUploads: number;
}
