"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import LogoutButton from "@/components/LogoutButton";

export default function DashboardPage() {
  const user = useUser();
  const router = useRouter();

useEffect(() => {
  if (user === undefined) return;   // ladataan
  if (user === null) router.push("/auth/login"); // ei kirjautunut
}, [user, router]);


  if (user === null) {
    return <div className="p-8">Ladataan...</div>;
  }

  if (!user) {
    return <div className="p-8">Ohjataan kirjautumiseen...</div>;
  }

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-bold">Tervetuloa, {user.email}</h1>

      <div className="space-x-4">
        <a
          href="/create-task"
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Luo työ
        </a>

        <a
          href="/tasks"
          className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
        >
          Omat työt
        </a>
      </div>

      <LogoutButton />
    </div>
  );
}
