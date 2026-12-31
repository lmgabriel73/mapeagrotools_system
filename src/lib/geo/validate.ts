import type { CoordPoint } from "@/store/types";
import { normalizePolygon } from "@/lib/geo/normalize-polygon";

export interface ValidationIssue {
  level: "erro" | "aviso";
  vertexCode?: string;
  message: string;
}

export function validateForOds(points: CoordPoint[]): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const ordered = normalizePolygon(points);

  if (ordered.length < 3) {
    issues.push({
      level: "erro",
      message: "O perímetro precisa ter pelo menos 3 vértices.",
    });
    return issues;
  }

  const seenCodes = new Set<string>();
  for (const pt of ordered) {
    if (!pt.code.trim()) {
      issues.push({ level: "erro", message: `Vértice ${pt.id} sem código.` });
    } else if (seenCodes.has(pt.code.trim())) {
      issues.push({
        level: "erro",
        vertexCode: pt.code,
        message: `Código duplicado: ${pt.code}.`,
      });
    }
    seenCodes.add(pt.code.trim());

    if (![pt.x, pt.y, pt.z].every(Number.isFinite)) {
      issues.push({
        level: "erro",
        vertexCode: pt.code,
        message: `Coordenada inválida em ${pt.code}.`,
      });
    }
    if (!pt.method?.trim()) {
      issues.push({
        level: "aviso",
        vertexCode: pt.code,
        message: `Método de posicionamento ausente em ${pt.code}.`,
      });
    }
    if (!pt.confrontante?.trim()) {
      issues.push({
        level: "aviso",
        vertexCode: pt.code,
        message: `Confrontante não informado no trecho de ${pt.code}.`,
      });
    }
  }

  return issues;
}
