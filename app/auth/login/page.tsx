"use client";

import { useState } from "react";
import { auth } from "@/lib/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");

    try {
      await signInWithEmailAndPassword(auth, email, password);
            router.push("/dashboard");

    } catch (error: any) {
      setMsg("Väärä sähköposti tai salasana");
    }
  }

  return (
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <form
        onSubmit={handleLogin}
        className="bg-white p-8 shadow-md rounded w-96 space-y-4"
      >
        <h1 className="text-2xl font-bold text-center text-black">Kirjaudu sisään</h1>

        {msg && <p className="text-red-600 text-sm">{msg}</p>}

        <input
          className="w-full border p-2 rounded text-black"
          name="email"
          autoComplete="username"
          placeholder="Sähköposti"
          type="email"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          className="w-full border p-2 rounded text-black"
          name="password"
          autoComplete="current-password"
          placeholder="Salasana"
          type="password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
          type="submit"
        >
          Kirjaudu
        </button>
      </form>
    </div>
  );
}
