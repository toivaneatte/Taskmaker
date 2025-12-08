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

export default function AvailableTasksPage() {
  const user = useUser();
  const profile = useProfile();
  const router = useRouter();

  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 🔐 KÄYTTÄJÄN ROLLI JA STATUS TARKISTUS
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

  // 🔍 HAE AVOIMET TYÖT
  useEffect(() => {
    async function loadTasks() {
      const q = query(
        collection(db, "tasks"),
        where("status", "==", "open"),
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
  }, []);

  // 🔥 VARAA TYÖ
  async function handleAccept(taskId: string) {
    if (!user) return;

    try {
      await updateDoc(doc(db, "tasks", taskId), {
        status: "in_progress",
        acceptedBy: user.uid,
        acceptedAt: new Date(),
      });

      // Poista varattu työ listan näkyvistä
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    } catch (err: any) {
      console.error("Varausvirhe:", err.message);
    }
  }

  if (loading) return <p className="p-8">Ladataan...</p>;

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold">Avoimet työt</h1>

      {tasks.length === 0 && (
        <p className="text-white">Ei avoimia töitä tällä hetkellä.</p>
      )}

      {tasks.map((task) => (
        <div
          key={task.id}
          className="bg-white p-5 border rounded shadow space-y-2 text-black"
        >
          <h2 className="text-xl font-semibold">{task.title}</h2>

          <p>{task.description}</p>

          <p><strong>Päivä:</strong> {task.date}</p>
          <p><strong>Aika:</strong> {task.time}</p>
          <p><strong>Osoite:</strong> {task.address}</p>

          {task.price && (
            <p><strong>Hinta:</strong> {task.price} €</p>
          )}

          <div className="flex gap-3 mt-3">
            {/* 🔥 VARAUSNAPPI */}
            <button
              onClick={() => handleAccept(task.id)}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Varaa työ
            </button>

            <button
              onClick={() => router.push(`/task/${task.id}`)}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Katso tarkemmin
            </button>
          </div>

        </div>
      ))}
    </div>
  );
}
