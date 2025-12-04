"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import { useProfile } from "@/hooks/useProfile";
import { db } from "@/lib/firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";

export default function AdminUsersPage() {
  const router = useRouter();
  const user = useUser();
  const profile = useProfile();

  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // ADMIN-SUOJAUS
  useEffect(() => {
    if (user === undefined) return;

    if (user === null) {
      router.push("/auth/login");
      return;
    }

    if (profile && !profile.isAdmin) {
      router.push("/dashboard");
      return;
    }
  }, [user, profile, router]);

  // HAE KAIKKI PROFILIT FIRESTORESTA
  useEffect(() => {
    async function loadUsers() {
      // Profiles are stored in the "profiles" collection (see register flow),
      // so query that collection instead of a non-existent "users" collection.
      const q = query(collection(db, "profiles"));
      const snap = await getDocs(q);

      const result = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));

      setUsers(result);
      setLoading(false);
    }

    loadUsers();
  }, []);

  if (loading) return <p className="p-8 text-black">Ladataan...</p>;

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-10">
      <h1 className="text-3xl font-bold">Kaikki käyttäjät</h1>

      {users.length === 0 && <p className="text-black">Ei käyttäjiä vielä.</p>}

      <div className="space-y-4">
        {users.map((u) => (
          <div
            key={u.id}
            className="bg-white p-4 border rounded shadow flex flex-col md:flex-row justify-between gap-4"
          >
            <div>
              <h2 className="text-xl font-semibold text-black">
                {u.firstName} {u.lastName}
              </h2>
              <p className="text-black"><strong>Email:</strong> {u.email}</p>
              <p className="text-black"><strong>Puhelin:</strong> {u.phone}</p>
              <p className="text-black"><strong>Ikä:</strong> {u.age}</p>
            </div>

            <div className="text-sm space-y-1 text-right md:text-right text-black">
              <p>
                <strong>Rooli:</strong>{" "}
                {u.role === "customer" ? "Asiakas" : "Työntekijä"}
              </p>
              <p>
                <strong>Status:</strong>{" "}
                {u.status === "active"
                  ? "Aktiivinen"
                  : u.status === "pending"
                  ? "Odottaa hyväksyntää"
                  : "Hylätty"}
              </p>

              <p className="text-black">
                UID: {u.id}
              </p>

              {/* Tämä voidaan myöhemmin tehdä linkiksi /admin/user/[id] */}
              <button
                className="mt-2 px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-700"
                onClick={() => alert("Profiilisivu voidaan tehdä myöhemmin")}
              >
                Näytä profiili
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
