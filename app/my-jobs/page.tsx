"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import { useProfile } from "@/hooks/useProfile";
import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  query,
  where,
  orderBy,
  updateDoc,
  doc
} from "firebase/firestore";

export default function MyJobsPage() {
  const user = useUser();
  const profile = useProfile();
  const router = useRouter();

  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 🔐 VARMISTA ETTÄ KÄYTTÄJÄ ON AKTIIVINEN TYÖNTEKIJÄ
  useEffect(() => {
    if (user === undefined) return;

    if (user === null) {
      router.push("/auth/login");
      return;
    }

    if (profile && profile.role !== "worker") {
      router.push("/dashboard");
      return;
    }

    if (profile && profile.status !== "active") {
      router.push("/dashboard");
      return;
    }
  }, [user, profile, router]);

  // 🔍 HAE TYÖNTEKIJÄN OMIEN TÖIDEN LISTA
  useEffect(() => {
    async function loadTasks() {
      if (!user) return;

      const q = query(
        collection(db, "tasks"),
        where("acceptedBy", "==", user.uid),
        where("status", "==", "in_progress"),
        orderBy("createdAt", "desc")
      );

      const snap = await getDocs(q);
      const result = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));

      setTasks(result);
      setLoading(false);
    }

    loadTasks();
  }, [user]);

  // 🔥 MERKITSE TYÖ VALMIIKSI
  async function markCompleted(taskId: string) {
    try {
      await updateDoc(doc(db, "tasks", taskId), {
        status: "completed",
        completedAt: new Date(),
      });

      // Poistetaan tehtävä näytöltä
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    } catch (err: any) {
      console.error("Virhe merkittäessä valmiiksi:", err.message);
    }
  }

  if (loading) return <p className="p-8">Ladataan...</p>;

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-8 text-black">
      <h1 className="text-3xl font-bold">Omat työt</h1>

      {tasks.length === 0 && (
        <p className="text-black">Ei aktiivisia töitä.</p>
      )}

      {tasks.map((task) => (
        <div
          key={task.id}
          className="bg-white p-5 border rounded shadow space-y-2"
        >
          <h2 className="text-xl font-semibold">{task.title}</h2>

          <p>{task.description}</p>

          <p>
            <strong>Päivä:</strong> {task.date}
          </p>
          <p>
            <strong>Aika:</strong> {task.time}
          </p>
          <p>
            <strong>Osoite:</strong> {task.address}
          </p>
          {task.price && (
            <p>
              <strong>Hinta:</strong> {task.price} €
            </p>
          )}

          <p className="text-gray-600 text-sm">
            Työ varattu: {new Date(task.acceptedAt.seconds * 1000).toLocaleString()}
          </p>

          <div className="flex gap-3 mt-3">
            <button
              onClick={() => markCompleted(task.id)}
              className="px-4 py-2 bg-green-700 text-white rounded hover:bg-green-800"
            >
              Merkitse valmiiksi
            </button>

            <button
              onClick={() => router.push(`/task/${task.id}`)}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Avaa työ
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
