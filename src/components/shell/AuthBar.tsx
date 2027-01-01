"use client";

import { useEffect, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";

export function AuthBar() {
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    try {
      const supabase = getSupabaseClient();
      supabase.auth.getUser().then(({ data }) => {
        setUserEmail(data.user?.email ?? null);
      });
      const { data: sub } = supabase.auth.onAuthStateChange((_ev, session) => {
        setUserEmail(session?.user?.email ?? null);
      });
      return () => sub.subscription.unsubscribe();
    } catch {
      return undefined;
    }
  }, []);

  if (!userEmail) return null;

  return (
    <div className="flex shrink-0 items-center gap-2 rounded border border-[#bbf7d0] bg-[#f0fdf4] px-2.5 py-1 text-[10.5px] text-[#14532d]">
      <span>
        Autenticado: <strong>{userEmail}</strong>
      </span>
      <button
        type="button"
        onClick={() => getSupabaseClient().auth.signOut()}
        className="cursor-pointer rounded border border-[#86efac] bg-white px-2 py-0.5 text-[10px] font-medium text-[#166534] hover:bg-[#dcfce7]"
      >
        Sair
      </button>
    </div>
  );
}