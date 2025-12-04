import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { useUser } from "./useUser";

export function useProfile() {
  const user = useUser();
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    if (!user) return;

    async function load() {
      const snap = await getDoc(doc(db, "profiles", user.uid));
      if (snap.exists()) setProfile(snap.data());
    }

    load();
  }, [user]);

  return profile;
}
