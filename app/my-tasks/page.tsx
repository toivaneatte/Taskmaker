"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import { useProfile } from "@/hooks/useProfile";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, updateDoc, doc } from "firebase/firestore";
import PremiumHeader from "@/components/PremiumHeader";
import TaskCard from "@/components/TaskCard";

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

  if (loading) {
    return (
      <>
        <PremiumHeader />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-white text-lg font-semibold">Ladataan töitä...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PremiumHeader />
      <div className="min-h-screen p-4 sm:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-2">
              Omat työt 💼
            </h1>
            <p className="text-gray-600 text-lg">
              {tasks.length} {tasks.length === 1 ? "työ" : "työtä"} yhteensä
            </p>
          </div>

          {/* Empty State */}
          {tasks.length === 0 && (
            <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-5xl">📭</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Ei vielä töitä</h2>
              <p className="text-gray-600 mb-6">Et ole vielä ottanut yhtään työtä vastaan.</p>
              <button
                onClick={() => router.push("/available-tasks")}
                className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all"
              >
                Selaa avoimia töitä
              </button>
            </div>
          )}

          {/* Tasks Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onComplete={handleCompleteTask}
                showActions={true}
                actionType="worker"
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
