"use client";

import { usePathname } from "next/navigation";
import HeaderDashboardButton from "@/components/HeaderDashboardButton";

export default function ClientWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const hideButton =
    pathname.startsWith("/auth/login") ||
    pathname.startsWith("/auth/register");

  return (
    <>
      {!hideButton && <HeaderDashboardButton />}
      {children}
    </>
  );
}
