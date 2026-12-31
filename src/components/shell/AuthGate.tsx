"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";

const REMEMBER_KEY = "mapeagrotools_remember_email";

function TopoContoursFrame() {
  return (
    <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="pointer-events-none fixed inset-0 h-full w-full" fill="none">
      <g stroke="#1b4332" strokeOpacity="0.14" strokeWidth="1.6">
        <path d="M-90 -40 C 70 60, 210 10, 290 150 C 350 255, 220 340, 120 390 C 20 440, -40 410, -90 430" />
        <path d="M-90 15 C 45 95, 165 65, 230 175 C 280 260, 175 320, 90 355 C 15 385, -35 365, -90 380" />
        <path d="M-90 75 C 25 135, 120 115, 170 200 C 210 265, 130 300, 60 322 C 10 338, -35 325, -90 335" />
        <path d="M-90 140 C 10 180, 75 170, 110 220 C 135 258, 85 280, 30 292" />
        <path d="M-110 510 C 40 470, 185 520, 265 630 C 335 725, 280 865, 150 940" />
        <path d="M-110 565 C 25 530, 145 570, 210 660 C 265 735, 220 845, 105 940" />
        <path d="M-110 620 C 10 590, 105 620, 155 690 C 195 748, 160 830, 60 940" />
        <path d="M-30 700 C 45 675, 105 705, 112 765 C 120 825, 65 875, -10 860 C -60 850, -75 720, -30 700 Z" />
        <path d="M1530 -40 C 1370 55, 1230 15, 1150 155 C 1090 260, 1215 350, 1325 395 C 1420 432, 1480 410, 1530 430" />
        <path d="M1530 20 C 1395 95, 1275 70, 1210 180 C 1160 265, 1260 325, 1350 360 C 1425 388, 1480 368, 1530 382" />
        <path d="M1530 80 C 1415 135, 1320 120, 1270 205 C 1230 270, 1310 302, 1380 324 C 1435 340, 1480 328, 1530 338" />
        <path d="M1530 145 C 1435 182, 1365 172, 1330 222 C 1305 258, 1355 280, 1410 294" />
        <path d="M1550 500 C 1395 465, 1255 515, 1175 625 C 1105 720, 1160 860, 1290 940" />
        <path d="M1550 555 C 1410 525, 1295 565, 1230 655 C 1175 732, 1220 842, 1335 940" />
        <path d="M1550 615 C 1425 585, 1335 615, 1285 685 C 1245 742, 1280 825, 1380 940" />
        <path d="M1465 695 C 1390 672, 1332 702, 1325 762 C 1318 822, 1372 872, 1445 858 C 1495 848, 1510 715, 1465 695 Z" />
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