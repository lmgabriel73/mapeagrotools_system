
  const selectedPt = ordered.find((p) => p.id === selectedId) ?? null;
  const gridStep = niceStep((width - pad * 2) / scale);
  const wLeft = toWorld(0, height).x;
  const wRight = toWorld(width, 0).x;
  const wBottom = toWorld(0, height).y;
  const wTop = toWorld(width, 0).y;
  const xTicks: number[] = [];
  for (let gx = Math.ceil(wLeft / gridStep) * gridStep; gx <= wRight; gx += gridStep) xTicks.push(gx);
  const yTicks: number[] = [];
  for (let gy = Math.ceil(wBottom / gridStep) * gridStep; gy <= wTop; gy += gridStep) yTicks.push(gy);
  const polyPoints = ordered.map((p) => { const s = toScreen(p.x, p.y); return `${s.sx.toFixed(2)},${s.sy.toFixed(2)}`; }).join(" ");

  return (
    <div className="mb-3 overflow-hidden rounded border border-[#b8c4cf] bg-white text-[11px]">
      <div className="flex flex-wrap items-center gap-2 border-b border-[#cbd5e1] bg-[#eef2f5] px-2.5 py-1 text-[10.5px]">
        <button type="button" onClick={() => setShowProps((v) => !v)} className="cursor-pointer rounded border border-[#94a3b8] bg-white px-2 py-0.5 font-semibold text-[#1e293b]">Propriedades</button>
        <button type="button" onClick={() => setOsnap((v) => !v)} className={`cursor-pointer rounded px-2 py-0.5 font-semibold ${osnap ? "bg-[#1e9e54] text-white" : "border border-[#cbd5e1] bg-white text-[#475569]"}`}>OSNAP</button>
        <button type="button" onClick={() => setOrtho((v) => !v)} className={`cursor-pointer rounded px-2 py-0.5 font-semibold ${ortho ? "bg-[#1e9e54] text-white" : "border border-[#cbd5e1] bg-white text-[#475569]"}`}>ORTHO</button>
        <button type="button" onClick={() => setShowExt((v) => !v)} className={`cursor-pointer rounded px-2 py-0.5 font-medium ${showExt ? "border border-[#1e9e54] bg-[#e6f6ec] text-[#136c39]" : "border border-[#cbd5e1] bg-white text-[#475569]"}`}>Extensão</button>
        <span className="rounded border border-[#cbd5e1] bg-white px-2 py-0.5 font-mono text-[#1e293b]">SIRGAS2000</span>
        <span className="text-[#475569]">UTM fuso:</span>
        <select value={utmZone} onChange={(e) => setUtmZone(e.target.value as BrazilUtmZone)} className="rounded border border-[#cbd5e1] bg-white px-1.5 py-0.5 font-mono">
          {BRAZIL_UTM_ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
        </select>
        <button type="button" onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); setCmdLog("Zoom estendido."); }} className="ml-auto cursor-pointer rounded border border-[#cbd5e1] bg-white px-2 py-0.5 text-[#1e293b]">Zoom Extensão</button>
      </div>
      <div className="flex min-h-[430px]">
        {showProps && (
          <aside className="w-56 shrink-0 border-r border-[#cbd5e1] bg-[#f8fafc] text-[10.5px]">
            <div className="bg-[#1b3146] px-2.5 py-1.5 font-bold tracking-wide text-white">PROPRIEDADES</div>
            <div className="border-b border-[#cbd5e1] bg-[#2a4763] px-2.5 py-1 text-[10px] font-semibold text-white">▾ Propriedade da seleção</div>
            <div className="space-y-1.5 p-2.5 text-[#334155]">
              {selectedPt ? (
                <div className="space-y-1 font-mono text-[10px]">
                  <div className="font-sans text-[11px] font-bold text-[#0f172a]">{selectedPt.code}</div>
                  <div>E (X): {formatXY(selectedPt.x)} m</div>
                  <div>N (Y): {formatXY(selectedPt.y)} m</div>
                  <div>Z (h): {formatZ(selectedPt.z)} m</div>
                  <div>Método: {selectedPt.method || "-"}</div>
                  <div className="font-sans">Conf.: {selectedPt.confrontante || "-"}</div>
                </div>
              ) : (
                <p className="text-[10.5px] leading-snug text-[#64748b]">Nenhum objeto selecionado. Clique em um vértice.</p>
              )}
              <div className="mt-2 space-y-1 border-t border-[#e2e8f0] pt-2 font-mono text-[10px]">
                <div>Área: <strong>{formatXY(areaM2)} m²</strong></div>
                <div>Hectares: <strong>{formatXY(areaHa)} ha</strong></div>
                <div>Perímetro: <strong>{formatXY(perimeterM)} m</strong></div>
                <div>Vértices: <strong>{ordered.length}</strong></div>
              </div>
            </div>
          </aside>
        )}
        <div className="relative flex-1 bg-white">
          <svg ref={svgRef} viewBox={`0 0 ${width} ${height}`} onMouseMove={handleMove} onClick={handleCanvasClick} onWheel={handleWheel} className="block h-[430px] w-full cursor-crosshair bg-white select-none">
            {xTicks.map((gx) => {
              const { sx } = toScreen(gx, midY);
              return (
                <g key={`gx-${gx}`}>
                  <line x1={sx} y1={0} x2={sx} y2={height} stroke="#e2e8f0" strokeWidth="1" />
                  <text x={sx + 4} y={height - 10} fill="#64748b" fontSize="9.5" fontFamily="monospace" transform={`rotate(-90 ${sx + 4} ${height - 10})`}>E {formatXY(gx)} m</text>
                </g>
              );
            })}
            {yTicks.map((gy) => {
              const { sy } = toScreen(midX, gy);
              return <line key={`gy-${gy}`} x1={0} y1={sy} x2={width} y2={sy} stroke="#e2e8f0" strokeWidth="1" />;
            })}
            {ordered.length >= 3 && <polygon points={polyPoints} fill="rgba(30, 158, 84, 0.05)" stroke="#334155" strokeWidth="1.4" />}
            {showExt && ordered.map((pt, i) => {
              const next = ordered[(i + 1) % ordered.length];
              if (!next || ordered.length < 2) return null;
              const a = toScreen(pt.x, pt.y);
              const b = toScreen(next.x, next.y);
              return <text key={`ext-${pt.id}`} x={(a.sx + b.sx) / 2} y={(a.sy + b.sy) / 2 - 4} fill="#475569" fontSize="9" fontFamily="monospace" textAnchor="middle">{formatXY(Math.hypot(next.x - pt.x, next.y - pt.y))} m</text>;
            })}
            {ordered.map((pt, idx) => {
              const { sx, sy } = toScreen(pt.x, pt.y);
              const isSel = pt.id === selectedId;
              return (
                <g key={pt.id} onClick={(ev) => { ev.stopPropagation(); setSelectedId(pt.id); setCmdLog(`Selecionado: ${pt.code}`); }} className="cursor-pointer">
                  <circle cx={sx} cy={sy} r={isSel ? 5 : 3.2} fill={idx === 0 ? "#d97706" : isSel ? "#1e9e54" : "#2563eb"} stroke="#ffffff" strokeWidth="1" />
                  <text x={sx + 6} y={sy - 4} fill="#1e293b" fontSize="9.5" fontFamily="monospace">{pt.code}</text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
      <div className="border-t border-[#cbd5e1] bg-[#eef2f5] px-2.5 py-1.5 font-mono text-[10px] text-[#334155]">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <span>LINHA DE COMANDO: <strong>{activeTool}</strong> — {cmdLog}</span>
          <span>E: {formatXY(cursor.x)} | N: {formatXY(cursor.y)} | Z: {formatZ(cursor.z)}</span>
        </div>
        <div className="flex items-center gap-2">
          <span>Comando:</span>
          <input value={cmdInput} onChange={(e) => setCmdInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleCommand()} placeholder="Digite E,N,Z para inserir vértice ou ZOOM / REGEN" className="flex-1 rounded border border-[#cbd5e1] bg-white px-2 py-0.5 text-[10.5px] text-[#0f172a]" />
        </div>
      </div>
    </div>
  );
}