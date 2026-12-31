export type CadActionType =
  | "novo"
  | "salvar"
  | "salvar-como"
  | "copiar-original"
  | "colar-original"
  | "desfazer"
  | "refazer"
  | "offset"
  | "retangulo"
  | "circulo"
  | "join"
  | "texto"
  | "hachura"
  | "imagem"
  | "cortar-imagem"
  | "osnap-toggle"
  | "zoom-ext"
  | "regen";

export function dispatchCadAction(action: CadActionType) {
  window.dispatchEvent(new CustomEvent<CadActionType>("mapeagro:cad-action", { detail: action }));
}