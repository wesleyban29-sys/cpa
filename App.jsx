import { useState, useMemo } from "react";

const ROWS_PER_CYCLE = 3;
const DEFAULT_CYCLES = 4;

const makeRows = (numCycles) =>
  Array.from({ length: numCycles * ROWS_PER_CYCLE }, (_, i) => ({
    id: i + 1,
    deposito: "",
    saque: "",
    bonus: "",
    bau: "",
  }));

const initialCustos = { proxy: "", numeros: "", bot: "", outros: "" };
const num = (v) => parseFloat(v) || 0;
const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const pos = (v) => v >= 0;

const C = {
  bg: "#080b12",
  card: "#0e1320",
  border: "#1a2235",
  accent: "#6c63ff",
  accentGlow: "rgba(108,99,255,0.18)",
  green: "#00e5a0",
  red: "#ff4d6d",
  yellow: "#ffd166",
  muted: "#4a5568",
  text: "#e2e8f0",
  textDim: "#718096",
  cycleHeader: "#141c2e",
};

function Inp({ value, onChange, placeholder = "0" }) {
  const [focus, setFocus] = useState(false);
  return (
    <input
      type="number"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      placeholder={placeholder}
      style={{
        width: "100%",
        background: focus ? "#111827" : "#0a0f1a",
        border: `1px solid ${focus ? C.accent : C.border}`,
        borderRadius: 8,
        color: C.text,
        fontSize: 13,
        padding: "6px 8px",
        outline: "none",
        textAlign: "right",
        fontFamily: "monospace",
        transition: "border-color .15s, box-shadow .15s",
        boxShadow: focus ? `0 0 0 3px ${C.accentGlow}` : "none",
        MozAppearance: "textfield",
      }}
    />
  );
}

function ResultCell({ value, showZero = false }) {
  if (!showZero && value === 0) return <span style={{ color: C.muted }}>—</span>;
  const good = pos(value);
  return (
    <span style={{ color: good ? C.green : C.red, fontWeight: 700, fontFamily: "monospace", fontSize: 13 }}>
      {brl(value)}
    </span>
  );
}

function SummaryCard({ label, value, sub, accent, big }) {
  return (
    <div style={{
      background: C.card,
      border: `1px solid ${accent ? accent + "44" : C.border}`,
      borderRadius: 16,
      padding: big ? "20px 22px" : "16px 18px",
      display: "flex", flexDirection: "column", gap: 4,
      boxShadow: accent ? `0 0 24px ${accent}22` : "none",
    }}>
      <span style={{ fontSize: 11, color: C.textDim, textTransform: "uppercase", letterSpacing: ".08em", fontWeight: 600 }}>{label}</span>
      <span style={{ fontSize: big ? 28 : 22, fontWeight: 900, fontFamily: "monospace", color: accent || C.text, letterSpacing: "-.02em" }}>{value}</span>
      {sub && <span style={{ fontSize: 11, color: C.textDim }}>{sub}</span>}
    </div>
  );
}

