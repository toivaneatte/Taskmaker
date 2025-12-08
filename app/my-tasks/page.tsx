"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import { useProfile } from "@/hooks/useProfile";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, updateDoc, doc } from "firebase/firestore";
import HeaderDashboardButton from "@/components/HeaderDashboardButton";

interface Task {
  id: string;
  title: string;
  description: string;
  price: number | null;
  date: string;
  time: string;
  address: string;
  status: string;
  workerId?: string;
  workerName?: string;
}

export default function MyTasksPage() {
  const user = useUser();
  const profile = useProfile();
  const router = useRouter();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [completingId, setCompletingId] = useState<string | null>(null);

  // TARKISTA KÄYTTÄJÄ
  useEffect(() => {
    if (user === undefined) return;

    // Ei kirjautunut
    if (user === null) {
      router.push("/auth/login");
      return;
    }

    // Jos ei työntekijä
    if (profile && profile.role !== "worker") {
      router.push("/dashboard");
      return;
    }

    // Jos työntekijä mutta ei hyväksytty
    if (profile && profile.status !== "active") {
      router.push("/dashboard");
      return;
    }
  }, [user, profile, router]);

  // HAE OMAT TYÖT
  useEffect(() => {
    if (!user) return;

    async function loadMyTasks() {
      try {
        const q = query(
          collection(db, "tasks"),
          where("workerId", "==", user.uid)
        );

        const snap = await getDocs(q);
        const result = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as Task[];

        setTasks(result);
      } catch (error) {
        console.error("Virhe haettaessa töitä:", error);
      } finally {
        setLoading(false);
      }
    }

    loadMyTasks();
  }, [user]);

  // MERKITSE VALMIIKSI
  async function handleCompleteTask(taskId: string) {
    setCompletingId(taskId);

    try {
      await updateDoc(doc(db, "tasks", taskId), {
        status: "completed",
      });

      // Päivitä paikallinen tila
      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId ? { ...task, status: "completed" } : task
        )
      );

      alert("Työ merkitty valmiiksi!");
    } catch (error) {
      console.error("Virhe merkittäessä työtä valmiiksi:", error);
      alert("Virhe merkittäessä työtä valmiiksi. Yritä uudelleen.");
    } finally {
      setCompletingId(null);
    }
  }

  if (loading) return <p className="p-8">Ladataan...</p>;

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <HeaderDashboardButton />

      <h1 className="text-3xl font-bold">Omat työt</h1>

      {tasks.length === 0 && (
        <div className="bg-white p-6 border rounded shadow text-black">
          <p>Et ole vielä ottanut yhtään työtä vastaan.</p>
          <a
            href="/available-tasks"
            className="mt-4 inline-block px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Selaa avoimia töitä
          </a>
        </div>
      )}

      {tasks.map((task) => (
        <div
          key={task.id}
          className="bg-white p-6 border rounded shadow space-y-3 text-black"
        >
          <div className="flex justify-between items-start">
            <h2 className="text-2xl font-semibold">{task.title}</h2>

            {/* STATUS BADGE */}
            {task.status === "assigned" && (
              <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                Käynnissä
              </span>
            )}
            {task.status === "completed" && (
              <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                Valmis
              </span>
            )}
          </div>

          <p className="text-gray-700">{task.description}</p>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-semibold">Päivä:</span> {task.date}
            </div>
            <div>
              <span className="font-semibold">Aika:</span> {task.time}
            </div>
          </div>

          <div className="text-sm">
            <span className="font-semibold">Osoite:</span> {task.address}
          </div>

          {task.price && (
            <div className="text-lg font-bold text-green-600">
              Hinta: {task.price} €
            </div>
          )}

          <div className="flex gap-3 pt-3">
            <button
              onClick={() => router.push(`/task/${task.id}`)}
              className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
              Katso tarkemmin
            </button>

            {task.status === "assigned" && (
              <button
                onClick={() => handleCompleteTask(task.id)}
                disabled={completingId === task.id}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-400"
              >
                {completingId === task.id ? "Merkitään..." : "Merkitse valmiiksi"}
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
