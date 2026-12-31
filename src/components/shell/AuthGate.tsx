"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";

export function AuthGate({ children }: { children: ReactNode }) {
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      const supabase = getSupabaseClient();
      supabase.auth.getSession().then(({ data }) => {
        setAuthenticated(Boolean(data.session?.user));
        setChecking(false);
      });
      const { data: sub } = supabase.auth.onAuthStateChange((_ev, session) => {
        setAuthenticated(Boolean(session?.user));
        setChecking(false);
      });
      return () => sub.subscription.unsubscribe();
    } catch {
      setMsg("Configuração do Supabase ausente.");
      setChecking(false);
      return undefined;
    }
  }, []);

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg("Entrando...");
    const { error } = await getSupabaseClient().auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setMsg(error ? error.message : "");
    setBusy(false);
  };

  const handleSignUp = async () => {
    setBusy(true);
    setMsg("Criando conta...");
    const { error } = await getSupabaseClient().auth.signUp({
      email: email.trim(),
      password,
    });
    setMsg(
      error
        ? error.message
        : "Conta criada. Confirme seu e-mail (se exigido) e clique em Entrar."
    );
    setBusy(false);
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#eef2f6] font-mono text-xs text-[#334155]">
        Verificando sessão no Supabase...
      </div>
    );
  }

  if (authenticated) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#eef2f6] p-4">
      <form
        onSubmit={handleSignIn}
        className="w-full max-w-sm space-y-3 rounded border border-[#cbd5e1] bg-white p-6 shadow-sm"
      >
        <div className="flex items-center gap-2.5 border-b border-[#e2e8f0] pb-3">
          <img
            src="/logo-mapeagrotools.png"
            alt="Logo MapeagroTools"
            className="h-9 w-9 object-contain"
          />
          <div>
            <h1 className="text-sm font-bold text-[#1f2933]">MapeagroTools</h1>
            <p className="text-[11px] text-[#5c6873]">
              Engenharia e Agrimensura Rural
            </p>
          </div>
        </div>

        <label className="block text-[11px] font-medium text-[#334155]">
          E-mail
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
            className="mt-1 w-full rounded border border-[#cbd5e1] px-2.5 py-1.5 text-xs text-[#0f172a]"
          />
        </label>

        <label className="block text-[11px] font-medium text-[#334155]">
          Senha
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1 w-full rounded border border-[#cbd5e1] px-2.5 py-1.5 text-xs text-[#0f172a]"
          />
        </label>

        {msg && (
          <p className="rounded border border-[#e2e8f0] bg-[#f8fafc] px-2 py-1 font-mono text-[10.5px] text-[#334155]">
            {msg}
          </p>
        )}

        <div className="flex gap-2 pt-1">
          <button
            type="submit"
            disabled={busy}
            className="flex-1 cursor-pointer rounded bg-[#1e9e54] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#178244] disabled:opacity-60"
          >
            Entrar
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleSignUp}
            className="cursor-pointer rounded border border-[#cbd5e1] bg-white px-3 py-1.5 text-xs font-medium text-[#1e293b] hover:bg-[#f1f5f9] disabled:opacity-60"
          >
            Cadastrar
          </button>
        </div>
      </form>
    </div>
  );
}