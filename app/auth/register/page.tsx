"use client";

import { useState } from "react";
import { auth } from "@/lib/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");

    try {
      await createUserWithEmailAndPassword(auth, email, password);
      router.push("/dashboard");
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
          name="email"
          autoComplete="username"
          placeholder="Sähköposti"
          type="email"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          className="w-full border p-2 rounded text-black"
          name="password"
          autoComplete="new-password"
          placeholder="Salasana"
          type="password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          className="w-full bg-green-600 text-white p-2 rounded"
          type="submit"
        >
          Rekisteröidy
        </button>
      </form>
    </div>
  );
}
