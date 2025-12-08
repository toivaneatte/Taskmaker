"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, orderBy, deleteDoc, doc } from "firebase/firestore";
import { useUser } from "@/hooks/useUser";
import { useRouter } from "next/navigation";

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

  // POISTAN TYÖN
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
        console.log("Fetching tasks for user:", user.uid);
        
        const q = query(
          collection(db, "tasks"),
          where("userId", "==", user!.uid)
        );

        const snapshot = await getDocs(q);
        console.log("Query result count:", snapshot.size);
        console.log("Query snapshot docs:", snapshot.docs.map(doc => ({ id: doc.id, data: doc.data() })));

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
          // Sort by date descending in JavaScript as temporary workaround
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        });

        console.log("Mapped tasks:", result);
        setTasks(result);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching tasks:", error);
        if (error instanceof Error) {
          console.error("Error message:", error.message);
        }
        setLoading(false);
      }
    }

    fetchTasks();
  }, [user]);

  if (user === undefined || loading) {
    return <p className="p-8">Ladataan...</p>;
  }

  if (tasks.length === 0) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-4 text-white">Omat työni</h1>
        <p className="text-white">Sinulla ei ole vielä yhtään luotua työtä.</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-black">Omat työni</h1>

      {tasks.map((task) => (
        <div key={task.id} className="border p-4 rounded shadow-sm bg-white flex flex-col">
          <div className="flex justify-between items-start mb-2">
            <h2 className="text-xl font-bold text-black underline">{task.title}</h2>

            {/* STATUS BADGE */}
            {task.status === "open" && (
              <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                Avoin
              </span>
            )}
            {task.status === "assigned" && (
              <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                Otettu vastaan
              </span>
            )}
            {task.status === "completed" && (
              <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-medium">
                Valmis
              </span>
            )}
          </div>

          <p className="text-gray-700 mb-2 text-black">{task.description}</p>

          <div className="text-sm space-y-1 text-black">
            <p><strong>Päivä:</strong> {task.date}</p>
            <p><strong>Aika:</strong> {task.time}</p>
            <p><strong>Osoite:</strong> {task.address}</p>

            {task.price !== null && (
              <p><strong>Hinta:</strong> {task.price} €</p>
            )}

            {/* NÄYTÄ TYÖNTEKIJÄ */}
            {task.workerName && (
              <p className="mt-2 p-2 bg-blue-50 rounded border border-blue-200">
                <strong>Työntekijä:</strong> {task.workerName}
              </p>
            )}

            {task.location && (
              <p className="mt-2">
                <a
                  href={`https://www.google.com/maps?q=${task.location.lat},${task.location.lng}`}
                  target="_blank"
                  className="text-blue-600 underline"
                >
                  Näytä kartalla
                </a>
              </p>
            )}
          </div>

          <div className="mt-4 flex gap-3">
            <button
              onClick={() => router.push(`/task/${task.id}`)}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Katso tarkemmin
            </button>

            <button
              onClick={() => handleDeleteTask(task.id)}
              className="ml-auto bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 hover:scale-105 cursor-pointer transition"
            >
              Poista
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
