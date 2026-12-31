"use client";

import { useEffect, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";

const ADMIN_EMAIL = (process.env.NEXT_PUBLIC_ADMIN_EMAIL || "lmgabriel73@gmail.com").trim().toLowerCase();

interface AccessRequestRow {
  id: string;
  email: string;
  full_name: string | null;
  approved: boolean;
  created_at: string;
}

export function AccessRequestsPanel() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [rows, setRows] = useState<AccessRequestRow[]>([]);
  const [msg, setMsg] = useState("");

  const loadRows = async () => {
    const { data, error } = await getSupabaseClient()
      .from("access_requests")
      .select("id, email, full_name, approved, created_at")
      .order("created_at", { ascending: false });
    if (error) {
      setMsg(error.message);
      return;
    }
    setRows((data ?? []) as AccessRequestRow[]);
    setMsg(`${(data ?? []).length} solicitação(ões) carregada(s).`);
  };

  useEffect(() => {
    getSupabaseClient()
      .auth.getUser()
      .then(({ data }) => {
        const current = (data.user?.email ?? "").trim().toLowerCase();
        if (current && current === ADMIN_EMAIL) {
          setIsAdmin(true);
          loadRows();
        }
      });
  }, []);

  if (!isAdmin) return null;

  const toggleApproval = async (row: AccessRequestRow) => {
    const next = !row.approved;
    const { error } = await getSupabaseClient()
      .from("access_requests")
      .update({ approved: next })
      .eq("id", row.id);
    if (error) {
      setMsg(error.message);
      return;
    }
    await loadRows();
    setMsg(`${row.email}: ${next ? "aprovado" : "bloqueado"}.`);
  };

  const removeRow = async (row: AccessRequestRow) => {
    const { error } = await getSupabaseClient()
      .from("access_requests")
      .delete()
      .eq("id", row.id);
    if (error) {
      setMsg(error.message);
      return;
    }
    await loadRows();
    setMsg(`${row.email} removido.`);
  };

  return (
    <div className="mb-3 space-y-2 rounded border border-[#cfd8e3] bg-[#f4f7fa] p-3 text-[11px]">
      <div className="flex flex-wrap items-center gap-2">
        <strong className="text-[#1f2933]">Solicitações de acesso (Admin):</strong>
        <button
          type="button"
          onClick={loadRows}
          className="cursor-pointer rounded border border-[#cbd5e1] bg-white px-2 py-0.5 font-medium text-[#1e293b]"
        >
          Atualizar lista
        </button>
        {msg && <span className="font-mono text-[10px] text-[#475569]">{msg}</span>}
      </div>
      {rows.length > 0 && (
        <div className="overflow-x-auto rounded border border-[#cbd5e1] bg-white font-mono text-[10.5px]">
          {rows.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center gap-2 border-b border-[#e6ebef] px-2 py-1 last:border-b-0">
              <span className="font-semibold text-[#0f172a]">{r.email}</span>
              <span className={r.approved ? "text-[#15803d]" : "text-[#b45309]"}>
                {r.approved ? "APROVADO" : "PENDENTE"}
              </span>
              <button
                type="button"
                onClick={() => toggleApproval(r)}
                className="ml-auto cursor-pointer rounded border border-[#264653] bg-white px-2 py-0.5 font-sans text-[10px] font-medium text-[#264653]"
              >
                {r.approved ? "Revogar" : "Aprovar"}
              </button>
              <button
                type="button"
                onClick={() => removeRow(r)}
                className="cursor-pointer rounded border border-[#fecaca] bg-[#fef2f2] px-2 py-0.5 font-sans text-[10px] font-medium text-[#b91c1c]"
              >
                Excluir
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}