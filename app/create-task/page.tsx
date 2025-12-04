"use client";

import { useState } from "react";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import dynamic from "next/dynamic";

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
  if (user === undefined) return <p className="p-8">Ladataan...</p>;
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
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Luo uusi työ</h1>

      {msg && <p className="text-green-600 font-semibold mb-4">{msg}</p>}

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* OTSIKKO */}
        <div>
          <label className="block mb-1 font-semibold">Otsikko</label>
          <input
            className="w-full border p-2 rounded"
            placeholder="Esim. Lumen kolaus"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        {/* KUVAUS */}
        <div>
          <label className="block mb-1 font-semibold">Kuvaus</label>
          <textarea
            className="w-full border p-2 rounded"
            placeholder="Kuvaa työ lyhyesti..."
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            required
          />
        </div>

        {/* HINTA */}
        <div>
          <label className="block mb-1 font-semibold">Hinta (€)</label>
          <input
            className="w-full border p-2 rounded"
            placeholder="Esim. 20"
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>

        {/* PÄIVÄMÄÄRÄ */}
        <div>
          <label className="block mb-1 font-semibold">Päivämäärä</label>
          <input
            className="w-full border p-2 rounded"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        {/* AIKA */}
        <div>
          <label className="block mb-1 font-semibold">Aika</label>
          <input
            className="w-full border p-2 rounded"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            required
          />
        </div>

        {/* OSOITE */}
        <div>
          <label className="block mb-1 font-semibold">Osoite</label>
          <input
            className="w-full border p-2 rounded"
            placeholder="Esim. Insinöörinkatu 10, Tampere"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
          />
        </div>

        {/* KARTTA */}
        <div>
          <label className="block mb-2 font-semibold">Valitse tarkka sijainti kartalta</label>

          <div style={{ height: "400px", width: "100%", borderRadius: "8px", overflow: "hidden" }}>
            <MapPicker onSelect={(pos) => setLocation(pos)} />
          </div>

          {location && (
            <p className="text-sm text-gray-700 mt-2">
              Valittu sijainti: {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
        >
          Luo työ
        </button>
      </form>
    </div>
  );
}
