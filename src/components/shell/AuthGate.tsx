"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";

const REMEMBER_KEY = "mapeagrotools_remember_email";

function TopoContoursFrame() {
  return (
    <svg
      viewBox="0 0 580 640"
      aria-hidden="true"
      className="pointer-events-none fixed top-1/2 left-1/2 h-[640px] w-[580px] max-w-full -translate-x-1/2 -translate-y-1/2"
      style={{
        WebkitMaskImage:
          "linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)",
        maskImage:
          "linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)",
      }}
      fill="none"
    >
      <g stroke="#1b4332" strokeOpacity="0.13" strokeWidth="1.25">
        <path d="M52 -10 C 66 42, 74 92, 48 138 C 30 168, 70 185, 118 205 C 142 215, 146 238, 125 256 C 92 282, 42 268, 12 246" />
        <path d="M84 -10 C 98 35, 102 80, 82 118 C 68 144, 98 162, 134 176" />
        <path d="M114 -10 C 122 25, 124 62, 112 92" />
        <path d="M12 146 C 48 158, 92 182, 98 214 C 103 238, 72 246, 40 232 C 18 222, 8 198, 12 146 Z" />
        <path d="M12 318 C 58 308, 114 316, 132 332 C 144 342, 128 354, 92 356 C 54 358, 22 372, 12 396" />
        <path d="M12 358 C 52 368, 86 392, 118 424 C 132 438, 134 452, 116 456 C 84 462, 44 446, 12 432" />
        <path d="M12 462 C 58 466, 104 480, 126 508 C 140 526, 122 558, 108 592 C 100 612, 88 628, 74 650" />
        <path d="M12 496 C 48 502, 82 518, 92 546 C 100 568, 84 598, 52 612 C 26 624, 12 608, 12 572" />
        <path d="M24 532 C 42 522, 62 534, 62 558 C 62 580, 44 592, 26 584 C 14 578, 14 538, 24 532 Z" />

        <path d="M462 -10 C 446 34, 438 72, 456 102 C 472 128, 518 122, 568 104" />
        <path d="M494 -10 C 480 28, 474 58, 488 78 C 500 94, 534 88, 568 74" />
        <path d="M528 -10 C 518 18, 516 40, 528 50 C 538 58, 554 52, 568 44" />
        <path d="M438 158 C 474 146, 524 152, 568 176" />
        <path d="M436 186 C 474 178, 522 192, 568 228" />
        <path d="M438 268 C 462 232, 512 224, 548 256 C 574 280, 574 328, 542 344 C 508 360, 464 334, 442 298 C 434 285, 433 276, 438 268 Z" />
        <path d="M466 276 C 482 254, 514 252, 532 274 C 546 290, 542 316, 524 322 C 504 328, 478 310, 468 292 C 464 285, 464 280, 466 276 Z" />
        <path d="M438 368 C 476 382, 524 388, 568 380" />
        <path d="M442 444 C 482 414, 532 406, 568 424" />
        <path d="M466 516 C 488 468, 532 448, 568 472" />
        <path d="M484 650 C 472 598, 482 528, 516 502 C 538 486, 558 496, 568 518" />
        <path d="M518 650 C 508 608, 516 556, 542 538 C 554 530, 562 534, 568 544" />
      </g>
    </svg>
  );
}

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
    } catch {}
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
  const saveEmail = (val: string) => {
    try {
      if (remember && val) window.localStorage.setItem(REMEMBER_KEY, val);
      else window.localStorage.removeItem(REMEMBER_KEY);
    } catch {}
  };

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    const clean = email.trim();
    saveEmail(clean);
    setBusy(true);
    setMsg("Entrando...");
    const { error } = await getSupabaseClient().auth.signInWithPassword({ email: clean, password });
    setMsg(error ? error.message : "");
    setBusy(false);
  };

  const handleSignUp = async () => {
    const clean = email.trim();
    if (!clean || !password) return setMsg("Preencha e-mail e senha para criar sua conta.");
    saveEmail(clean);
    setBusy(true);
    setMsg("Criando conta...");
    const { error } = await getSupabaseClient().auth.signUp({ email: clean, password });
    setMsg(error ? error.message : "Conta criada. Confirme seu e-mail (se exigido) e clique em Entrar.");
    setBusy(false);
  };

  const handleReset = async () => {
    const clean = email.trim();
    if (!clean) return setMsg("Digite seu e-mail no campo acima antes de pedir a redefinição.");
    setBusy(true);
    setMsg("Enviando link de redefinição...");
    const { error } = await getSupabaseClient().auth.resetPasswordForEmail(clean, { redirectTo: window.location.origin });
    setMsg(error ? error.message : "Link de redefinição enviado para o seu e-mail.");
    setBusy(false);
  };

  if (checking) return <div className="flex min-h-screen items-center justify-center bg-[#f1f5f3] font-mono text-xs text-[#1b4332]">Verificando sessão no Supabase...</div>;
  if (authenticated) return <>{children}</>;

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f1f5f3] p-4 text-[#1b4332]">
      <TopoContoursFrame />
      <form onSubmit={handleSignIn} className="relative z-10 flex w-full max-w-[330px] flex-col items-center">
        <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full border-[3.5px] border-[#1b4332] bg-[#f1f5f3]/85">
          <svg viewBox="0 0 24 24" className="h-12 w-12 fill-[#1b4332]" aria-hidden="true"><circle cx="12" cy="8.2" r="3.8" /><path d="M5 18.8c0-3.2 3.1-5.3 7-5.3s7 2.1 7 5.3v.7H5v-.7Z" /></svg>
        </div>
        <h1 className="mb-6 text-lg font-bold tracking-wider text-[#1b4332]">ACESSO DE USUÁRIO</h1>
        <div className="mb-4 flex h-11 w-full items-center overflow-hidden rounded-full border-2 border-[#1b4332] bg-[#f1f5f3]/80">
          <span className="flex h-full w-11 shrink-0 items-center justify-center border-r-2 border-[#1b4332]">
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-[#1b4332]" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="8" r="3.5" /><path d="M5.5 19c.6-3.2 3.2-5 6.5-5s5.9 1.8 6.5 5" /></svg>
          </span>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Usuário (e-mail)" aria-label="Usuário" className="h-full flex-1 bg-transparent px-4 text-center text-sm text-[#1b4332] placeholder:text-[#3d5a4c] focus:outline-none" />
        </div>
        <div className="mb-4 flex h-11 w-full items-center overflow-hidden rounded-full border-2 border-[#1b4332] bg-[#f1f5f3]/80">
          <span className="flex h-full w-11 shrink-0 items-center justify-center border-r-2 border-[#1b4332]">
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-[#1b4332]" strokeWidth="1.8" aria-hidden="true"><rect x="6" y="10.5" width="12" height="9" rx="1.8" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></svg>
          </span>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Senha" aria-label="Senha" className="h-full flex-1 bg-transparent px-4 text-center text-sm text-[#1b4332] placeholder:text-[#3d5a4c] focus:outline-none" />
        </div>
        <div className="mb-6 flex w-full items-center justify-between px-1 text-xs text-[#264637]">
          <label className="flex cursor-pointer items-center gap-1.5 select-none"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-3.5 w-3.5 accent-[#1b4332]" />Lembrar de mim</label>
          <button type="button" disabled={busy} onClick={handleReset} className="cursor-pointer underline underline-offset-2 hover:text-[#122d22] disabled:opacity-60">Esqueceu a senha?</button>
        </div>
        {msg && <p className="mb-4 w-full rounded-xl border border-[#1b4332]/25 bg-white/85 px-3 py-1.5 text-center font-mono text-[10.5px] text-[#1b4332]">{msg}</p>}
        <button type="submit" disabled={busy} className="mb-7 h-11 w-56 cursor-pointer rounded-full bg-[#2d6342] text-sm font-semibold text-white hover:bg-[#234f34] disabled:opacity-60">Entrar</button>
        <p className="mb-2 text-xs text-[#264637]">Ainda não tem conta?</p>
        <button type="button" disabled={busy} onClick={handleSignUp} className="h-9 w-48 cursor-pointer rounded-full border border-[#1b4332] bg-[#f1f5f3]/75 text-xs font-medium text-[#1b4332] hover:bg-[#e3ece7] disabled:opacity-60">Criar conta</button>
      </form>
    </div>
  );
}