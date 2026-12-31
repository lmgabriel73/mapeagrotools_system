"use client";

import { useEffect, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";

export function AuthBar() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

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

  const handleSignIn = async () => {
    setMsg("Entrando...");
    const { error } = await getSupabaseClient().auth.signInWithPassword({ email, password });
    setMsg(error ? error.message : "Sessão iniciada.");
  };

  const handleSignUp = async () => {
    setMsg("Criando conta...");
    const { error } = await getSupabaseClient().auth.signUp({ email, password });
    setMsg(error ? error.message : "Conta criada. Confira seu e-mail se confirmação estiver ativa.");
  };

  const handleSignOut = async () => {
    await getSupabaseClient().auth.signOut();
    setMsg("Sessão encerrada.");
  };

  if (userEmail) {
    return (
      <div className="mb-2 flex flex-wrap items-center gap-2 rounded border border-[#bbf7d0] bg-[#f0fdf4] px-2.5 py-1 text-[11px] text-[#14532d]">
        <span>Autenticado: <strong>{userEmail}</strong></span>
        <button type="button" onClick={handleSignOut} className="cursor-pointer rounded border border-[#86efac] bg-white px-2 py-0.5 font-medium text-[#166534]">
          Sair
        </button>
        {msg && <span className="font-mono text-[10px]">{msg}</span>}
      </div>
    );
  }

  return (
    <div className="mb-2 flex flex-wrap items-center gap-2 rounded border border-[#fde68a] bg-[#fffbeb] px-2.5 py-1 text-[11px] text-[#78350f]">
      <strong>Login Supabase:</strong>
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" className="w-40 rounded border border-[#fcd34d] bg-white px-1.5 py-0.5 text-[#1e293b]" />
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="senha" className="w-28 rounded border border-[#fcd34d] bg-white px-1.5 py-0.5 text-[#1e293b]" />
      <button type="button" onClick={handleSignIn} className="cursor-pointer rounded bg-[#264653] px-2.5 py-0.5 font-semibold text-white">Entrar</button>
      <button type="button" onClick={handleSignUp} className="cursor-pointer rounded border border-[#cbd5e1] bg-white px-2 py-0.5 font-medium text-[#1e293b]">Cadastrar</button>
      {msg && <span className="font-mono text-[10px]">{msg}</span>}
    </div>
  );
}