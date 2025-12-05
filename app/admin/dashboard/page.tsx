"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import { useProfile } from "@/hooks/useProfile";
import LogoutButton from "@/components/LogoutButton";

export default function AdminDashboard() {
  const user = useUser();
  const profile = useProfile();
  const router = useRouter();
  const hasRedirected = useRef(false);

  useEffect(() => {
    if (hasRedirected.current) return;

    if (user === undefined) return;

    if (user === null) {
      hasRedirected.current = true;
      router.push("/auth/login");
      return;
    }

    if (profile === null) return;

    if (profile?.isAdmin !== true) {
      hasRedirected.current = true;
      router.push("/dashboard");
      return;
    }
  }, [user, profile]);

  if (user === undefined || !profile) return <p className="p-8">Ladataan...</p>;

  return (
    <div className="p-8 space-y-8 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>

      <p className="text-white-700">Hei {profile.firstName}! Hallitse palvelun käyttäjiä ja työpyyntöjä.</p>

      <div className="space-y-4">

        <a
          href="/admin/pending-workers"
          className="block bg-white shadow p-4 rounded border hover:bg-gray-100 text-black"
        >
          ✔ Työntekijöiden hyväksyntä
        </a>

        <a
          href="/admin/all-tasks"
          className="block bg-white shadow p-4 rounded border hover:bg-gray-100 text-black"
        >
          📌 Kaikkien käyttäjien työpyynnöt
        </a>

        <a
          href="/admin/users"
          className="block bg-white shadow p-4 rounded border hover:bg-gray-100 text-black"
        >
          👤 Kaikki käyttäjät
        </a>
        {/* Logout kaikille */}
      <LogoutButton />

      </div>
    </div>
  );
}
