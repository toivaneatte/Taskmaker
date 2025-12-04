"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import { useProfile } from "@/hooks/useProfile";
import { db } from "@/lib/firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";

export default function AdminAllTasks() {
  const user = useUser();
  const profile = useProfile();
  const router = useRouter();

  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user === undefined) return;
    if (user === null) router.push("/auth/login");
    if (profile && !profile.isAdmin) router.push("/dashboard");
  }, [user, profile]);

  useEffect(() => {
    async function fetchTasks() {
      const q = query(collection(db, "tasks"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);

      const result = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setTasks(result);
      setLoading(false);
    }

    fetchTasks();
  }, []);

  if (loading) return <p className="p-8 text-black">Ladataan...</p>;

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-white underline">Kaikki työpyynnöt</h1>

      {tasks.length === 0 && (
        <p className="text-black">Ei työpyyntöjä vielä.</p>
      )}

      {tasks.map((task) => (
        <div key={task.id} className="border p-4 bg-white shadow rounded">
          <h2 className="text-xl font-bold text-black underline">{task.title}</h2>
          <p className="text-gray-700 text-black">{task.description}</p>

          <p className="text-black"><strong>Päivä:</strong> {task.date}</p>
          <p className="text-black"><strong>Aika:</strong> {task.time}</p>
          <p className="text-black"><strong>Osoite:</strong> {task.address}</p>

          {task.price && <p className="text-black"><strong>Hinta:</strong> {task.price} €</p>}

          <p className="text-sm text-gray-500 mt-2 text-black">
            Luonut käyttäjä: {task.userId}
          </p>
        </div>
      ))}
    </div>
  );
}
