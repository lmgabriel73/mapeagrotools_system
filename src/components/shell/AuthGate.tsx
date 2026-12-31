"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";

const REMEMBER_KEY = "mapeagrotools_remember_email";

const TOPO_BG = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://w3.org" width="600" height="600" viewBox="0 0 600 600" fill="none">
    <g stroke="#1b4332" stroke-opacity="0.08" stroke-width="1.4">
      <path d="M-40 90 C 80 40, 140 160, 260 110 S 460 20, 640 95"/>
      <path d="M-40 140 C 70 85, 160 210, 280 155 S 470 75, 640 145"/>
      <path d="M-40 200 C 95 140, 180 265, 310 210 S 485 135, 640 205"/>
      <path d="M20 340 C 120 270, 220 390, 150 470 S -10 430, 20 340 Z"/>
      <path d="M55 365 C 115 320, 175 395, 130 440 S 25 415, 55 365 Z"/>
      <path d="M410 310 C 510 245, 620 340, 560 450 S 360 395, 410 310 Z"/>
      <path d="M450 340 C 510 300, 570 360, 535 415 S 420 385, 450 340 Z"/>
      <path d="M-40 530 C 120 480, 240 580, 390 520 S 540 460, 640 535"/>
    </g>
  </svg>`
)}")`;

export function AuthGate({ children }: { children: ReactNode }) {
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(REMEMBER_KEY);
      if (saved) setEmail(saved);
    } catch {
      // ignora caso localStorage esteja indisponível
    }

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

  const persistEmailPreference = (value: string) => {
    try {
      if (remember && value) {
        window.localStorage.setItem(REMEMBER_KEY, value);
      } else {
        window.localStorage.removeItem(REMEMBER_KEY);
      }
    } catch {
      // ignora erro de armazenamento
    }
  };

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    persistEmailPreference(cleanEmail);
    setBusy(true);
    setMsg("Entrando...");
    const { error } = await getSupabaseClient().auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    setMsg(error ? error.message : "");
    setBusy(false);
  };

  const handleSignUp = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setMsg("Preencha e-mail e senha para criar sua conta.");
      return;
    }
    persistEmailPreference(cleanEmail);
    setBusy(true);
    setMsg("Criando conta...");
    const { error } = await getSupabaseClient().auth.signUp({
      email: cleanEmail,
      password,
    });
    setMsg(
      error
        ? error.message
        : "Conta criada. Confirme seu e-mail (se exigido) e clique em Entrar."
    );
    setBusy(false);
  };

  const handleResetPassword = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setMsg("Digite seu e-mail no campo acima antes de pedir a redefinição.");
      return;
    }
    setBusy(true);
    setMsg("Enviando link de redefinição...");
    const { error } = await getSupabaseClient().auth.resetPasswordForEmail(
      cleanEmail,
      { redirectTo: window.location.origin }
    );
    setMsg(
      error
        ? error.message
        : "Link de redefinição enviado para o seu e-mail."
    );
    setBusy(false);
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f1f5f3] font-mono text-xs text-[#1b4332]">
        Verificando sessão no Supabase...
      </div>
    );
  }

  if (authenticated) {
    return <>{children}</>;
  }

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-[#f1f5f3] bg-repeat p-4 text-[#1b4332]"
      style={{ backgroundImage: TOPO_BG }}
    >
      <form
        onSubmit={handleSignIn}
        className="flex w-full max-w-[330px] flex-col items-center"
      >
        <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full border-[3.5px] border-[#1b4332] bg-[#f1f5f3]/80">
          <svg
            viewBox="0 0 24 24"
            className="h-12 w-12 fill-[#1b4332]"
            aria-hidden="true"
          >
            <circle cx="12" cy="8.2" r="3.8" />
            <path d="M5 18.8c0-3.2 3.1-5.3 7-5.3s7 2.1 7 5.3v.7H5v-.7Z" />
          </svg>
        </div>

        <h1 className="mb-6 text-lg font-bold tracking-wider text-[#1b4332]">
          ACESSO DE USUÁRIO
        </h1>

        <div className="mb-4 flex h-11 w-full items-center overflow-hidden rounded-full border-2 border-[#1b4332] bg-[#f1f5f3]/75">
          <span className="flex h-full w-11 shrink-0 items-center justify-center border-r-2 border-[#1b4332]">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 fill-none stroke-[#1b4332]"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="3.5" />
              <path d="M5.5 19c.6-3.2 3.2-5 6.5-5s5.9 1.8 6.5 5" />
            </svg>
          </span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Usuário (e-mail)"
            aria-label="Usuário"
            className="h-full flex-1 bg-transparent px-4 text-center text-sm text-[#1b4332] placeholder:text-[#3d5a4c] focus:outline-none"
          />
        </div>

        <div className="mb-4 flex h-11 w-full items-center overflow-hidden rounded-full border-2 border-[#1b4332] bg-[#f1f5f3]/75">
          <span className="flex h-full w-11 shrink-0 items-center justify-center border-r-2 border-[#1b4332]">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 fill-none stroke-[#1b4332]"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <rect x="6" y="10.5" width="12" height="9" rx="1.8" />
              <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
            </svg>
          </span>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Senha"
            aria-label="Senha"
            className="h-full flex-1 bg-transparent px-4 text-center text-sm text-[#1b4332] placeholder:text-[#3d5a4c] focus:outline-none"
          />
        </div>

        <div className="mb-6 flex w-full items-center justify-between px-1 text-xs text-[#264637]">
          <label className="flex cursor-pointer items-center gap-1.5 select-none">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-3.5 w-3.5 accent-[#1b4332]"
            />
            Lembrar de mim
          </label>
          <button
            type="button"
            disabled={busy}
            onClick={handleResetPassword}
            className="cursor-pointer underline underline-offset-2 hover:text-[#122d22] disabled:opacity-60"
          >
            Esqueceu a senha?
          </button>
        </div>

        {msg && (
          <p className="mb-4 w-full rounded-xl border border-[#1b4332]/25 bg-white/85 px-3 py-1.5 text-center font-mono text-[10.5px] text-[#1b4332]">
            {msg}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="mb-7 h-11 w-56 cursor-pointer rounded-full bg-[#2d6342] text-sm font-semibold text-white transition-colors hover:bg-[#234f34] disabled:opacity-60"
        >
          Entrar
        </button>

        <p className="mb-2 text-xs text-[#264637]">Ainda não tem conta?</p>
        <button
          type="button"
          disabled={busy}
          onClick={handleSignUp}
          className="h-9 w-48 cursor-pointer rounded-full border border-[#1b4332] bg-[#f1f5f3]/70 text-xs font-medium text-[#1b4332] transition-colors hover:bg-[#e3ece7] disabled:opacity-60"
        >
          Criar conta
        </button>
      </form>
    </div>
  );
}