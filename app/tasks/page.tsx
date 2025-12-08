"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, deleteDoc, doc } from "firebase/firestore";
import { useUser } from "@/hooks/useUser";
import { useRouter } from "next/navigation";
import PremiumHeader from "@/components/PremiumHeader";
import TaskCard from "@/components/TaskCard";

type Task = {
  id: string;
  title: string;
  description: string;
  price: number | null;
  date: string;
  time: string;
  address: string;
  location?: { lat: number; lng: number } | null;
  status?: string;
  workerId?: string;
  workerName?: string;
};

export default function MyTasksPage() {
  const user = useUser();
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  // POISTA TYÖ
  async function handleDeleteTask(taskId: string) {
    if (!confirm("Haluatko varmasti poistaa tämän työn?")) return;

    try {
      await deleteDoc(doc(db, "tasks", taskId));
      setTasks(tasks.filter(t => t.id !== taskId));
    } catch (error) {
      console.error("Error deleting task:", error);
      alert("Virhe poistettaessa työtä");
    }
  }

  // OHJAUS JOS EI KIRJAUTUNUT
  useEffect(() => {
    if (user === undefined) return;
    if (user === null) router.push("/auth/login");
  }, [user, router]);

  // HAETAAN KÄYTTÄJÄN OMAT TYÖT
  useEffect(() => {
    if (user === undefined || user === null) return;

    async function fetchTasks() {
      try {
        const q = query(
          collection(db, "tasks"),
          where("userId", "==", user!.uid)
        );

        const snapshot = await getDocs(q);
        const result: Task[] = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            title: data.title || "",
            description: data.description || "",
            price: data.price || null,
            date: data.date || "",
            time: data.time || "",
            address: data.address || "",
            location: data.location || null,
            status: data.status || "open",
            workerId: data.workerId || undefined,
            workerName: data.workerName || undefined,
          };
        }).sort((a, b) => {
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        });

        setTasks(result);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching tasks:", error);
        setLoading(false);
      }
    }

    fetchTasks();
  }, [user]);

  if (user === undefined || loading) {
    return (
      <>
        <PremiumHeader />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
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
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
              Omat työni 📋
            </h1>
            <p className="text-gray-600 text-lg">
              {tasks.length} {tasks.length === 1 ? "työ" : "työtä"} julkaistu
            </p>
          </div>

          {/* Empty State */}
          {tasks.length === 0 && (
            <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-5xl">📭</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Ei vielä töitä</h2>
              <p className="text-gray-600 mb-6">Aloita luomalla ensimmäinen työsi!</p>
              <button
                onClick={() => router.push("/create-task")}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all"
              >
                Luo työ
              </button>
            </div>
          )}

          {/* Tasks Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onDelete={handleDeleteTask}
                showActions={true}
                actionType="customer"
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
