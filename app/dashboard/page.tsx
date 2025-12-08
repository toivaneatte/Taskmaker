"use client";

 

import { useEffect, useRef } from "react";

import { useRouter } from "next/navigation";

import { useUser } from "@/hooks/useUser";

import { useProfile } from "@/hooks/useProfile";

import PremiumHeader from "@/components/PremiumHeader";

 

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

  }, [user, profile, router]);

 

  // Odotetaan käyttäjän ja profiilin latausta

  if (user === undefined || !profile) {

    return <p className="p-8">Ladataan...</p>;

  }

 

  // TYÖNTEKIJÄ - TILI ODOTTAA HYVÄKSYNTÄÄ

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

 

  // TYÖNTEKIJÄ - TILI HYLÄTTY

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

 

  // NORMAALI KÄYTTÄJÄ (ASIAKAS TAI HYVÄKSYTTY TYÖNTEKIJÄ)

  return (

    <>

      <PremiumHeader />

      <div className="min-h-screen p-4 sm:p-8">

        <div className="max-w-7xl mx-auto">

          {/* Welcome Section */}

          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">

            <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">

              Tervetuloa, {profile.firstName}! 👋

            </h1>

            <p className="text-gray-600 text-lg">

              {profile.role === "customer" && "Luo uusia töitä tai hallitse olemassa olevia."}

              {profile.role === "worker" && "Selaa avoimia töitä ja hallitse omia tehtäviäsi."}

            </p>

          </div>

 

          {/* ASIAKAS (customer) */}

          {profile.role === "customer" && (

            <div className="grid md:grid-cols-2 gap-6">

              <DashboardCard

                title="Luo uusi työ"

                description="Julkaise uusi tehtävä ja löydä työntekijä"

                icon="✨"

                href="/create-task"

                gradient="from-blue-500 to-cyan-500"

              />

              <DashboardCard

                title="Omat työt"

                description="Hallitse ja seuraa julkaisemiasi töitä"

                icon="📋"

                href="/tasks"

                gradient="from-purple-500 to-pink-500"

              />

            </div>

          )}

 

          {/* TYÖNTEKIJÄ (worker) */}

          {profile.role === "worker" && profile.status === "active" && (

            <div className="grid md:grid-cols-3 gap-6">

              <DashboardCard

                title="Meneillään"

                description="Tarkastele käynnissä olevia töitäsi"

                icon="🔥"

                href="/ongoing-tasks"

                gradient="from-orange-500 to-red-500"

              />

              <DashboardCard

                title="Avoimet työt"

                description="Selaa ja ota vastaan uusia töitä"

                icon="🎯"

                href="/available-tasks"

                gradient="from-green-500 to-emerald-500"

              />

              <DashboardCard

                title="Omat työt"

                description="Näytä kaikki työsi ja historia"

                icon="📊"

                href="/my-tasks"

                gradient="from-blue-500 to-indigo-500"

              />

            </div>

          )}

        </div>

      </div>

    </>

  );

}

 

interface DashboardCardProps {

  title: string;

  description: string;

  icon: string;

  href: string;

  gradient: string;

}

 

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