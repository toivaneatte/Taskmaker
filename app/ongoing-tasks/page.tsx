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

export default function OngoingTasksPage() {
  const user = useUser();
  const profile = useProfile();
  const router = useRouter();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [completingId, setCompletingId] = useState<string | null>(null);

  // TARKISTA KÄYTTÄJÄ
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

  // HAE MENEILLÄÄN OLEVAT TYÖT
  useEffect(() => {
    if (!user) return;

    async function loadOngoingTasks() {
      try {
        const q = query(
          collection(db, "tasks"),
          where("workerId", "==", user.uid),
          where("status", "==", "assigned")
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

    loadOngoingTasks();
  }, [user]);

  // MERKITSE VALMIIKSI
  async function handleCompleteTask(taskId: string) {
    setCompletingId(taskId);

    try {
      await updateDoc(doc(db, "tasks", taskId), {
        status: "completed",
      });

      setTasks((prev) => prev.filter((task) => task.id !== taskId));

      alert("Työ merkitty valmiiksi! ✅");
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
            <div className="w-16 h-16 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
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
            <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-2">
              Meneillään olevat työt 🔥
            </h1>
            <p className="text-gray-600 text-lg">
              {tasks.length} {tasks.length === 1 ? "työ" : "työtä"} käynnissä
            </p>
          </div>

          {/* Empty State */}
          {tasks.length === 0 && (
            <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-5xl">📭</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Ei meneillään olevia töitä</h2>
              <p className="text-gray-600 mb-6">Selaa avoimia töitä ja ota uusi työ vastaan!</p>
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