function MiniBar({ cycles }) {
  const max = Math.max(...cycles.map((c) => Math.abs(c.resultado)), 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 60, padding: "0 4px" }}>
      {cycles.map((c, i) => {
        const pct = Math.abs(c.resultado) / max;
        const h = Math.max(pct * 52, 4);
        const good = pos(c.resultado);
        return (
          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <div style={{
              width: "100%", height: h,
              background: good ? C.green : C.red,
              borderRadius: "4px 4px 0 0",
              opacity: c.resultado === 0 ? 0.2 : 0.85,
              transition: "height .4s cubic-bezier(.16,1,.3,1)",
            }} />
            <span style={{ fontSize: 9, color: C.textDim, fontWeight: 700 }}>C{i + 1}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function BetTracker() {
  const [numCycles, setNumCycles] = useState(DEFAULT_CYCLES);
  const [rows, setRows] = useState(makeRows(DEFAULT_CYCLES));
  const [custos, setCustos] = useState(initialCustos);
  const [saldoInicial, setSaldoInicial] = useState("");
  const [pctEu, setPctEu] = useState("50");
  const [pctParceiro, setPctParceiro] = useState("50");

  const updateRow = (id, field, val) =>
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: val } : r)));

  /* adicionar ciclo */
  const addCycle = () => {
    const newCycle = numCycles + 1;
    const startId = rows.length + 1;
    const newRows = Array.from({ length: ROWS_PER_CYCLE }, (_, i) => ({
      id: startId + i,
      deposito: "", saque: "", bonus: "", bau: "",
    }));
    setRows((prev) => [...prev, ...newRows]);
    setNumCycles(newCycle);
  };

  /* remover último ciclo */
  const removeCycle = () => {
    if (numCycles <= 1) return;
    setRows((prev) => prev.slice(0, -ROWS_PER_CYCLE));
    setNumCycles((n) => n - 1);
  };

  /* cálculos */
  const calc = useMemo(() => {
    const computed = rows.map((r) => {
      const saqTotal = num(r.saque) + num(r.bonus) + num(r.bau);
      const resultado = saqTotal - num(r.deposito);
      return { ...r, saqueTotal: saqTotal, resultado };
    });

    const cycleData = Array.from({ length: numCycles }, (_, ci) => {
      const slice = computed.slice(ci * ROWS_PER_CYCLE, (ci + 1) * ROWS_PER_CYCLE);
      const depositos = slice.reduce((s, r) => s + num(r.deposito), 0);
      const saques = slice.reduce((s, r) => s + r.saqueTotal, 0);
      const resultado = saques - depositos;
      return { depositos, saques, resultado, rows: slice };
    });

    const totalDep    = computed.reduce((s, r) => s + num(r.deposito), 0);
    const totalSaq    = computed.reduce((s, r) => s + r.saqueTotal, 0);
    const totalBonus  = computed.reduce((s, r) => s + num(r.bonus), 0);
    const totalBau    = computed.reduce((s, r) => s + num(r.bau), 0);
    const totalCustos = num(custos.proxy) + num(custos.numeros) + num(custos.bot) + num(custos.outros);
    const lucroBruto  = totalSaq - totalDep;
    const lucroLiquido = lucroBruto - totalCustos;

    /* divisão SÓ quando lucro for positivo */
    const pE = num(pctEu);
    const pP = num(pctParceiro);
    const total = pE + pP;
    const lucroEu       = lucroLiquido > 0 && total > 0 ? lucroLiquido * (pE / total) : 0;
    const lucroParceiro = lucroLiquido > 0 && total > 0 ? lucroLiquido * (pP / total) : 0;

    return { computed, cycleData, totalDep, totalSaq, totalBonus, totalBau, totalCustos, lucroBruto, lucroLiquido, lucroEu, lucroParceiro };
  }, [rows, custos, pctEu, pctParceiro, numCycles]);

  const lucroColor = pos(calc.lucroLiquido) ? C.green : C.red;

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'DM Sans',system-ui,sans-serif", padding: "0 0 80px" }}>
      <style>{`
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance:none; }
        * { box-sizing:border-box; }
        ::-webkit-scrollbar { width:6px; height:6px; }
        ::-webkit-scrollbar-track { background:#0a0f1a; }
        ::-webkit-scrollbar-thumb { background:#1a2235; border-radius:3px; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      {/* HEADER */}
      <div style={{ background: "linear-gradient(180deg,#0e1320 0%,#080b12 100%)", borderBottom: `1px solid ${C.border}`, padding: "20px 24px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: `linear-gradient(135deg,${C.accent},#a78bfa)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>📊</div>
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 900, letterSpacing: "-.02em" }}>Bet Tracker</h1>
            <p style={{ margin: 0, fontSize: 11, color: C.textDim }}>Controle diário de ciclos</p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 12, color: C.textDim }}>Saldo inicial</span>
          <div style={{ width: 130 }}>
            <Inp value={saldoInicial} onChange={setSaldoInicial} placeholder="R$ 0,00" />
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 16px", display: "flex", flexDirection: "column", gap: 24 }}>

        {/* CARDS RESUMO */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(155px,1fr))", gap: 12, animation: "fadeUp .5s ease both" }}>
          <SummaryCard label="Total Depositado"  value={brl(calc.totalDep)}    accent={C.yellow} />
          <SummaryCard label="Total Sacado"       value={brl(calc.totalSaq)}    accent="#60a5fa" />
          <SummaryCard label="Bônus + Baú"        value={brl(calc.totalBonus + calc.totalBau)} accent="#a78bfa" />
          <SummaryCard label="Custos do Dia"      value={brl(calc.totalCustos)} accent={C.red} />
          <SummaryCard label="Lucro Líquido"      value={brl(calc.lucroLiquido)} accent={lucroColor} sub={`Bruto: ${brl(calc.lucroBruto)}`} big />
        </div>

        {/* GRÁFICO + CUSTOS + DIVISÃO */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 14 }}>

          {/* gráfico */}
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: "16px 18px" }}>
            <p style={{ margin: "0 0 12px", fontSize: 12, fontWeight: 700, color: C.textDim, textTransform: "uppercase", letterSpacing: ".08em" }}>Resultado por Ciclo</p>
            <MiniBar cycles={calc.cycleData} />
            <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
              <span style={{ fontSize: 10, color: C.green }}>● Lucro</span>
              <span style={{ fontSize: 10, color: C.red }}>● Prejuízo</span>
            </div>
          </div>

          {/* custos */}
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: "16px 18px", display: "flex", flexDirection: "column", gap: 10 }}>
            <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: C.textDim, textTransform: "uppercase", letterSpacing: ".08em" }}>Custos do Dia</p>
            {[["proxy","Proxy"],["numeros","Números"],["bot","Bot"],["outros","Outros"]].map(([k,l]) => (
              <div key={k} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 12, color: C.textDim, width: 70 }}>{l}</span>
                <Inp value={custos[k]} onChange={(v) => setCustos((p) => ({ ...p, [k]: v }))} />
              </div>
            ))}
            <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 8, display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontSize: 12, fontWeight: 700 }}>Total</span>
              <span style={{ fontSize: 14, fontWeight: 900, fontFamily: "monospace", color: C.red }}>{brl(calc.totalCustos)}</span>
            </div>
          </div>

          {/* divisão — SÓ aparece se lucro positivo */}
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: "16px 18px", display: "flex", flexDirection: "column", gap: 10 }}>
            <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: C.textDim, textTransform: "uppercase", letterSpacing: ".08em" }}>Divisão do Lucro</p>
            <div style={{ display: "flex", gap: 8 }}>
              <div style={{ flex: 1 }}>
                <p style={{ margin: "0 0 4px", fontSize: 11, color: C.textDim }}>Eu (%)</p>
                <Inp value={pctEu} onChange={setPctEu} placeholder="50" />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ margin: "0 0 4px", fontSize: 11, color: C.textDim }}>Parceiro (%)</p>
                <Inp value={pctParceiro} onChange={setPctParceiro} placeholder="50" />
              </div>
            </div>

            {calc.lucroLiquido > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 8, borderTop: `1px solid ${C.border}`, paddingTop: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 12, color: C.textDim }}>Eu recebo</span>
                  <span style={{ color: C.green, fontWeight: 700, fontFamily: "monospace", fontSize: 13 }}>{brl(calc.lucroEu)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 12, color: C.textDim }}>Parceiro recebe</span>
                  <span style={{ color: C.green, fontWeight: 700, fontFamily: "monospace", fontSize: 13 }}>{brl(calc.lucroParceiro)}</span>
                </div>
              </div>
            ) : (
              <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 10, textAlign: "center" }}>
                <span style={{ fontSize: 12, color: C.muted, fontStyle: "italic" }}>
                  {calc.lucroLiquido < 0 ? "❌ Dia negativo — sem divisão" : "Preencha os ciclos para calcular"}
                </span>
              </div>
            )}

            {num(saldoInicial) > 0 && (
              <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 8, display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 12, color: C.textDim }}>Saldo Final</span>
                <ResultCell value={num(saldoInicial) + calc.lucroLiquido} showZero />
              </div>
            )}
          </div>
        </div>

        {/* TABELA */}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, overflow: "hidden" }}>
          <div style={{ padding: "14px 20px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 800 }}>
              Registro de Ciclos
              <span style={{ marginLeft: 10, fontSize: 12, color: C.textDim, fontWeight: 500 }}>{numCycles} ciclos · {rows.length} rodadas</span>
            </p>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              {/* botões + / - ciclo */}
              <button onClick={removeCycle} disabled={numCycles <= 1}
                style={{ width: 30, height: 30, borderRadius: 8, border: `1px solid ${C.border}`, background: "transparent", color: numCycles <= 1 ? C.muted : C.red, cursor: numCycles <= 1 ? "not-allowed" : "pointer", fontSize: 18, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
                −
              </button>
              <span style={{ fontSize: 12, color: C.textDim, minWidth: 60, textAlign: "center" }}>Ciclos: <b style={{ color: C.text }}>{numCycles}</b></span>
              <button onClick={addCycle}
                style={{ width: 30, height: 30, borderRadius: 8, border: `1px solid ${C.accent}55`, background: C.accentGlow, color: C.accent, cursor: "pointer", fontSize: 18, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
                +
              </button>
              <button
                onClick={() => { setRows(makeRows(DEFAULT_CYCLES)); setCustos(initialCustos); setSaldoInicial(""); setNumCycles(DEFAULT_CYCLES); }}
                style={{ fontSize: 11, padding: "4px 12px", borderRadius: 8, border: `1px solid ${C.border}`, background: "transparent", color: C.textDim, cursor: "pointer", marginLeft: 4 }}>
                Limpar
              </button>
            </div>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "#0a0f1a" }}>
                  {["#","Depósito","Saque","Bônus","Baú","Saque Total","Resultado"].map((h) => (
                    <th key={h} style={{ padding: "10px 12px", textAlign: h === "#" ? "center" : "right", fontSize: 11, fontWeight: 700, color: C.textDim, textTransform: "uppercase", letterSpacing: ".06em", borderBottom: `1px solid ${C.border}`, whiteSpace: "nowrap" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: numCycles }, (_, ci) => {
                  const cycleRows = calc.computed.slice(ci * ROWS_PER_CYCLE, (ci + 1) * ROWS_PER_CYCLE);
                  const cd = calc.cycleData[ci];
                  const hasData = cycleRows.some((r) => num(r.deposito) || num(r.saque));
                  return [
                    <tr key={`ch-${ci}`} style={{ background: C.cycleHeader }}>
                      <td colSpan={6} style={{ padding: "7px 14px", fontSize: 11, fontWeight: 800, color: C.accent, textTransform: "uppercase", letterSpacing: ".1em" }}>
                        Ciclo {ci + 1}
                      </td>
                      <td style={{ padding: "7px 12px", textAlign: "right" }}>
                        {hasData && <ResultCell value={cd.resultado} showZero />}
                      </td>
                    </tr>,
                    ...cycleRows.map((r) => (
                      <tr key={r.id} style={{ borderBottom: `1px solid ${C.border}` }}
                        onMouseEnter={e => e.currentTarget.style.background = "#0f1624"}
                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                        <td style={{ padding: "8px 12px", textAlign: "center", color: C.muted, fontSize: 12, fontFamily: "monospace" }}>{r.id}</td>
                        {["deposito","saque","bonus","bau"].map((f) => (
                          <td key={f} style={{ padding: "6px 8px", minWidth: 100 }}>
                            <Inp value={r[f]} onChange={(v) => updateRow(r.id, f, v)} />
                          </td>
                        ))}
                        <td style={{ padding: "8px 12px", textAlign: "right", fontFamily: "monospace", color: "#60a5fa", fontWeight: 600 }}>
                          {r.saqueTotal > 0 ? brl(r.saqueTotal) : <span style={{ color: C.muted }}>—</span>}
                        </td>
                        <td style={{ padding: "8px 12px", textAlign: "right" }}>
                          {(num(r.deposito) > 0 || r.saqueTotal > 0) && <ResultCell value={r.resultado} showZero />}
                        </td>
                      </tr>
                    )),
                  ];
                })}
                {/* TOTAIS */}
                <tr style={{ background: "#0a0f1a", borderTop: `2px solid ${C.border}` }}>
                  <td style={{ padding: "12px 14px", fontSize: 12, fontWeight: 800 }}>TOTAL</td>
                  <td style={{ padding: "12px 8px", textAlign: "right", fontFamily: "monospace", fontWeight: 700, color: C.yellow }}>{brl(calc.totalDep)}</td>
                  <td style={{ padding: "12px 8px", textAlign: "right", fontFamily: "monospace", fontWeight: 700, color: "#60a5fa" }}>{brl(calc.totalSaq - calc.totalBonus - calc.totalBau)}</td>
                  <td style={{ padding: "12px 8px", textAlign: "right", fontFamily: "monospace", fontWeight: 700, color: "#a78bfa" }}>{brl(calc.totalBonus)}</td>
                  <td style={{ padding: "12px 8px", textAlign: "right", fontFamily: "monospace", fontWeight: 700, color: "#a78bfa" }}>{brl(calc.totalBau)}</td>
                  <td style={{ padding: "12px 8px", textAlign: "right", fontFamily: "monospace", fontWeight: 700, color: "#60a5fa" }}>{brl(calc.totalSaq)}</td>
                  <td style={{ padding: "12px 12px", textAlign: "right" }}>
                    <span style={{ fontSize: 16, fontWeight: 900, fontFamily: "monospace", color: lucroColor, background: lucroColor + "18", padding: "4px 12px", borderRadius: 8 }}>
                      {brl(calc.lucroBruto)}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* RESULTADO FINAL */}
        <div style={{
          background: `linear-gradient(135deg,${lucroColor}18,${C.card})`,
          border: `1px solid ${lucroColor}44`,
          borderRadius: 20, padding: "24px 28px",
          display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16,
          boxShadow: `0 0 40px ${lucroColor}18`,
        }}>
          <div>
            <p style={{ margin: 0, fontSize: 12, color: C.textDim, textTransform: "uppercase", letterSpacing: ".1em", fontWeight: 700 }}>Lucro Líquido do Dia</p>
            <p style={{ margin: "4px 0 0", fontSize: 42, fontWeight: 900, fontFamily: "monospace", color: lucroColor, letterSpacing: "-.03em" }}>
              {brl(calc.lucroLiquido)}
            </p>
            <p style={{ margin: "4px 0 0", fontSize: 12, color: C.textDim }}>
              Bruto {brl(calc.lucroBruto)} — Custos {brl(calc.totalCustos)}
            </p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-end" }}>
            {calc.lucroLiquido > 0 ? (
              <>
                <div style={{ fontSize: 13, color: C.textDim }}>Eu: <span style={{ color: C.green, fontWeight: 800, fontFamily: "monospace" }}>{brl(calc.lucroEu)}</span></div>
                <div style={{ fontSize: 13, color: C.textDim }}>Parceiro: <span style={{ color: C.green, fontWeight: 800, fontFamily: "monospace" }}>{brl(calc.lucroParceiro)}</span></div>
              </>
            ) : (
              <div style={{ fontSize: 13, color: C.muted, fontStyle: "italic" }}>Dia negativo — sem divisão</div>
            )}
            {num(saldoInicial) > 0 && (
              <div style={{ fontSize: 13, color: C.textDim }}>
                Saldo Final: <span style={{ color: C.text, fontWeight: 800, fontFamily: "monospace" }}>{brl(num(saldoInicial) + calc.lucroLiquido)}</span>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
