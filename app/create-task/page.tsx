"use client";

import { useState } from "react";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import dynamic from "next/dynamic";
import PremiumHeader from "@/components/PremiumHeader";

// Leaflet ei toimi server puolella, joten ladataan komponentti dynaamisesti
const MapPicker = dynamic(() => import("@/components/MapPicker"), {
  ssr: false,
});

export default function CreateTaskPage() {
  const router = useRouter();
  const user = useUser();

  // LOMAKKEEN TILAT
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [price, setPrice] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [address, setAddress] = useState("");
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [msg, setMsg] = useState("");

  // OHJAUS JOS EI KIRJAUTUNUT
  if (user === undefined) {
    return (
      <>
        <PremiumHeader />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-white text-lg font-semibold">Ladataan...</p>
          </div>
        </div>
      </>
    );
  }

  if (user === null) {
    router.push("/auth/login");
    return null;
  }

  // LOMAKKEEN TALLENNUS
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");

    if (!user) {
      setMsg("Virhe: käyttäjä ei ole kirjautunut");
      return;
    }

    try {
      await addDoc(collection(db, "tasks"), {
        title: title,
        description: desc,
        price: price ? Number(price) : null,
        date: date,
        status: "open",
        time: time,
        address: address,
        location: location ? { lat: location.lat, lng: location.lng } : null,
        createdAt: serverTimestamp(),
        userId: user.uid,
      });

      setMsg("Työ luotu onnistuneesti!");

      setTimeout(() => router.push("/dashboard"), 1200);
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : "Tuntematon virhe";
      setMsg("Virhe: " + errorMsg);
    }
  }

  return (
    <>
      <PremiumHeader />
      <div className="min-h-screen p-4 sm:p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-2">
              Luo uusi työ ✨
            </h1>
            <p className="text-gray-600 text-lg">Täytä työn tiedot ja julkaise se työntekijöille</p>
          </div>

          {/* Success Message */}
          {msg && (
            <div className="bg-green-50 border-2 border-green-300 rounded-xl p-6 mb-8">
              <div className="flex items-center space-x-3">
                <span className="text-3xl">✅</span>
                <p className="text-green-800 font-semibold text-lg">{msg}</p>
              </div>
            </div>
          )}

          {/* Form */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <form onSubmit={handleSubmit} className="space-y-6">

              {/* OTSIKKO */}
              <div>
                <label className="block mb-2 text-sm font-bold text-gray-700 uppercase tracking-wide">
                  📝 Otsikko
                </label>
                <input
                  className="w-full border-2 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg p-3 text-gray-900 transition-all outline-none"
                  placeholder="Esim. Lumen kolaus"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              {/* KUVAUS */}
              <div>
                <label className="block mb-2 text-sm font-bold text-gray-700 uppercase tracking-wide">
                  💬 Kuvaus
                </label>
                <textarea
                  className="w-full border-2 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg p-3 text-gray-900 transition-all outline-none min-h-[120px]"
                  placeholder="Kuvaa työ lyhyesti..."
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  required
                />
              </div>

              {/* HINTA */}
              <div>
                <label className="block mb-2 text-sm font-bold text-gray-700 uppercase tracking-wide">
                  💰 Palkka (€)
                </label>
                <input
                  className="w-full border-2 border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 rounded-lg p-3 text-gray-900 transition-all outline-none"
                  placeholder="Esim. 20"
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>

              {/* PÄIVÄMÄÄRÄ JA AIKA */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block mb-2 text-sm font-bold text-gray-700 uppercase tracking-wide">
                    📅 Päivämäärä
                  </label>
                  <input
                    className="w-full border-2 border-gray-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 rounded-lg p-3 text-gray-900 transition-all outline-none"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-bold text-gray-700 uppercase tracking-wide">
                    🕐 Aika
                  </label>
                  <input
                    className="w-full border-2 border-gray-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 rounded-lg p-3 text-gray-900 transition-all outline-none"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* OSOITE */}
              <div>
                <label className="block mb-2 text-sm font-bold text-gray-700 uppercase tracking-wide">
                  📍 Osoite
                </label>
                <input
                  className="w-full border-2 border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 rounded-lg p-3 text-gray-900 transition-all outline-none"
                  placeholder="Esim. Insinöörinkatu 10, Tampere"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
              </div>

              {/* KARTTA */}
              <div>
                <label className="block mb-3 text-sm font-bold text-gray-700 uppercase tracking-wide">
                  🗺️ Valitse tarkka sijainti kartalta
                </label>

                <div className="rounded-xl overflow-hidden border-4 border-gray-200 shadow-lg" style={{ height: "400px" }}>
                  <MapPicker onSelect={(pos) => setLocation(pos)} />
                </div>

                {location && (
                  <div className="mt-3 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-lg p-3">
                    <p className="text-sm text-green-800 font-semibold">
                      ✓ Valittu sijainti: {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
                    </p>
                  </div>
                )}
              </div>

              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                className="w-full px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-xl font-bold rounded-xl shadow-xl hover:shadow-2xl hover:from-blue-600 hover:to-cyan-600 transition-all transform hover:scale-105"
              >
                ✨ Luo työ
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
