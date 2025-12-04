"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import { useProfile } from "@/hooks/useProfile";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where, orderBy } from "firebase/firestore";

export default function AvailableTasksPage() {
  const user = useUser();
  const profile = useProfile();
  const router = useRouter();

  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // KÄYTTÄJÄN ROLLI JA STATUS TARKISTUS
  useEffect(() => {
    if (user === undefined) return;

    // ei kirjautunut
    if (user === null) {
      router.push("/auth/login");
      return;
    }

    // jos ei työntekijä
    if (profile && profile.role !== "worker") {
      router.push("/dashboard");
      return;
    }

    // jos työntekijä mutta ei hyväksytty
    if (profile && profile.status !== "active") {
      router.push("/dashboard");
      return;
    }
  }, [user, profile, router]);

  // HAE AVOIMET TYÖT
  useEffect(() => {
    async function loadTasks() {
      const q = query(
        collection(db, "tasks"),
        where("status", "==", "open"), // työ on avoin
        orderBy("createdAt", "desc")   // uusimmat ensin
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

  if (loading) return <p className="p-8">Ladataan...</p>;

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold">Avoimet työt</h1>

      {tasks.length === 0 && (
        <p className="text-black">Ei avoimia töitä tällä hetkellä.</p>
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

          <button
            onClick={() => router.push(`/task/${task.id}`)}
            className="mt-3 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Katso tarkemmin
          </button>
        </div>
      ))}
    </div>
  );
}
