export function RibbonIcon({
  name,
  className = "h-4 w-4",
}: {
  name: string;
  className?: string;
}) {
  const key = name.trim();
  const base = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: `${className} shrink-0`,
    "aria-hidden": true,
  };

  switch (key) {
    case "Novo":
      return (
        <svg {...base}>
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
          <path d="M14 3v5h5M12 12v6M9 15h6" />
        </svg>
      );
    case "Salvar":
    case "Salvar como":
      return (
        <svg {...base}>
          <path d="M5 4h11l3 3v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" />
          <path d="M8 4v5h7V4M8 20v-6h8v6" />
        </svg>
      );
    case "Abrir":
      return (
        <svg {...base}>
          <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v1H3V7z" />
          <path d="M3 10h18l-1.5 8a2 2 0 0 1-2 1.6H6.5a2 2 0 0 1-2-1.6L3 10z" />
        </svg>
      );
    case "Copiar Original":
      return (
        <svg {...base}>
          <rect x="9" y="9" width="10" height="11" rx="1.5" />
          <path d="M5 15V5a1.5 1.5 0 0 1 1.5-1.5H15" />
        </svg>
      );
    case "Colar Original":
      return (
        <svg {...base}>
          <rect x="6" y="5" width="12" height="15" rx="1.5" />
          <path d="M9 5V3.5h6V5M9 11h6M9 15h4" />
        </svg>
      );
    case "Desfazer":
      return (
        <svg {...base}>
          <path d="M9 7 4 12l5 5" />
          <path d="M4 12h11a5 5 0 0 1 0 10h-2" />
        </svg>
      );
    case "Refazer":
      return (
        <svg {...base}>
          <path d="m15 7 5 5-5 5" />
          <path d="M20 12H9a5 5 0 0 0 0 10h2" />
        </svg>
      );
    case "Selecionar":
      return (
        <svg {...base}>
          <path d="m5 4 6.5 16 2.3-6.2L20 11.5 5 4z" />
        </svg>
      );
    case "Offset":
      return (
        <svg {...base}>
          <path d="M4 16 16 4M8 20 20 8" />
        </svg>
      );
    case "Linha":
      return (
        <svg {...base}>
          <path d="M5 19 19 5" />
          <circle cx="5" cy="19" r="1.5" />
          <circle cx="19" cy="5" r="1.5" />
        </svg>
      );
    case "Polilinha":
      return (
        <svg {...base}>
          <path d="M4 17 9 8l6 6 5-9" />
          <circle cx="4" cy="17" r="1.2" />
          <circle cx="9" cy="8" r="1.2" />
          <circle cx="15" cy="14" r="1.2" />
          <circle cx="20" cy="5" r="1.2" />
        </svg>
      );
    case "Círculo":
      return (
        <svg {...base}>
          <circle cx="12" cy="12" r="7.5" />
        </svg>
      );
    case "Arco":
      return (
        <svg {...base}>
          <path d="M5 17a8 8 0 0 1 14-6" />
          <circle cx="5" cy="17" r="1.2" />
          <circle cx="19" cy="11" r="1.2" />
        </svg>
      );
    case "Retângulo":
      return (
        <svg {...base}>
          <rect x="4" y="6" width="16" height="12" rx="1" />
        </svg>
      );
    case "Medida":
      return (
        <svg {...base}>
          <rect x="3" y="8" width="18" height="8" rx="1" />
          <path d="M7 8v3M11 8v2M15 8v3M19 8v2" />
        </svg>
      );
    case "+ Point":
      return (
        <svg {...base}>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 4v4M12 16v4M4 12h4M16 12h4" />
        </svg>
      );
    case "Join":
      return (
        <svg {...base}>
          <path d="M4 12h5l3-4 3 8 3-4h2" />
        </svg>
      );
    case "Texto":
      return (
        <svg {...base}>
          <rect x="4" y="4" width="16" height="16" rx="1.5" />
          <path d="M8.5 16.5 12 7.5l3.5 9M9.7 13.8h4.6" />
        </svg>
      );
    case "Cortar imagem":
      return (
        <svg {...base}>
          <path d="M7 3v14h14M3 7h14v14" />
        </svg>
      );
    case "Hachura":
      return (
        <svg {...base}>
          <rect x="4" y="4" width="16" height="16" rx="1" />
          <path d="M4 10 10 4M4 16 16 4M8 20 20 8M14 20 20 14" />
        </svg>
      );
    case "Imagem":
      return (
        <svg {...base}>
          <rect x="4" y="5" width="16" height="14" rx="1.5" />
          <circle cx="9" cy="10" r="1.4" />
          <path d="m4 17 5-4 4 3 3-2 4 3" />
        </svg>
      );
    case "OSNAP":
      return (
        <svg {...base}>
          <rect x="5" y="5" width="14" height="14" rx="1" />
          <path d="M5 5l14 14M19 5 5 19" />
        </svg>
      );
    case "Config.":
      return (
        <svg {...base}>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8" />
        </svg>
      );
    case "Zoom":
      return (
        <svg {...base}>
          <circle cx="11" cy="11" r="6" />
          <path d="m20 20-4.2-4.2" />
        </svg>
      );
    case "Regen":
      return (
        <svg {...base}>
          <path d="M20 12a8 8 0 1 1-2.3-5.6L20 8.5" />
          <path d="M20 4v4.5h-4.5" />
        </svg>
      );
    case "Ins. Coord.":
      return (
        <svg {...base}>
          <circle cx="12" cy="12" r="7" />
          <path d="M12 3v18M3 12h18" />
        </svg>
      );
    case "PPP IBGE":
      return (
        <svg {...base}>
          <circle cx="12" cy="7" r="2.2" />
          <path d="M12 9.2V20M8 20h8M6.5 4.8a7.8 7.8 0 0 1 11 0" />
        </svg>
      );
    default:
      return (
        <svg {...base}>
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
          <path d="M14 3v5h5M8.5 13h7M8.5 16.5h5" />
        </svg>
      );
  }
}