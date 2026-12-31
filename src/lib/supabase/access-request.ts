import { getSupabaseClient } from "@/lib/supabase/client";

export async function submitAccessRequest(email: string, fullName: string): Promise<string> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail) return "Informe um e-mail válido.";
  const supabase = getSupabaseClient();

  const { data: approved } = await supabase.rpc("is_email_approved", {
    target_email: cleanEmail,
  });

  if (approved) {
    const { error } = await supabase.auth.signInWithOtp({
      email: cleanEmail,
      options: { emailRedirectTo: window.location.origin },
    });
    return error
      ? error.message
      : "Seu e-mail já está autorizado. Enviamos um link de acesso para sua caixa de entrada.";
  }

  const { error } = await supabase.from("access_requests").insert({
    email: cleanEmail,
    full_name: fullName.trim() || null,
    approved: false,
  });

  if (error) {
    if (error.code === "23505") {
      return "Solicitação já registrada. Aguarde a liberação pelo administrador.";
    }
    return error.message;
  }

  return "Solicitação enviada. Assim que o administrador aprovar, clique aqui novamente para receber o link.";
}