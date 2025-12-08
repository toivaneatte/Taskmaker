"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter, useParams } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import { useProfile } from "@/hooks/useProfile";
import { db } from "@/lib/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import dynamic from "next/dynamic";
import HeaderDashboardButton from "@/components/HeaderDashboardButton";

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

  if (loading) return <p className="p-8">Ladataan...</p>;

  if (!task) {
    return (
      <div className="p-8">
        <HeaderDashboardButton />
        <h1 className="text-2xl font-bold mt-4">Työtä ei löytynyt</h1>
        <p className="mt-2">Tämä työ ei ole enää saatavilla.</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <HeaderDashboardButton />

      <div className="bg-white p-6 border rounded shadow space-y-4 text-black">
        <h1 className="text-3xl font-bold">{task.title}</h1>

        <div className="space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-gray-600">Kuvaus</h2>
            <p className="text-lg">{task.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-600">Päivämäärä</h3>
              <p>{task.date}</p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-600">Aika</h3>
              <p>{task.time}</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-600">Osoite</h3>
            <p>{task.address}</p>
          </div>

          {task.price && (
            <div>
              <h3 className="text-sm font-semibold text-gray-600">Hinta</h3>
              <p className="text-2xl font-bold text-green-600">{task.price} €</p>
            </div>
          )}

          {/* STATUKSEN NÄYTTÖ */}
          <div>
            <h3 className="text-sm font-semibold text-gray-600">Status</h3>
            <p>
              {task.status === "open" && (
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                  Avoin
                </span>
              )}
              {task.status === "assigned" && (
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                  Otettu vastaan
                </span>
              )}
              {task.status === "completed" && (
                <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm font-medium">
                  Valmis
                </span>
              )}
            </p>
          </div>

          {/* NÄYTÄ TYÖNTEKIJÄ JOS OTETTU VASTAAN */}
          {task.workerName && (
            <div>
              <h3 className="text-sm font-semibold text-gray-600">Työntekijä</h3>
              <p>{task.workerName}</p>
            </div>
          )}
        </div>

        {/* KARTTA */}
        {task.location && (
          <div className="mt-4">
            <h3 className="text-sm font-semibold text-gray-600 mb-2">Sijainti kartalla</h3>
            <MapView position={task.location} />
          </div>
        )}

        {/* OTA VASTAAN -NAPPI */}
        {canAcceptTask && (
          <button
            onClick={handleAcceptTask}
            disabled={accepting}
            className="w-full mt-6 px-6 py-3 bg-green-600 text-white font-semibold rounded hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {accepting ? "Otetaan vastaan..." : "Ota työ vastaan"}
          </button>
        )}

        {/* VIESTI JOS EI VOI OTTAA VASTAAN */}
        {!canAcceptTask && task.status === "open" && profile?.role !== "worker" && (
          <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded text-black">
            <p className="text-sm">Vain hyväksytyt työntekijät voivat ottaa töitä vastaan.</p>
          </div>
        )}

        {!canAcceptTask && task.status === "assigned" && (
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded text-black">
            <p className="text-sm">Tämä työ on jo otettu vastaan.</p>
          </div>
        )}
      </div>
    </div>
  );
}
