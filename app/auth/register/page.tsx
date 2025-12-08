"use client";

import { useState } from "react";
import { auth, db } from "@/lib/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { collection, doc, setDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import Link from "next/link";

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
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setLoading(true);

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
      setMsg(error.message || "Virhe rekisteröitymisessä");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-2">Taskmaker</h1>
          <p className="text-white text-lg">Luo uusi tili ja aloita! 🚀</p>
        </div>

        {/* Register Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-3xl font-bold text-center mb-2 bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
            Rekisteröidy
          </h2>
          <p className="text-center text-gray-600 mb-6">Täytä tietosi alla</p>

          {/* Message (Success or Error) */}
          {msg && (
            <div className={`${msg.includes("luotu") || msg.includes("odottaa") ? "bg-green-50 border-green-300" : "bg-red-50 border-red-300"} border-2 rounded-xl p-4 mb-6`}>
              <div className="flex items-center space-x-3">
                <span className="text-2xl">{msg.includes("luotu") || msg.includes("odottaa") ? "✅" : "❌"}</span>
                <p className={`${msg.includes("luotu") || msg.includes("odottaa") ? "text-green-800" : "text-red-800"} font-semibold`}>{msg}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-5">
            {/* Name Fields */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block mb-2 text-sm font-bold text-gray-700 uppercase tracking-wide">
                  👤 Etunimi
                </label>
                <input
                  className="w-full border-2 border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 rounded-lg p-3 text-gray-900 transition-all outline-none"
                  placeholder="Matti"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block mb-2 text-sm font-bold text-gray-700 uppercase tracking-wide">
                  👤 Sukunimi
                </label>
                <input
                  className="w-full border-2 border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 rounded-lg p-3 text-gray-900 transition-all outline-none"
                  placeholder="Meikäläinen"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Phone and Age */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block mb-2 text-sm font-bold text-gray-700 uppercase tracking-wide">
                  📱 Puhelinnumero
                </label>
                <input
                  className="w-full border-2 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg p-3 text-gray-900 transition-all outline-none"
                  placeholder="+358 40 1234567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block mb-2 text-sm font-bold text-gray-700 uppercase tracking-wide">
                  🎂 Ikä
                </label>
                <input
                  className="w-full border-2 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg p-3 text-gray-900 transition-all outline-none"
                  placeholder="25"
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block mb-2 text-sm font-bold text-gray-700 uppercase tracking-wide">
                📧 Sähköposti
              </label>
              <input
                className="w-full border-2 border-gray-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 rounded-lg p-3 text-gray-900 transition-all outline-none"
                placeholder="esimerkki@email.com"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* Password */}
            <div>
              <label className="block mb-2 text-sm font-bold text-gray-700 uppercase tracking-wide">
                🔒 Salasana
              </label>
              <input
                className="w-full border-2 border-gray-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 rounded-lg p-3 text-gray-900 transition-all outline-none"
                placeholder="••••••••"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {/* Role Selection */}
            <div>
              <label className="block mb-3 text-sm font-bold text-gray-700 uppercase tracking-wide">
                🎭 Rekisteröidy käyttäjätyyppinä
              </label>

              <div className="grid md:grid-cols-2 gap-4">
                {/* Customer Card */}
                <label
                  className={`cursor-pointer border-3 rounded-xl p-5 transition-all ${
                    role === "customer"
                      ? "border-blue-500 bg-blue-50 shadow-lg"
                      : "border-gray-300 bg-white hover:border-blue-300"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <input
                      type="radio"
                      name="role"
                      value="customer"
                      checked={role === "customer"}
                      onChange={() => setRole("customer")}
                      className="w-5 h-5 text-blue-600"
                    />
                    <div className="flex-1">
                      <div className="text-2xl mb-1">🛒</div>
                      <h3 className="font-bold text-gray-900">Asiakas</h3>
                      <p className="text-sm text-gray-600">Tilaan palveluita</p>
                    </div>
                  </div>
                </label>

                {/* Worker Card */}
                <label
                  className={`cursor-pointer border-3 rounded-xl p-5 transition-all ${
                    role === "worker"
                      ? "border-green-500 bg-green-50 shadow-lg"
                      : "border-gray-300 bg-white hover:border-green-300"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <input
                      type="radio"
                      name="role"
                      value="worker"
                      checked={role === "worker"}
                      onChange={() => setRole("worker")}
                      className="w-5 h-5 text-green-600"
                    />
                    <div className="flex-1">
                      <div className="text-2xl mb-1">👷</div>
                      <h3 className="font-bold text-gray-900">Työntekijä</h3>
                      <p className="text-sm text-gray-600">Tarjoan palveluita</p>
                    </div>
                  </div>
                </label>
              </div>

              {role === "worker" && (
                <div className="mt-3 bg-yellow-50 border-2 border-yellow-300 rounded-lg p-3">
                  <p className="text-sm text-yellow-800">
                    ℹ️ Työntekijätili vaatii moderaattorin hyväksynnän ennen käyttöä.
                  </p>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              className="w-full px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold text-lg rounded-lg shadow-lg hover:shadow-xl hover:from-green-600 hover:to-emerald-600 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              type="submit"
              disabled={loading}
            >
              {loading ? "Rekisteröidään..." : "Rekisteröidy"}
            </button>
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Onko sinulla jo tili?{" "}
              <Link
                href="/auth/login"
                className="text-green-600 font-bold hover:text-green-700 hover:underline"
              >
                Kirjaudu sisään tästä
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
