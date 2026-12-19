"use client";
import { SessionProvider } from "next-auth/react";
import { Offline } from "@/components/Offline";

export function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider><Offline />{children}</SessionProvider>;
}
