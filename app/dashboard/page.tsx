"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import { useProfile } from "@/hooks/useProfile";
import PremiumHeader from "@/components/PremiumHeader";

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
  }, [user, profile, router]);

  // LODATAAN
  if (user === undefined || !profile) {
    return <p className="p-8">Ladataan...</p>;
  }

  // TYÖNTEKIJÄ ODOTTAA HYVÄKSYNTÄÄ
  if (profile.status === "pending" && profile.role === "worker") {
    return (
      <>
        <PremiumHeader showNav={false} />
        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center">
            <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl">⏳</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Tili odottaa hyväksyntää</h1>
            <p className="text-gray-600 mb-6">Moderaattori tarkistaa tietosi pian. Saat ilmoituksen kun tilisi on aktivoitu.</p>
          </div>
        </div>
      </>
    );
  }

  // TYÖNTEKIJÄ HYLÄTTY
  if (profile.status === "rejected" && profile.role === "worker") {
    return (
      <>
        <PremiumHeader showNav={false} />
        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl">❌</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Tili hylätty</h1>
            <p className="text-gray-600 mb-6">Ota yhteyttä tukeen, jos kyseessä on virhe.</p>
          </div>
        </div>
      </>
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

function DashboardCard({ title, description, icon, href, gradient }: DashboardCardProps) {
  return (
    <a
      href={href}
      className="block bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden group"
    >
      <div className={`h-32 bg-gradient-to-br ${gradient} flex items-center justify-center`}>
        <span className="text-6xl transform group-hover:scale-110 transition-transform">
          {icon}
        </span>
      </div>
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors">
          {title}
        </h3>
        <p className="text-gray-600">{description}</p>
      </div>
      <div className="px-6 pb-6">
        <span className="inline-flex items-center text-indigo-600 font-semibold group-hover:text-indigo-700">
          Avaa
          <svg className="w-5 h-5 ml-2 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </span>
      </div>
    </a>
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
