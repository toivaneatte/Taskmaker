"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import { useProfile } from "@/hooks/useProfile";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where, orderBy } from "firebase/firestore";
import PremiumHeader from "@/components/PremiumHeader";
import TaskCard from "@/components/TaskCard";

export default function AvailableTasksPage() {
  const user = useUser();
  const profile = useProfile();
  const router = useRouter();

  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // KÄYTTÄJÄN ROLLI JA STATUS TARKISTUS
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

  // HAE AVOIMET TYÖT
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

  if (loading) {
    return (
      <>
        <PremiumHeader />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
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
            <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-2">
              Avoimet työt 🎯
            </h1>
            <p className="text-gray-600 text-lg">
              {tasks.length} {tasks.length === 1 ? "työ" : "työtä"} odottaa tekijäänsä
            </p>
          </div>

          {/* Empty State */}
          {tasks.length === 0 && (
            <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-5xl">😴</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Ei avoimia töitä</h2>
              <p className="text-gray-600">Tarkista myöhemmin uudelleen!</p>
            </div>
          )}

          {/* Tasks Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} showActions={true} actionType="view-only" />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
