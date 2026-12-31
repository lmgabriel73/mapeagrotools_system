"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { submitAccessRequest } from "@/lib/supabase/access-request";

const REMEMBER_KEY = "mapeagrotools_remember_email";

function TopoContoursFrame() {
  return (
    <img
      src="/login-topo-bg.png"
      alt=""
      aria-hidden="true"
      className="pointer-events-none fixed top-1/2 left-1/2 h-[640px] w-[580px] max-w-full -translate-x-1/2 -translate-y-1/2 object-contain select-none"
    />
  );
}

export function AuthGate({ children }: { children: ReactNode }) {
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(REMEMBER_KEY);
      if (saved) setEmail(saved);
      if (
        window.location.hash.includes("type=recovery") ||
        window.location.search.includes("type=recovery")
      ) {
        setRecoveryMode(true);
      }
    } catch {}

    try {
      const supabase = getSupabaseClient();
      supabase.auth.getSession().then(({ data }) => {
        setAuthenticated(Boolean(data.session?.user));
        setChecking(false);
      });
      const { data: sub } = supabase.auth.onAuthStateChange((ev, session) => {
        if (ev === "PASSWORD_RECOVERY") {
          setRecoveryMode(true);
          setMsg("Digite e confirme sua nova senha.");
        }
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

  const handleRequestAccess = async () => {
    setBusy(true);
    setMsg("Verificando e-mail...");
    const feedback = await submitAccessRequest(email, "");
    setMsg(feedback);
    setBusy(false);
  };

  const handleReset = async () => {
    const clean = email.trim();
    if (!clean) return setMsg("Digite seu e-mail no campo acima antes de pedir a redefinição.");
    setBusy(true);
    setMsg("Enviando link de redefinição...");
    const { error } = await getSupabaseClient().auth.resetPasswordForEmail(clean, {
      redirectTo: window.location.origin,
    });
    setMsg(error ? error.message : "Link de redefinição enviado para o seu e-mail.");
    setBusy(false);
  };

  const handleUpdatePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) return setMsg("A nova senha precisa ter pelo menos 6 caracteres.");
    if (newPassword !== confirmPassword) return setMsg("As senhas digitadas não coincidem.");
    setBusy(true);
    setMsg("Salvando nova senha...");
    const { error } = await getSupabaseClient().auth.updateUser({ password: newPassword });
    if (error) {
      setMsg(error.message);
      setBusy(false);
      return;
    }
    setNewPassword("");
    setConfirmPassword("");
    setRecoveryMode(false);
    setMsg("");
    setBusy(false);
    window.history.replaceState(null, "", window.location.pathname);
  };

  if (checking) {
    return <div className="flex min-h-screen items-center justify-center bg-[#f1f5f3] font-mono text-xs text-[#1b4332]">Verificando sessão no Supabase...</div>;
  }
  if (authenticated && !recoveryMode) return <>{children}</>;

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f1f5f3] p-4 text-[#1b4332]">
      <TopoContoursFrame />
      {recoveryMode ? (
        <form onSubmit={handleUpdatePassword} className="relative z-10 flex w-full max-w-[330px] flex-col items-center">
          <img src="/logo-login.png" alt="Logo MapeagroTools" className="mb-5 h-24 w-24 rounded-full bg-[#111111] object-contain p-1" />
          <h1 className="mb-6 text-lg font-bold tracking-wider text-[#1b4332]">DEFINIR NOVA SENHA</h1>
          <input type="password" required minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Nova senha (mín. 6 caracteres)" aria-label="Nova senha" className="mb-4 h-11 w-full rounded-full border-2 border-[#1b4332] bg-[#f1f5f3]/80 px-4 text-center text-sm text-[#1b4332] placeholder:text-[#3d5a4c] focus:outline-none" />
          <input type="password" required minLength={6} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirmar nova senha" aria-label="Confirmar nova senha" className="mb-5 h-11 w-full rounded-full border-2 border-[#1b4332] bg-[#f1f5f3]/80 px-4 text-center text-sm text-[#1b4332] placeholder:text-[#3d5a4c] focus:outline-none" />
          {msg && <p className="mb-4 w-full rounded-xl border border-[#1b4332]/25 bg-white/85 px-3 py-1.5 text-center font-mono text-[10.5px] text-[#1b4332]">{msg}</p>}
          <button type="submit" disabled={busy} className="mb-4 h-11 w-56 cursor-pointer rounded-full bg-[#2d6342] text-sm font-semibold text-white hover:bg-[#234f34] disabled:opacity-60">Salvar nova senha</button>
          <button type="button" onClick={() => { setRecoveryMode(false); setMsg(""); }} className="cursor-pointer text-xs text-[#264637] underline underline-offset-2">Voltar ao login</button>
        </form>
      ) : (
        <form onSubmit={handleSignIn} className="relative z-10 flex w-full max-w-[330px] flex-col items-center">
          <img src="/logo-login.png" alt="Logo MapeagroTools" className="mb-5 h-24 w-24 rounded-full bg-[#111111] object-contain p-1" />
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
          <button type="submit" disabled={busy} className="mb-4 h-11 w-56 cursor-pointer rounded-full bg-[#2d6342] text-sm font-semibold text-white hover:bg-[#234f34] disabled:opacity-60">Entrar</button>
          <button type="button" disabled={busy} onClick={handleRequestAccess} className="mb-3 h-9 w-48 cursor-pointer rounded-full border border-[#1b4332] bg-[#f1f5f3]/75 text-xs font-medium text-[#1b4332] hover:bg-[#e3ece7] disabled:opacity-60">Solicitar acesso</button>
          <p className="max-w-[260px] text-center text-[11px] leading-relaxed text-[#264637]/80">Acesso restrito a usuários autorizados. Digite seu e-mail acima e clique em Solicitar acesso.</p>
        </form>
      )}
    </div>
  );
}