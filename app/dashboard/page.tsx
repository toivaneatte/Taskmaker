"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import { useProfile } from "@/hooks/useProfile";
import LogoutButton from "@/components/LogoutButton";

export default function DashboardPage() {
  const user = useUser();
  const profile = useProfile();
  const router = useRouter();
  const hasRedirected = useRef(false);

  // LOGIN + ADMIN REDIRECT LOGIIKKA - VAIN isAdmin KENTÄN PERUSTEELLA
  useEffect(() => {
    if (hasRedirected.current) return;

    if (user === undefined) return; // odotetaan käyttäjää

    // ei kirjautunut
    if (user === null) {
      hasRedirected.current = true;
      router.push("/auth/login");
      return;
    }

    // jos profile ei ole vielä ladattu, odota
    if (profile === null) return;

    // VAIN isAdmin KENTÄN PERUSTEELLA PÄÄTETÄÄN
    if (profile.isAdmin === true) {
      hasRedirected.current = true;
      router.push("/admin/dashboard");
      return;
    }
  }, [user, profile]);

  // Odotetaan käyttäjän ja profiilin latausta
  if (user === undefined || !profile) {
    return <p className="p-8">Ladataan...</p>;
  }

  // TYÖNTEKIJÄ - TILI ODOTTAA HYVÄKSYNTÄÄ
  if (profile.status === "pending" && profile.role === "worker") {
    return (
      <div className="p-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Tili odottaa hyväksyntää</h1>
        <p>Moderaattori tarkistaa tietosi pian.</p>
        <LogoutButton />
      </div>
    );
  }

  // TYÖNTEKIJÄ - TILI HYLÄTTY
  if (profile.status === "rejected" && profile.role === "worker") {
    return (
      <div className="p-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Tili hylätty</h1>
        <p>Ota yhteyttä tukeen, jos kyseessä on virhe.</p>
        <LogoutButton />
      </div>
    );
  }

  // NORMAALI KÄYTTÄJÄ (ASIAKAS TAI HYVÄKSYTTY TYÖNTEKIJÄ)
  return (
    <div className="p-8 space-y-6">
      <h1 className="text-3xl font-bold">Hei {profile.firstName}!</h1>

      {/* ASIAKAS (customer) */}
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

      {/* TYÖNTEKIJÄ (worker) */}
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

          <a
            href="/my-tasks"
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Omat työt
          </a>
        </div>
      )}

      {/* Logout kaikille */}
      <LogoutButton />
    </div>
  );
}
