"use client";

import { useState } from "react";
import { auth, db } from "@/lib/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { collection, doc, setDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("");

  const [role, setRole] = useState<"customer" | "worker">("customer");
  const [msg, setMsg] = useState("");

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");

    try {
      // 1. Luo Firebase Auth käyttäjä
      const result = await createUserWithEmailAndPassword(auth, email, password);
      const uid = result.user.uid;

      // 2. Määritä status roolin mukaan
      const status = role === "customer" ? "active" : "pending";

      // 3. Tallenna profiilitiedot Firestoreen
      await setDoc(doc(collection(db, "profiles"), uid), {
        firstName,
        lastName,
        phone,
        age: Number(age),
        email,
        role,
        status,
        createdAt: new Date(),
      });

      if (role === "customer") {
        setMsg("Käyttäjä luotu! Ohjataan etusivulle...");
        setTimeout(() => router.push("/dashboard"), 1000);
      } else {
        setMsg(
          "Työntekijätilisi on luotu ja odottaa hyväksyntää. Moderaattori vahvistaa tilin pian."
        );
      }

    } catch (error: any) {
      setMsg(error.message);
    }
  }

  return (
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <form
        onSubmit={handleRegister}
        className="bg-white p-8 shadow-md rounded w-96 space-y-4"
      >
        <h1 className="text-2xl font-bold text-center text-black">Luo käyttäjätili</h1>

        {msg && <p className="text-red-600 text-sm">{msg}</p>}

        <input
          className="w-full border p-2 rounded text-black"
          placeholder="Etunimi"
          onChange={(e) => setFirstName(e.target.value)}
          required
        />

        <input
          className="w-full border p-2 rounded text-black"
          placeholder="Sukunimi"
          onChange={(e) => setLastName(e.target.value)}
          required
        />

        <input
          className="w-full border p-2 rounded text-black"
          placeholder="Puhelinnumero"
          onChange={(e) => setPhone(e.target.value)}
          required
        />

        <input
          className="w-full border p-2 rounded text-black"
          placeholder="Ikä"
          type="number"
          onChange={(e) => setAge(e.target.value)}
          required
        />

        <input
          className="w-full border p-2 rounded text-black"
          placeholder="Sähköposti"
          type="email"
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          className="w-full border p-2 rounded text-black"
          placeholder="Salasana"
          type="password"
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {/* ROOLIN VALINTA */}
        <div className="space-y-2">
          <p className="text-sm font-semibold text-black">Rekisteröidy käyttäjätyyppinä:</p>

          <label className="flex items-center gap-2 text-black">
            <input
              type="radio"
              name="role"
              value="customer"
              checked={role === "customer"}
              onChange={() => setRole("customer")}
            />
            Olen asiakas (tilaan palveluita)
          </label>

          <label className="flex items-center gap-2 text-black">
            <input
              type="radio"
              name="role"
              value="worker"
              checked={role === "worker"}
              onChange={() => setRole("worker")}
            />
            Olen työntekijä (tarjoan palveluita)
          </label>
        </div>

        <button
          className="w-full bg-green-600 text-white p-2 rounded hover:bg-green-700"
          type="submit"
        >
          Rekisteröidy
        </button>
      </form>
    </div>
  );
}
