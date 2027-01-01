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
    <div className="flex shrink-0 items-center gap-2 rounded border border-white/20 bg-white/10 px-2 py-0.5 text-[10.5px] text-white">
      <span className="max-w-[210px] truncate">{userEmail}</span>
      <button
        type="button"
        onClick={() => getSupabaseClient().auth.signOut()}
        className="cursor-pointer rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-white hover:bg-white/25"
      >
        Sair
      </button>
    </div>
  );
}