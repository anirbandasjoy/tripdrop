"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { AppRole } from "@/config/app";
import type { Actor } from "@/features/auth/permissions";

export interface CurrentUser extends Actor {
  name: string;
  email: string;
  role: AppRole;
}

const CurrentUserContext = createContext<CurrentUser | null>(null);

/** The signed-in member, provided by the server layout. Used only to tailor the UI; the server enforces. */
export function CurrentUserProvider({ value, children }: { value: CurrentUser; children: ReactNode }) {
  return <CurrentUserContext.Provider value={value}>{children}</CurrentUserContext.Provider>;
}

export function useCurrentUser() {
  const user = useContext(CurrentUserContext);
  if (!user) throw new Error("useCurrentUser must be used inside CurrentUserProvider");
  return user;
}
