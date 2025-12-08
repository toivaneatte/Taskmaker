"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { db } from "@/lib/firebase";
import {
  doc,
  getDoc,
  updateDoc
} from "firebase/firestore";
import { useUser } from "@/hooks/useUser";
import { useProfile } from "@/hooks/useProfile";

export default function TaskPage({ params }: { params: { id: string } }) {
  const taskId = params.id;
  const user = useUser();
  const profile = useProfile();
  const router = useRouter();

  const [task, setTask] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  // 🔐 Salli vain kirjautunut työntekijä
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

  // 🔍 HAE TYÖ FIRESTORESTA
  useEffect(() => {
    async function loadTask() {
      const snap = await getDoc(doc(db, "tasks", taskId));

      if (!snap.exists()) {
        setMsg("Työtä ei löytynyt.");
        setLoading(false);
        return;
      }

      setTask({ id: snap.id, ...snap.data() });
      setLoading(false);
    }

    loadTask();
  }, [taskId]);

  // 🔥 VARAA TYÖ
  async function handleAccept() {
    if (!user) return;

    try {
      await updateDoc(doc(db, "tasks", taskId), {
        status: "in_progress",
        acceptedBy: user.uid,
        acceptedAt: new Date(),
      });

      setMsg("Työ varattu onnistuneesti!");
      router.push("/my-jobs"); // Tehdään tämä sivu seuraavaksi
    } catch (err: any) {
      setMsg("Virhe työn varaamisessa: " + err.message);
    }
  }

  if (loading) return <p className="p-8">Ladataan...</p>;

  if (!task) return <p className="p-8">Työtä ei löytynyt</p>;

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-6 text-black">
      <h1 className="text-3xl font-bold">{task.title}</h1>

      <p>{task.description}</p>

      <p><strong>Päivä:</strong> {task.date}</p>
      <p><strong>Aika:</strong> {task.time}</p>
      <p><strong>Osoite:</strong> {task.address}</p>

      {task.price && (
        <p><strong>Hinta:</strong> {task.price} €</p>
      )}

      <p><strong>Ilmoittanut käyttäjä:</strong> {task.userId}</p>

      {msg && <p className="text-blue-600 mt-2">{msg}</p>}

      {task.status === "open" ? (
        <button
          onClick={handleAccept}
          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
        >
          Varaa työ
        </button>
      ) : (
        <p className="text-red-600 font-semibold">
          Tämä työ on jo varattu.
        </p>
      )}
    </div>
  );
}
