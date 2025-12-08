"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import { useProfile } from "@/hooks/useProfile";
import LogoutButton from "@/components/LogoutButton";

// Worker imports (siirretty YLÖS → tärkeää!)
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";

export default function DashboardPage() {
  const user = useUser();
  const profile = useProfile();
  const router = useRouter();
  const hasRedirected = useRef(false);

  // LOGIN + ADMIN REDIRECT LOGIIKKA
  useEffect(() => {
    if (hasRedirected.current) return;
    if (user === undefined) return;

    if (user === null) {
      hasRedirected.current = true;
      router.push("/auth/login");
      return;
    }

    if (profile === null) return;

    if (profile.isAdmin === true) {
      hasRedirected.current = true;
      router.push("/admin/dashboard");
      return;
    }
  }, [user, profile]);

  // LODATAAN
  if (user === undefined || !profile) {
    return <p className="p-8">Ladataan...</p>;
  }

  // TYÖNTEKIJÄ ODOTTAA HYVÄKSYNTÄÄ
  if (profile.status === "pending" && profile.role === "worker") {
    return (
      <div className="p-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Tili odottaa hyväksyntää</h1>
        <p>Moderaattori tarkistaa tietosi pian.</p>
        <LogoutButton />
      </div>
    );
  }

  // TYÖNTEKIJÄ HYLÄTTY
  if (profile.status === "rejected" && profile.role === "worker") {
    return (
      <div className="p-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Tili hylätty</h1>
        <p>Ota yhteyttä tukeen, jos kyseessä on virhe.</p>
        <LogoutButton />
      </div>
    );
  }

  // NORMAALI KÄYTTÄJÄ
  return (
    <div className="p-8 space-y-6">
      <h1 className="text-3xl font-bold">Hei {profile.firstName}!</h1>

      {/* ASIAKAS */}
      {profile.role === "customer" && (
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
      )}

      {/* TYÖNTEKIJÄ */}
      {profile.role === "worker" && profile.status === "active" && (
        <div className="space-x-4">
          <a
            href="/ongoing-tasks"
            className="px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700"
          >
            Meneillään olevat työt
          </a>

          <a
            href="/available-tasks"
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Avoimet työt
          </a>
        </div>
      )}

      {/* Logout kaikille */}
      <LogoutButton />
    </div>
  );
}

// ---------------------------------------
// TYÖNTEKIJÄ DASHBOARDIN LISÄKOMPONENTTI
// ---------------------------------------

function WorkerDashboardSection({ userId }: { userId: string }) {
  const [myJobsCount, setMyJobsCount] = useState<number | null>(null);

  useEffect(() => {
    async function loadMyJobs() {
      const q = query(
        collection(db, "tasks"),
        where("acceptedBy", "==", userId),
        where("status", "==", "in_progress")
      );

      const snap = await getDocs(q);
      setMyJobsCount(snap.size);
    }

    loadMyJobs();
  }, [userId]);

  // Ladataan
  if (myJobsCount === null) {
    return <p className="text-gray-700">Tarkistetaan töitä...</p>;
  }

  // EI AKTIIVISIA TÖITÄ → vain nappi, ei tekstiä!
  if (myJobsCount === 0) {
    return (
      <div className="space-y-3">
        <a
          href="/available-tasks"
          className="inline-block px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
        >
          Näytä avoimet työt
        </a>
      </div>
    );
  }

  // ON AKTIIVISIA TÖITÄ
  return (
    <div className="space-x-4">
      <a
        href="/my-jobs"
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        Omat työt ({myJobsCount})
      </a>

      <a
        href="/available-tasks"
        className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
      >
        Avoimet työt
      </a>
    </div>
  );
}
