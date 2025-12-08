"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter, useParams } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import { useProfile } from "@/hooks/useProfile";
import { db } from "@/lib/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import dynamic from "next/dynamic";
import PremiumHeader from "@/components/PremiumHeader";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

interface Task {
  id: string;
  title: string;
  description: string;
  price: number | null;
  date: string;
  time: string;
  address: string;
  location?: { lat: number; lng: number };
  status: string;
  userId: string;
  workerId?: string;
  workerName?: string;
  createdAt: any;
}

export default function TaskDetailPage() {
  const user = useUser();
  const profile = useProfile();
  const router = useRouter();
  const params = useParams();
  const taskId = params?.id as string;

  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);

  // HAKU TYÖN TIEDOT
  useEffect(() => {
    if (!taskId) return;

    async function loadTask() {
      try {
        const taskDoc = await getDoc(doc(db, "tasks", taskId));

        if (taskDoc.exists()) {
          setTask({ id: taskDoc.id, ...taskDoc.data() } as Task);
        } else {
          setTask(null);
        }
      } catch (error) {
        console.error("Virhe haettaessa työtä:", error);
        setTask(null);
      } finally {
        setLoading(false);
      }
    }

    loadTask();
  }, [taskId]);

  // OTA VASTAAN -TOIMINTO
  async function handleAcceptTask() {
    if (!user || !profile || !task) return;

    // Vain työntekijät voivat ottaa työtä vastaan
    if (profile.role !== "worker" || profile.status !== "active") {
      alert("Vain hyväksytyt työntekijät voivat ottaa töitä vastaan.");
      return;
    }

    // Tarkista onko työ jo otettu vastaan
    if (task.status !== "open") {
      alert("Tämä työ on jo otettu vastaan.");
      return;
    }

    setAccepting(true);

    try {
      await updateDoc(doc(db, "tasks", taskId), {
        status: "assigned",
        workerId: user.uid,
        workerName: `${profile.firstName} ${profile.lastName}`,
      });

      // Päivitä paikallinen tila
      setTask({
        ...task,
        status: "assigned",
        workerId: user.uid,
        workerName: `${profile.firstName} ${profile.lastName}`,
      });

      alert("Työ otettu vastaan onnistuneesti!");
      router.push("/my-tasks");
    } catch (error) {
      console.error("Virhe otettaessa työtä vastaan:", error);
      alert("Virhe otettaessa työtä vastaan. Yritä uudelleen.");
    } finally {
      setAccepting(false);
    }
  }

  // Tarkista voiko käyttäjä ottaa työn vastaan
  const canAcceptTask = useMemo(() => {
    if (!user || !profile || !task) return false;
    if (profile.role !== "worker") return false;
    if (profile.status !== "active") return false;
    if (task.status !== "open") return false;
    if (task.workerId) return false;
    return true;
  }, [user, profile, task]);

  if (loading) {
    return (
      <>
        <PremiumHeader />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-white text-lg font-semibold">Ladataan työtä...</p>
          </div>
        </div>
      </>
    );
  }

  if (!task) {
    return (
      <>
        <PremiumHeader />
        <div className="min-h-screen p-4 sm:p-8 flex items-center justify-center">
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center max-w-md">
            <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-5xl">❌</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Työtä ei löytynyt</h1>
            <p className="text-gray-600 mb-6">Tämä työ ei ole enää saatavilla.</p>
            <button
              onClick={() => router.push("/dashboard")}
              className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all"
            >
              Palaa etusivulle
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PremiumHeader />
      <div className="min-h-screen p-4 sm:p-8">
        <div className="max-w-5xl mx-auto">
          {/* Task Card */}
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
            {/* Header with Status */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-6 flex justify-between items-start">
              <h1 className="text-4xl font-bold text-white">{task.title}</h1>
              <div>
                {task.status === "open" && (
                  <span className="px-4 py-2 bg-green-500 text-white rounded-full text-sm font-semibold shadow-lg">
                    ● Avoin
                  </span>
                )}
                {task.status === "assigned" && (
                  <span className="px-4 py-2 bg-blue-500 text-white rounded-full text-sm font-semibold shadow-lg">
                    ● Käynnissä
                  </span>
                )}
                {task.status === "completed" && (
                  <span className="px-4 py-2 bg-gray-500 text-white rounded-full text-sm font-semibold shadow-lg">
                    ✓ Valmis
                  </span>
                )}
              </div>
            </div>

            {/* Content */}
            <div className="p-8 space-y-6">
              {/* Description */}
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 border border-gray-200">
                <h2 className="text-sm font-bold text-gray-600 uppercase tracking-wide mb-3">Kuvaus</h2>
                <p className="text-gray-800 text-lg leading-relaxed">{task.description}</p>
              </div>

              {/* Details Grid */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-200">
                  <div className="flex items-center space-x-3 mb-3">
                    <span className="text-3xl">📅</span>
                    <h3 className="text-sm font-bold text-gray-600 uppercase tracking-wide">Päivämäärä</h3>
                  </div>
                  <p className="text-xl font-semibold text-gray-900">{task.date}</p>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200">
                  <div className="flex items-center space-x-3 mb-3">
                    <span className="text-3xl">🕐</span>
                    <h3 className="text-sm font-bold text-gray-600 uppercase tracking-wide">Aika</h3>
                  </div>
                  <p className="text-xl font-semibold text-gray-900">{task.time}</p>
                </div>
              </div>

              {/* Address */}
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-6 border border-amber-200">
                <div className="flex items-start space-x-3">
                  <span className="text-3xl">📍</span>
                  <div className="flex-1">
                    <h3 className="text-sm font-bold text-gray-600 uppercase tracking-wide mb-2">Osoite</h3>
                    <p className="text-lg font-semibold text-gray-900">{task.address}</p>
                  </div>
                </div>
              </div>

              {/* Price */}
              {task.price && (
                <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl p-6 shadow-lg">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wide mb-2">Palkka</h3>
                  <p className="text-5xl font-bold text-white">{task.price} €</p>
                </div>
              )}

              {/* Worker Info */}
              {task.workerName && (
                <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl p-6 border border-indigo-200">
                  <div className="flex items-center space-x-3">
                    <span className="text-3xl">👷</span>
                    <div>
                      <h3 className="text-sm font-bold text-gray-600 uppercase tracking-wide">Työntekijä</h3>
                      <p className="text-lg font-semibold text-gray-900 mt-1">{task.workerName}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Map */}
              {task.location && (
                <div className="bg-white rounded-xl p-6 border-2 border-gray-200">
                  <h3 className="text-sm font-bold text-gray-600 uppercase tracking-wide mb-4 flex items-center">
                    <span className="text-2xl mr-2">🗺️</span>
                    Sijainti kartalla
                  </h3>
                  <div className="rounded-lg overflow-hidden">
                    <MapView position={task.location} />
                  </div>
                </div>
              )}

              {/* Accept Button */}
              {canAcceptTask && (
                <button
                  onClick={handleAcceptTask}
                  disabled={accepting}
                  className="w-full px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xl font-bold rounded-xl shadow-xl hover:shadow-2xl hover:from-green-600 hover:to-emerald-600 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all transform hover:scale-105"
                >
                  {accepting ? "Otetaan vastaan..." : "✓ Ota työ vastaan"}
                </button>
              )}

              {/* Info Messages */}
              {!canAcceptTask && task.status === "open" && profile?.role !== "worker" && (
                <div className="bg-yellow-50 border-2 border-yellow-300 rounded-xl p-6">
                  <div className="flex items-start space-x-3">
                    <span className="text-3xl">⚠️</span>
                    <div>
                      <h4 className="font-bold text-yellow-900 mb-1">Ei käyttöoikeutta</h4>
                      <p className="text-yellow-800">Vain hyväksytyt työntekijät voivat ottaa töitä vastaan.</p>
                    </div>
                  </div>
                </div>
              )}

              {!canAcceptTask && task.status === "assigned" && (
                <div className="bg-blue-50 border-2 border-blue-300 rounded-xl p-6">
                  <div className="flex items-start space-x-3">
                    <span className="text-3xl">ℹ️</span>
                    <div>
                      <h4 className="font-bold text-blue-900 mb-1">Työ varattu</h4>
                      <p className="text-blue-800">Tämä työ on jo otettu vastaan.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
