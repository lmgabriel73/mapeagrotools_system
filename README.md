# MapeagroTools — Engenharia e Agrimensura Rural

Aplicação web/desktop em **Next.js + TypeScript + Zustand + Supabase** hospedada na **Vercel**, com estado compartilhado entre as **6 abas principais** (`DESENHO`, `IMPORTAR`, `EXPORTAR`, `SALA TÉCNICA`, `DOCUMENTOS` e `CONFIGURAÇÕES`) e os **3 módulos técnicos complementares** (`CÁLCULOS`, `AJUSTAMENTO RTK` e `RECONSTITUIÇÃO`).

## Padrões geométricos e de saída
- **Sistema de referência:** `SIRGAS 2000` com todos os fusos UTM do Brasil (`18N`–`22N` e `18S`–`25S`).
- **Normalização de perímetros:** início no **vértice mais ao norte** (desempate pelo mais a oeste) e orientação em **sentido horário**.
- **Precisão numérica:** coordenadas planas `X`/`Y` (e distâncias/sigmas horizontais) com **4 casas decimais** e altitude `Z` (e desníveis/sigmas verticais) com **3 casas decimais**.

## Formatos suportados
- **Entrada:** `TXT`, `CSV`, `RW5`, `DXF` (`VERTEX` / `LWPOLYLINE`), `GPX`, `KML`, `GeoJSON`, XML OpenDocument (`perimetro_1.xml` / `content.xml`), `.geoflux` e `.reconstituicao`.
- **Saída:** `TXT`, `CSV`, `DXF`, `KML`, `GeoJSON`, `SIG-RI` (ONR), XML ODS (`perimetro_1`), prancha `SVG`/PDF, memorial descritivo, tabela analítica, termo de anuência, requerimento ao cartório, laudo técnico, relatório RTK, `.geoflux` e `.reconstituicao`.

## Execução local e deploy
1. Instale as dependências com `npm install`.
2. Configure `.env.local` a partir de `.env.example` com `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` e `NEXT_PUBLIC_ADMIN_EMAIL`.
3. Execute `supabase/schema.sql` no SQL Editor do Supabase (incluindo `GRANT` e políticas RLS).
4. Rode `npm run dev` para uso local ou `npm run build` antes do push para deploy automático na Vercel.
