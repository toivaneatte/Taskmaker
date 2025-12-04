"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import { useProfile } from "@/hooks/useProfile";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where, updateDoc, doc } from "firebase/firestore";

export default function PendingWorkersPage() {
  const user = useUser();
  const profile = useProfile();
  const router = useRouter();

  const [workers, setWorkers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // ADMIN-SUOJAUS
  useEffect(() => {
    if (user === undefined) return;

    if (user === null) {
      router.push("/auth/login");
      return;
    }

    if (profile && !profile.isAdmin) {
      router.push("/dashboard");
      return;
    }
  }, [user, profile, router]);

  // HAE PENDANT TYÖNTEKIJÄT
  useEffect(() => {
    async function loadWorkers() {
      const q = query(
        collection(db, "profiles"),
        where("role", "==", "worker"),
        where("status", "==", "pending")
      );

      const snap = await getDocs(q);

      const result = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));

      setWorkers(result);
      setLoading(false);
    }

    loadWorkers();
  }, []);

  async function approveWorker(id: string) {
    await updateDoc(doc(db, "profiles", id), {
      status: "active",
    });

    setWorkers((prev) => prev.filter((w) => w.id !== id));
  }

  async function rejectWorker(id: string) {
    await updateDoc(doc(db, "profiles", id), {
      status: "rejected",
    });

    setWorkers((prev) => prev.filter((w) => w.id !== id));
  }

  if (loading) return <p className="p-8">Ladataan...</p>;

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold">Työntekijöiden hyväksyntä</h1>

      {workers.length === 0 && (
        <p className="text-white-700">Ei uusia työntekijäpyyntöjä.</p>
      )}

      {workers.map((w) => (
        <div key={w.id} className="bg-white p-4 border rounded shadow space-y-2 text-black">
          <h2 className="text-xl font-semibold text-black">
            {w.firstName} {w.lastName}
          </h2>

          <p><strong>Email:</strong> {w.email}</p>
          <p><strong>Puhelin:</strong> {w.phone}</p>
          <p><strong>Ikä:</strong> {w.age}</p>
          <p className="text-sm text-gray-500">
            Rekisteröitynyt: {new Date(w.createdAt?.seconds * 1000).toLocaleString()}
          </p>

          <div className="flex gap-4 pt-3 text-black">
            <button
              onClick={() => approveWorker(w.id)}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Hyväksy
            </button>

            <button
              onClick={() => rejectWorker(w.id)}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Hylkää
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
