/*
 * Centro de Control — panel de Home Assistant.
 * Creado por manu8613 · https://github.com/manu8613/centro-control
 * Licencia Apache 2.0 (conservar esta atribución en copias y derivados).
 *
 * Panel autónomo (sin dependencias): HTML + CSS + SVG generados aquí.
 * Las gráficas leen el historial de tus sensores originales, así que se
 * conservan desde el primer día.
 */

const C = {
  cyan: "#00e5ff", amber: "#ffc400", green: "#00e676", pink: "#ff4fd8", violet: "#b388ff",
  blue: "#40c4ff", orange: "#ff9100", red: "#ff1744", lime: "#c6ff00", gold: "#ffd740",
  text: "#e6f7ff", muted: "#8fb3c9", line: "#1b2a44",
};
const PALETTE = [C.amber, C.pink, C.cyan, C.green, C.violet, C.orange, C.blue, C.lime, C.gold, C.red, "#ff8a80", "#82b1ff"];
const PERIODS = { hoy: "Hoy", ayer: "Ayer", mes: "Este mes", factura: "Factura", ano: "Este año", total: "Total" };
const TABS = [
  ["resumen", "Puente de mando", "mdi:view-dashboard-variant"],
  ["red", "Red", "mdi:transmission-tower"],
  ["solar", "Solar", "mdi:solar-power-variant"],
  ["bateria", "Batería", "mdi:home-battery"],
  ["consumos", "Consumos", "mdi:home-lightning-bolt"],
  ["problemas", "Problemas", "mdi:alert-decagram"],
  ["coste", "Coste", "mdi:cash-multiple"],
  ["co2", "CO₂", "mdi:leaf-circle"],
  ["gas", "Gas", "mdi:fire"],
  ["luz", "Luz", "mdi:flash"],
  ["caldera", "Caldera", "mdi:water-boiler"],
  ["luces", "Luces", "mdi:lightbulb-group"],
  ["enchufes", "Enchufes", "mdi:power-socket-eu"],
  ["clima", "Temperaturas", "mdi:thermometer"],
  ["riego", "Riego", "mdi:sprinkler-variant"],
  ["config", "Configuración", "mdi:cog"],
];
// Caldera (ebusd): límites de las comprobaciones y textos de los códigos de estado S.xx.
const BOILER_LIMITS = { pMin: 0.6, pLow: 1.0, pHigh: 2.5, pMax: 2.9, tHigh: 85, tMax: 95, dtHigh: 30, burnMin: 3, startsHour: 6 };
const BOILER_STATES = {
  0: "Calefacción: sin demanda de calor", 1: "Calefacción: arranque del ventilador", 2: "Calefacción: prefuncionamiento de la bomba", 3: "Calefacción: encendido",
  4: "Calefacción: quemador encendido", 5: "Calefacción: posfuncionamiento de bomba y ventilador", 6: "Calefacción: posfuncionamiento del ventilador",
  7: "Calefacción: posfuncionamiento de la bomba", 8: "Calefacción: tiempo de bloqueo del quemador",
  10: "Agua caliente: demanda", 11: "Agua caliente: arranque del ventilador", 13: "Agua caliente: encendido", 14: "Agua caliente: quemador encendido",
  15: "Agua caliente: posfuncionamiento de bomba y ventilador", 16: "Agua caliente: posfuncionamiento del ventilador", 17: "Agua caliente: posfuncionamiento de la bomba",
  20: "Acumulador: demanda", 21: "Acumulador: arranque del ventilador", 23: "Acumulador: encendido", 24: "Acumulador: quemador encendido",
  25: "Acumulador: posfuncionamiento de bomba y ventilador", 26: "Acumulador: posfuncionamiento del ventilador", 27: "Acumulador: posfuncionamiento de la bomba", 28: "Acumulador: bloqueo del quemador",
  30: "Sin demanda: el termostato bloquea la calefacción", 31: "Modo verano o sin demanda del regulador", 32: "Espera: desviación de la velocidad del ventilador",
  34: "Protección antihielo", 36: "Consigna del regulador por debajo de 20 °C", 39: "Termostato de contacto disparado", 40: "Modo de emergencia (confort limitado)",
  41: "Presión del agua demasiado alta", 42: "Compuerta de humos o bomba de condensados bloquea el quemador", 46: "Modo de emergencia: llama perdida a carga mínima",
  53: "Espera por falta de agua (salto ida–retorno alto)", 54: "Espera por falta de agua (subida rápida de temperatura)",
  96: "Autocomprobación: sonda de retorno", 97: "Autocomprobación: sensor de presión", 98: "Autocomprobación: sondas de ida y retorno",
};
const BOILER_STATE_WARN = { 32: "espera por desviación de la velocidad del ventilador", 39: "termostato de contacto disparado", 40: "modo de emergencia", 41: "presión del agua demasiado alta", 42: "compuerta de humos o bomba de condensados", 46: "llama perdida a carga mínima", 53: "falta de agua o poca circulación", 54: "falta de agua o poca circulación" };
// Una lectura que se pierde un momento (ebusd reiniciando, corte del bus) se conserva este tiempo para que no vayan y vengan las tarjetas.
const BOILER_GRACE = 15 * 60000;
// Un corte de señal del bus solo se avisa si dura más que esto (las colisiones del bus son de segundos).
const BOILER_SIGNAL_GRACE = 5 * 60000;
// Resultado de una prueba de convivencia con otro aparato en el bus (el cálculo lo hace la integración).
const EBUS_VERDICTS = {
  insuficiente: ["Prueba demasiado corta", "#94a3b8", "Déjala al menos 2 h para poder concluir algo."],
  convive: ["Conviven bien", "#22c55e", "Sin cortes que merezcan la pena. Esta configuración vale."],
  dudoso: ["Dudoso", "#f59e0b", "Hay algún corte o reinicio: alarga la prueba o prueba valores más suaves."],
  no_convive: ["No conviven", "#ef4444", "Cortes repetidos o largos: esta configuración se pisa con el otro aparato."],
};
// Avisos de la caldera que se eligen en Configuración (por dispositivo). Por defecto, solo las averías que da la propia caldera.
const BOILER_ALERTS = [
  ["averias", "Averías", "código de avería (F.xx) que da la caldera"],
  ["presion", "Presión", "presión del circuito baja o alta"],
  ["ida", "Temperatura de ida", "temperatura de ida demasiado alta"],
  ["salto", "Salto ida–retorno", "poca circulación con el quemador encendido"],
  ["estado", "Estado", "códigos de estado S.xx que indican un problema"],
  ["bloqueos", "Bloqueos", "bloqueos de la caldera en 24 h"],
  ["encendido", "Encendido", "encendidos fallidos en 24 h"],
  ["ciclo", "Ciclo de quemado", "ciclos cortos o demasiados encendidos"],
  ["media", "Media histórica", "arranques de media muy cortos"],
  ["conexion", "Conexión eBUS", "sin señal del bus o lecturas sin refrescar"],
];
const BOILER_ALERTS_KEY = "centro_control_caldera_avisos";
const BOILER_ALERTS_DEFAULT = ["averias"];
const fmtMin = (m) => (m === null || m === undefined || isNaN(m) ? "—" : m < 1 ? `${Math.round(m * 60)} s` : m < 60 ? `${Math.round(m)} min` : `${Math.floor(m / 60)} h ${Math.round(m % 60)} min`);
// Rotación automática de pestañas (por dispositivo). «config» nunca rota.
const ROT_KEY = "centro_control_ajustes";
const BELL_KEY = "centro_control_timbre";
const MAN_KEY = "centro_control_carga_manual";
const ROT_SECS = [10, 15, 30, 60, 120, 300];
const ROT_RESUME = [15, 30, 60, 120, 300];
const ROT_DEFAULT = { on: false, secs: 30, resume: 60, off: [] };
const fmtSecs = (s) => (s >= 60 ? `${s / 60} min` : `${s} s`);

// ------------------------------------------------------------------ formatting
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const isNum = (v) => v !== null && v !== undefined && v !== "" && !isNaN(Number(v));
const toNum = (v, d = null) => (isNum(v) ? Number(v) : d);
function fmt(v, dec = 1) {
  if (!isNum(v)) return "—";
  return Number(v).toLocaleString("es-ES", { minimumFractionDigits: dec, maximumFractionDigits: dec });
}
function fmtW(w) {
  if (!isNum(w)) return "—";
  const v = Number(w);
  return Math.abs(v) >= 1000 ? `${fmt(v / 1000, 2)} kW` : `${fmt(v, 0)} W`;
}
const eur = (v, d = 2) => (isNum(v) ? `${fmt(v, d)} €` : "—");
const kwh = (v, d = 1) => (isNum(v) ? `${fmt(v, d)} kWh` : "—");
function fmtDate(iso, withTime = false) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  const p = (n) => String(n).padStart(2, "0");
  return withTime ? `${p(d.getDate())}/${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}` : `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
}
const icon = (i, cls = "") => `<ha-icon class="${cls}" icon="${esc(i)}"></ha-icon>`;

// ------------------------------------------------------------------ styles
const CSS = `.bell{position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;padding:12px}
.bellbox{background:#0b1220;border:1px solid #22d3ee;border-radius:16px;box-shadow:0 0 30px rgba(34,211,238,.35);width:min(640px,100%);padding:12px;display:flex;flex-direction:column;gap:10px}
.bellh{display:flex;align-items:center;gap:8px}.bellh .muted{flex:1}
.bellx{margin-left:auto;background:none;border:0;color:inherit;cursor:pointer;font-size:20px}
.bellv{min-height:180px;display:flex;align-items:center;justify-content:center;background:#000;border-radius:10px;overflow:hidden}.bellv>*{width:100%}
.ordl{display:flex;flex-direction:column;gap:4px;margin-top:8px}.ordr{display:flex;align-items:center;gap:8px;padding:3px 6px;border-radius:8px;background:#071426;border:1px solid #12304d}.ordr span{flex:1;font-size:13px}.ordr.dis{opacity:.4}.ordb{all:unset;cursor:pointer;width:30px;height:26px;display:flex;align-items:center;justify-content:center;border-radius:8px;border:1px solid #12304d;color:${C.cyan};font-size:13px}.ordb:hover{background:#0b1a30}.ordb[disabled]{opacity:.25;cursor:default}
.chip.dis{opacity:.35;text-decoration:line-through;cursor:default}
.bellin{width:100%;box-sizing:border-box;background:#0b1220;color:inherit;border:1px solid #334155;border-radius:8px;padding:6px 8px;font-size:13px}
.bellf{display:flex;gap:8px;flex-wrap:wrap}
.bellb{flex:1 1 120px;min-height:46px;background:#1e293b;color:inherit;border:1px solid #475569;border-radius:10px;padding:6px 12px;cursor:pointer;font-size:14px;display:flex;gap:6px;align-items:center;justify-content:center}
.bellopen.armed{background:#b45309;border-color:#f59e0b}
.bellaudio.on{background:#155e75;border-color:#22d3ee}
.bellhang{background:#7f1d1d;border-color:#ef4444}
.bellnote{min-height:16px;text-align:center}
.bellchk{display:grid;grid-template-columns:auto 1fr;gap:3px 10px;font-size:12px;background:#071426;border:1px solid #12304d;border-radius:10px;padding:8px 10px}.bellchk b{font-weight:600}.bellchk i{font-style:normal}

:host{display:block;min-height:100vh;color:${C.text};font-family:var(--paper-font-body1_-_font-family, "Segoe UI", Roboto, sans-serif);
 background:radial-gradient(1200px 600px at 8% -10%, rgba(0,229,255,.16), transparent 60%),radial-gradient(900px 500px at 110% 0%, rgba(255,79,216,.10), transparent 60%),
 repeating-linear-gradient(0deg, rgba(0,229,255,.035) 0 1px, transparent 1px 44px),repeating-linear-gradient(90deg, rgba(0,229,255,.035) 0 1px, transparent 1px 44px),
 linear-gradient(180deg,#030712,#060d20)}
*{box-sizing:border-box}
header{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:6px;padding:6px 10px;background:rgba(3,8,20,.88);backdrop-filter:blur(8px);border-bottom:1px solid #0e2a44}
.menu{display:none}.menu.show{display:block}
.brand{display:flex;align-items:center;gap:8px;color:${C.cyan};font-weight:700;letter-spacing:3px;text-transform:uppercase;font-size:14px;white-space:nowrap;text-shadow:0 0 10px ${C.cyan}aa;margin-right:6px}
nav{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;scroll-behavior:smooth;flex:1;min-width:0;touch-action:pan-x;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch}nav::-webkit-scrollbar{display:none}
.navar{all:unset;flex:none;cursor:pointer;width:28px;height:32px;display:flex;align-items:center;justify-content:center;border-radius:10px;color:${C.cyan};font-size:22px;line-height:1;border:1px solid #12304d;background:#071426}.navar:hover{background:#0b1a30}.navar.off{display:none}
nav button{all:unset;cursor:pointer;display:flex;align-items:center;gap:5px;padding:6px 8px;border-radius:10px;color:${C.muted};font-size:13px;white-space:nowrap;position:relative}
nav button ha-icon{--mdc-icon-size:18px}
nav button:hover{color:${C.text};background:#0b1a30}
nav button.on{color:${C.cyan};background:${C.cyan}14;box-shadow:inset 0 -2px ${C.cyan}}
nav .badge{position:absolute;top:2px;right:2px;min-width:16px;height:16px;border-radius:8px;background:${C.red};color:#fff;font-size:10px;display:flex;align-items:center;justify-content:center;padding:0 4px;box-shadow:0 0 8px ${C.red}}
nav .badge.warn{background:${C.amber};color:#221}
main{padding:16px;box-sizing:border-box;width:100%;margin:0;container-type:inline-size;min-height:70vh;overflow-x:clip;touch-action:pan-y pinch-zoom}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(320px,100%),1fr));grid-auto-flow:row dense;column-gap:16px;row-gap:0;grid-auto-rows:8px;align-items:start}
.sec{display:grid;grid-template-columns:repeat(12,1fr);gap:10px;align-content:start}
.sec{position:relative;grid-column:var(--cs,auto) / span var(--sp,1)}
.sec.w2{--sp:2}.sec.w3{--sp:3}.sec.wall,.sec.charts{grid-column:1/-1}
.sec.charts>.card{grid-column:span 6}
.card.u12{grid-column:span 12!important}.card.u6{grid-column:span 6!important}.card.u4{grid-column:span 4!important}.card.u3{grid-column:span 3!important}
@container (max-width:1040px){.sec.w3{--sp:2}}
@container (max-width:900px){.sec.charts>.card{grid-column:span 12}}
@container (max-width:690px){.sec.w2,.sec.w3{--sp:1}.card.u6,.card.u4,.card.u3{grid-column:span 12!important}}
@container (max-width:690px){.card.s6.m12{grid-column:span 12}.card.s3.m6,.card.s4.m6{grid-column:span 6}}
@media(max-width:720px){.card.s6.m12{grid-column:span 12}.card.s3.m6,.card.s4.m6{grid-column:span 6}}
@media(max-width:720px){.sec.w2,.sec.w3{--sp:1}}
.sec.ov>[data-k]{grid-column:1/-1!important}
.sec.oh{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)}.sec.oh>[data-k]{grid-column:auto!important;grid-row:1}
@container (max-width:690px){.sec.oh{grid-template-columns:repeat(12,1fr);grid-auto-flow:row}.sec.oh>[data-k]{grid-column:1/-1!important;grid-row:auto}}
@media(max-width:720px){.sec.oh{grid-template-columns:repeat(12,1fr);grid-auto-flow:row}.sec.oh>[data-k]{grid-column:1/-1!important;grid-row:auto}}
@media(max-width:760px){header{gap:4px;padding:6px}.brand{letter-spacing:0;margin-right:0}.brand .t{display:none}.laybtn span{display:none}.laybtn{padding:7px}nav button{padding:8px 9px}}
.laybtn{all:unset;flex:none;cursor:pointer;display:flex;align-items:center;gap:6px;padding:7px 10px;border-radius:10px;color:${C.muted};font-size:13px;white-space:nowrap;border:1px solid #12304d}
.laybtn:hover,.laybtn.on{color:${C.amber};border-color:${C.amber}88;background:${C.amber}14}
.rotbtn.on{color:${C.cyan};border-color:${C.cyan}88;background:${C.cyan}14}.rotbtn.on:hover{color:${C.cyan};border-color:${C.cyan}88;background:${C.cyan}22}
.layinfo{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:10px 14px;border:1px dashed ${C.amber}aa;border-radius:14px;color:${C.amber};background:${C.amber}0d;font-size:13px}
.layinfo button,.lay button{all:unset;cursor:pointer;padding:5px 9px;border-radius:8px;border:1px solid ${C.amber}77;color:${C.amber};font-size:12px;display:inline-flex;align-items:center;gap:4px;background:#0a1222}
.layinfo button:hover,.lay button:hover{background:${C.amber}22}
main.edit .sec{outline:1px dashed ${C.amber}55;outline-offset:4px;border-radius:12px;padding-top:34px}
main.edit .sec.dragging{opacity:.35}.secghost{position:fixed;z-index:30;pointer-events:none;box-sizing:border-box;border:2px dashed #22d3ee;border-radius:14px;background:#22d3ee1a;box-shadow:0 0 24px #22d3ee66;display:flex;align-items:flex-start;justify-content:center;padding-top:8px;color:#22d3ee;font-size:12px;letter-spacing:1px;text-transform:uppercase}
.lay{position:absolute;top:0;right:0;z-index:3;display:flex;gap:4px;align-items:center}
.lay.sl{left:0;right:auto;top:0;color:${C.amber};font-size:11px;letter-spacing:1px;text-transform:uppercase;max-width:104px;line-height:1.35}.sec>.lay:not(.sl){max-width:calc(100% - 110px);flex-wrap:wrap;justify-content:flex-end}
.card .lay{top:6px;right:6px}.card .lay button{padding:3px 7px;background:#060d20ee}
main.edit .card[draggable]{cursor:grab}main.edit .card.dragging{opacity:.35}.card.dropb{box-shadow:-5px 0 0 #22d3ee,0 0 18px #22d3ee66}.card.dropa{box-shadow:5px 0 0 #22d3ee,0 0 18px #22d3ee66}.sec.dropsec{outline:2px solid #22d3ee!important;background:#22d3ee0d}.sec.emptysec{min-height:90px}main.edit .sec.emptysec::after{content:"Sección vacía: suelta aquí una tarjeta";color:#64748b;font-size:12px;align-self:center;grid-column:1/-1;text-align:center}
main.edit .card,main.edit .title{cursor:default}main.edit .card{padding-top:34px}
main.edit .title{position:relative;padding-top:34px}.title .lay{top:2px;right:2px}.title .lay button{padding:3px 7px;background:#060d20ee}
.lay button.grab{touch-action:none;cursor:grab;font-size:14px;padding:3px 9px}
main.edit [data-k].dragging{opacity:.35}[data-k].dropb{box-shadow:-5px 0 0 #22d3ee,0 0 18px #22d3ee66}[data-k].dropa{box-shadow:5px 0 0 #22d3ee,0 0 18px #22d3ee66}
main.edit [data-k].hid{opacity:.3;filter:grayscale(1)}main.edit [data-k].hid .lay{opacity:1}
.addf{display:flex;flex-direction:column;gap:4px}.addf label{font-size:12px;color:${C.muted};margin-top:8px}.addf select{width:100%;box-sizing:border-box;background:#0b1220;color:inherit;border:1px solid #334155;border-radius:8px;padding:6px 8px;font-size:13px}.adderr{color:${C.red};font-size:12px;min-height:16px}
.card{--c:${C.cyan};position:relative;grid-column:span 12;background:linear-gradient(150deg,rgba(10,20,44,.92),rgba(3,8,20,.94));border:1px solid color-mix(in srgb,var(--c) 34%,transparent);
 border-radius:16px;padding:12px 14px;font-size:13px;overflow:hidden;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c) 8%,transparent),0 0 22px color-mix(in srgb,var(--c) 14%,transparent),0 8px 24px rgba(0,0,0,.45)}
.card::before{content:"";position:absolute;inset:0 0 auto 0;height:2px;background:linear-gradient(90deg,transparent,var(--c),transparent)}
.card.s6{grid-column:span 6}.card.s4{grid-column:span 4}.card.s3{grid-column:span 3}.card.s8{grid-column:span 8}
.card.click{cursor:pointer;transition:transform .15s, box-shadow .15s}.card.click:hover{transform:translateY(-1px);box-shadow:0 0 30px color-mix(in srgb,var(--c) 30%,transparent)}
.title{grid-column:span 12;color:var(--c,${C.cyan});padding:6px 2px 0}
.title h2{margin:0;font-size:17px;text-transform:uppercase;letter-spacing:3px;font-weight:700;text-shadow:0 0 10px var(--c),0 0 22px color-mix(in srgb,var(--c) 40%,transparent);display:flex;gap:8px;align-items:center}
.title p{margin:3px 0 0;color:${C.muted};font-size:12px}
h3{margin:0 0 8px;font-size:13px;color:var(--c);letter-spacing:.6px;text-transform:uppercase;display:flex;align-items:center;gap:6px}
h3 ha-icon{--mdc-icon-size:16px}
.kpi{display:flex;gap:12px;align-items:center}
.kpi .ic{width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex:none;color:var(--c);background:color-mix(in srgb,var(--c) 15%,transparent);box-shadow:0 0 14px color-mix(in srgb,var(--c) 35%,transparent)}
.kpi .v{font-size:20px;font-weight:700;line-height:1.1}.kpi .l{color:${C.muted};font-size:11.5px;margin-top:3px}
.big{font-size:34px;font-weight:800;color:var(--c);text-shadow:0 0 16px color-mix(in srgb,var(--c) 60%,transparent)}
.muted{color:${C.muted}}.small{font-size:11px}
table{width:100%;border-collapse:collapse;font-size:12.5px}td,th{padding:4px 5px;border-bottom:1px solid #12223a;text-align:left;vertical-align:top}
th{color:${C.muted};font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:.5px}td.r,th.r{text-align:right;white-space:nowrap}tr.tot td{color:${C.gold};font-weight:800;border-bottom:none;font-size:14px}
.alert{padding:8px 10px;border-radius:9px;margin:6px 0;border-left:4px solid var(--a);background:color-mix(in srgb,var(--a) 13%,transparent);font-size:12.5px}
.alert b{color:var(--a)}.alert .when{color:${C.muted};font-size:11px;margin-top:3px}
.chips{display:flex;gap:6px;flex-wrap:wrap}
.chip{all:unset;cursor:pointer;padding:5px 11px;border-radius:14px;background:#0d1c33;color:${C.muted};font-size:12px;border:1px solid #16304f}
.chip.on{background:var(--c);color:#031018;font-weight:700;box-shadow:0 0 12px var(--c)}
.btn{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:9px 14px;border-radius:12px;border:1px solid color-mix(in srgb,var(--c) 50%,transparent);color:var(--c);background:color-mix(in srgb,var(--c) 10%,transparent);font-weight:600;font-size:13px}
.btn:hover{background:color-mix(in srgb,var(--c) 22%,transparent);box-shadow:0 0 14px color-mix(in srgb,var(--c) 40%,transparent)}
.btn.full{display:flex;width:100%}
.fldrow{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;margin-bottom:8px}.fld{display:flex;flex-direction:column;gap:3px;flex:1 1 130px;min-width:120px}.fld span{font-size:11px;color:${C.muted}}.fld input,.fld select{font:inherit;color:inherit;background:rgba(255,255,255,.06);border:1px solid ${C.muted};border-radius:8px;padding:7px 8px;box-sizing:border-box;width:100%;color-scheme:dark}
.bar{height:8px;border-radius:5px;background:#0d1c33;overflow:hidden}.bar>i{display:block;height:100%;border-radius:5px;background:var(--b,var(--c));box-shadow:0 0 8px var(--b,var(--c))}
.row{display:flex;align-items:center;gap:10px;padding:5px 0}.row .n{flex:0 0 38%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.row .bar{flex:1}.row .x{flex:0 0 auto;text-align:right;min-width:72px;font-variant-numeric:tabular-nums}
input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:8px;border-radius:5px;background:#0d1c33;outline:none}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:50%;background:var(--c);box-shadow:0 0 10px var(--c);cursor:pointer}
input[type=range]::-moz-range-thumb{width:18px;height:18px;border-radius:50%;background:var(--c);box-shadow:0 0 10px var(--c);cursor:pointer;border:none}
.sim{display:grid;grid-template-columns:1fr 64px;gap:4px 10px;align-items:center;margin:6px 0}.sim label{font-size:12px;color:${C.muted};grid-column:1/-1}
.sim b{text-align:right;font-variant-numeric:tabular-nums}
.nrb{grid-column:1/-1;display:flex;align-items:center;gap:12px}.nrb input[type=range]{flex:1;min-width:0}.nrv{display:flex;align-items:center;gap:4px}.nrv input{width:76px;text-align:right;font:inherit;font-variant-numeric:tabular-nums;color:inherit;background:rgba(255,255,255,.06);border:1px solid ${C.muted};border-radius:8px;padding:6px 8px}.nrw{white-space:nowrap;font-variant-numeric:tabular-nums;color:${C.cyan};min-width:84px;text-align:right}.nrv i{font-style:normal;color:${C.muted};min-width:18px}
svg text{font-family:inherit}
.chart{position:relative;min-height:180px}.chart svg{width:100%;display:block}
.legend{display:flex;gap:12px;flex-wrap:wrap;font-size:11px;color:${C.muted};margin-top:4px}.legend span{display:flex;align-items:center;gap:5px}.legend i{width:10px;height:3px;border-radius:2px;display:inline-block}
.tip{position:absolute;pointer-events:none;background:rgba(3,8,20,.95);border:1px solid #1d3557;border-radius:8px;padding:6px 8px;font-size:11px;white-space:nowrap;display:none;z-index:2}
.loading{color:${C.muted};font-size:12px;padding:20px 0;text-align:center}
.flow .ln{fill:none;stroke-width:2.2;stroke-dasharray:6 10;animation:dash var(--d,1.5s) linear infinite}
@keyframes dash{to{stroke-dashoffset:-32}}
.flow .node circle.ring{filter:drop-shadow(0 0 6px var(--c))}
.pbox{background:#06101f;border:1px solid color-mix(in srgb,var(--c,#1d3557) 45%,#12223a);border-radius:12px;padding:10px 12px;min-width:0}
.sunbox{max-height:calc(100vh - 24px);overflow:auto}.sunhd{display:flex;align-items:center;gap:12px}.sunic svg,.sunic ha-icon{width:28px;height:28px}.sunic{display:flex;border:1px solid #16304f;border-radius:10px;padding:8px;background:#0d1c33}.sungrow{flex:1;min-width:0}.sunsoc{font-size:30px;font-weight:800}.sunpw{text-align:right;display:flex;flex-direction:column}.sunpw b{font-size:20px}
.pfh{font-size:11px;letter-spacing:.12em;font-weight:700;color:${C.muted};margin-bottom:4px}
.pf{cursor:default}.pfv{display:flex;align-items:baseline;justify-content:space-between;gap:8px}.pfv b{font-size:32px;line-height:38px;font-weight:800}.pfv span{font-size:13px}
.pfb{position:relative;height:8px;border-radius:5px;background:#0d1c33;overflow:hidden;margin-top:4px}.pfb i{position:absolute;top:0;bottom:0;left:0;background:${C.green};box-shadow:0 0 8px ${C.green}}.pfb i.g{background:repeating-linear-gradient(135deg,var(--c) 0 4px,#0d1c33 4px 8px);box-shadow:none}
.pfx{display:flex;justify-content:space-between;font-size:11.5px;color:${C.muted}}
.pfs{font-size:11.5px;font-weight:700;letter-spacing:.08em;margin-bottom:2px}.pftop{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}.pfsm{font-size:13px;font-weight:600;margin-top:-2px}
.pfside{text-align:right;font-size:13px;line-height:18px;color:${C.muted}}.pfside b{color:${C.text}}.pfside .pfchip{margin-bottom:4px}
.pfw{position:relative;padding:18px 0 18px}.pfw .pfb{margin-top:0;overflow:visible;height:10px;border-radius:5px}.pfw .pfb i{border-radius:5px}
.pfk{position:absolute;top:13px;height:20px;width:2px;margin-left:-1px;background:${C.text};opacity:.75;border-radius:1px}
.pfl{position:absolute;font-size:11.5px;color:${C.muted};transform:translateX(-50%);white-space:nowrap}.pfl.hi{top:0;font-weight:700}.pfl.lo{bottom:0}.pfl.end{right:0;left:auto;transform:none}
.pfc{position:relative;margin-top:2px}.pfd{position:absolute;width:9px;height:9px;border-radius:50%;margin:-4px 0 0 -4px;box-shadow:0 0 6px currentColor}.pfc .pfd:last-of-type{margin-left:-5px}.pf100{position:absolute;right:0;top:-2px;font-size:11px;color:${C.green}}
.pfrs{margin-top:8px;border-top:1px solid #12223a;padding-top:6px;font-size:13px;line-height:20px}.pfr{display:flex;justify-content:space-between;gap:8px;color:${C.muted}}.pfr b{color:${C.text}}.pfn{color:${C.muted};font-size:12.5px;margin-top:2px}
.pfm{margin-top:8px;font-size:13px;line-height:18px;color:${C.muted}}.pfm>div{color:${C.text}}.pfchip{display:inline-block;font-size:11.5px;font-weight:800;letter-spacing:.05em;border-radius:8px;padding:4px 8px;margin-bottom:6px}
.pulse{animation:pulse 2s ease-in-out infinite}@keyframes pulse{50%{opacity:.45}}
.light{display:flex;align-items:center;gap:10px}.light .ic{cursor:pointer}.light.on .ic{color:${C.gold};background:${C.gold}26;box-shadow:0 0 16px ${C.gold}88}
.light.off .ic{color:#5c7089;background:#0d1c33;box-shadow:none}.light .grow{flex:1;min-width:0}
.cov{display:flex;align-items:center;gap:10px;padding:6px 0 4px;border-top:1px solid #12223a}.cov .ic{flex:none;display:flex}.cov .grow{flex:1;min-width:0;cursor:pointer}.cov .nm{font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cov .l{color:${C.muted};font-size:11.5px;margin-top:2px}
.cvb{display:flex;gap:6px;flex:none}.btn.cvs{padding:7px 9px;border-radius:10px}.btn[disabled]{opacity:.35;cursor:default;pointer-events:none}
.thermo{text-align:center}.thermo .ctr{display:flex;align-items:center;justify-content:center;gap:12px}
.cells{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:4px 14px}
.cell{display:flex;align-items:center;gap:6px;font-size:11.5px;font-variant-numeric:tabular-nums}.cell .bar{flex:1;height:7px}
.foot{grid-column:1/-1;text-align:center;color:${C.muted};font-size:12px;padding:14px}.foot a{color:${C.cyan}}
.empty{color:${C.muted};font-size:13px;padding:6px 0}
.dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px;background:var(--a);box-shadow:0 0 6px var(--a)}
`;

// ------------------------------------------------------------------ charts
function niceMax(v) {
  if (!(v > 0)) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 2, 2.5, 5, 10]) if (v <= m * p) return m * p;
  return 10 * p;
}
function drawChart(el, series, opt) {
  const W = el.clientWidth || 600, H = opt.height || 220, L = 46, R = 10, T = 10, B = 24;
  const t0 = opt.start, t1 = opt.end;
  const all = series.flatMap((s) => s.points.map((p) => p[1])).filter((v) => isNum(v));
  let lo = Math.min(0, ...all), hi = Math.max(0, ...all);
  if (opt.stacked) {
    const sums = {};
    series.forEach((s) => s.points.forEach(([t, v]) => (sums[t] = (sums[t] || 0) + Math.max(v, 0))));
    hi = Math.max(hi, ...Object.values(sums));
  }
  if (opt.min !== undefined) lo = opt.min;
  if (opt.max !== undefined) hi = opt.max;
  if (hi === lo) hi = lo + 1;
  let step = opt.max !== undefined && opt.min !== undefined ? (hi - lo) / 4 : niceMax((hi - lo) / 4);
  if (opt.min === undefined) lo = Math.floor(lo / step) * step;
  if (opt.max === undefined) hi = Math.ceil(hi / step) * step;
  if (hi === lo) hi = lo + step;
  const x = (t) => L + ((t - t0) / (t1 - t0)) * (W - L - R);
  const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" height="${H}">`;
  const nTicks = Math.round((hi - lo) / step);
  for (let i = 0; i <= nTicks; i++) {
    const v = lo + step * i;
    s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${C.line}" stroke-dasharray="3 4"/>`;
    s += `<text x="${L - 6}" y="${y(v) + 3}" text-anchor="end" fill="${C.muted}" font-size="10">${fmt(v, step < 1 ? (step < 0.1 ? 2 : 1) : 0)}</text>`;
  }
  const span = t1 - t0, day = 86400000;
  const p2 = (n) => String(n).padStart(2, "0");
  const label = (d) => (span <= 2 * day ? `${p2(d.getHours())}:${p2(d.getMinutes())}` : span <= 40 * day ? `${p2(d.getDate())}/${p2(d.getMonth() + 1)}` : d.toLocaleDateString("es-ES", { month: "short" }));
  const slotTimes = opt.slots && opt.slots <= 24 ? (series.find((q) => q.points.length) || { points: [] }).points.map((p) => p[0]) : null;
  const tickTimes = slotTimes && slotTimes.length ? slotTimes : Array.from({ length: 7 }, (_, i) => t0 + (span * i) / 6);
  const every = Math.max(1, Math.ceil(tickTimes.length / 12));
  tickTimes.forEach((t, i) => {
    if (i % every) return;
    s += `<text x="${x(t)}" y="${H - 6}" text-anchor="middle" fill="${C.muted}" font-size="10">${label(new Date(t))}</text>`;
  });
  if (lo < 0) s += `<line x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}" stroke="#2d4a70"/>`;
  const bars = series.filter((q) => q.type === "bar");
  const base = {};
  series.forEach((q) => {
    const pts = q.points.filter((p) => isNum(p[1]) && p[0] >= t0 - 1 && p[0] <= t1 + 1);
    if (!pts.length) return;
    if (q.type === "bar") {
      const n = bars.length, i = bars.indexOf(q);
      const slot = (W - L - R) / Math.max(opt.slots || pts.length, 1);
      const bw = Math.max(2, (slot * 0.8) / (opt.stacked ? 1 : n));
      pts.forEach(([t, v]) => {
        const b0 = opt.stacked ? base[t] || 0 : 0;
        const x0 = x(t) - (slot * 0.8) / 2 + (opt.stacked ? 0 : i * bw);
        const y0 = y(Math.max(v, 0) + b0), y1 = y(Math.min(v, 0) + b0);
        s += `<rect x="${x0}" y="${Math.min(y0, y1)}" width="${bw}" height="${Math.max(Math.abs(y1 - y0), 1)}" rx="2" fill="${q.color}" opacity=".88"/>`;
        if (opt.stacked) base[t] = b0 + Math.max(v, 0);
      });
      return;
    }
    let d = "";
    pts.forEach(([t, v], k) => {
      const yy = y(v);
      d += k === 0 ? `M${x(t)},${yy}` : q.step ? `H${x(t)}V${yy}` : `L${x(t)},${yy}`;
    });
    if (q.type === "area") s += `<path d="${d}L${x(pts[pts.length - 1][0])},${y(Math.max(lo, 0))}L${x(pts[0][0])},${y(Math.max(lo, 0))}Z" fill="${q.color}" opacity=".16"/>`;
    s += `<path d="${d}" fill="none" stroke="${q.color}" stroke-width="2" style="filter:drop-shadow(0 0 3px ${q.color})"/>`;
  });
  s += `<line class="cur" x1="0" x2="0" y1="${T}" y2="${H - B}" stroke="${C.muted}" stroke-dasharray="2 3" style="display:none"/></svg>`;
  const legend = series.map((q) => `<span><i style="background:${q.color}"></i>${esc(q.name)}</span>`).join("");
  el.innerHTML = s + `<div class="legend">${legend}</div><div class="tip"></div>`;
  const svg = el.querySelector("svg"), tip = el.querySelector(".tip"), cur = el.querySelector(".cur");
  const unit = opt.unit || "";
  svg.addEventListener("mousemove", (ev) => {
    const r = svg.getBoundingClientRect();
    const px = ((ev.clientX - r.left) / r.width) * W;
    const t = t0 + ((px - L) / (W - L - R)) * (t1 - t0);
    if (t < t0 || t > t1) return;
    const rows = series.map((q) => {
      let best = null;
      for (const p of q.points) if (p[0] <= t + (opt.slots ? span / opt.slots / 2 : 0)) best = p;
      return best && isNum(best[1]) ? `<div><span class="dot" style="--a:${q.color}"></span>${esc(q.name)}: <b>${fmt(best[1], opt.decimals ?? (Math.abs(best[1]) < 10 ? 2 : 0))} ${unit}</b></div>` : "";
    });
    const d = new Date(t);
    tip.innerHTML = `<div class="muted">${span <= 2 * day ? d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }) : d.toLocaleDateString("es-ES")}</div>${rows.join("")}`;
    tip.style.display = "block";
    const left = Math.min(ev.clientX - r.left + 12, r.width - tip.offsetWidth - 4);
    tip.style.left = `${left}px`;
    tip.style.top = `8px`;
    cur.setAttribute("x1", px);
    cur.setAttribute("x2", px);
    cur.style.display = "";
  });
  svg.addEventListener("mouseleave", () => {
    tip.style.display = "none";
    cur.style.display = "none";
  });
}

function gauge(value, min, max, color, label, unit, size = 150) {
  const v = toNum(value);
  const f = v === null ? 0 : Math.max(0, Math.min(1, (v - min) / (max - min || 1)));
  const R = 52, cx = 70, cy = 66, a0 = Math.PI * 0.85, a1 = Math.PI * 2.15;
  const a = a0 + (a1 - a0) * f;
  const pt = (ang) => [cx + R * Math.cos(ang), cy + R * Math.sin(ang)];
  const [x0, y0] = pt(a0), [x1, y1] = pt(a1), [xa, ya] = pt(a);
  const large = (a - a0) > Math.PI ? 1 : 0;
  const ticks = Array.from({ length: 11 }, (_, i) => {
    const t = a0 + ((a1 - a0) * i) / 10, [p, q] = [cx + (R + 9) * Math.cos(t), cy + (R + 9) * Math.sin(t)], [r, s] = [cx + (R + 5) * Math.cos(t), cy + (R + 5) * Math.sin(t)];
    return `<line x1="${p}" y1="${q}" x2="${r}" y2="${s}" stroke="${i / 10 <= f ? color : "#1d2d4a"}" stroke-width="1.5"/>`;
  }).join("");
  return `<svg viewBox="0 0 140 120" style="width:100%;max-width:${size}px;display:block;margin:auto">
  ${ticks}
  <path d="M${x0},${y0} A${R},${R} 0 1 1 ${x1},${y1}" stroke="#14233b" stroke-width="10" fill="none" stroke-linecap="round"/>
  ${f > 0.001 ? `<path d="M${x0},${y0} A${R},${R} 0 ${large} 1 ${xa},${ya}" stroke="${color}" stroke-width="10" fill="none" stroke-linecap="round" style="filter:drop-shadow(0 0 6px ${color})"/>` : ""}
  <text x="70" y="70" text-anchor="middle" fill="${C.text}" font-size="21" font-weight="800">${v === null ? "—" : fmt(v, Math.abs(v) >= 100 ? 0 : 1)}</text>
  <text x="70" y="86" text-anchor="middle" fill="${C.muted}" font-size="10">${esc(unit)}</text>
  <text x="70" y="114" text-anchor="middle" fill="${C.muted}" font-size="11">${esc(label)}</text></svg>`;
}

/** Sunrise and sunset of the local calendar day of `date` (sunrise equation, ±1 min). null when the sun does not rise or set (polar day/night). */
function sunTimes(date, lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const rad = Math.PI / 180, J2000 = 2451545.0;
  const noon = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  const jNoon = noon.getTime() / 86400000 + 2440587.5;
  const n = Math.round(jNoon - J2000 + lon / 360);
  const jStar = n - lon / 360;
  const M = (357.5291 + 0.98560028 * jStar) % 360;
  const Cc = 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad) + 0.0003 * Math.sin(3 * M * rad);
  const lam = (M + Cc + 180 + 102.9372) % 360;
  const jTransit = J2000 + jStar + 0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * lam * rad);
  const sinD = Math.sin(lam * rad) * Math.sin(23.4397 * rad), cosD = Math.cos(Math.asin(sinD));
  const cosW = (Math.sin(-0.833 * rad) - Math.sin(lat * rad) * sinD) / (Math.cos(lat * rad) * cosD);
  const toDate = (j) => new Date((j - 2440587.5) * 86400000);
  if (cosW > 1) return { rise: null, set: null, polar: "noche" };
  if (cosW < -1) return { rise: null, set: null, polar: "dia" };
  const w = Math.acos(cosW) / rad / 360;
  return { rise: toDate(jTransit - w), set: toDate(jTransit + w), noon: toDate(jTransit) };
}
/** Sun elevation and azimuth (°, azimuth from north clockwise) at a moment (NOAA approximation, < 0.5°). */
function sunPos(date, lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const rad = Math.PI / 180;
  const start = Date.UTC(date.getUTCFullYear(), 0, 1);
  const doy = Math.floor((date.getTime() - start) / 86400000) + 1;
  const hour = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  const g = ((2 * Math.PI) / 365) * (doy - 1 + (hour - 12) / 24);
  const eot = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const ha = ((hour * 60 + eot + 4 * lon) / 4 - 180) * rad;
  const phi = lat * rad;
  const cosZ = Math.max(-1, Math.min(1, Math.sin(phi) * Math.sin(decl) + Math.cos(phi) * Math.cos(decl) * Math.cos(ha)));
  const z = Math.acos(cosZ);
  let az = 180;
  if (Math.sin(z) > 1e-6) {
    const a = Math.acos(Math.max(-1, Math.min(1, (Math.sin(decl) - Math.sin(phi) * cosZ) / (Math.cos(phi) * Math.sin(z))))) / rad;
    az = ha < 0 ? a : 360 - a;
  }
  return { el: 90 - z / rad, az };
}
const compass = (az) => ["N", "NE", "E", "SE", "S", "SO", "O", "NO"][Math.round((((az % 360) + 360) % 360) / 45) % 8];
const hhmm = (d) => (d ? d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }) : "—");
const sameDay = (a, b) => a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const fmtDur = (ms) => {
  const m = Math.max(0, Math.round(ms / 60000));
  return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min` : `${m} min`;
};
// cover supported_features bits
const COVER_OPEN = 1, COVER_CLOSE = 2, COVER_SET_POS = 4, COVER_STOP = 8;

// ------------------------------------------------------------------ the panel
class CentroControlPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._tab = (location.hash || "").replace("#", "") || "resumen";
    if (!TABS.some((t) => t[0] === this._tab)) this._tab = "resumen";
    if (!this._tabVisible(this._tab)) this._tab = "config";
    this._cards = new Map();
    this._layoutKey = "";
    this._cache = {};
    this._busy = 0;
    this._last = 0;
  }

  set hass(h) {
    this._hass = h;
    if (this._menu) this._menu.hass = h;
    if (this._bellEl && this._bellCard) {
      this._bellCard.hass = h;
      if (this._bellAudio) this._bellVideos().forEach((v) => (v.muted = false));
    }
    this._bellCheck();
    this._schedule();
  }
  set narrow(n) {
    this._narrow = n;
    if (this._menu) {
      this._menu.narrow = n;
      this._menu.classList.toggle("show", !!n);
    }
  }
  set panel(p) {
    this.cfg = p?.config || {};
    this._schedule(true);
  }
  set route(_r) {}

  connectedCallback() {
    if (this._built) return;
    this._built = true;
    const root = this.shadowRoot;
    root.innerHTML = `<style>${CSS}</style><header><span class="menu"></span><div class="brand">${icon("mdi:atom-variant")}<span class="t"></span></div><button class="navar off" data-nav="l" title="Pestañas anteriores">‹</button><nav></nav><button class="navar off" data-nav="r" title="Más pestañas">›</button><button class="laybtn rotbtn" data-rot="toggle"></button><button class="laybtn" data-lay="toggle" title="Mover y redimensionar tarjetas y gráficas en este dispositivo">${icon("mdi:view-dashboard-edit-outline")}<span>Diseño</span></button></header><main><div class="grid"></div></main>`;
    const holder = root.querySelector(".menu");
    this._menu = document.createElement("ha-menu-button");
    holder.appendChild(this._menu);
    this._menu.hass = this._hass;
    this._menu.narrow = this._narrow;
    holder.classList.toggle("show", !!this._narrow);
    this._grid = root.querySelector(".grid");
    // re-pack inside the observer callback (before the browser paints), so a section that grows is never drawn over the next one
    if (typeof ResizeObserver === "function") this._ro = new ResizeObserver(() => (this._cols().n !== this._fn ? this._fill() : this._pack()));
    root.addEventListener("click", (e) => this._click(e));
    const nav = root.querySelector("nav");
    if (nav) {
      nav.addEventListener("scroll", () => {
        this._navScrollAt = Date.now();
        this._navArrows();
      }, { passive: true });
      nav.addEventListener("pointerdown", () => (this._navTouch = true), { passive: true });
      for (const ev of ["pointerup", "pointercancel", "pointerleave"]) nav.addEventListener(ev, () => (this._navTouch = false), { passive: true });
    }
    if (typeof window.addEventListener === "function") window.addEventListener("resize", () => this._navArrows());
    root.addEventListener("change", (e) => this._change(e));
    root.addEventListener("dragstart", (e) => this._dragStart(e));
    root.addEventListener("dragover", (e) => this._dragOver(e));
    root.addEventListener("dragleave", (e) => this._dragMark(null));
    root.addEventListener("drop", (e) => this._drop(e));
    root.addEventListener("dragend", () => this._dragEnd());
    const main = root.querySelector("main");
    if (main) {
      main.addEventListener("touchstart", (e) => this._swStart(e), { passive: true });
      main.addEventListener("touchmove", (e) => this._swMove(e), { passive: false });
      main.addEventListener("touchend", (e) => this._swEnd(e), { passive: true });
      main.addEventListener("touchcancel", () => {
        this._sw = null;
        this._swReset();
      }, { passive: true });
    }
    root.addEventListener("pointerdown", (e) => this._grabStart(e));
    root.addEventListener("pointermove", (e) => this._grabMove(e));
    root.addEventListener("pointerup", (e) => this._grabEnd(e, true));
    root.addEventListener("pointercancel", (e) => this._grabEnd(e, false));
    root.addEventListener("input", (e) => {
      this._busy = Date.now() + 2500;
      const t = e.target;
      if (t.dataset && t.dataset.manin) {
        const b = t.closest(".nrb");
        if (b && t.value !== "") {
          for (const o of b.querySelectorAll("input[data-manin]")) if (o !== t) o.value = t.value;
          const n = (x) => (x === "" || x === undefined ? NaN : Number(x));
          const p = b.parentElement.querySelector(".manp");
          if (p) p.textContent = this._manPreview(Number(t.value), n(b.dataset.s08), n(b.dataset.cap), n(b.dataset.target));
          const ab = b.closest(".card, .sim")?.parentElement?.querySelector('[data-adv="apply"] .advl');
          if (ab) ab.textContent = `Aplicar en el Deye: cargar hasta ${Math.round(Number(t.value))} % (manual)`;
        }
      }
      if (t.dataset && t.dataset.nr) {
        const b = t.closest(".nrb");
        if (b) for (const o of b.querySelectorAll("input[data-nr]")) if (o !== t && t.value !== "") o.value = t.value;
        if (b && b.dataset.volt && t.value !== "") {
          const cap = b.dataset.cap ? Number(b.dataset.cap) : Infinity;
          const val = Number(t.value), w = b.querySelector(".nrw");
          if (w) {
            w.textContent = `≈ ${Math.round(Math.min(val, cap) * Number(b.dataset.volt)).toLocaleString("es-ES")} W${val > cap ? ` (máx. ${cap} A)` : ""}`;
            w.style.color = val > cap ? C.red : "";
          }
        }
      }
    });
    root.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.dataset && (e.target.dataset.nr || e.target.dataset.manin) && e.target.type === "number") e.target.blur();
    });
    window.addEventListener("hashchange", () => {
      const t = location.hash.replace("#", "");
      if (TABS.some((x) => x[0] === t) && t !== this._tab) this._go(t);
    });
    this._timer = setInterval(() => this._refreshCharts(), 60000);
    // Cualquier toque, tecla o rueda del usuario retrasa el siguiente cambio de pestaña.
    const touched = () => this._rotTouched();
    for (const ev of ["pointerdown", "keydown", "wheel"]) root.addEventListener(ev, touched, { passive: true });
    this._rotUi();
    this._rotSchedule();
    this._schedule(true);
  }
  disconnectedCallback() {
    clearInterval(this._timer);
    clearTimeout(this._rotTimer);
    this._rotTimer = null;
    this._built = false;
  }

  // ---------------------------------------------------------------- manual night grid-charge target (per device)
  _manLoad() {
    if (this._man) return this._man;
    let r = {};
    try {
      r = JSON.parse(localStorage.getItem(MAN_KEY) || "{}") || {};
    } catch (e) {
      r = {};
    }
    const soc = Number(r.soc);
    this._man = { on: r.on === true, soc: Number.isFinite(soc) ? Math.max(0, Math.min(100, Math.round(soc))) : null };
    return this._man;
  }
  _manSave() {
    try {
      localStorage.setItem(MAN_KEY, JSON.stringify(this._manLoad()));
    } catch (e) {
      /* modo privado: dura hasta recargar */
    }
  }
  /** What a manual night target means: SOC at 08:00 and the energy the grid has to supply (cap = battery kWh, s08 = SOC at 08:00 without grid, target = advised). */
  _manPreview(v, s08, cap, target) {
    const parts = [`Empezarías el día a las 08:00 con ≈ ${fmt(v, 0)} %`];
    if (Number.isFinite(s08) && Number.isFinite(cap) && cap > 0) {
      const grid = Math.max(0, v - s08) / 100 * cap / 0.9;
      parts.push(grid > 0.05 ? `la red aportaría ≈ ${fmt(grid, 1)} kWh` : `sin red llegarías con ≈ ${fmt(s08, 0)} %: no hace falta cargar`);
    }
    let cmp = "";
    if (Number.isFinite(target)) cmp = v < target ? ` · ${fmt(target - v, 0)} puntos por debajo de lo aconsejado (${fmt(target, 0)} %): la batería podría no llegar a las 00:00` : v > target ? ` · ${fmt(v - target, 0)} puntos por encima de lo aconsejado (${fmt(target, 0)} %)` : " · igual que lo aconsejado";
    return parts.join(" · ") + cmp;
  }

  // ---------------------------------------------------------------- tab rotation (per device)
  _rotLoad() {
    if (this._rot) return this._rot;
    let r = {};
    try {
      r = JSON.parse(localStorage.getItem(ROT_KEY) || "{}") || {};
    } catch (e) {
      r = {};
    }
    this._rot = {
      on: r.on === true,
      swipe: r.swipe !== false,
      secs: ROT_SECS.includes(r.secs) ? r.secs : ROT_DEFAULT.secs,
      resume: ROT_RESUME.includes(r.resume) ? r.resume : ROT_DEFAULT.resume,
      order: Array.isArray(r.order) ? r.order.filter((k, i) => TABS.some((t) => t[0] === k && k !== "config") && r.order.indexOf(k) === i) : [],
      hide: Array.isArray(r.hide) ? r.hide.filter((k) => TABS.some((t) => t[0] === k && k !== "config")) : [],
      off: Array.isArray(r.off) ? r.off.filter((k) => TABS.some((t) => t[0] === k && k !== "config")) : [],
    };
    return this._rot;
  }
  _rotSave() {
    try {
      localStorage.setItem(ROT_KEY, JSON.stringify(this._rotLoad()));
    } catch (e) {
      /* modo privado: los ajustes duran hasta recargar la página */
    }
  }
  /** Tabs in the order chosen on this device (Configuración); tabs not in the saved order keep their default place after it; Configuración is always last. */
  _orderedTabs() {
    const ord = this._rotLoad().order;
    const rest = TABS.filter((t) => t[0] !== "config" && !ord.includes(t[0]));
    const first = ord.map((k) => TABS.find((t) => t[0] === k));
    return [...first, ...rest, TABS.find((t) => t[0] === "config")];
  }
  _rotKeys() {
    const off = this._rotLoad().off;
    const hide = this._rotLoad().hide;
    return this._orderedTabs().map((t) => t[0]).filter((k) => k !== "config" && !off.includes(k) && !hide.includes(k));
  }
  /** A tab hidden in Configuración is neither in the bar nor in the rotation (Configuración itself can't be hidden). */
  _tabVisible(k) {
    return k === "config" || !this._rotLoad().hide.includes(k);
  }
  _rotSchedule(ms) {
    clearTimeout(this._rotTimer);
    this._rotTimer = null;
    const r = this._rotLoad();
    if (!r.on || !this._built) return;
    this._rotTimer = setTimeout(() => this._rotTick(), ms ?? r.secs * 1000);
  }
  _rotTouched() {
    const r = this._rotLoad();
    if (r.on) this._rotSchedule(r.resume * 1000);
  }
  _rotTick() {
    this._rotTimer = null;
    const r = this._rotLoad();
    if (!r.on) return;
    const keys = this._rotKeys();
    const idle = !this._edit && this._tab !== "config" && Date.now() >= this._busy;
    if (idle && keys.length > 1) {
      const all = this._orderedTabs().map((t) => t[0]);
      for (let step = 1; step <= all.length; step++) {
        const k = all[(all.indexOf(this._tab) + step) % all.length];
        if (keys.includes(k)) {
          this._go(k);
          break;
        }
      }
    }
    this._rotSchedule();
  }
  _rotUi() {
    const btn = this.shadowRoot?.querySelector(".rotbtn");
    if (!btn) return;
    const on = this._rotLoad().on;
    btn.classList.toggle("on", on);
    btn.title = on ? "Parar el cambio automático de pestañas" : "Cambiar de pestaña automáticamente (ajustes en Configuración)";
    btn.innerHTML = `${icon(on ? "mdi:pause-circle-outline" : "mdi:play-circle-outline")}<span>Rotar</span>`;
  }
  _rotAction(d) {
    const r = this._rotLoad();
    if (d.rot === "toggle") r.on = !r.on;
    else if (d.rot === "swipe") r.swipe = d.v === "on";
    else if (d.rot === "secs" && ROT_SECS.includes(Number(d.v))) r.secs = Number(d.v);
    else if (d.rot === "resume" && ROT_RESUME.includes(Number(d.v))) r.resume = Number(d.v);
    else if (d.rot === "tab" && TABS.some((t) => t[0] === d.v && d.v !== "config")) r.off = r.off.includes(d.v) ? r.off.filter((k) => k !== d.v) : [...r.off, d.v];
    else if (d.rot === "vis" && TABS.some((t) => t[0] === d.v && d.v !== "config")) r.hide = r.hide.includes(d.v) ? r.hide.filter((k) => k !== d.v) : [...r.hide, d.v];
    else if (d.rot === "ord" && TABS.some((t) => t[0] === d.v && d.v !== "config")) {
      const cur = this._orderedTabs().map((t) => t[0]).filter((k) => k !== "config");
      const i = cur.indexOf(d.v), j = i + (Number(d.d) < 0 ? -1 : 1);
      if (j >= 0 && j < cur.length) [cur[i], cur[j]] = [cur[j], cur[i]];
      r.order = cur;
    } else if (d.rot === "ordreset") r.order = [];
    else if (d.rot === "visall") r.hide = [];
    else if (d.rot === "visnone") r.hide = TABS.map((t) => t[0]).filter((k) => k !== "config");
    else if (d.rot === "all") r.off = [];
    else if (d.rot === "none") r.off = TABS.map((t) => t[0]).filter((k) => k !== "config");
    this._rotSave();
    this._rotUi();
    this._rotSchedule();
    this._schedule(true);
  }

  // ---------------------------------------------------------------- helpers
  id(key) { return this.cfg.ids?.[key]; }
  st(e) { return e ? this._hass?.states?.[e] : undefined; }
  s(e) { return this.st(e)?.state; }
  n(e, d = null) { return toNum(this.s(e), d); }
  a(e, attr) { return this.st(e)?.attributes?.[attr]; }
  S(key) { return this.s(this.id(key)); }
  N(key, d = null) { return this.n(this.id(key), d); }
  A(key, attr) { return this.a(this.id(key), attr); }
  set_(k) { return this.cfg?.settings?.[k]; }
  name(e) { return this.a(e, "friendly_name") || (e || "").split(".").pop(); }
  unit(e) { return this.a(e, "unit_of_measurement") || ""; }
  watts(e) {
    const v = this.n(e);
    if (v === null) return null;
    const u = this.unit(e);
    return u === "kW" ? v * 1000 : u === "MW" ? v * 1e6 : v;
  }
  get period() { return this.S("periodo") || "hoy"; }
  bucket(key, per = this.period) { return this.A(key, per); }

  // ---------------------------------------------------------------- cards
  card(k, html, { c = C.cyan, w = 12, click = null, cls = "" } = {}) {
    const span = w === 12 ? "" : `s${w}`;
    const attrs = click ? ` data-more="${esc(click)}"` : "";
    return { k, html, c, cls: `card ${span} ${click ? "click" : ""} ${cls}`.trim(), attrs };
  }
  title(k, text, sub, ic, c = C.cyan) {
    return { k, html: `<h2>${icon(ic)}${esc(text)}</h2>${sub ? `<p>${esc(sub)}</p>` : ""}`, c, cls: "title", attrs: "" };
  }
  kpi(k, entity, value, label, ic, c, w = 6, nav = null) {
    const html = `<div class="kpi"${nav ? ` data-tab="${nav}"` : ""}><div class="ic">${icon(ic)}</div><div><div class="v">${value}</div><div class="l">${label}</div></div></div>`;
    const card = this.card(k, html, { c, w, click: nav ? null : entity });
    if (nav) card.cls += " click";
    return card;
  }
  chartCard(k, title, c, spec, w = 12) {
    return { k, html: `<h3>${icon("mdi:chart-timeline-variant")}${esc(title)}</h3><div class="chart" data-chart="${esc(k)}"><div class="loading">Cargando historial…</div></div>`, c, cls: `card ${w === 12 ? "" : "s" + w}`, attrs: "", chart: spec };
  }
  empty(k, text) {
    return this.card(k, `<div class="empty">${icon("mdi:information-outline")} ${esc(text)}</div>`, { c: C.muted });
  }
  periodChips(k, c = C.cyan) {
    const per = this.period, sel = this.id("periodo");
    const chips = Object.entries(PERIODS).map(([v, l]) => `<button class="chip ${v === per ? "on" : ""}" data-select="${sel}" data-option="${v}">${l}</button>`).join("");
    return this.card(k, `<h3>${icon("mdi:calendar-range")}Periodo</h3><div class="chips">${chips}</div>`, { c });
  }

  // ---------------------------------------------------------------- render loop
  _schedule(force = false) {
    if (!this._built || !this._hass || !this.cfg) return;
    if (force) this._force = true;
    if (this._raf) return;
    const wait = this._force ? 0 : Math.max(0, 1000 - (Date.now() - this._last));
    this._raf = setTimeout(() => {
      this._raf = null;
      this._render();
    }, wait);
  }

  _render() {
    if (!this._hass || !this.cfg) return;
    if (this._dragging) {
      this._schedule();
      return;
    }
    if (!this._force && Date.now() < this._busy) {
      this._schedule();
      return;
    }
    this._force = false;
    this._last = Date.now();
    const root = this.shadowRoot;
    if (this._sunEl) this._sunEl.querySelector(".sunbody").innerHTML = this.sunsetDetail();
    root.querySelector(".brand .t").textContent = this.cfg.title || "Centro de Control";
    const probs = this.A("problemas", "lista") || [];
    const crit = probs.filter((p) => p.nivel === "critico" && !p.reconocido).length;
    const warn = probs.filter((p) => p.nivel === "aviso" && !p.reconocido).length;
    if (!this._tabVisible(this._tab)) {
      this._tab = "config";
      history.replaceState(null, "", "#config");
      this._layoutKey = "";
    }
    const boil = Object.keys(this.cfg.caldera || {}).length ? this._boilerAlerts(this.cfg.caldera) : [];
    const navEl = root.querySelector("nav");
    const tabChanged = this._navTab !== this._tab;
    this._navTab = this._tab;
    // La barra solo se reconstruye si cambia su contenido (pestañas, orden, insignias): rehacerla en cada refresco
    // cortaba el deslizamiento con el dedo y devolvía la barra a la pestaña activa. La pestaña activa se marca sin reconstruir.
    const tabs = this._orderedTabs().filter((t) => this._tabVisible(t[0]));
    const navHtml = tabs.map(([k, l, ic]) => {
      let badge = k === "problemas" && (crit || warn) ? `<span class="badge ${crit ? "" : "warn"}">${crit || warn}</span>` : "";
      if (k === "caldera" && boil.length) badge = `<span class="badge ${boil.some((c) => c.lvl === 2) ? "" : "warn"}">${boil.length}</span>`;
      return `<button data-tab="${k}">${icon(ic)}${l}${badge}</button>`;
    }).join("");
    const touching = this._navTouch || Date.now() - (this._navScrollAt || 0) < 700;
    let rebuilt = false;
    if (navHtml !== this._navHtml && !touching) {
      const keepScroll = navEl.scrollLeft;
      navEl.innerHTML = navHtml;
      this._navHtml = navHtml;
      navEl.style.scrollBehavior = "auto";
      navEl.scrollLeft = keepScroll;
      navEl.style.scrollBehavior = "";
      rebuilt = true;
    }
    for (const b of navEl.querySelectorAll("button[data-tab]")) b.classList.toggle("on", b.dataset.tab === this._tab);
    // Solo se centra la pestaña activa cuando cambia sola o por un toque, nunca mientras el usuario desliza la barra.
    if ((tabChanged || rebuilt) && !touching) {
      const on = navEl.querySelector("button.on");
      if (tabChanged && on && (on.offsetLeft < navEl.scrollLeft || on.offsetLeft + on.offsetWidth > navEl.scrollLeft + navEl.clientWidth)) {
        navEl.style.scrollBehavior = "auto";
        navEl.scrollLeft = Math.max(0, on.offsetLeft - (navEl.clientWidth - on.offsetWidth) / 2);
        navEl.style.scrollBehavior = "";
      }
    }
    this._navArrows();
    let sections;
    try {
      sections = this["v_" + this._tab]();
    } catch (err) {
      console.error("Centro de Control", err);
      sections = [{ cards: [this.empty("err", `Error al dibujar esta pestaña: ${err.message}`)] }];
    }
    const own = this._customCards();
    if (own.length) sections.push({ id: "propios", cards: own });
    for (const u of this._layTab().secs) sections.push({ id: "n_" + u.id, cards: [], user: true });
    sections = this._applyLayout(sections);
    if (this._edit)
      sections.unshift({ id: "_lay", cls: "wall", cards: [{ k: "_layinfo", html: `${icon("mdi:gesture-tap-hold")}<span>Modo diseño: arrastra tarjetas, títulos y gráficas a otro sitio (con el ratón desde cualquier punto; con el dedo, desde el asa ✥) y suéltalas en cualquier parte: van a la sección más cercana. Las secciones enteras se mueven con su asa ✥ (arriba a la derecha de cada una): caen en la columna donde sueltas su borde izquierdo, en el primer hueco libre, y las demás suben solas a ocupar los huecos. Cambia el ancho con ⤢ y oculta con ✕. Con el botón ▦ Libre / ⇅ Vertical / ⇆ Horizontal de cada sección eliges si sus tarjetas van según su ancho, una debajo de otra o todas en fila. Con «Nueva sección» creas un espacio vacío del ancho y alto que quieras para colocar tarjetas, y con «Añadir» pones indicadores, marcadores de aguja y gráficas de cualquier entidad. Se guarda en este dispositivo (la tablet y el PC pueden tener su propio diseño).</span><span style="flex:1"></span><button data-lay="sec-new">${icon("mdi:view-grid-plus-outline")}Nueva sección</button><button data-lay="add">${icon("mdi:plus-circle-outline")}Añadir</button><button data-lay="reset">${icon("mdi:restore")}Restablecer pestaña</button><button data-lay="toggle">${icon("mdi:check")}Listo</button>`, cls: "layinfo", attrs: "", c: C.amber }] });
    sections.push({ cls: "wall", cards: [{ k: "foot", html: "", cls: "foot", attrs: "", c: C.muted, foot: true }] });
    const layout = (this._edit ? "E" : "") + this._tab + "|" + sections.map((s) => (s.cls || "") + (s.ori || "") + (s.style || "") + ":" + s.cards.map((c) => c.k + "/" + c.cls).join(",")).join(";");
    if (layout !== this._layoutKey) {
      this._layoutKey = layout;
      this._cards.clear();
      this._grid.innerHTML = sections
        .map((s) => `<div class="sec ${s.cls || ""}${s.ori ? " " + s.ori : ""}"${s.id && s.id !== "_lay" ? ` data-sec="${esc(s.id)}"` : ""}${s.style ? ` style="${s.style}"` : ""}>${s.tools || ""}${s.cards.map((c) => `<div class="${c.cls}" style="--c:${c.c}" data-k="${esc(c.k)}"${c.drag ? ' draggable="true"' : ""}${c.attrs}></div>`).join("")}</div>`)
        .join("");
      this._grid.querySelectorAll("[data-k]").forEach((el) => this._cards.set(el.dataset.k, { el, html: null }));
      if (this._ro) {
        this._ro.disconnect();
        this._grid.querySelectorAll(".sec").forEach((el) => this._ro.observe(el));
      }
    }
    for (const s of sections)
      for (const c of s.cards) {
        const slot = this._cards.get(c.k);
        if (!slot) continue;
        if (c.foot) {
          if (slot.html === null) {
            const cfg = this.cfg;
            slot.el.innerHTML = `${icon("mdi:atom-variant")} Centro de Control v${esc(cfg.version)} · creado por <a href="${esc(cfg.author_url)}" target="_blank">${esc(cfg.author)}</a> · <a href="${esc(cfg.repo_url)}" target="_blank">código</a>`;
            slot.html = "foot";
          }
          continue;
        }
        if (c.chart) {
          slot.spec = c.chart;
          if (slot.html === null) {
            slot.el.innerHTML = c.html;
            slot.html = c.html;
            this._drawChart(c.k, slot);
          }
          continue;
        }
        if (slot.html !== c.html) {
          if (slot.el.contains(this.shadowRoot.activeElement) && Date.now() < this._busy) continue;
          slot.el.innerHTML = c.html;
          slot.html = c.html;
        }
      }
    this._mountHosts();
    this._fill();
    clearTimeout(this._packLate);
    this._packLate = setTimeout(() => this._fill(), 700); // icons and fonts that finish loading after the first paint
  }

  /** The grid has rows of 8 px and every section spans as many as its content needs, so a short section no longer leaves a gap under it
   *  (the next section moves up into it) and sections of different height do not share a row. Re-measured when a section changes size. */
  /** Number of columns of the grid and width of one track in px. */
  _cols() {
    const t = getComputedStyle(this._grid).gridTemplateColumns.split(" ").filter(Boolean);
    return { n: Math.max(1, t.length), w: parseFloat(t[0]) || 320 };
  }
  /** Use the whole window: a section with free tracks to its right (over its whole height) is widened up to the edge, so no column is left empty.
   *  Recomputed from scratch on every layout, after late icons and when the number of columns changes (rotating the tablet, resizing the window). */
  _fill() {
    const g = this._grid;
    if (!g) return;
    for (const el of g.children)
      if (el._fill) {
        el.style.removeProperty("--sp");
        el._fill = 0;
      }
    this._pack();
    const { n, w } = this._cols();
    this._fn = n;
    if (n < 2) return;
    const gap = parseFloat(getComputedStyle(g).columnGap) || 0, x0 = g.getBoundingClientRect().left;
    const boxes = [...g.children]
      .map((el) => {
        const r = el.getBoundingClientRect();
        return { el, c: Math.round((r.left - x0) / (w + gap)), sp: Math.max(1, Math.round((r.width + gap) / (w + gap))), top: r.top, bot: r.bottom };
      })
      .filter((b) => b.bot > b.top);
    const busy = (b, c) => boxes.some((o) => o !== b && o.c <= c && c < o.c + o.sp && o.top < b.bot - 1 && o.bot > b.top + 1);
    for (const b of boxes) {
      if (!b.el.classList.contains("sec") || b.el.classList.contains("wall") || b.el.classList.contains("charts")) continue;
      let sp = b.sp;
      while (b.c + sp < n && !busy(b, b.c + sp)) sp++;
      if (sp > b.sp) {
        b.el.style.setProperty("--sp", String(sp));
        b.el._fill = 1;
        b.sp = sp;
      }
    }
    this._pack();
  }
  _pack() {
    if (!this._grid) return;
    for (const el of this._grid.children) {
      // Diseño: the section buttons wrap onto more lines in a narrow section, so the cards start under them
      const t = this._edit && el.querySelector(":scope>.lay:not(.sl)");
      const pt = t ? Math.max(34, t.offsetHeight + 8) + "px" : "";
      if (el.style.paddingTop !== pt) el.style.paddingTop = pt;
    }
    const pins = this._layTab().col, { n } = this._cols();
    for (const el of this._grid.children) {
      const pin = el.dataset.sec ? Number(pins[el.dataset.sec]) : 0;
      if (pin && !el.classList.contains("wall") && !el.classList.contains("charts")) {
        const sp = parseInt(getComputedStyle(el).getPropertyValue("--sp")) || 1;
        el.style.setProperty("--cs", String(Math.max(1, Math.min(pin, n - sp + 1))));
      } else el.style.removeProperty("--cs");
    }
    for (const el of this._grid.children) {
      const n = Math.max(1, Math.ceil((el.offsetHeight + 16) / 8));
      if (el._span !== n) {
        el._span = n;
        el.style.gridRowEnd = "span " + n;
      }
    }
  }
  // ---------------------------------------------------------------- layout (per device)
  _layLoad() {
    if (this._lay) return this._lay;
    try {
      this._lay = JSON.parse(localStorage.getItem("centro_control_diseno") || "{}") || {};
    } catch (e) {
      this._lay = {};
    }
    return this._lay;
  }
  _laySave() {
    try {
      localStorage.setItem("centro_control_diseno", JSON.stringify(this._lay || {}));
    } catch (e) {
      /* private mode: the layout lasts until the page is reloaded */
    }
  }
  _layTab() {
    const all = this._layLoad();
    const L = (all[this._tab] = all[this._tab] || { order: [], w: {}, cards: {}, cw: {} });
    if (!L.move) L.move = {};
    if (!L.col) L.col = {};
    if (!L.h) L.h = {};
    if (!L.o) L.o = {}; // card arrangement per section: "v" one under another, "h" all in a row, absent = free
    if (!Array.isArray(L.secs)) L.secs = [];
    if (!L.hide) L.hide = {};
    if (!Array.isArray(L.custom)) L.custom = [];
    return L;
  }
  /** Cards the user added in Diseño (any entity as an indicator, or a history chart). Stored per tab and device. */
  _customCards() {
    return this._layTab().custom.map((u) => {
      const k = "u_" + u.id, ents = (u.entities || []).filter(Boolean);
      if (u.type === "chart") {
        const unit = this.unit(ents.find((e) => this.unit(e))) || "";
        const card = this.chartCard(k, u.title || ents.map((e) => this.name(e)).join(" · "), C.cyan, { kind: "history", hours: u.hours || 24, unit, height: 240, series: ents.map((e) => ({ name: this.name(e), entity: e })) }, 6);
        card.own = true;
        return card;
      }
      if (u.type === "gauge") {
        const e = ents[0], v = this.n(e), c = this.st(e) ? C.cyan : C.red;
        const card = this.card(k, gauge(v, Number.isFinite(u.min) ? u.min : 0, Number.isFinite(u.max) ? u.max : 100, c, (u.title || this.name(e)) + (this.st(e) ? "" : " · entidad no encontrada"), this.unit(e), 140), { c, w: 4, click: e, cls: "m6" });
        card.own = true;
        return card;
      }
      const e = ents[0], st = this.st(e), raw = st ? st.state : null, num = raw !== null && raw !== "" && isFinite(Number(raw));
      const val = !st ? "—" : num ? `${fmt(Number(raw), Math.abs(Number(raw)) >= 100 ? 0 : Number.isInteger(Number(raw)) ? 0 : 1)} ${esc(this.unit(e))}` : esc(raw);
      const card = this.kpi(k, e, val, esc(u.title || this.name(e)) + (st ? "" : " · entidad no encontrada"), this.a(e, "icon") || "mdi:gauge", st ? C.cyan : C.red, 6);
      card.own = true;
      return card;
    });
  }
  _applyLayout(sections) {
    const L = this._layTab();
    sections.forEach((s, i) => {
      s.id = s.id || (s.cards[0] && s.cards[0].k) || "s" + i;
      s._i = i;
    });
    // Cards dragged to another section (Diseño): relocate them before ordering. Section ids come from the native cards, so they stay stable.
    this._native = {};
    sections.forEach((s) => s.cards.forEach((c) => (this._native[c.k] = s.id)));
    for (const [k, to] of Object.entries(L.move || {})) {
      const dst = sections.find((x) => x.id === to);
      const src = sections.find((x) => x.cards.some((c) => c.k === k));
      const c = src && src.cards.find((x) => x.k === k);
      if (!dst || !c || src === dst || c.foot) continue;
      src.cards = src.cards.filter((x) => x !== c);
      dst.cards.push(c);
    }
    if (!this._edit) sections.forEach((s) => (s.cards = s.cards.filter((c) => !L.hide[c.k])));
    if (!this._edit) sections = sections.filter((x) => x.cards.length);
    sections.forEach((s) => {
      if (s.cards.length && s.cards.every((c) => c.chart) && s.cls !== "wall") s.cls = "charts";
      if (!s.cards.length) s.cls = ((s.cls || "") + " emptysec").trim();
    });
    const rank = (s) => (L.order.includes(s.id) ? L.order.indexOf(s.id) : s._i - 0.5);
    sections.sort((a, b) => rank(a) - rank(b) || a._i - b._i);
    const WIDTHS = { "1": "", "2": "w2", "3": "w3", all: "wall" };
    const HEIGHTS = [0, 160, 280, 420, 600];
    this._secIds = sections.map((s) => s.id);
    this._cardIds = {};
    sections.forEach((s, si) => {
      if (L.w[s.id] !== undefined) s.cls = WIDTHS[L.w[s.id]] ?? s.cls;
      s.ori = L.o[s.id] === "v" ? "ov" : L.o[s.id] === "h" ? "oh" : "";
      if (s.user && L.h[s.id]) s.style = `min-height:${Number(L.h[s.id])}px`;
      const order = L.cards[s.id] || [];
      const cr = (c, i) => (order.includes(c.k) ? order.indexOf(c.k) : i - 0.5);
      const idx = new Map(s.cards.map((c, i) => [c, i]));
      s.cards.sort((a, b) => cr(a, idx.get(a)) - cr(b, idx.get(b)) || idx.get(a) - idx.get(b));
      this._cardIds[s.id] = s.cards.map((c) => c.k);
      for (const c of s.cards) {
        const w = L.cw[c.k];
        if (w) c.cls = c.cls.replace(/\bu\d+\b/g, "") + " u" + w;
        if (this._edit && !c.foot && (c.cls.split(" ").includes("card") || c.cls.split(" ").includes("title"))) {
          const hid = !!L.hide[c.k];
          if (hid) c.cls += " hid";
          const tools = `<div class="lay"><button class="grab" data-grab="${esc(c.k)}" title="Arrastrar (con el dedo o el ratón)">✥</button><button data-lay="card-prev" data-sec="${esc(s.id)}" data-id="${esc(c.k)}" title="Antes">◀</button><button data-lay="card-next" data-sec="${esc(s.id)}" data-id="${esc(c.k)}" title="Después">▶</button><button data-lay="card-w" data-id="${esc(c.k)}" title="Ancho">⤢</button><button data-lay="card-hide" data-id="${esc(c.k)}" title="${hid ? "Volver a mostrar" : "Ocultar"}">${hid ? "Mostrar" : "✕"}</button>${c.own ? `<button data-lay="card-del" data-id="${esc(c.k)}" title="Eliminar">🗑</button>` : ""}</div>`;
          c.html += tools;
          c.drag = true;
        }
      }
      if (this._edit) {
        const wl = { "": "1 col", w2: "2 col", w3: "3 col", wall: "completa", charts: "gráficas" }[s.cls || ""] || "";
        s.tools = `<div class="lay sl">S${si + 1} · ${wl}${s.ori ? (s.ori === "ov" ? " · vertical" : " · horizontal") : ""}${s.user ? " · propia" : ""}</div><div class="lay"><button class="grab" data-grabsec="${esc(s.id)}" title="Arrastrar la sección (con el dedo o el ratón)">✥</button><button data-lay="sec-prev" data-id="${esc(s.id)}" title="Mover antes">◀</button><button data-lay="sec-next" data-id="${esc(s.id)}" title="Mover después">▶</button><button data-lay="sec-w" data-id="${esc(s.id)}" title="Ancho de la sección">⤢ Ancho</button><button data-lay="sec-o" data-id="${esc(s.id)}" title="Colocación de las tarjetas: libre (según su ancho), vertical (una debajo de otra) u horizontal (todas en fila)">${s.ori === "ov" ? "⇅ Vertical" : s.ori === "oh" ? "⇆ Horizontal" : "▦ Libre"}</button>${s.user ? `<button data-lay="sec-h" data-id="${esc(s.id)}" title="Alto de la sección">↕ Alto${L.h[s.id] ? " " + (HEIGHTS.indexOf(Number(L.h[s.id])) > 0 ? ["", "S", "M", "L", "XL"][HEIGHTS.indexOf(Number(L.h[s.id]))] : "") : ""}</button><button data-lay="sec-del" data-id="${esc(s.id)}" title="Borrar esta sección (sus tarjetas vuelven a su sitio)">🗑</button>` : ""}</div>`;
      }
    });
    return sections;
  }
  /** Section under the point or, over free space, the nearest one: a drop anywhere on the board lands somewhere. */
  _nearSec(x, y, skip = null) {
    let best = null, bd = Infinity;
    for (const el of this._grid.querySelectorAll(".sec[data-sec]")) {
      if (el === skip) continue;
      const r = el.getBoundingClientRect();
      const d = Math.hypot(x < r.left ? r.left - x : x > r.right ? x - r.right : 0, y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0);
      if (d < bd) {
        bd = d;
        best = el;
      }
    }
    return best;
  }
  // ---- Diseño: arrastrar tarjetas con el ratón (entre secciones y dentro de una)
  _dragTarget(e) {
    const path = e.composedPath ? e.composedPath() : [];
    const els = path.filter((n) => n && n.nodeType === 1);
    const isSec = (n) => n.classList && n.classList.contains("sec") && n.hasAttribute("data-sec");
    const card = els.find((n) => n.hasAttribute && n.hasAttribute("data-k") && n.parentElement && isSec(n.parentElement));
    const sec = els.find(isSec) || this._nearSec(e.clientX, e.clientY);
    return { card, sec };
  }
  _dragStart(e) {
    const el = e.target && e.target.closest && e.target.closest("[draggable][data-k]");
    if (!this._edit || !el) return;
    this._dragging = el.dataset.k;
    el.classList.add("dragging");
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", el.dataset.k);
    }
  }
  _dragAfter(e, card) {
    const r = card.getBoundingClientRect(), pr = card.parentElement.getBoundingClientRect();
    return r.width > pr.width * 0.85 ? e.clientY > r.top + r.height / 2 : e.clientX > r.left + r.width / 2;
  }
  _dragMark(card, after, sec) {
    this.shadowRoot.querySelectorAll(".dropb,.dropa,.dropsec").forEach((n) => n.classList.remove("dropb", "dropa", "dropsec"));
    if (card) card.classList.add(after ? "dropa" : "dropb");
    else if (sec) sec.classList.add("dropsec");
  }
  _dragOver(e) {
    if (!this._dragging) return;
    const { card, sec } = this._dragTarget(e);
    if (!sec) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
    this._dragMark(card && card.dataset.k !== this._dragging ? card : null, card ? this._dragAfter(e, card) : false, sec);
  }
  _drop(e) {
    if (!this._dragging) return;
    e.preventDefault();
    const { card, sec } = this._dragTarget(e);
    this._dropAt(e, card, sec);
  }
  _dropAt(e, card, sec) {
    const k = this._dragging;
    if (sec) {
      const to = sec.dataset.sec;
      const keys = [...sec.children].filter((n) => n.hasAttribute("data-k") && n.dataset.k !== k && n.dataset.k !== "foot").map((n) => n.dataset.k);
      let idx = keys.length;
      if (card && card.dataset.k !== k) idx = keys.indexOf(card.dataset.k) + (this._dragAfter(e, card) ? 1 : 0);
      else if (card) idx = -1;
      if (idx >= 0) {
        keys.splice(idx, 0, k);
        const L = this._layTab();
        L.cards[to] = keys;
        if (this._native[k] === to) delete L.move[k];
        else L.move[k] = to;
        this._laySave();
      }
    }
    this._dragEnd();
    this._layoutKey = "";
    this._schedule(true);
  }
  // ---- Diseño: arrastrar con el dedo o el lápiz desde el asa ✥ (el arrastre de HTML no funciona en táctil)
  _grabTarget(x, y) {
    let n = this.shadowRoot.elementFromPoint(x, y);
    const els = [];
    for (; n && n !== this.shadowRoot; n = n.parentNode || n.host) if (n.nodeType === 1) els.push(n);
    const isSec = (m) => m.classList && m.classList.contains("sec") && m.hasAttribute("data-sec");
    return { card: els.find((m) => m.hasAttribute("data-k") && m.parentElement && isSec(m.parentElement)), sec: els.find(isSec) || this._nearSec(x, y) };
  }
  _grabStart(e) {
    const hs = e.target && e.target.closest && e.target.closest("[data-grabsec]");
    if (this._edit && hs) {
      const sec = hs.closest(".sec");
      if (!sec) return;
      e.preventDefault();
      const r = sec.getBoundingClientRect();
      this._grab = e.pointerId;
      this._grabSec = sec.dataset.sec;
      this._grabOff = { dx: e.clientX - r.left, dy: e.clientY - r.top };
      this._dragging = sec.dataset.sec;
      sec.classList.add("dragging");
      this._ghostShow(sec);
      try {
        hs.setPointerCapture(e.pointerId);
      } catch (_e) {
        /* older browsers: the move events still reach the root */
      }
      return;
    }
    const h = e.target && e.target.closest && e.target.closest("[data-grab]");
    if (!this._edit || !h || e.pointerType === "mouse") return;
    const el = h.closest("[data-k]");
    if (!el) return;
    e.preventDefault();
    this._grab = e.pointerId;
    this._dragging = el.dataset.k;
    el.classList.add("dragging");
    try {
      h.setPointerCapture(e.pointerId);
    } catch (_e) {
      /* older browsers: the move events still reach the root */
    }
  }
  _grabMove(e) {
    if (this._grab === undefined || this._grab === null || e.pointerId !== this._grab) return;
    e.preventDefault();
    if (this._grabSec) {
      this._ghostMove(e.clientX, e.clientY);
    } else {
      const { card, sec } = this._grabTarget(e.clientX, e.clientY);
      this._dragMark(card && card.dataset.k !== this._dragging ? card : null, card ? this._dragAfter(e, card) : false, sec);
    }
    const h = window.innerHeight || 0, step = e.clientY < 70 ? -18 : e.clientY > h - 70 ? 18 : 0;
    if (step) {
      const m = this.shadowRoot.querySelector("main");
      (m && m.scrollHeight > m.clientHeight + 2 ? m : document.scrollingElement || document.documentElement).scrollBy(0, step);
    }
  }
  _grabEnd(e, drop) {
    if (this._grab === undefined || this._grab === null || e.pointerId !== this._grab) return;
    this._grab = null;
    if (this._grabSec) {
      const k = this._grabSec;
      this._grabSec = null;
      if (drop) return this._dropSec(k, e.clientX, e.clientY);
      return this._dragEnd();
    }
    if (drop) {
      const { card, sec } = this._grabTarget(e.clientX, e.clientY);
      this._dropAt(e, card, sec);
    } else this._dragEnd();
  }
  _secEl(id) {
    return [...this._grid.querySelectorAll(".sec[data-sec]")].find((n) => n.dataset.sec === id) || null;
  }
  /** Column (1-based) where the left edge of the dragged section lands for a pointer at x, and the left px of that column. */
  _snapCol(k, x) {
    const el = this._secEl(k), gr = this._grid.getBoundingClientRect(), { n, w } = this._cols();
    const sp = el ? Math.max(1, Math.round((el.getBoundingClientRect().width + 16) / (w + 16))) : 1;
    const left = x - (this._grabOff ? this._grabOff.dx : 0);
    const col = Math.max(1, Math.min(Math.round((left - gr.left) / (w + 16)) + 1, n - sp + 1));
    return { col, left: gr.left + (col - 1) * (w + 16), full: !!el && (el.classList.contains("wall") || el.classList.contains("charts")) };
  }
  _ghostShow(sec) {
    const r = sec.getBoundingClientRect();
    this._ghost = document.createElement("div");
    this._ghost.className = "secghost";
    this._ghost.style.cssText = `width:${r.width}px;height:${Math.min(r.height, 260)}px;left:${r.left}px;top:${r.top}px`;
    this.shadowRoot.appendChild(this._ghost);
  }
  _ghostMove(x, y) {
    if (!this._ghost || !this._grabSec) return;
    const sn = this._snapCol(this._grabSec, x), off = this._grabOff || { dx: 0, dy: 0 };
    this._ghost.style.left = (sn.full ? this._grid.getBoundingClientRect().left : sn.left) + "px";
    this._ghost.style.top = y - off.dy + "px";
    this._ghost.textContent = sn.full ? "" : `columna ${sn.col}`;
  }
  /** Drops a section: it takes the column under its left edge and goes after the sections that start above it, so the grid
   *  places it in the first free space of those columns (under the section above it, or higher if there is room). */
  _dropSec(k, x, y) {
    const sn = this._snapCol(k, x), top = y - (this._grabOff ? this._grabOff.dy : 0);
    const L = this._layTab(), order = (this._secIds || []).filter((id) => id !== k);
    let at = 0;
    order.forEach((id, i) => {
      const el = this._secEl(id);
      if (el && el.getBoundingClientRect().top < top - 8) at = i + 1;
    });
    order.splice(at, 0, k);
    L.order = order;
    if (sn.full) delete L.col[k];
    else L.col[k] = sn.col;
    this._laySave();
    this._dragEnd();
    this._layoutKey = "";
    this._schedule(true);
  }
  // ---- Diseño: añadir un indicador o una gráfica propios
  _addOpen() {
    if (this._addEl) return;
    const ids = Object.keys(this._hass?.states || {}).sort();
    this._addEl = document.createElement("div");
    this._addEl.className = "bell";
    this._addEl.innerHTML = `<div class="bellbox" style="width:min(460px,100%)"><div class="bellh">${icon("mdi:plus-circle-outline")}<b>Añadir a esta pestaña</b><span class="muted small"></span><button class="bellx" data-lay="add-cancel" title="Cerrar">${icon("mdi:close")}</button></div>
      <div class="addf"><label>Qué quieres añadir</label><select class="addtype"><option value="kpi">Indicador (valor actual de una entidad)</option><option value="gauge">Marcador de aguja (valor entre un mínimo y un máximo)</option><option value="chart">Gráfica (historial de una o varias entidades)</option></select>
      <label>Entidad (en gráficas, varias separadas por coma)</label><input class="bellin addent" list="dl_addent" placeholder="sensor.temperatura_salon" autocomplete="off" spellcheck="false"><datalist id="dl_addent">${ids.map((e) => `<option value="${esc(e)}">${esc(this.name(e))}</option>`).join("")}</datalist>
      <label>Título (opcional)</label><input class="bellin addtitle" placeholder="El nombre de la entidad" autocomplete="off">
      <label>Mínimo y máximo del marcador</label><div style="display:flex;gap:8px"><input class="bellin addmin" type="number" value="0" style="flex:1"><input class="bellin addmax" type="number" value="100" style="flex:1"></div>
      <label>Periodo de la gráfica</label><select class="addhours"><option value="6">6 horas</option><option value="24" selected>24 horas</option><option value="48">2 días</option><option value="168">7 días</option></select>
      <div class="adderr"></div></div>
      <div class="bellf"><button class="bellb" data-lay="add-cancel">Cancelar</button><button class="bellb bellaudio on" data-lay="add-ok">Añadir</button></div></div>`;
    this.shadowRoot.appendChild(this._addEl);
  }
  _addClose() {
    if (this._addEl) this._addEl.remove();
    this._addEl = null;
  }
  /** Validates the form and stores the new card. Returns the error text, or "" when it was added. */
  _addOk() {
    const q = (c) => this._addEl.querySelector(c);
    const type = ["chart", "gauge"].includes(q(".addtype").value) ? q(".addtype").value : "kpi";
    const gmin = Number(q(".addmin").value), gmax = Number(q(".addmax").value);
    const ents = String(q(".addent").value || "").split(",").map((x) => x.trim()).filter(Boolean);
    const bad = ents.filter((e) => !this.st(e));
    const err = !ents.length ? "Escribe o elige una entidad." : bad.length ? `No existe: ${bad.join(", ")}` : type !== "chart" && ents.length > 1 ? "Un indicador o marcador muestra una sola entidad; para varias, elige Gráfica." : type === "gauge" && !(Number.isFinite(gmin) && Number.isFinite(gmax) && gmin < gmax) ? "El mínimo debe ser menor que el máximo." : "";
    if (err) {
      q(".adderr").textContent = err;
      return err;
    }
    const L = this._layTab();
    const id = Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
    L.custom.push({ id, type, entities: ents, title: String(q(".addtitle").value || "").trim().slice(0, 60), hours: Number(q(".addhours").value) || 24, min: gmin, max: gmax });
    this._addClose();
    return "";
  }
  _dragEnd() {
    this._dragging = null;
    this._grabSec = null;
    if (this._ghost) this._ghost.remove();
    this._ghost = null;
    this._dragMark(null);
    this.shadowRoot.querySelectorAll(".dragging").forEach((n) => n.classList.remove("dragging"));
  }
  _layAction(d) {
    const L = this._layTab();
    const move = (list, id, delta) => {
      const i = list.indexOf(id), j = i + delta;
      if (i < 0 || j < 0 || j >= list.length) return null;
      [list[i], list[j]] = [list[j], list[i]];
      return list;
    };
    if (d.lay === "toggle") {
      this._edit = !this._edit;
      this.shadowRoot.querySelector("main").classList.toggle("edit", this._edit);
      this.shadowRoot.querySelector(".laybtn[data-lay]").classList.toggle("on", this._edit);
    } else if (d.lay === "reset") {
      const keep = L.custom; // the cards the user added are removed one by one with 🗑, not by resetting the layout
      delete this._layLoad()[this._tab];
      if (keep.length) this._layTab().custom = keep;
    } else if (d.lay === "add") {
      return this._addOpen();
    } else if (d.lay === "add-cancel") {
      return this._addClose();
    } else if (d.lay === "add-ok") {
      if (this._addOk()) return;
    } else if (d.lay === "card-hide") {
      if (L.hide[d.id]) delete L.hide[d.id];
      else L.hide[d.id] = true;
    } else if (d.lay === "card-del") {
      const id = String(d.id).replace(/^u_/, "");
      L.custom = L.custom.filter((u) => u.id !== id);
      for (const m of [L.move, L.hide, L.cw]) delete m[d.id];
    } else if (d.lay === "sec-new") {
      const id = Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
      L.secs.push({ id });
      L.w["n_" + id] = "1";
      L.h["n_" + id] = 280;
    } else if (d.lay === "sec-h") {
      const seq = [0, 160, 280, 420, 600];
      L.h[d.id] = seq[(Math.max(0, seq.indexOf(Number(L.h[d.id] || 0))) + 1) % seq.length];
    } else if (d.lay === "sec-del") {
      const id = String(d.id).replace(/^n_/, "");
      L.secs = L.secs.filter((u) => u.id !== id);
      for (const m of [L.w, L.h, L.col, L.cards, L.o]) delete m[d.id];
      L.order = L.order.filter((x) => x !== d.id);
      for (const [k, to] of Object.entries(L.move)) if (to === d.id) delete L.move[k];
    } else if (d.lay === "sec-prev" || d.lay === "sec-next") {
      const list = move([...this._secIds], d.id, d.lay === "sec-prev" ? -1 : 1);
      if (list) L.order = list;
    } else if (d.lay === "card-prev" || d.lay === "card-next") {
      const list = move([...(this._cardIds[d.sec] || [])], d.id, d.lay === "card-prev" ? -1 : 1);
      if (list) L.cards[d.sec] = list;
    } else if (d.lay === "sec-o") {
      const seq = ["", "v", "h"];
      const next = seq[(seq.indexOf(L.o[d.id] || "") + 1) % seq.length];
      if (next) L.o[d.id] = next;
      else delete L.o[d.id];
    } else if (d.lay === "sec-w") {
      const seq = ["1", "2", "3", "all"];
      const el = this._grid.querySelector(`[data-k="${window.CSS.escape(d.id)}"]`)?.parentElement;
      const cur = L.w[d.id] ?? (el?.classList.contains("wall") || el?.classList.contains("charts") ? "all" : el?.classList.contains("w3") ? "3" : el?.classList.contains("w2") ? "2" : "1");
      L.w[d.id] = seq[(seq.indexOf(cur) + 1) % seq.length];
    } else if (d.lay === "card-w") {
      const seq = [12, 6, 4, 3];
      const el = this._grid.querySelector(`[data-k="${window.CSS.escape(d.id)}"]`);
      const span = el ? Math.round(el.getBoundingClientRect().width / Math.max(1, el.parentElement.getBoundingClientRect().width) * 12) : 12;
      const cur = L.cw[d.id] || seq.reduce((a, b) => (Math.abs(b - span) < Math.abs(a - span) ? b : a));
      L.cw[d.id] = seq[(seq.indexOf(cur) + 1) % seq.length];
    }
    this._laySave();
    this._layoutKey = "";
    this._schedule(true);
  }

  // ---------------------------------------------------------------- deslizar el dedo para cambiar de pestaña
  /** Elementos donde un gesto horizontal es de otra cosa (deslizadores, campos, vídeo, ventana del videoportero). */
  _swIgnore(e) {
    const path = typeof e.composedPath === "function" ? e.composedPath() : [e.target];
    for (const n of path) {
      if (!n || n.nodeType !== 1) continue;
      if (n === this.shadowRoot.querySelector("main")) break;
      const t = (n.localName || "").toLowerCase();
      if (["input", "select", "textarea", "video", "canvas", "ha-slider", "ha-control-slider", "ha-camera-stream", "ha-hls-player", "ha-web-rtc-player"].includes(t)) return true;
      if (n.classList && (n.classList.contains("bell") || n.classList.contains("lay") || n.hasAttribute("data-noswipe"))) return true;
      if (n.scrollWidth > n.clientWidth + 2 && /(auto|scroll)/.test(getComputedStyle(n).overflowX)) return true;
    }
    return false;
  }
  _swStart(e) {
    this._sw = null;
    if (this._swBusy || e.touches.length !== 1 || this._edit || this._dragging || this._bellEl || !this._rotLoad().swipe) return;
    if (this._swIgnore(e)) return;
    const t = e.touches[0];
    this._sw = { x: t.clientX, y: t.clientY, t: Date.now(), lock: null, dx: 0, lx: t.clientX, lt: Date.now(), v: 0 };
  }
  /** El contenido sigue al dedo (con goma en los extremos) en cuanto el gesto es claramente horizontal. */
  _swMove(e) {
    const st = this._sw;
    if (!st || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - st.x, dy = t.clientY - st.y;
    if (!st.lock) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      st.lock = Math.abs(dx) > Math.abs(dy) * 1.5 ? "h" : "v";
    }
    if (st.lock !== "h") return;
    if (e.cancelable) e.preventDefault();
    const now = Date.now();
    if (now > st.lt) st.v = (t.clientX - st.lx) / (now - st.lt);
    st.lx = t.clientX;
    st.lt = now;
    st.dx = dx;
    const dir = dx < 0 ? 1 : -1;
    const shown = this._swTarget(dir) ? dx : dx * 0.25;
    if (!this._grid) return;
    this._grid.style.willChange = "transform, opacity";
    this._grid.style.transform = `translateX(${shown}px)`;
  }
  _swWidth() {
    return Math.max(300, (this.shadowRoot.querySelector("main") || {}).clientWidth || window.innerWidth || 800);
  }
  /** Pestaña vecina en la barra (+1 siguiente, -1 anterior) o null en los extremos. */
  _swTarget(dir) {
    const keys = this._orderedTabs().filter((t) => this._tabVisible(t[0])).map((t) => t[0]);
    const i = keys.indexOf(this._tab);
    return i < 0 ? null : keys[i + dir] || null;
  }
  _swReset() {
    if (!this._grid) return;
    this._grid.style.transform = "";
    this._grid.style.opacity = "";
    this._grid.style.willChange = "";
  }
  _swEnd(e) {
    const st = this._sw;
    this._sw = null;
    if (!st || st.lock !== "h" || e.touches.length || !e.changedTouches.length) return this._swReset();
    const dx = st.dx;
    const dir = dx < 0 ? 1 : -1;
    const w = this._swWidth();
    const need = Math.max(60, Math.min(140, (window.innerWidth || 800) * 0.12));
    const flick = Math.abs(dx) >= 36 && Math.abs(st.v) >= 0.45 && Math.sign(st.v) === Math.sign(dx);
    const tab = Math.abs(dx) >= need || flick ? this._swTarget(dir) : null;
    if (window.getSelection && String(window.getSelection()).length && !tab) return this._swReset();
    this._swFinish(tab, dir, dx, w);
  }
  /** Suelta el dedo: la pestaña actual (una copia fija) sale y la nueva entra a la vez, pegadas como un carrusel, sin dejar la pantalla vacía.
   *  Si no se llega al umbral, la actual vuelve a su sitio con un pequeño rebote. */
  _swFinish(tab, dir, from, w) {
    const g = this._grid;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cur = (this._swTarget(dir) ? from : from * 0.25) || 0;
    this._swReset();
    if (!g || !g.animate || reduce) {
      if (tab) this._go(tab);
      return;
    }
    this._swBusy = true;
    const done = () => (this._swBusy = false);
    if (!tab) {
      g.animate([{ transform: `translateX(${cur}px)` }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,.9,.3,1.2)" }).finished.then(done, done);
      return;
    }
    // Copia de la pestaña que se va, en una capa fija encima (para que no se mueva si la página sube al cambiar).
    const root = this.shadowRoot, head = root.querySelector("header");
    const top = Math.max(0, head ? head.getBoundingClientRect().bottom : 0), gr = g.getBoundingClientRect();
    const layer = document.createElement("div");
    layer.style.cssText = `position:fixed;left:0;right:0;top:${top}px;bottom:0;overflow:hidden;pointer-events:none;z-index:4`;
    const snap = g.cloneNode(true);
    snap.removeAttribute("id");
    snap.style.cssText = `position:absolute;left:${gr.left}px;top:${gr.top - top}px;width:${gr.width}px;margin:0;transform:translateX(${cur}px)`;
    layer.appendChild(snap);
    root.appendChild(layer);
    // Se dibuja la nueva mientras la copia de la antigua sigue a la vista; luego se mueven las dos juntas.
    this._go(tab);
    this._force = true;
    this._render();
    const dist = gr.width + 16, opt = { duration: 340, easing: "cubic-bezier(.22,1,.36,1)", fill: "both" };
    const a1 = snap.animate([{ transform: `translateX(${cur}px)` }, { transform: `translateX(${-dir * dist}px)` }], opt);
    const a2 = g.animate([{ transform: `translateX(${cur + dir * dist}px)` }, { transform: "none" }], opt);
    const end = () => {
      layer.remove();
      a2.cancel();
      done();
    };
    Promise.all([a1.finished, a2.finished]).then(end, end);
  }
  /** Pasa a la pestaña siguiente (+1) o anterior (-1) sin gesto (instantáneo). */
  _swGo(dir) {
    const tab = this._swTarget(dir);
    if (!tab) return false;
    this._go(tab);
    return true;
  }

  _go(tab) {
    if (!this._tabVisible(tab)) return;
    this._tab = tab;
    history.replaceState(null, "", "#" + tab);
    this._layoutKey = "";
    this._schedule(true);
    window.scrollTo({ top: 0 });
  }

  // ---------------------------------------------------------------- events
  _fire(type, detail) {
    this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
  }
  /** Shows the ‹ › arrows only when the tab bar overflows, and only on the side that still has tabs. */
  _navArrows() {
    const r = this.shadowRoot;
    const nav = r && r.querySelector && r.querySelector("nav");
    if (!nav) return;
    const max = nav.scrollWidth - nav.clientWidth;
    const l = r.querySelector('[data-nav="l"]'), rr = r.querySelector('[data-nav="r"]');
    if (l) l.classList.toggle("off", !(max > 2 && nav.scrollLeft > 2));
    if (rr) rr.classList.toggle("off", !(max > 2 && nav.scrollLeft < max - 2));
  }
  _click(e) {
    const arrow = e.target.closest && e.target.closest("[data-nav]");
    if (arrow) {
      const nav = this.shadowRoot.querySelector("nav");
      nav.scrollBy({ left: (arrow.dataset.nav === "l" ? -1 : 1) * Math.max(160, nav.clientWidth * 0.6), behavior: "smooth" });
      return;
    }
    const bell = e.target.closest("[data-bell]");
    if (bell) {
      e.stopPropagation();
      if (bell.dataset.bell === "close") this._bellClose();
      else if (bell.dataset.bell === "test") this._bellTest();
      else if (bell.dataset.bell === "audio") this._bellToggleAudio();
      else if (bell.dataset.bell === "hang") this._bellHang();
      else this._bellOpenDoor();
      return;
    }
    const lay = e.target.closest("[data-lay]");
    if (lay) {
      e.stopPropagation();
      return this._layAction(lay.dataset);
    }
    const ebus = e.target.closest("[data-ebus]");
    if (ebus) {
      e.stopPropagation();
      return this._ebusAction(ebus.dataset);
    }
    const cav = e.target.closest("[data-calav]");
    if (cav) {
      e.stopPropagation();
      return this._calAvAction(cav.dataset);
    }
    const rot = e.target.closest("[data-rot]");
    if (rot) {
      e.stopPropagation();
      return this._rotAction(rot.dataset);
    }
    const mm = e.target.closest("[data-manmode]");
    if (mm) {
      e.stopPropagation();
      const man = this._manLoad();
      man.on = mm.dataset.manmode === "manual";
      if (man.on && man.soc === null) {
        const t = Number(this.A("recomendacion_carga_red", "soc_objetivo"));
        man.soc = Number.isFinite(t) ? Math.round(t) : 60;
      }
      this._manSave();
      return this._schedule(true);
    }
    const adv = e.target.closest("[data-adv]");
    if (adv) {
      e.stopPropagation();
      return this._applyAdvice(adv.dataset.adv);
    }
    if (e.target.closest("[data-sunclose]")) this._sunClose();
    else if (e.target.closest("[data-sun]") && !this._edit) return this._sunOpen();
    if (this._edit && !e.target.closest("nav")) return;
    const t = e.target.closest("[data-set],[data-tab],[data-more],[data-toggle],[data-press],[data-select],[data-service],[data-temp],[data-luz]");
    if (!t) return;
    const d = t.dataset;
    if (d.set !== undefined && d.flag !== undefined) return this._flagSet(d.set, d.flag === "on");
    if (d.set !== undefined && d.val !== undefined) return this._write(d.set, d.val);
    if (d.luz) return this._luzAction(d.luz);
    if (d.tab) return this._go(d.tab);
    if (d.select) return this._hass.callService("select", "select_option", { entity_id: d.select, option: d.option });
    if (d.press) {
      if (d.confirm && !confirm(d.confirm)) return;
      return this._hass.callService("button", "press", { entity_id: d.press });
    }
    if (d.toggle) {
      const domain = d.toggle.split(".")[0];
      return this._hass.callService(["light", "switch", "input_boolean", "fan", "valve"].includes(domain) ? domain : "homeassistant", "toggle", { entity_id: d.toggle });
    }
    if (d.temp) {
      const cur = toNum(this.a(d.temp, "temperature"), 20);
      return this._hass.callService("climate", "set_temperature", { entity_id: d.temp, temperature: Math.round((cur + Number(d.delta)) * 2) / 2 });
    }
    if (d.service) {
      const [domain, service] = d.service.split(".");
      return this._hass.callService(domain, service, JSON.parse(d.data || "{}"));
    }
    if (d.more) return this._fire("hass-more-info", { entityId: d.more });
  }
  _change(e) {
    const t = e.target;
    this._busy = Date.now() + 1500;
    if (t.dataset.bellcfg) {
      const pr = this._bellPrefs(), v = String(t.value || "").trim();
      pr[t.dataset.bellcfg] = t.dataset.bellcfg === "timbre_llamadas" ? v.split(",").map((x) => x.trim()).filter(Boolean) : v;
      try {
        localStorage.setItem(BELL_KEY, JSON.stringify(pr));
      } catch (_e) {}
      this._schedule(true);
      return;
    }
    if (t.dataset.manin) {
      const man = this._manLoad(), v = Number(t.value);
      if (Number.isFinite(v)) man.soc = Math.max(Number(t.min) || 0, Math.min(Number(t.max) || 100, Math.round(v)));
      this._manSave();
      this._schedule(true);
    } else if (t.dataset.set) {
      this._write(t.dataset.set, t.value);
    } else if (t.dataset.number) {
      this._hass.callService("number", "set_value", { entity_id: t.dataset.number, value: Number(t.value) });
    } else if (t.dataset.coverpos) {
      this._hass.callService("cover", "set_cover_position", { entity_id: t.dataset.coverpos, position: Number(t.value) });
    } else if (t.dataset.bright) {
      this._hass.callService("light", "turn_on", { entity_id: t.dataset.bright, brightness_pct: Number(t.value) });
    }
  }

  // ---------------------------------------------------------------- history
  async _history(ids, hours) {
    const key = ids.join(",") + "|" + hours;
    const hit = this._cache[key];
    if (hit && Date.now() - hit.t < 55000) return hit.data;
    const end = new Date(), start = new Date(end - hours * 3600000);
    const data = await this._hass.callWS({
      type: "history/history_during_period",
      start_time: start.toISOString(),
      end_time: end.toISOString(),
      entity_ids: ids,
      minimal_response: true,
      no_attributes: true,
      significant_changes_only: false,
    });
    this._cache[key] = { t: Date.now(), data };
    return data;
  }
  _points(hist, entity, { scale = 1, transform = null, bucketMin = 5 } = {}) {
    const rows = hist?.[entity] || [];
    const unit = this.unit(entity);
    const k = unit === "kW" ? 1000 : 1;
    const out = [];
    let lastBucket = null, acc = 0, cnt = 0;
    for (const r of rows) {
      const v = toNum(r.s);
      const t = (r.lu ?? r.lc ?? 0) * 1000;
      if (v === null || !t) continue;
      let val = v * k * scale;
      if (transform) val = transform(val);
      const b = Math.floor(t / (bucketMin * 60000));
      if (lastBucket !== null && b !== lastBucket) {
        out.push([lastBucket * bucketMin * 60000, acc / cnt]);
        acc = 0;
        cnt = 0;
      }
      lastBucket = b;
      acc += val;
      cnt += 1;
    }
    if (cnt) out.push([lastBucket * bucketMin * 60000, acc / cnt]);
    if (out.length) out.push([Date.now(), out[out.length - 1][1]]);
    return out;
  }
  /** on/off entity as 0 / `high` (e.g. the flame of the boiler). */
  _onoff(hist, entity, high) {
    const pts = (hist?.[entity] || [])
      .filter((r) => !["unknown", "unavailable", ""].includes(String(r.s ?? "")))
      .map((r) => [(r.lu ?? r.lc ?? 0) * 1000, ["on", "1", "true", "yes"].includes(String(r.s).toLowerCase()) ? high : 0]);
    if (pts.length) pts.push([Date.now(), pts[pts.length - 1][1]]);
    return pts;
  }
  /** max − min of several entities over time (e.g. the SOC gap between batteries). */
  _spread(hist, ents, bucketMin) {
    const lines = ents.map((e) => this._points(hist, e, { bucketMin }));
    const times = [...new Set(lines.flatMap((l) => l.map((p) => p[0])))].sort((a, b) => a - b);
    const pos = lines.map(() => 0), cur = lines.map(() => null), out = [];
    for (const t of times) {
      lines.forEach((l, i) => {
        while (pos[i] < l.length && l[pos[i]][0] <= t) cur[i] = l[pos[i]++][1];
      });
      if (cur.every((v) => v !== null)) out.push([t, Math.max(...cur) - Math.min(...cur)]);
    }
    return out;
  }
  _refreshCharts() {
    for (const [k, slot] of this._cards) if (slot.spec) this._drawChart(k, slot);
  }
  async _drawChart(k, slot) {
    const spec = slot.spec;
    const el = slot.el.querySelector(".chart");
    if (!el) return;
    try {
      let series, opt;
      if (spec.kind === "history") {
        const ids = [...new Set(spec.series.flatMap((s) => (s.spread ? s.spread : [s.entity])).filter(Boolean))];
        const hist = ids.length ? await this._history(ids, spec.hours || 24) : {};
        series = spec.series.map((s, i) => ({
          name: s.name,
          color: s.color || PALETTE[i % PALETTE.length],
          type: s.type || "line",
          step: s.step,
          points: s.onoff ? this._onoff(hist, s.entity, s.onoff) : s.spread ? this._spread(hist, s.spread, spec.bucket || 5) : this._points(hist, s.entity, { scale: s.scale || 1, transform: s.abs ? Math.abs : s.pos ? (v) => Math.max(v, 0) : s.neg ? (v) => Math.max(-v, 0) : null, bucketMin: spec.bucket || 5 }),
        }));
        const end = Date.now();
        opt = { start: end - (spec.hours || 24) * 3600000, end, unit: spec.unit, height: spec.height, min: spec.min, max: spec.max };
      } else if (spec.kind === "days" || spec.kind === "months") {
        const rows = this.A("historico", spec.kind === "days" ? "dias" : "meses") || [];
        const field = spec.kind === "days" ? "fecha" : "mes";
        const pick = rows.slice(-(spec.count || (spec.kind === "days" ? 30 : 12)));
        const tt = (r) => new Date(spec.kind === "days" ? r[field] + "T12:00:00" : r[field] + "-15T12:00:00").getTime();
        series = spec.series.map((s, i) => ({ name: s.name, color: s.color || PALETTE[i], type: "bar", points: pick.map((r) => [tt(r), toNum(r[s.field], 0)]) }));
        const first = pick.length ? tt(pick[0]) : Date.now(), last = pick.length ? tt(pick[pick.length - 1]) : Date.now();
        const half = spec.kind === "days" ? 43200000 : 15 * 86400000;
        opt = { start: first - half, end: last + half, unit: spec.unit, slots: pick.length || 1, height: spec.height, stacked: spec.stacked };
      } else if (spec.kind === "points") {
        series = spec.series;
        opt = spec.opt;
      }
      if (!series.some((s) => s.points.length)) {
        el.innerHTML = `<div class="loading">Todavía no hay datos para esta gráfica.</div>`;
        return;
      }
      drawChart(el, series, opt);
    } catch (err) {
      el.innerHTML = `<div class="loading">No se pudo leer el historial (${esc(err.message || err)}).</div>`;
    }
  }

  // ================================================================ views
  live() {
    return {
      pv: this.N("potencia_solar"),
      grid: this.N("potencia_red"),
      bat: this.N("potencia_bateria"),
      load: this.N("potencia_consumo"),
      soc: this.N("soc_bateria"),
    };
  }

  flowSVG() {
    const { pv, grid, bat, load, soc } = this.live();
    const P = Math.max(pv || 0, 0), G = grid || 0, B = bat || 0, H = Math.max(load || 0, 0);
    const hasPV = (this.cfg.strings || []).length || this.set_("solar_potencia");
    const hasBat = (this.cfg.batteries || []).length > 0;
    const sToH = Math.min(P, H), rest = Math.max(P - sToH, 0);
    const sToB = Math.min(rest, Math.max(-B, 0));
    const sToG = Math.max(-G, 0);
    const gToB = G > 0 ? Math.max(Math.max(-B, 0) - sToB, 0) : 0;
    const bToH = Math.max(B, 0), gToH = Math.max(Math.max(G, 0) - gToB, 0);
    const nodes = { solar: [300, 80], grid: [90, 210], bat: [510, 210], home: [300, 300] };
    const line = (a, b, w, color, rev = false) => {
      if (!(w > 15)) return `<path d="M${a[0]},${a[1]} L${b[0]},${b[1]}" stroke="#14233b" stroke-width="2" fill="none"/>`;
      const dur = Math.max(0.35, 3 - Math.log10(w) * 0.75);
      const [p, q] = rev ? [b, a] : [a, b];
      return `<path d="M${a[0]},${a[1]} L${b[0]},${b[1]}" stroke="#14233b" stroke-width="2" fill="none"/><path class="ln" style="--d:${dur}s;stroke:${color};stroke-width:${1.5 + Math.min(w / 1500, 3)}px;filter:drop-shadow(0 0 4px ${color})" d="M${p[0]},${p[1]} L${q[0]},${q[1]}"/>`;
    };
    const sunOK = hasBat && !!this.id("prevision_soc_ocaso");
    const node = (key, [x, y], color, ic, value, label, entity) => `
      <g class="node" ${key === "bat" && sunOK ? 'data-sun="1"' : `data-more="${esc(entity || "")}"`} style="cursor:pointer;--c:${color}">
        <circle class="ring" cx="${x}" cy="${y}" r="44" fill="#06101f" stroke="${color}" stroke-width="3"/>
        <foreignObject x="${x - 14}" y="${y - 32}" width="28" height="28"><div xmlns="http://www.w3.org/1999/xhtml" style="color:${color};display:flex;justify-content:center">${icon(ic)}</div></foreignObject>
        <text x="${x}" y="${y + 10}" text-anchor="middle" fill="${C.text}" font-size="15" font-weight="800">${value}</text>
        <text x="${x}" y="${key === "solar" ? y - 54 : y + 66}" text-anchor="middle" fill="${C.muted}" font-size="12.5">${label}</text>
      </g>`;
    let svg = `<svg class="flow" viewBox="0 0 600 380" style="width:100%;max-height:420px">`;
    if (hasPV) svg += line(nodes.solar, nodes.home, sToH, C.amber) + line(nodes.solar, nodes.grid, sToG, C.amber) + (hasBat ? line(nodes.solar, nodes.bat, sToB, C.amber) : "");
    svg += line(nodes.grid, nodes.home, gToH, C.cyan);
    if (hasBat) svg += line(nodes.bat, nodes.home, bToH, C.green) + line(nodes.grid, nodes.bat, gToB, C.cyan);
    if (hasPV) svg += node("solar", nodes.solar, C.amber, "mdi:solar-power-variant", fmtW(P), "Solar", this.id("potencia_solar"));
    svg += node("grid", nodes.grid, C.cyan, "mdi:transmission-tower", fmtW(Math.abs(G)), G > 15 ? "Red · importando" : G < -15 ? "Red · vertiendo" : "Red", this.id("potencia_red"));
    if (hasBat) svg += node("bat", nodes.bat, C.green, "mdi:home-battery", fmtW(Math.abs(B)), `Batería ${soc === null ? "" : fmt(soc, 0) + " %"} ${B > 15 ? "↑" : B < -15 ? "↓" : ""}`, this.id("potencia_bateria"));
    svg += node("home", nodes.home, C.pink, "mdi:home-lightning-bolt", fmtW(H), "Casa", this.id("potencia_consumo"));
    const fe = this.id("prevision_soc_ocaso");
    if (hasBat && fe) {
      svg += this.sunsetMini(nodes.bat, soc);
    }
    svg += `</svg>`;
    const circuits = (this.A("potencia_consumo", "circuitos") || []).filter((c) => c.en_total !== false && isNum(c.w)).slice(0, 6);
    const chips = circuits.map((c, i) => `<span class="chip" data-more="${esc((this.cfg.circuits || []).find((x) => x.id === c.id)?.power || "")}" style="border-color:${PALETTE[(i + 1) % PALETTE.length]};color:${PALETTE[(i + 1) % PALETTE.length]}">${icon(c.icono || "mdi:flash")} ${esc(c.nombre)} · ${fmtW(c.w)}</span>`).join("");
    return svg + (chips ? `<div class="chips" style="justify-content:center;margin-top:4px">${chips}</div>` : "");
  }

  /** Small forecast inside the flow graph: ring around the battery plus a box in the free corner. Tapping it opens the detail. */
  sunsetMini([bx, by], soc) {
    const e = this.id("prevision_soc_ocaso");
    const st = this.a(e, "estado"), top = this.N("prevision_soc_ocaso");
    const full = st === "llena", part = st === "parcial" && top !== null;
    if ((!full && !part) || soc === null) return "";
    const col = full ? C.green : top >= 70 ? C.gold : C.red;
    const gain = Math.max(0, Math.min(100 - soc, (full ? 100 : top) - soc));
    const R = 51, c = 2 * Math.PI * R;
    const arc = (from, len, color, op) => (len > 0.3 ? `<circle cx="${bx}" cy="${by}" r="${R}" fill="none" stroke="${color}" stroke-width="4" stroke-opacity="${op}" stroke-dasharray="${((c * len) / 100).toFixed(1)} ${c.toFixed(1)}" stroke-dashoffset="${((-c * from) / 100).toFixed(1)}" transform="rotate(-90 ${bx} ${by})" stroke-linecap="butt" pointer-events="none"/>` : "");
    const fullAt = this.a(e, "llena_a_las") ? new Date(this.a(e, "llena_a_las")) : null;
    const sub = full ? (fullAt && fullAt - Date.now() > 120000 ? `llena ${hhmm(fullAt)}` : "ya llena") : `faltan ${fmt(this.a(e, "faltan_kwh"), 1)} kWh`;
    const [x, y, w, h] = [364, 290, 226, 76], bw = w - 24;
    return `<defs><pattern id="ccHx" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="6" fill="${col}"/></pattern></defs>${arc(0, soc, C.green, 0.9)}${arc(soc, gain, col, 0.55)}
      <g class="sunmini" data-sun="1" style="cursor:pointer"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#06101f" stroke="${col}" stroke-opacity=".6"/>
      <text x="${x + 12}" y="${y + 17}" fill="${C.muted}" font-size="11" font-weight="700" letter-spacing="1">PREVISIÓN AL OCASO</text>
      <text x="${x + 12}" y="${y + 47}" fill="${col}" font-size="28" font-weight="800">${full ? "100 %" : "≈ " + fmt(top, 0) + " %"}</text>
      <text x="${x + w - 12}" y="${y + 46}" text-anchor="end" fill="${col}" font-size="12.5" font-weight="700">${sub}</text>
      <rect x="${x + 12}" y="${y + 58}" width="${bw}" height="7" rx="3.5" fill="#0d1c33"/><rect x="${x + 12}" y="${y + 58}" width="${((bw * soc) / 100).toFixed(1)}" height="7" rx="3.5" fill="${C.green}"/>
      ${gain > 0.3 ? `<rect x="${x + 12 + (bw * soc) / 100}" y="${y + 58}" width="${((bw * gain) / 100).toFixed(1)}" height="7" fill="url(#ccHx)"/>` : ""}</g>`;
  }

  /** Detail opened by tapping the battery in the flow: state of the bank plus the forecast. */
  sunsetDetail() {
    const { bat, soc } = this.live();
    const e = this.id("prevision_soc_ocaso");
    const room = e ? this.a(e, "hueco_kwh") : null;
    const cap = isNum(room) && soc !== null && soc < 99 ? (room * 100) / (100 - soc) : null;
    const B = bat || 0;
    const col = C.green;
    const head = `<div class="sunhd"><span class="sunic" style="color:${col}">${icon("mdi:home-battery")}</span><div class="sungrow"><div class="pfh">BATERÍA${cap ? ` · ${fmt(cap, 0)} kWh` : ""}</div><div><b class="sunsoc" style="color:${col}">${soc === null ? "—" : fmt(soc, 0) + " %"}</b> <span class="muted small">SOC del banco</span></div></div><div class="sunpw"><b>${B > 15 ? "" : B < -15 ? "+" : ""}${fmtW(Math.abs(B))}</b><span class="muted small">${B < -15 ? "Cargando" : B > 15 ? "Descargando" : "En reposo"}</span></div></div>`;
    return head + this.sunsetCard();
  }
  _sunOpen() {
    if (this._sunEl) return;
    const el = document.createElement("div");
    el.className = "bell sunsheet";
    el.innerHTML = `<div class="bellbox sunbox"><div class="bellh"><b>Batería y previsión</b><button class="bellx" data-sunclose="1" title="Cerrar">✕</button></div><div class="sunbody"></div><button class="chip" style="align-self:flex-start" data-sunclose="1" data-tab="bateria">Ver pestaña Batería</button></div>`;
    el.addEventListener("click", (ev) => { if (ev.target === el) this._sunClose(); });
    this.shadowRoot.appendChild(el);
    this._sunEl = el;
    el.querySelector(".sunbody").innerHTML = this.sunsetDetail();
  }
  _sunClose() {
    this._sunEl?.remove();
    this._sunEl = null;
  }

  /** Battery forecast until sunset: highest SOC expected, when it would be full and the curve of the next hours. */
  sunsetCard() {
    const e = this.id("prevision_soc_ocaso");
    if (!e) return "";
    const st = this.a(e, "estado");
    const soc = this.N("soc_bateria"), topSoc = this.N("prevision_soc_ocaso");
    const full = st === "llena", part = st === "parcial" && topSoc !== null && soc !== null;
    const sunset = this.a(e, "ocaso") ? new Date(this.a(e, "ocaso")) : null;
    const head = `PREVISIÓN AL OCASO${sunset ? " · " + hhmm(sunset) : ""}`;
    if (!full && !part) {
      const why = st === "sin_sol" ? "Sin sol ahora: la previsión se calcula de día." : "Faltan datos (carga, producción o consumo) para estimarla.";
      return `<div class="pbox pf" data-more="${esc(e)}"><div class="pfh">${head}</div><div class="pfv"><b class="muted">—</b></div><div class="pfm">${why}</div></div>`;
    }
    const col = full ? C.green : topSoc >= 70 ? C.gold : C.red;
    const fullAt = this.a(e, "llena_a_las") ? new Date(this.a(e, "llena_a_las")) : null;
    const num = (k) => { const v = this.a(e, k); return isNum(v) ? v : null; };
    const val = full ? "100 %" : `≈ ${fmt(topSoc, 0)} %`;
    const gain = Math.max(0, Math.min(100 - soc, topSoc - soc));
    const reserve = num("reserva_pct"), gainKwh = num("ganancia_kwh"), avail = num("disponible_kwh"), room = num("hueco_kwh"), missing = num("faltan_kwh"), left = num("sol_min");
    const chipTxt = full ? "LLEGARÁ AL 100 %" : topSoc >= 70 ? "NO LLEGA AL 100 %" : "POCA CARGA PREVISTA";
    const small = full ? (fullAt && fullAt - Date.now() > 120000 ? `Completa hacia las ${hhmm(fullAt)}` : "Ya está llena") : `+${fmt(gain, 1)} %${gainKwh !== null ? ` · +${fmt(gainKwh, 1)} kWh` : ""}`;
    const side = [full ? "" : missing !== null ? `<b>Faltan ${fmt(missing, 1)} kWh</b>` : "", isNum(left) ? `Sol: ${Math.floor(left / 60)} h ${String(left % 60).padStart(2, "0")} min` : ""].filter(Boolean).map((t) => `<div>${t}</div>`).join("");
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const marks = `${isNum(reserve) && reserve > 0 && reserve < 100 ? `<span class="pfk" style="left:${reserve}%"></span><span class="pfl lo" style="left:${clamp(reserve, 12, 88)}%">reserva ${fmt(reserve, 0)} %</span>` : ""}${full ? "" : `<span class="pfl hi" style="left:${clamp(topSoc, 14, 86)}%;color:${col}">ocaso ≈ ${fmt(topSoc, 0)} %</span>`}<span class="pfl lo end">100 %</span>`;
    const rows = [avail !== null ? ["Energía disponible hasta el ocaso", avail] : null, room !== null ? ["Hueco en la batería", room] : null].filter(Boolean).map(([t, v]) => `<div class="pfr"><span>${t}</span><b>${fmt(v, 1)} kWh</b></div>`).join("");
    const curve = this.a(e, "curva") || [];
    let chart = "";
    if (curve.length > 1) {
      const span = Math.max(curve[curve.length - 1][0], 1);
      const lo = Math.floor(Math.min(...curve.map((p) => p[1]), soc) / 10) * 10;
      const X = (m) => ((200 * m) / span).toFixed(1), Y = (v) => (6 + (44 * (100 - v)) / Math.max(100 - lo, 10)).toFixed(1);
      const pts = curve.map((p) => `${X(p[0])},${Y(p[1])}`).join(" ");
      const last = curve[curve.length - 1];
      chart = `<div class="pfc"><svg viewBox="0 0 200 56" preserveAspectRatio="none" style="width:100%;height:46px;display:block"><line x1="0" y1="${Y(100)}" x2="200" y2="${Y(100)}" stroke="${C.green}" stroke-width="1" stroke-dasharray="4 4" opacity=".6" vector-effect="non-scaling-stroke"/><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg><i class="pfd" style="left:0;top:${((100 * Y(curve[0][1])) / 56).toFixed(1)}%;background:${C.green}"></i><i class="pfd" style="left:100%;top:${((100 * Y(last[1])) / 56).toFixed(1)}%;background:${col}"></i><span class="pf100">100 %</span></div><div class="pfx"><span>${hhmm(new Date())} ahora</span><span>${hhmm(sunset)} ocaso</span></div>`;
    }
    return `<div class="pbox pf" data-more="${esc(e)}" style="--c:${col}"><div class="pfh">PREVISIÓN DE CARGA HASTA EL OCASO</div><div class="pfs" style="color:${C.gold}">AL OCASO · ${hhmm(sunset)}</div><div class="pftop"><div><div class="pfv"><b style="color:${col}">${val}</b></div><div class="pfsm" style="color:${col}">${small}</div></div><div class="pfside"><span class="pfchip" style="color:${col};background:${col}22;border:1px solid ${col}66">${chipTxt}</span>${side}</div></div><div class="pfw"><div class="pfb"><i style="width:${soc}%"></i><i class="g" style="left:${soc}%;width:${gain}%"></i></div>${marks}</div>${chart}${rows ? `<div class="pfrs">${rows}${full ? `<div class="pfn">Después, el sobrante va a casa o a la red.</div>` : ""}</div>` : ""}</div>`;
  }

  sources24h() {
    const s = (k) => this.set_(k);
    const inv = s("red_signo") === "positivo_exporta";
    const series = [];
    series.push({ name: "Solar", color: C.amber, type: "area", entity: s("solar_potencia") || this.id("potencia_solar") });
    series.push({ name: "Consumo", color: C.pink, entity: s("consumo_potencia") || this.id("potencia_consumo") });
    series.push({ name: "Red", color: C.cyan, entity: s("red_potencia") || this.id("potencia_red"), scale: s("red_potencia") && inv ? -1 : 1 });
    const bats = this.cfg.batteries || [];
    if (bats.length === 1) series.push({ name: "Batería", color: C.green, entity: bats[0].power, scale: bats[0].positive_charge ? -1 : 1 });
    else if (bats.length) series.push({ name: "Batería", color: C.green, entity: this.id("potencia_bateria") });
    return series;
  }

  problemsHTML(list, max = 99) {
    if (!list.length) return `<div class="alert" style="--a:${C.green}"><b>Todo en orden.</b> No se ha detectado ningún problema.</div>`;
    const col = { critico: C.red, aviso: C.amber, info: C.blue };
    const more = list.length > max ? `<div class="muted small">… y ${list.length - max} más</div>` : "";
    return list.slice(0, max).map((p) => `<div class="alert" style="--a:${col[p.nivel] || C.blue}"${p.entidad ? ` data-more="${esc(p.entidad)}"` : ""}><b>${esc(p.titulo)}${p.reconocido ? " ✓" : ""}</b><br>${esc(p.detalle)}<div class="when">${esc(p.area)} · desde ${fmtDate(p.desde, true)}</div></div>`).join("") + more;
  }

  // ---------------------------------------------------------------- 1 resumen
  // ---------------------------------------------------------------- bridge: sun, temperatures, covers
  /** Today's sunrise/sunset: from sun.sun when its next event is today, otherwise calculated with the home's coordinates. */
  _sunToday(now = new Date()) {
    const cfg = this._hass?.config || {};
    const calc = sunTimes(now, Number(cfg.latitude), Number(cfg.longitude));
    const fromSun = (attr) => {
      const v = this.a("sun.sun", attr);
      const d = v ? new Date(v) : null;
      return d && !isNaN(d) ? d : null;
    };
    const nr = fromSun("next_rising"), ns = fromSun("next_setting");
    let rise = sameDay(nr, now) ? nr : calc?.rise || (nr ? new Date(nr - 86400000) : null);
    let set = sameDay(ns, now) ? ns : calc?.set || (ns ? new Date(ns - 86400000) : null);
    if (rise && !sameDay(rise, now)) rise = calc?.rise || null;
    if (set && !sameDay(set, now)) set = calc?.set || null;
    let tomorrow = null;
    if (set && now > set) {
      const t = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12);
      tomorrow = (nr && sameDay(nr, t) ? nr : null) || sunTimes(t, Number(cfg.latitude), Number(cfg.longitude))?.rise || null;
    }
    return { rise, set, tomorrow, polar: calc?.polar || null };
  }
  sunCard(now = new Date()) {
    const { rise, set, tomorrow, polar } = this._sunToday(now);
    if (!rise && !set && !polar) return null;
    const day = rise && set ? set - rise : null;
    const up = rise && set ? now >= rise && now < set : polar === "dia";
    const cfg = this._hass?.config || {};
    const lat = Number(cfg.latitude), lon = Number(cfg.longitude);
    // real path of the sun: x = time of day (fixed scale, longest day of the year), y = elevation (fixed scale, highest sun of the year)
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const june = sunTimes(new Date(now.getFullYear(), 5, 21, 12), lat, lon);
    const toH = (d) => (d - midnight) / 3600000;
    const hod = (d) => (d - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 3600000; // hour of its own day
    const t0 = Math.floor(Math.min(june?.rise ? hod(june.rise) : 5, rise ? toH(rise) : 24) - 0.5);
    const t1 = Math.ceil(Math.max(june?.set ? hod(june.set) : 22, set ? toH(set) : 0) + 0.5);
    const top = Number.isFinite(lat) ? Math.max(20, Math.min(90, 90 - Math.abs(lat) + 23.44)) : 75;
    const X = (h) => 14 + (212 * (h - t0)) / (t1 - t0), Y = (el) => 76 - (62 * Math.max(el, -6)) / top;
    const curve = (base, from, to) => {
      const pts = [];
      for (let h = from; h <= to + 1e-9; h += 1 / 6) {
        const p = sunPos(new Date(base.getTime() + h * 3600000), lat, lon);
        if (p && p.el > -0.8) pts.push(`${X(h).toFixed(1)},${Y(p.el).toFixed(1)}`);
      }
      return pts.length > 1 ? `M${pts.join(" L")}` : "";
    };
    const pos = sunPos(now, lat, lon);
    const el = Number(this.a("sun.sun", "elevation") ?? pos?.el);
    const az = Number(this.a("sun.sun", "azimuth") ?? pos?.az);
    const noon = rise && set ? new Date((rise.getTime() + set.getTime()) / 2) : null;
    const maxEl = noon ? sunPos(noon, lat, lon)?.el : null;
    const nowH = toH(now);
    const today = curve(midnight, t0, t1);
    const done = up ? curve(midnight, t0, Math.min(nowH, t1)) : "";
    const summer = curve(new Date(now.getFullYear(), 5, 21), t0, t1);
    const ticks = [];
    for (let h = Math.ceil(t0); h <= t1; h += 3) ticks.push(`<text x="${X(h).toFixed(1)}" y="88" fill="#64748b" font-size="7" text-anchor="middle">${h}h</text>`);
    const arc = Number.isFinite(lat) ? `<svg viewBox="0 0 240 92" style="width:100%;max-width:320px;display:block;margin:2px auto 0">
      <line x1="8" y1="${Y(0)}" x2="232" y2="${Y(0)}" stroke="#1d2d4a" stroke-width="1.5"/>
      ${summer ? `<path d="${summer}" fill="none" stroke="#64748b55" stroke-width="1" stroke-dasharray="2 4"><title>21 de junio</title></path>` : ""}
      ${today ? `<path d="${today}" fill="none" stroke="${C.amber}55" stroke-width="2" stroke-dasharray="4 5"/>` : ""}
      ${done ? `<path d="${done}" fill="none" stroke="${C.amber}" stroke-width="2.5" style="filter:drop-shadow(0 0 4px ${C.amber})"/>` : ""}
      ${ticks.join("")}
      ${Number.isFinite(el) && nowH >= t0 && nowH <= t1 ? `<circle cx="${X(nowH).toFixed(1)}" cy="${Y(el).toFixed(1)}" r="${up ? 7 : 5}" fill="${up ? C.gold : "#334155"}" style="${up ? `filter:drop-shadow(0 0 8px ${C.gold})` : ""}"/>` : ""}
    </svg>` : "";
    const where = Number.isFinite(el) && Number.isFinite(az)
      ? `<div class="small" style="text-align:center;margin-top:2px"><b style="color:${up ? C.gold : "#94a3b8"}">${up ? "Altura" : "Bajo el horizonte"} ${fmt(el, 0)}°</b> · azimut ${fmt(az, 0)}° (${compass(az)})${noon && maxEl !== null && maxEl !== undefined ? ` · mediodía ${hhmm(noon)} a ${fmt(maxEl, 0)}°` : ""}</div>`
      : "";
    let next;
    if (polar === "dia") next = "Sol de medianoche: hoy no se pone";
    else if (polar === "noche") next = "Noche polar: hoy no sale";
    else if (rise && now < rise) next = `Amanece en ${fmtDur(rise - now)}`;
    else if (up && set) next = `Se pone en ${fmtDur(set - now)}`;
    else next = tomorrow ? `Mañana amanece a las ${hhmm(tomorrow)}` : "Ya es de noche";
    const col = (ic, l, v, c) => `<div style="text-align:center;flex:1"><div class="small muted">${icon(ic)} ${l}</div><div style="font-size:22px;font-weight:800;color:${c};font-variant-numeric:tabular-nums">${v}</div></div>`;
    return this.card("sol", `<h3>${icon(up ? "mdi:white-balance-sunny" : "mdi:weather-night")}Sol</h3>${arc}${where}
      <div style="display:flex;gap:8px;margin-top:2px">${col("mdi:weather-sunset-up", "Salida", hhmm(rise), C.amber)}${col("mdi:weather-sunset-down", "Puesta", hhmm(set), C.orange)}</div>
      <div class="small muted" style="text-align:center;margin-top:6px">${day !== null ? `${fmtDur(day)} de luz · ` : ""}${esc(next)}</div>`, { c: C.amber, w: 6, cls: "m12", click: this.st("sun.sun") ? "sun.sun" : null });
  }
  /** Outdoor temperature: the configured sensor or weather entity, otherwise the weather entity used for the cloud forecast. */
  _outdoorTemp() {
    for (const e of [this.set_("temperatura_exterior"), this.set_("meteo_entidad")]) {
      if (!e || !this.st(e)) continue;
      const v = e.startsWith("weather.") ? toNum(this.a(e, "temperature")) : this.n(e);
      if (v !== null) return { entity: e, value: v };
    }
    return null;
  }
  tempCard() {
    const id = this.id("temperatura_interior");
    const avg = this.N("temperatura_interior");
    const ext = this._outdoorTemp();
    if (avg === null && !ext) return null;
    const mx = toNum(this.A("temperatura_interior", "maxima")), mn = toNum(this.A("temperatura_interior", "minima"));
    const big = (l, v, c, e) => `<div style="flex:1;text-align:center${e ? ";cursor:pointer" : ""}"${e ? ` data-more="${esc(e)}"` : ""}><div class="small muted">${l}</div><div style="font-size:26px;font-weight:800;color:${c};font-variant-numeric:tabular-nums;white-space:nowrap;text-shadow:0 0 12px ${c}88">${v === null ? "—" : fmt(v, 1) + " °C"}</div></div>`;
    const room = (ic, c, l, v, n) => `<tr><td style="color:${c};white-space:nowrap">${icon(ic)} ${l}</td><td>${esc(n || "—")}</td><td class="r"><b>${v === null ? "—" : fmt(v, 1) + " °C"}</b></td></tr>`;
    const tempC = (v) => (v === null ? C.muted : v >= 26 ? C.red : v >= 23 ? C.orange : v >= 19 ? C.green : C.blue);
    return this.card("tmp", `<h3 data-tab="clima" style="cursor:pointer">${icon("mdi:home-thermometer")}Temperaturas</h3>
      <div style="display:flex;gap:8px">${big("Media en casa", avg, tempC(avg), id)}${big("Fuera", ext ? ext.value : null, ext ? (ext.value <= 3 ? C.blue : ext.value >= 30 ? C.red : C.cyan) : C.muted, ext && ext.entity)}</div>
      ${avg !== null ? `<table style="margin-top:8px">${room("mdi:thermometer-chevron-up", C.orange, "Máx.", mx, this.A("temperatura_interior", "maxima_nombre"))}${room("mdi:thermometer-chevron-down", C.blue, "Mín.", mn, this.A("temperatura_interior", "minima_nombre"))}</table>` : ""}`, { c: C.orange, w: 6, cls: "m12" });
  }
  /** Shutters (persianas) and blinds (estores): chosen in the options, otherwise recognised by name or device class. Gates, garage doors and awnings are left out unless chosen. */
  _coverGroups() {
    const P = this._list(this.set_("persianas")), E = this._list(this.set_("estores"));
    const both = P.length && E.length;
    const auto = both ? [] : this._live("cover", "", "persianas_excluir");
    const kind = (e) => {
      if (P.includes(e)) return "p";
      if (E.includes(e)) return "e";
      const txt = `${e} ${this.name(e)}`, dc = this.a(e, "device_class");
      if (/garaj|garage|puerta|door|portal|cancela|verja|gate|port[oó]n|valla|toldo|awning|p[eé]rgola/i.test(txt)) return null;
      if (/estor|store|cortin|curtain|blind|shade|screen|veneciana/i.test(txt)) return "e";
      if (/persian|shutter|roller|rolling/i.test(txt)) return "p";
      if (["blind", "shade", "curtain"].includes(dc)) return "e";
      if (["garage", "gate", "door", "damper", "awning"].includes(dc)) return null;
      return "p"; // shutter, window or no class: in Spain usually a persiana
    };
    const excluded = new Set(this._list(this.set_("persianas_excluir")));
    const all = [...new Set([...P, ...E, ...auto])].filter((e) => this.st(e) && !excluded.has(e));
    const out = { p: [], e: [] };
    for (const e of all) {
      const k = kind(e);
      if (k) out[k].push(e);
    }
    const sort = (x, y) => this.name(x).localeCompare(this.name(y), "es");
    out.p.sort(sort);
    out.e.sort(sort);
    return out;
  }
  coverCard(k, list, fem) {
    if (!list.length) return null;
    const T = fem ? { one: "Persiana", many: "Persianas", open: "Abierta", closed: "Cerrada", all: "todas", ic: "mdi:window-shutter", icOpen: "mdi:window-shutter-open" } : { one: "Estor", many: "Estores", open: "Abierto", closed: "Cerrado", all: "todos", ic: "mdi:roller-shade-closed", icOpen: "mdi:roller-shade" };
    const feat = (e) => toNum(this.a(e, "supported_features"), 0);
    const pos = (e) => toNum(this.a(e, "current_position"));
    const isOpen = (e) => {
      const s = this.s(e), p = pos(e);
      return p !== null ? p > 0 : ["open", "opening"].includes(s);
    };
    const open = list.filter(isOpen).length, na = list.filter((e) => ["unavailable", "unknown"].includes(this.s(e))).length;
    const moving = list.some((e) => ["opening", "closing"].includes(this.s(e)));
    const svc = (service, ids) => (ids.length ? `data-service="cover.${service}" data-data="${esc(JSON.stringify({ entity_id: ids.length === 1 ? ids[0] : ids }))}"` : "disabled");
    const can = (bit) => list.filter((e) => feat(e) & bit && !["unavailable", "unknown"].includes(this.s(e)));
    const c = fem ? C.cyan : C.violet;
    const allBtns = `<div style="display:grid;grid-template-columns:1fr auto 1fr;gap:8px;margin:4px 0 6px">
      <button class="btn full" style="--c:${c}" ${svc("open_cover", can(COVER_OPEN))}>${icon("mdi:arrow-up-bold")}Subir ${T.all}</button>
      <button class="btn" style="--c:${C.muted}" ${svc("stop_cover", can(COVER_STOP))} title="Parar ${T.all}">${icon("mdi:stop")}</button>
      <button class="btn full" style="--c:${c}" ${svc("close_cover", can(COVER_CLOSE))}>${icon("mdi:arrow-down-bold")}Bajar ${T.all}</button></div>`;
    const row = (e) => {
      const s = this.s(e), p = pos(e), f = feat(e), off = ["unavailable", "unknown"].includes(s);
      const st = off ? `<span style="color:${C.red}">Sin conexión</span>` : s === "opening" ? `<span class="pulse" style="color:${c}">Subiendo…</span>` : s === "closing" ? `<span class="pulse" style="color:${c}">Bajando…</span>` : p !== null ? (p >= 100 ? T.open : p <= 0 ? T.closed : `${T.open} ${fmt(p, 0)} %`) : s === "open" ? T.open : s === "closed" ? T.closed : esc(s || "—");
      const b = (bit, service, ic, title) => (f & bit ? `<button class="btn cvs" style="--c:${bit === COVER_STOP ? C.muted : c}" ${off ? "disabled" : svc(service, [e])} title="${title}">${icon(ic)}</button>` : "");
      const slider = f & COVER_SET_POS && !off ? `<input type="range" min="0" max="100" step="5" value="${p ?? 0}" data-coverpos="${esc(e)}" style="--c:${c};margin:2px 0 4px" aria-label="Posición de ${esc(this.name(e))}">` : "";
      return `<div class="cov"><div class="ic" style="color:${isOpen(e) ? c : C.muted}">${icon(isOpen(e) ? T.icOpen : T.ic)}</div><div class="grow" data-more="${esc(e)}"><div class="nm">${esc(this.name(e))}</div><div class="l">${st}</div></div><div class="cvb">${b(COVER_OPEN, "open_cover", "mdi:arrow-up", "Subir")}${b(COVER_STOP, "stop_cover", "mdi:stop", "Parar")}${b(COVER_CLOSE, "close_cover", "mdi:arrow-down", "Bajar")}</div></div>${slider}`;
    };
    return this.card(k, `<h3>${icon(T.ic)}${T.many}</h3><div class="small muted" style="margin:-4px 0 6px">${open} de ${list.length} ${fem ? "abiertas" : "abiertos"}${moving ? " · en movimiento" : ""}${na ? ` · <span style="color:${C.red}">${na} sin conexión</span>` : ""}</div>${allBtns}<div class="covl">${list.map(row).join("")}</div>`, { c, w: 6, cls: "m12" });
  }

  v_resumen() {
    const { pv, grid, bat, load, soc } = this.live();
    const per = this.period;
    const probs = this.A("problemas", "lista") || [];
    const crit = probs.filter((p) => p.nivel === "critico").length, warn = probs.filter((p) => p.nivel === "aviso").length;
    const status = crit ? `<span class="pulse" style="color:${C.red}">◉ ${crit} crítico${crit > 1 ? "s" : ""}</span>` : warn ? `<span style="color:${C.amber}">◉ ${warn} aviso${warn > 1 ? "s" : ""}</span>` : `<span style="color:${C.green}">◉ Todo en orden</span>`;
    const now = new Date();
    const head = this.card("head", `<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap"><div><div class="muted small">${now.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })} · periodo ${esc(this.S("periodo_tarifario") || "—")} · ${fmt(this.N("precio_actual"), 4)} €/kWh</div><div style="margin-top:4px;font-size:14px">${status}</div></div></div>`, { c: C.cyan, w: 6, cls: "m12" });
    const autC = (k, key, label) => this.card(k, gauge(this.N(key), 0, 100, this.selfColor(this.N(key)), label, "%", 130), { c: this.selfColor(this.N(key)), w: 3, cls: "m6", click: this.id(key) });
    const aut = [autC("aut_now", "autosuficiencia_ahora", "Autosuficiencia ahora"), autC("aut_day", "autosuficiencia", "Autosuficiencia hoy")];
    const flow = this.card("flow", this.flowSVG(), { c: C.cyan });
    const kp = [
      this.kpi("k1", null, fmtW(pv), `Solar · ${kwh(this.N("energia_solar"))} hoy`, "mdi:solar-power-variant", C.amber, 6, "solar"),
      this.kpi("k2", null, fmtW(load), `Consumo · ${kwh(this.N("energia_consumo"))} hoy`, "mdi:home-lightning-bolt", C.pink, 6, "consumos"),
      this.kpi("k3", null, `${fmtW(Math.abs(grid ?? 0))} ${grid > 15 ? "↓" : grid < -15 ? "↑" : ""}`, grid > 15 ? "Importando de la red" : grid < -15 ? "Vertiendo a la red" : "Red en reposo", "mdi:transmission-tower", C.cyan, 6, "red"),
    ];
    if ((this.cfg.batteries || []).length) {
      const d = (this.cfg.soc_pair || []).length >= 2 ? this.N("diferencia_soc") : null;
      const dTxt = d === null ? "" : ` · <span style="color:${this.socDiffColor(d)}">Δ ${fmt(d, 0)} %</span>`;
      kp.push(this.kpi("k4", null, `${fmt(soc, 0)} %`, `Batería · ${bat > 30 ? "descargando " + fmtW(bat) : bat < -30 ? "cargando " + fmtW(-bat) : "en reposo"}${dTxt}`, "mdi:home-battery", C.green, 6, "bateria"));
    }
    kp.push(this.kpi("k5", null, eur(this.N("coste_energia")), `Luz hoy · ahorro solar ${eur(this.A("ahorro_solar", "hoy"))}`, "mdi:currency-eur", C.gold, 6, "coste"));
    const gasCost = this.cfg.gas?.coste_hoy;
    kp.push(this.kpi("k6", null, gasCost ? eur(this.n(gasCost)) : `${fmt(this.N("co2_evitado"), 1)} kg`, gasCost ? `Gas hoy · ${fmt(this.N("consumo_gas"), 2)} m³` : "CO₂ evitado hoy", gasCost ? "mdi:fire" : "mdi:leaf", gasCost ? C.violet : C.lime, 6, gasCost ? "gas" : "co2"));
    const row = (c, ic, l, v) => `<tr><td style="color:${c}">${icon(ic)} ${l}</td><td class="r"><b>${v}</b></td></tr>`;
    const co2 = this.bucket("co2_evitado") || {};
    const sum = this.card("sum", `<h3>${icon("mdi:chart-donut-variant")}${PERIODS[per]}</h3><table>
      ${row(C.amber, "mdi:solar-power-variant", "Producción", kwh(this.bucket("energia_solar"), 2))}
      ${row(C.pink, "mdi:home-lightning-bolt", "Consumo", kwh(this.bucket("energia_consumo"), 2))}
      ${row(C.cyan, "mdi:transmission-tower-import", "Importado", kwh(this.bucket("energia_importada"), 2))}
      ${row(C.cyan, "mdi:transmission-tower-export", "Vertido", kwh(this.bucket("energia_exportada"), 2))}
      ${row(C.gold, "mdi:currency-eur", "Coste de la luz", eur(this.bucket("coste_energia")))}
      ${row(C.lime, "mdi:piggy-bank-outline", "Ahorro solar", eur(this.bucket("ahorro_solar")))}
      ${row(C.lime, "mdi:leaf", "CO₂ evitado", `${fmt(co2.evitado_kg, 1)} kg`)}</table>`, { c: C.cyan });
    const alerts = this.card("alerts", `<h3>${icon("mdi:alert-decagram")}Alertas</h3>${this.problemsHTML(probs, 3)}`, { c: probs.length ? (crit ? C.red : C.amber) : C.green });
    alerts.cls += " click";
    alerts.attrs = ` data-tab="problemas"`;
    const cv = this._coverGroups();
    const home = [this.sunCard(now), this.tempCard(), this.coverCard("cov_p", cv.p, true), this.coverCard("cov_e", cv.e, false)].filter(Boolean);
    return [
      { cls: "w2", cards: [head, ...aut, flow] },
      { cards: [...kp, this.periodChips("per"), sum] },
      ...(home.length ? [{ cls: "w2", cards: home }] : []),
      { cards: [alerts, this.chartCard("c24", "Últimas 24 h (W)", C.cyan, { kind: "history", hours: 24, unit: "W", series: this.sources24h(), height: 240 })] },
    ];
  }

  // ---------------------------------------------------------------- 2 red
  v_red() {
    const imp = this.N("potencia_importada"), exp = this.N("potencia_exportada");
    const use = this.N("uso_potencia_contratada");
    const cards = [
      this.title("t", "Red eléctrica", "Importación, vertido y potencia contratada", "mdi:transmission-tower", C.cyan),
      this.card("g", gauge(use, 0, 100, use > 90 ? C.red : use > 75 ? C.amber : C.cyan, `de ${fmt(this.A("uso_potencia_contratada", "contratada_kw"), 2)} kW contratados`, "% potencia"), { c: C.cyan, w: 6, click: this.id("uso_potencia_contratada") }),
      this.kpi("i", this.id("potencia_importada"), fmtW(imp), "Importando", "mdi:transmission-tower-import", C.cyan, 6),
      this.kpi("e", this.id("potencia_exportada"), fmtW(exp), "Vertiendo", "mdi:transmission-tower-export", C.lime, 6),
      this.kpi("p", this.id("precio_actual"), `${fmt(this.N("precio_actual"), 4)} €/kWh`, `Periodo ${esc(this.S("periodo_tarifario") || "—")} · excedentes ${fmt(this.N("precio_excedentes"), 4)} €/kWh`, "mdi:cash-clock", C.gold, 12),
    ];
    for (const [k, l, ic, u] of [["red_tension", "Tensión", "mdi:sine-wave", "V"], ["red_frecuencia", "Frecuencia", "mdi:waveform", "Hz"]]) {
      const e = this.set_(k);
      if (e) cards.push(this.kpi(k, e, `${fmt(this.n(e), k === "red_tension" ? 1 : 2)} ${u}`, l, ic, C.cyan, 6));
    }
    const per = this.period;
    const energy = this.card("en", `<h3>${icon("mdi:counter")}${PERIODS[per]}</h3><table><tr><th></th><th class="r">Importado</th><th class="r">Vertido</th></tr>
      <tr><td>Energía</td><td class="r"><b>${kwh(this.bucket("energia_importada"), 2)}</b></td><td class="r"><b>${kwh(this.bucket("energia_exportada"), 2)}</b></td></tr>
      <tr><td>Importe</td><td class="r">${eur(this.bucket("coste_energia"))}</td><td class="r">${eur(this.bucket("compensacion_excedentes"))}</td></tr></table>`, { c: C.cyan });
    const charts = [];
    const priceSensor = this.set_("precio_modo") === "sensor" ? this.set_("precio_sensor") : null;
    if (priceSensor && this.a(priceSensor, "price_00h") !== undefined) {
      const d = new Date(); d.setHours(0, 0, 0, 0);
      const pts = [];
      for (let h = 0; h < 48; h++) {
        const key = h < 24 ? `price_${String(h).padStart(2, "0")}h` : `price_next_day_${String(h - 24).padStart(2, "0")}h`;
        const v = this.a(priceSensor, key);
        if (isNum(v)) pts.push([d.getTime() + h * 3600000 + 1800000, Number(v)]);
      }
      charts.push({ k: "price", html: `<h3>${icon("mdi:cash-clock")}Precio hoy y mañana (€/kWh)</h3><div class="chart" data-chart="price"></div>`, c: C.gold, cls: "card", attrs: "", chart: { kind: "points", series: [{ name: "Precio", color: C.gold, type: "bar", points: pts }], opt: { start: d.getTime(), end: d.getTime() + 48 * 3600000, slots: 48, unit: "€/kWh", decimals: 4 } } });
    }
    const inv = this.set_("red_signo") === "positivo_exporta";
    const ge = this.set_("red_potencia") || this.id("potencia_red");
    charts.push(this.chartCard("g24", "Red 24 h (W)", C.cyan, { kind: "history", hours: 24, unit: "W", series: [{ name: "Importado", color: C.cyan, type: "area", entity: ge, scale: inv ? -1 : 1, pos: true }, { name: "Vertido", color: C.lime, type: "area", entity: ge, scale: inv ? -1 : 1, neg: true }] }));
    charts.push(this.chartCard("g30", "Últimos 30 días (kWh)", C.cyan, { kind: "days", unit: "kWh", series: [{ name: "Importado", field: "importada", color: C.cyan }, { name: "Vertido", field: "exportada", color: C.lime }] }));
    return [{ cards }, { cards: [this.periodChips("per"), energy] }, { cls: "w2", cards: charts }];
  }

  // ---------------------------------------------------------------- 3 solar
  v_solar() {
    const strings = this.cfg.strings || [];
    if (!strings.length && !this.set_("solar_potencia")) return [{ cards: [this.title("t", "Solar", "", "mdi:solar-power-variant", C.amber), this.empty("e", "Añade la potencia solar en Configurar → Solar, o cada string con «Añadir string».")] }];
    const peak = Number(this.set_("solar_pico_wp")) || strings.reduce((a, s) => a + (Number(s.peak_wp) || 0), 0) || 5000;
    const pv = this.N("potencia_solar");
    const head = [
      this.title("t", "Paneles solares", "Producción, strings e inversor", "mdi:solar-power-variant", C.amber),
      this.card("g", gauge(pv, 0, peak, C.amber, `de ${fmt(peak, 0)} Wp`, "W"), { c: C.amber, w: 6, click: this.id("potencia_solar") }),
      this.kpi("hoy", this.id("energia_solar"), kwh(this.N("energia_solar"), 2), `Hoy · mes ${kwh(this.A("energia_solar", "mes"), 0)} · año ${kwh(this.A("energia_solar", "ano"), 0)}`, "mdi:solar-power-variant-outline", C.amber, 6),
      this.kpi("ac", this.id("autoconsumo"), `${fmt(this.N("autoconsumo"), 0)} %`, `Autoconsumo hoy · mes ${fmt(this.A("autoconsumo", "mes"), 0)} %`, "mdi:home-import-outline", C.lime, 6),
    ];
    const fc = this.set_("solar_prevision_hoy");
    if (fc) head.push(this.kpi("fc", fc, kwh(this.n(fc)), `Previsión hoy · llevas el ${fmt((100 * (this.N("energia_solar") || 0)) / Math.max(this.n(fc) || 0, 0.01), 0)} %`, "mdi:weather-sunny-alert", C.amber, 6));
    const live = this.A("potencia_solar", "strings") || [];
    const maxY = Math.max(1, ...live.map((s) => (s.wp && s.w ? (1000 * s.w) / s.wp : 0)));
    const st = strings.map((s) => {
      const l = live.find((x) => x.id === s.id) || {};
      const w = this.watts(s.power);
      const extra = [s.voltage ? `${fmt(this.n(s.voltage), 0)} V` : "", s.current ? `${fmt(this.n(s.current), 1)} A` : "", s.peak_wp ? `${fmt((100 * (w || 0)) / s.peak_wp, 0)} % de ${fmt(s.peak_wp, 0)} Wp` : ""].filter(Boolean).join(" · ");
      const spec = s.peak_wp && w !== null ? (1000 * w) / s.peak_wp : null;
      return this.card("s" + s.id, `<div class="kpi"><div class="ic">${icon("mdi:solar-panel")}</div><div style="flex:1"><div class="v">${fmtW(w)}</div><div class="l">${esc(s.name)} · ${kwh(this.N(s.id + ":energia_string"), 2)} hoy${extra ? " · " + extra : ""}</div>${spec !== null ? `<div class="bar" style="margin-top:6px"><i style="width:${Math.min(100, (100 * spec) / maxY)}%"></i></div><div class="small muted" style="margin-top:3px">${fmt(spec, 0)} W/kWp</div>` : ""}</div></div>`, { c: C.amber, w: 6, click: s.power });
    });
    const inv = [];
    for (const [k, l] of [["inversor_temperatura", "Inversor"], ["inversor_temperatura_dc", "Inversor DC"]]) {
      const e = this.set_(k);
      if (e) {
        const t = this.n(e);
        inv.push(this.card(k, gauge(t, 0, 80, t > 60 ? C.red : t > 45 ? C.orange : C.green, l, "°C", 130), { c: C.orange, w: 6, click: e }));
      }
    }
    for (const [k, l] of [["inversor_estado", "Estado"], ["inversor_fallo", "Fallo"], ["inversor_alarma", "Alarma"]]) {
      const e = this.set_(k);
      if (!e) continue;
      const sev = this._invSeverity(k, this.s(e));
      inv.push(this.kpi(k, e, esc(this.s(e) ?? "—"), l, sev.icon, sev.color, 6));
    }
    const charts = [];
    if (strings.length) charts.push(this.chartCard("st24", "Strings 24 h (W)", C.amber, { kind: "history", hours: 24, unit: "W", series: strings.map((s, i) => ({ name: s.name, entity: s.power, color: PALETTE[i % PALETTE.length] })) }));
    charts.push(this.chartCard("p30", "Producción 30 días (kWh)", C.amber, { kind: "days", unit: "kWh", series: [{ name: "Solar", field: "solar", color: C.amber }] }));
    charts.push(this.chartCard("p12", "Producción por meses (kWh)", C.amber, { kind: "months", unit: "kWh", count: 12, series: [{ name: "Solar", field: "solar", color: C.amber }] }));
    const deye = this.deyeCards();
    const eff = this.effCards();
    return [
      { cards: head },
      { cards: [this.title("ts", "Strings", "", "mdi:solar-panel", C.amber), ...st, ...(inv.length ? [this.title("ti", "Inversor", "", "mdi:power-plug-battery", C.orange), ...inv] : [])] },
      ...(eff.length ? [{ id: "rendimiento", cards: eff }] : []),
      { id: "plan", cls: "w2", cards: this.adviceCards() },
      { id: "deye", cls: deye.length > 1 ? "w3" : "", cards: deye },
      { cls: "w2", cards: charts },
    ];
  }

  // ---------------------------------------------------------------- real efficiency of the strings vs datasheet
  _effColor(v) { return v === null || v === undefined ? C.cyan : v >= 90 ? C.green : v >= 80 ? C.lime : v >= 70 ? C.orange : C.red; }

  effCards() {
    const e = this.id("rendimiento_solar");
    const per = this.a(e, "strings") || [];
    if (!this.st(e) || !per.length) return [];
    const now = this.N("rendimiento_solar");
    const day = this.N("rendimiento_solar_hoy");
    const cards = [
      this.title("tr", "Rendimiento real", "Producción frente a la ficha técnica, con la luz y la temperatura de ahora", "mdi:solar-panel-large", C.green),
      this.card("rg", gauge(now, 0, 120, this._effColor(now), now === null ? "esperando luz" : "ahora", "%"), { c: this._effColor(now), w: 6, click: e }),
      this.kpi("rh", this.id("rendimiento_solar_hoy"), day === null ? "—" : `${fmt(day, 1)} %`, `Hoy (ponderado por energía)${this.a(e, "posible_recorte") ? " · batería llena: pausa por posible recorte" : ""}`, "mdi:calendar-today", this._effColor(day), 6),
    ];
    const sid = this.id("rendimiento_solar_siar");
    const sa = this.st(sid)?.attributes || {};
    if (sa.estacion) {
      const y = this.N("rendimiento_solar_siar");
      const info = sa.error ? `error: ${sa.error}` : sa.ultimo_dato ? `último dato ${hhmm(new Date(sa.ultimo_dato))} (${fmt(sa.retraso_min, 0)} min)` : "esperando datos";
      cards.push(this.kpi("rs", sid, y === null ? "—" : `${fmt(y, 1)} %`, `Medido ayer · SiAR ${esc(sa.estacion)} · hoy ${sa.siar_hoy_pct == null ? "—" : fmt(sa.siar_hoy_pct, 0) + " %"} · mes ${sa.siar_mes_pct == null ? "—" : fmt(sa.siar_mes_pct, 0) + " %"} · ${esc(info)}`, "mdi:weather-sunny", sa.error ? C.orange : this._effColor(y), 12));
    }
    for (const s of per) {
      const r = s.rendimiento_pct;
      const bits = [
        s.irradiancia_wm2 !== null ? `${fmt(s.irradiancia_wm2, 0)} W/m²` : "",
        s.t_celda !== null ? `célula ${fmt(s.t_celda, 0)} °C (aire ${fmt(s.t_ambiente, 0)} °C)` : "",
        s.p_esperada_w !== null ? `esperado ${fmtW(s.p_esperada_w)}` : "",
        s.eficiencia_pct !== null ? `conversión ${fmt(s.eficiencia_pct, 1)} %` : "",
      ].filter(Boolean).join(" · ");
      const periods = [["hoy", s.rendimiento_hoy_pct], ["mes", s.rendimiento_mes_pct], ["año", s.rendimiento_ano_pct]].map(([l, v]) => `${l} ${v === null || v === undefined ? "—" : fmt(v, 0) + " %"}`).join(" · ");
      const ent = this.id(s.id + ":rendimiento_string");
      cards.push(this.card("r" + s.id, `<div class="kpi"><div class="ic">${icon("mdi:solar-panel")}</div><div style="flex:1"><div class="v" style="color:${this._effColor(r)}">${r === null ? "—" : fmt(r, 1) + " %"}</div><div class="l">${esc(s.nombre)} · ${esc(s.estado === "ok" ? periods : s.estado || periods)}</div>${r !== null ? `<div class="bar" style="margin-top:6px"><i style="width:${Math.min(100, r)}%;background:${this._effColor(r)}"></i></div>` : ""}<div class="small muted" style="margin-top:3px">${esc(bits)}${s.fuente ? ` · irradiancia: ${esc(s.fuente)}${s.medido ? ` ${esc(s.medido)}` : ""}` : ""}</div>${s.siar_tramo || s.siar_ayer_pct != null ? `<div class="small muted" style="margin-top:3px">SiAR medido: ${s.siar_tramo ? `${esc(s.siar_tramo)} ${fmt(s.siar_tramo_pct, 0)} % (${fmt(s.siar_tramo_wm2, 0)} W/m²) · ` : ""}hoy ${s.siar_hoy_pct == null ? "—" : fmt(s.siar_hoy_pct, 0) + " %"} · ayer ${s.siar_ayer_pct == null ? "—" : fmt(s.siar_ayer_pct, 0) + " %"}</div>` : ""}</div></div>`, { c: this._effColor(r), w: 12, click: ent }));
    }
    if (this.a(e, "error_irradiancia")) cards.push(this.empty("rerr", `Open-Meteo no responde: ${esc(this.a(e, "error_irradiancia"))}. Se reintenta solo.`));
    const ids = per.map((s) => this.id(s.id + ":rendimiento_string")).filter(Boolean);
    if (ids.length) cards.push(this.chartCard("r24", "Rendimiento real 24 h (%)", C.green, { kind: "history", hours: 24, unit: "%", series: per.map((s, i) => ({ name: s.nombre, entity: this.id(s.id + ":rendimiento_string"), color: PALETTE[i % PALETTE.length] })) }));
    return cards;
  }

  // ---------------------------------------------------------------- inverter control (Deye) and cloud cover
  _write(entity, value) {
    const st = this.st(entity);
    if (!st) return;
    const d = entity.split(".")[0];
    const call = (domain, service, data) => this._hass.callService(domain, service, { entity_id: entity, ...data });
    this._busy = Date.now() + 1500;
    if (d === "number" || d === "input_number") {
      let v = Number(value);
      if (!Number.isFinite(v)) return;
      const a = st.attributes;
      if (a.min !== undefined) v = Math.max(Number(a.min), v);
      if (a.max !== undefined) v = Math.min(Number(a.max), v);
      if (entity === this.set_("deye_corriente_carga_red")) {
        const cap = this._gridCap();
        if (cap) v = Math.min(cap.amps, v); // never above the contracted power
      }
      return call(d, "set_value", { value: v });
    }
    if (d === "time") return call("time", "set_value", { time: String(value).length === 5 ? value + ":00" : value });
    if (d === "input_datetime") return call("input_datetime", "set_datetime", { time: String(value).length === 5 ? value + ":00" : value });
    if (d === "text") return call("text", "set_value", { value: String(value).slice(0, 5) });
    if (d === "select" || d === "input_select") return call(d, "select_option", { option: String(value) });
    if (d === "switch" || d === "input_boolean") return call(d, value === true || value === "true" || value === "on" ? "turn_on" : "turn_off", {});
  }
  /** Battery voltage (bank first); falls back to a 16S LiFePO4 nominal 51.2 V. */
  _batVolt() {
    const bs = (this.cfg.batteries || []).slice().sort((a, b) => (b.in_total ? 1 : 0) - (a.in_total ? 1 : 0));
    for (const b of bs) {
      const v = b.voltage ? toNum(this.s(b.voltage), NaN) : NaN;
      if (v >= 20 && v <= 120) return { v, nominal: false };
    }
    return { v: 51.2, nominal: true };
  }
  /** Highest grid-charge current (A) that keeps the grid draw within the contracted power: contracted minus what the house consumes right now. */
  _gridCap() {
    const kw = toNum(this.A("uso_potencia_contratada", "contratada_kw"), NaN);
    if (!(kw > 0)) return null;
    const { v, nominal } = this._batVolt();
    const loadEntity = this.set_("consumo_potencia");
    const load = loadEntity ? Math.max(0, this.watts(loadEntity) || 0) : 0;
    const avail = Math.max(0, kw * 1000 - load);
    return { amps: Math.floor(avail / v), watts: avail, load, contracted: kw * 1000, volt: v, nominal, kw };
  }
  _gridOpt(o) { return /(grid|red|both|ambos)/i.test(o) && !/^\s*(no|none|ning|sin|off|disable)/i.test(o); }
  _offOpt(o) { return /^\s*(no|none|ning|sin|off|disable)/i.test(o); }
  /** Is "charge from the grid" on for a program (select with a grid option, or a switch)? */
  _chargeOn(entity) {
    const st = this.s(entity);
    return entity.startsWith("select.") || entity.startsWith("input_select.") ? this._gridOpt(st || "") : st === "on";
  }
  _chargeSet(entity, on) {
    if (entity.startsWith("select.") || entity.startsWith("input_select.")) {
      const opts = this.a(entity, "options") || [];
      const opt = on ? opts.find((o) => /^\s*(grid|red)\s*$/i.test(o)) ?? opts.find((o) => this._gridOpt(o)) : opts.find((o) => this._offOpt(o));
      if (opt) this._write(entity, opt);
    } else this._write(entity, on);
  }
  /** On/off of a flag that can be a switch or a select (Enabled/Disabled...). */
  _flagOn(entity) {
    const st = this.s(entity);
    if (entity.startsWith("select.") || entity.startsWith("input_select.")) return !!st && !/^\s*(unavailable|unknown|disabled?|off|desactiv|no|none)/i.test(st);
    return st === "on";
  }
  _flagSet(entity, on) {
    if (entity.startsWith("select.") || entity.startsWith("input_select.")) {
      const opts = this.a(entity, "options") || [];
      const opt = opts.find((o) => (on ? /^\s*(enabled?|on|activ|s[ií]|yes|true)/i : /^\s*(disabled?|off|desactiv|no|none)/i).test(o));
      if (opt) this._write(entity, opt);
    } else this._write(entity, on);
  }
  _applyAdvice(act = "apply") {
    let est = this.S("recomendacion_carga_red");
    let target = Number(this.A("recomendacion_carga_red", "soc_objetivo"));
    const man = this._manLoad();
    if (act === "off") est = "no_cargar";
    else if (man.on && man.soc !== null) {
      est = "cargar"; // the person chose the target
      target = man.soc;
    }
    const k = (x) => this.set_(x);
    const steps = [];
    let note = "";
    // Night programs: those of 1 and 2 that start before 08:00 (the battery is meant to be used from 08:00 to 00:00).
    const night = [1, 2].filter((n) => {
      const t = k(`deye_p${n}_hora`);
      return t ? String(this.s(t) || "99:99").slice(0, 5) < "08:00" : n === 1;
    });
    if (est === "cargar" && Number.isFinite(target)) {
      if (k("deye_franjas") && !this._flagOn(k("deye_franjas"))) {
        if (/^(select|input_select)\./.test(k("deye_franjas"))) note = "\n\nOjo: la programación por franjas está desactivada. Elige el modo en el desplegable de Solar para que los programas funcionen.";
        else steps.push(["Activar la programación por franjas", () => this._flagSet(k("deye_franjas"), true)]);
      }
      for (const n of night) {
        if (k(`deye_p${n}_soc`)) steps.push([`Programa ${n}: SOC ${target} %`, () => this._write(k(`deye_p${n}_soc`), target)]);
        if (k(`deye_p${n}_carga`)) steps.push([`Programa ${n}: carga desde la red activada`, () => this._chargeSet(k(`deye_p${n}_carga`), true)]);
      }
      // With time-of-use active, grid charging is decided by each program; the general switch is only for the mode without programs.
      const touOn = !!k("deye_franjas") && this._flagOn(k("deye_franjas"));
      if (!touOn && k("deye_carga_red") && this.s(k("deye_carga_red")) !== "on") steps.push(["Activar la carga de la batería por la red", () => this._write(k("deye_carga_red"), true)]);
    } else if (est === "no_cargar") {
      for (const n of night) if (k(`deye_p${n}_carga`)) steps.push([`Programa ${n}: carga desde la red desactivada`, () => this._chargeSet(k(`deye_p${n}_carga`), false)]);
    }
    if (!steps.length) return alert("No hay nada que aplicar: configura los programas del Deye en Configurar → Inversor Deye.");
    if (!confirm("Se va a cambiar en el inversor:\n\n• " + steps.map((s2) => s2[0]).join("\n• ") + note + "\n\n¿Aplicar?")) return;
    steps.forEach((s2) => s2[1]());
  }

  cloudIcon(p) {
    return p === null || p === undefined ? "mdi:weather-cloudy-clock" : p < 20 ? "mdi:weather-sunny" : p < 45 ? "mdi:weather-partly-cloudy" : p < 75 ? "mdi:weather-cloudy" : "mdi:weather-cloudy-alert";
  }
  adviceCards() {
    if (!this.set_("meteo_entidad"))
      return [this.card("adv", `<h3>${icon("mdi:weather-partly-cloudy")}Nubosidad y carga por red</h3><div class="empty">${icon("mdi:information-outline")} Elige la «Entidad del tiempo» en Configurar → Solar e inversor para ver la nubosidad de hoy y de los próximos 5 días, y la recomendación de carga por red.</div>`, { c: C.muted })];
    const est = this.S("recomendacion_carga_red");
    const a = (x) => this.A("recomendacion_carga_red", x);
    const col = est === "cargar" ? C.amber : est === "no_cargar" ? C.green : C.muted;
    const head = est === "cargar" ? "Conviene cargar por la red esta noche" : est === "no_cargar" ? "No hace falta cargar por la red" : "Sin datos suficientes";
    const canApply = est === "cargar" || est === "no_cargar" ? ["deye_p1_carga", "deye_p1_soc", "deye_carga_red"].some((x) => this.set_(x)) : false;
    const target = a("soc_objetivo"), s08 = a("soc_previsto_08h");
    const kpis = target !== null && target !== undefined && est !== "sin_datos" ? `<div class="chips" style="margin:6px 0"><span class="chip on" style="--c:${col}">Objetivo ${fmt(target, 0)} %</span><span class="chip">A las 08:00 sin red: ${fmt(s08, 0)} %</span><span class="chip">Consumo medio ${kwh(a("consumo_diario_kwh"), 1)}/día</span></div>` : "";
    const advTarget = Number(target);
    const man = this._manLoad();
    const socEnt = this.set_("deye_p1_soc");
    const sa = socEnt ? this.st(socEnt)?.attributes || {} : {};
    const lo = Number.isFinite(Number(sa.min)) ? Number(sa.min) : 0, hi = Number.isFinite(Number(sa.max)) ? Number(sa.max) : 100;
    const mv = Math.max(lo, Math.min(hi, man.soc ?? (Number.isFinite(advTarget) ? advTarget : 60)));
    const canApplyAny = ["deye_p1_carga", "deye_p1_soc", "deye_carga_red"].some((x) => this.set_(x));
    const modeChip = (m, label, on) => `<button class="chip ${on ? "on" : ""}" style="--c:${col}" data-manmode="${m}">${label}</button>`;
    const mode = canApplyAny ? `<div class="chips" style="margin:10px 0 4px">${modeChip("auto", "Usar lo aconsejado", !man.on)}${modeChip("manual", "Elegir yo el SOC", man.on)}</div>` : "";
    const s08n = Number(s08), capn = Number(a("capacidad_kwh"));
    const manual = canApplyAny && man.on ? `<div class="sim nr"><label>SOC con el que quiero empezar a las 08:00 (objetivo de carga por red)</label><div class="nrb" data-man="1" data-s08="${Number.isFinite(s08n) ? s08n : ""}" data-cap="${Number.isFinite(capn) ? capn : ""}" data-target="${Number.isFinite(advTarget) ? advTarget : ""}"><input type="range" min="${lo}" max="${hi}" step="1" value="${mv}" data-manin="1" aria-label="SOC objetivo manual"><span class="nrv"><input type="number" inputmode="numeric" min="${lo}" max="${hi}" step="1" value="${mv}" data-manin="1" aria-label="SOC objetivo manual (valor exacto)"><i>%</i></span></div><div class="small muted manp" style="grid-column:1/-1">${esc(this._manPreview(mv, s08n, capn, advTarget))}</div></div>` : "";
    const btn = (act, label) => `<button class="btn full" style="--c:${col};margin-top:8px" data-adv="${act}">${icon("mdi:flash-auto")}<span class="advl">${label}</span></button>`;
    const apply = !canApplyAny ? "" : man.on ? btn("apply", `Aplicar en el Deye: cargar hasta ${fmt(mv, 0)} % (manual)`) + btn("off", "Aplicar en el Deye: no cargar por red esta noche") : canApply ? btn("apply", est === "cargar" ? `Aplicar en el Deye: cargar hasta ${fmt(target, 0)} %` : "Aplicar en el Deye: no cargar por red") : "";
    const adv = this.card("adv", `<h3>${icon("mdi:transmission-tower-import")}Carga por red esta noche</h3><div class="big" style="--c:${col};font-size:20px">${head}</div>${kpis}<div class="small muted">${esc(a("motivo") || "")}</div>${mode}${manual}${apply}<div class="small muted" style="margin-top:8px">Prioriza la batería de 08:00 a 00:00; la red carga de 00:00 a 08:00. Es una estimación con la nubosidad prevista y tu consumo medio.</div>`, { c: col });
    const days = a("dias") || [];
    const tiles = days.map((d, i) => {
      const label = i === 0 ? "Hoy" : i === 1 ? "Mañana" : new Date(d.fecha + "T12:00:00").toLocaleDateString("es-ES", { weekday: "short" });
      const p = d.nubes_pct;
      const c = p === null || p === undefined ? C.muted : p < 30 ? C.amber : p < 70 ? C.cyan : C.violet;
      const solar = d.solar_kwh !== null && d.solar_kwh !== undefined ? `≈ ${fmt(d.solar_kwh, 1)} kWh` : "—";
      const cov = d.cobertura_pct !== null && d.cobertura_pct !== undefined ? `${fmt(d.cobertura_pct, 0)} % del consumo` : "";
      return `<div style="flex:1 1 90px;min-width:90px;text-align:center;padding:8px 4px;border-radius:12px;border:1px solid ${c}55;background:${c}12"><div class="small muted">${esc(label)}</div><div style="color:${c};font-size:22px">${icon(this.cloudIcon(p))}</div><div style="font-weight:700;color:${c}">${p === null || p === undefined ? "—" : fmt(p, 0) + " %"}</div><div class="small">${solar}</div><div class="small muted">${cov}</div>${d.origen_nubes === "estimada" ? `<div class="small muted" title="La previsión no trae porcentaje de nubes: se estima por el estado del cielo">~ por el cielo</div>` : ""}</div>`;
    }).join("");
    const cloud = this.card("cloud", `<h3>${icon("mdi:weather-partly-cloudy")}Nubosidad: hoy y próximos 5 días</h3>${days.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap">${tiles}</div><div class="small muted" style="margin-top:8px">Producción solar estimada con la nubosidad${this.set_("solar_prevision_manana") ? " (hoy y mañana, de tu sensor de previsión)" : ""}.</div>` : `<div class="empty">${icon("mdi:information-outline")} Esperando la previsión de ${esc(this.name(this.set_("meteo_entidad")))}…${a("meteo") && a("meteo").error ? `<div class="small muted" style="margin-top:6px">Motivo: ${esc(a("meteo").error)}</div>` : ""}</div>`}`, { c: C.cyan });
    return [adv, cloud];
  }
  numRow(label, entity, unit, opt = {}) {
    const st = this.st(entity);
    if (!st) return "";
    const a = st.attributes;
    const min = a.min ?? 0, step = a.step ?? 1;
    const v = toNum(st.state, 0);
    const cap = opt.cap ?? null; // extra upper limit (e.g. contracted power)
    const max = cap !== null ? Math.min(a.max ?? 100, cap) : (a.max ?? 100);
    const dec = step < 1 ? 1 : 0;
    const volt = opt.volt || 0;
    const wTxt = (x) => `≈ ${Math.round(x * volt).toLocaleString("es-ES", { useGrouping: true })} W`;
    const over = cap !== null && v > cap;
    const watts = volt ? `<span class="nrw" style="${over ? `color:${C.red}` : ""}">${wTxt(v)}</span>` : "";
    const note = opt.note ? `<div class="small muted" style="grid-column:1/-1">${opt.note}</div>` : "";
    const warn = over ? `<div class="small" style="grid-column:1/-1;color:${C.red}">⚠ ${fmt(v, 0)} ${unit} supera la potencia contratada menos el consumo de la casa; bájala a ${fmt(cap, 0)} ${unit} o menos.</div>` : "";
    // slider + exact box that stay in sync while dragging/typing; the value is written on release / Enter / leaving the box
    return `<div class="sim nr"><label>${esc(label)}</label><div class="nrb" ${volt ? `data-volt="${volt}"` : ""} ${cap !== null ? `data-cap="${cap}"` : ""}><input type="range" min="${min}" max="${max}" step="${step}" value="${Math.min(v, max)}" data-set="${esc(entity)}" data-nr="1" aria-label="${esc(label)}"><span class="nrv"><input type="number" inputmode="decimal" min="${min}" max="${max}" step="${step}" value="${Number(v.toFixed(dec))}" data-set="${esc(entity)}" data-nr="1" aria-label="${esc(label)} (valor exacto)"><i>${unit}</i></span>${watts}</div>${warn}${note}</div>`;
  }
  /** Colour of an inverter status / fault / alarm: green = normal, cyan = idle, amber = fixable, red = serious, grey = unknown. */
  _invSeverity(kind, state) {
    const ok = { color: C.green, icon: "mdi:check-circle-outline", level: "ok" };
    const idle = { color: C.cyan, icon: "mdi:power-sleep", level: "idle" };
    const warn = { color: C.amber, icon: "mdi:alert-outline", level: "warn" };
    const bad = { color: C.red, icon: "mdi:alert-octagon", level: "bad" };
    const none = { color: C.muted, icon: "mdi:help-circle-outline", level: "none" };
    const txt = String(state ?? "").trim(), low = txt.toLowerCase();
    if (!txt || /^(unavailable|unknown|none|null)$/.test(low)) return none;
    const grave = /(over-?current|sobre-?corriente|over-?volt|sobre-?tensi|leak|fuga|too high|demasiado|temperatur|insulat|aislamiento|short|cortocircuito|ground|tierra|arc\b|arco|fire|incendio)/i;
    const mild = /(changed|cambio|communicat|comunicaci|soft start|quality|calidad|grid|red el|meter|contador|battery loss|parallel|paralelo|standby)/i;
    if (kind === "inversor_estado") {
      if (/^(normal|ok|on|running|working|online|grid|on-grid|connected|generating|funcionando|correcto)$/i.test(low)) return ok;
      if (/(standby|stand-by|espera|waiting|idle|self-?test|autotest|check|startup|arranque|sleep|offline|off)/i.test(low)) return idle;
      if (/(fault|fallo|error|aver[ií]a|falla|critical|cr[ií]tic)/i.test(low)) return bad;
      if (/(alarm|warn|aviso|alerta|atenci)/i.test(low)) return warn;
      return warn;
    }
    if (/^(ok|normal|0|0\.0|off|false|no|ninguno|ninguna|sin alarmas?|sin fallos?|clear|none)$/i.test(low)) return ok;
    if (low === "on" || low === "true") return kind === "inversor_fallo" ? bad : warn;
    if (grave.test(low)) return bad;
    if (kind === "inversor_alarma") return warn; // alarms: something to look at, the inverter keeps working
    if (mild.test(low)) return warn; // faults that clear by themselves / are fixed from outside (grid, mode change, communication)
    return bad;
  }
  deyeCards() {
    const k = (x) => this.set_(x);
    if (!["deye_carga_red", "deye_corriente_carga_red", "deye_carga_red_inicio", "deye_franjas", "deye_p1_hora", "deye_p1_soc", "deye_p1_carga", "deye_p2_hora", "deye_p2_soc", "deye_p2_carga"].some(k))
      return [this.card("deye", `<h3>${icon("mdi:power-plug-battery")}Inversor Deye</h3><div class="empty">${icon("mdi:information-outline")} Añade las entidades de tu inversor en Configurar → Inversor Deye para controlar la carga por red y los programas 1 y 2 desde aquí.</div>`, { c: C.muted })];
    const toggle = (label, entity, ic) => {
      const on = this.s(entity) === "on";
      return `<button class="btn full" style="--c:${on ? C.green : C.muted};margin-bottom:8px" data-toggle="${esc(entity)}">${icon(ic)}${esc(label)}: ${on ? "activada" : "desactivada"}</button>`;
    };
    let main = `<h3>${icon("mdi:transmission-tower-import")}Carga de la batería por la red</h3>`;
    if (k("deye_carga_red")) main += toggle("Carga por red", k("deye_carga_red"), "mdi:transmission-tower-import");
    if (k("deye_corriente_carga_red")) {
      const g = this._gridCap();
      const { v: volt, nominal } = this._batVolt();
      const note = `Potencia = intensidad × tensión de la batería (${fmt(volt, 1)} V${nominal ? " nominal" : ""})${g ? `. Máximo ahora ${fmt(g.amps, 0)} A = ${fmt(g.watts, 0)} W: potencia contratada (${fmt(g.contracted, 0)} W) menos lo que consume la casa (${fmt(g.load, 0)} W).` : "."}`;
      main += this.numRow("Intensidad de carga", k("deye_corriente_carga_red"), this.unit(k("deye_corriente_carga_red")) || "A", { cap: g ? g.amps : null, volt, note });
    }
    if (k("deye_carga_red_inicio")) main += this.numRow("Empezar a cargar por red por debajo de", k("deye_carga_red_inicio"), this.unit(k("deye_carga_red_inicio")) || "%");
    if (k("deye_franjas")) {
      const f = k("deye_franjas"), on = this._flagOn(f);
      main += /^(select|input_select)\./.test(f)
        ? `<div class="sim"><label>${icon("mdi:calendar-clock")} Programación por franjas (Time of Use) · ${on ? "activada" : "desactivada"}</label><select data-set="${esc(f)}" style="grid-column:1/-1;background:#0d1c33;color:inherit;border:1px solid ${on ? C.green : "#16304f"};border-radius:8px;padding:6px 8px">${(this.a(f, "options") || []).map((o) => `<option value="${esc(o)}"${o === this.s(f) ? " selected" : ""}>${esc(o)}</option>`).join("")}</select></div>`
        : toggle("Programación por franjas", f, "mdi:calendar-clock");
    }
    main += `<div class="small muted" style="margin-top:6px">Los cambios se envían al inversor al soltar el control. Se respetan los límites que da el propio inversor.</div>`;
    const cards = [this.card("gc", main, { c: C.green })];
    for (const n of [1, 2]) {
      const t = k(`deye_p${n}_hora`), so = k(`deye_p${n}_soc`), ch = k(`deye_p${n}_carga`);
      if (![t, so, ch].some(Boolean)) continue;
      let h = `<h3>${icon("mdi:clock-time-four-outline")}Programa ${n}</h3>`;
      if (t) {
        const v = String(this.s(t) || "").slice(0, 5);
        h += `<div class="sim"><label>Hora de inicio</label><input type="time" value="${esc(v)}" data-set="${esc(t)}" style="background:#0d1c33;color:inherit;border:1px solid #16304f;border-radius:8px;padding:4px 6px"><b>${esc(v || "—")}</b></div>`;
      }
      if (so) h += this.numRow("SOC", so, this.unit(so) || "%");
      if (ch) {
        const sel = ch.startsWith("select.") || ch.startsWith("input_select.");
        h += `<div class="small muted" style="margin:8px 0 4px">Carga</div><div class="chips">` + (sel ? (this.a(ch, "options") || []).map((o) => `<button class="chip ${this.s(ch) === o ? "on" : ""}" data-set="${esc(ch)}" data-val="${esc(o)}">${esc(o)}</button>`).join("") : `<button class="chip ${this.s(ch) === "on" ? "on" : ""}" data-set="${esc(ch)}" data-val="${this.s(ch) === "on" ? "false" : "true"}">${this.s(ch) === "on" ? "Desde la red: sí" : "Desde la red: no"}</button>`) + `</div>`;
      }
      cards.push(this.card(`p${n}`, h, { c: n === 1 ? C.amber : C.violet }));
    }
    return cards;
  }

  /** Self-sufficiency colour: red below 25 %, amber below 50 %, lime from there. */
  selfColor(v) {
    return v === null ? C.muted : v < 25 ? C.red : v < 50 ? C.amber : C.lime;
  }
  socDiffColor(d) {
    const warn = toNum(this.set_("diferencia_soc_aviso"), 5), crit = toNum(this.set_("diferencia_soc_critico"), 15);
    return d === null ? C.muted : d >= crit ? C.red : d >= warn ? C.amber : C.green;
  }

  /** Marker comparing the SOC of the batteries in cfg.soc_pair. */
  socDiffCard(k) {
    const pair = (this.cfg.soc_pair || []).map((id) => (this.cfg.batteries || []).find((b) => b.id === id)).filter(Boolean);
    if (pair.length < 2) return null;
    const warn = toNum(this.set_("diferencia_soc_aviso"), 5), crit = toNum(this.set_("diferencia_soc_critico"), 15);
    const d = this.N("diferencia_soc");
    const c = this.socDiffColor(d);
    const verdict = d === null ? "Sin datos de alguna batería" : d >= crit ? "Desequilibradas" : d >= warn ? "Vigilar" : "Equilibradas";
    const colors = [C.lime, C.cyan, C.violet, C.amber];
    const rows = pair.map((b, i) => {
      const v = this.n(b.soc);
      return `<div class="row" data-more="${esc(b.soc)}" style="cursor:pointer"><div class="n">${esc(b.name)}</div><div class="bar"><i style="--b:${colors[i % colors.length]};width:${v === null ? 0 : Math.max(0, Math.min(100, v))}%"></i></div><div class="x"><b>${fmt(v, 0)} %</b></div></div>`;
    }).join("");
    const top = Math.max(crit * 1.5, (d || 0) * 1.1, 10);
    const pos = (x) => `${Math.min(100, (100 * x) / top)}%`;
    const scale = `<div style="position:relative;height:12px;border-radius:6px;margin:14px 0 4px;background:linear-gradient(90deg,${C.green}55 0 ${pos(warn)},${C.amber}55 ${pos(warn)} ${pos(crit)},${C.red}55 ${pos(crit)} 100%)">
        ${d === null ? "" : `<div style="position:absolute;top:-5px;left:calc(${pos(d)} - 2px);width:4px;height:22px;border-radius:2px;background:${c};box-shadow:0 0 10px ${c}"></div>`}
      </div><div class="small muted" style="display:flex;justify-content:space-between"><span>0</span><span>aviso ${fmt(warn, 0)}</span><span>crítico ${fmt(crit, 0)}</span><span>${fmt(top, 0)} pts</span></div>`;
    return this.card(k, `<h3>${icon("mdi:scale-unbalanced")}Diferencia de SOC entre baterías</h3>
      <div style="display:flex;align-items:baseline;gap:10px;margin-bottom:6px"><div class="big" style="--c:${c}">${d === null ? "—" : `Δ ${fmt(d, 1)}`}</div><div class="muted">puntos · <b style="color:${c}">${verdict}</b></div></div>
      ${rows}${scale}`, { c, click: this.id("diferencia_soc") });
  }

  v_bateria() {
    const bats = this.cfg.batteries || [];
    if (!bats.length) return [{ cards: [this.title("t", "Batería", "", "mdi:home-battery", C.green), this.empty("e", "Añade tus baterías en la integración → «Añadir batería».")] }];
    const b = this.N("potencia_bateria");
    const soc = this.N("soc_bateria");
    const auto = this.N("autonomia_bateria");
    const sections = [{
      cards: [
        this.title("t", "Baterías", "Carga, flujo y celdas", "mdi:home-battery", C.green),
        this.card("g", gauge(soc, 0, 100, soc < 20 ? C.red : soc < 40 ? C.amber : C.green, "Carga total", "%"), { c: C.green, w: 6, click: this.id("soc_bateria") }),
        this.kpi("p", this.id("potencia_bateria"), fmtW(Math.abs(b ?? 0)), b > 30 ? "Descargando" : b < -30 ? "Cargando" : "En reposo", b < -30 ? "mdi:battery-charging-high" : "mdi:battery-arrow-down", C.green, 6),
        this.kpi("e", this.id("energia_almacenada"), kwh(this.N("energia_almacenada")), `Almacenado de ${fmt(this.A("potencia_bateria", "capacidad_kwh"), 0)} kWh`, "mdi:battery-high", C.green, 6),
        this.kpi("a", this.id("autonomia_bateria"), auto === null ? "—" : `${fmt(auto, 1)} h`, "Autonomía con el consumo actual", "mdi:timer-sand", C.green, 6),
        this.kpi("cd", this.id("energia_bateria_carga"), `↓ ${kwh(this.N("energia_bateria_carga"), 2)} · ↑ ${kwh(this.N("energia_bateria_descarga"), 2)}`, "Cargado · descargado hoy", "mdi:swap-vertical-bold", C.green, 12),
      ],
    }];
    const diff = this.socDiffCard("sd");
    if (diff) sections[0].cards.push(diff);
    for (const bt of bats) {
      const detail = bt.in_total === false;
      const link = bt.link ? this.s(bt.link) : null;
      const sub = [detail ? "Detalle del BMS" : "Banco · cuenta para el total", bt.capacity_kwh ? `${fmt(bt.capacity_kwh, 1)} kWh` : ""].filter(Boolean).join(" · ");
      const cards = [this.title("b" + bt.id, bt.name, sub, detail ? "mdi:battery-outline" : "mdi:home-battery-outline", C.green)];
      if (bt.link) {
        const fresh = this.n(bt.soc) !== null;
        const [lv, ll, lc, li] = link === "on" ? ["Comunicando", "BMS · RS485", C.green, "mdi:lan-connect"] : link !== "off" && fresh ? ["Comunicando", "BMS · datos al día", C.green, "mdi:lan-connect"] : link === "off" ? ["Sin comunicación", "BMS · datos congelados", C.red, "mdi:lan-disconnect"] : ["Sin datos", "BMS · ESP32 no disponible", C.amber, "mdi:lan-pending"];
        cards.push(this.kpi("lk" + bt.id, bt.link, lv, ll, li, lc, 12));
      }
      const w = this.watts(bt.power);
      const wv = w === null ? null : bt.positive_charge ? -w : w;
      cards.push(this.card("bs" + bt.id, gauge(this.n(bt.soc), 0, 100, C.green, bt.soc_real ? "SOC BMS" : "SOC", "%", 130), { c: C.green, w: 6, click: bt.soc }));
      if (bt.soc_real) {
        const sr = this.n(bt.soc_real), sb = this.n(bt.soc);
        const dv = sr === null || sb === null ? null : sb - sr;
        cards.push(this.card("sr" + bt.id, gauge(sr, 0, 100, C.cyan, "SOC real", "%", 130), { c: C.cyan, w: 6, click: bt.soc_real }));
        cards.push(this.kpi("sv" + bt.id, bt.soc_real, dv === null ? "—" : `${dv > 0 ? "+" : ""}${fmt(dv, 1)} pts`, "Desvío del BMS frente al real", "mdi:swap-vertical", dv === null ? C.muted : Math.abs(dv) > 10 ? C.red : Math.abs(dv) > 4 ? C.amber : C.green, 12));
      }
      cards.push(this.kpi("bp" + bt.id, bt.power, fmtW(Math.abs(wv ?? 0)), wv > 30 ? "Descargando" : wv < -30 ? "Cargando" : "En reposo", "mdi:flash", C.green, 6));
      for (const [k, l, ic, u, d] of [["voltage", "Tensión", "mdi:sine-wave", "V", 2], ["current", "Corriente", "mdi:current-dc", "A", 1], ["cycles", "Ciclos", "mdi:autorenew", "", 0]])
        if (bt[k]) cards.push(this.kpi(k + bt.id, bt[k], `${fmt(this.n(bt[k]), d)} ${u}`, l, ic, C.green, 6));
      if (bt.alarms) {
        const al = this.s(bt.alarms);
        const bad = al !== null && al !== undefined && !["0", "0.0", "off", "ok", "normal", "unknown", "unavailable"].includes(String(al).toLowerCase());
        cards.push(this.kpi("al" + bt.id, bt.alarms, bad ? esc(al) : "Sin alarmas", "Alarmas del BMS", bad ? "mdi:alert-octagon" : "mdi:shield-check", bad ? C.red : C.green, 6));
      }
      for (const e of bt.temperatures || []) cards.push(this.kpi("bt" + e, e, `${fmt(this.n(e), 1)} °C`, esc(this.name(e)), "mdi:thermometer", C.orange, 6));
      if ((bt.cells || []).length) {
        const vals = bt.cells.map((e) => this.n(e));
        const ok = vals.filter((v) => v !== null && v > 1);
        const lo = ok.length ? Math.min(...ok) : 0, hi = ok.length ? Math.max(...ok) : 0;
        const span = Math.max(hi - lo, 0.005) + 0.02;
        const delta = (hi - lo) * 1000;
        const cells = vals.map((v, i) => {
          const c = v === null ? C.muted : v < 3.0 || v > 3.6 ? C.red : v < 3.2 || v > 3.45 ? C.amber : C.green;
          const mark = v === lo ? " ▼" : v === hi ? " ▲" : "";
          return `<div class="cell" data-more="${esc(bt.cells[i])}" style="cursor:pointer"><span class="muted">${String(i + 1).padStart(2, "0")}</span><div class="bar"><i style="--b:${c};width:${v === null ? 0 : Math.min(100, (100 * (v - lo + 0.01)) / span)}%"></i></div><span style="color:${c}">${fmt(v, 3)}${mark}</span></div>`;
        }).join("");
        cards.push(this.card("cells" + bt.id, `<h3>${icon("mdi:view-grid")}Celdas · Δ <span style="color:${delta > 100 ? C.red : delta > 50 ? C.amber : C.green}">${fmt(delta, 0)} mV</span> · media ${fmt(ok.reduce((a, v) => a + v, 0) / (ok.length || 1), 3)} V</h3><div class="cells">${cells}</div>`, { c: C.green }));
      }
      sections.push({ cards });
    }
    const pairIds = this.cfg.soc_pair || [];
    const palette = [C.lime, C.cyan, C.violet, C.amber];
    const series = bats.length === 1
      ? [{ name: "SOC", entity: bats[0].soc, color: C.green }]
      : [{ name: "Banco", entity: this.id("soc_bateria"), color: C.green }, ...bats.filter((b) => pairIds.includes(b.id)).map((b, i) => ({ name: b.name, entity: b.soc, color: palette[i % palette.length] }))];
    bats.forEach((b, i) => { if (b.soc_real) series.push({ name: `${b.name} · real`, entity: b.soc_real, color: [C.cyan, C.blue, C.pink, C.orange][i % 4] }); });
    const charts = [this.chartCard("soc", "Carga 48 h (%)", C.green, { kind: "history", hours: 48, unit: "%", min: 0, max: 100, series })];
    if (pairIds.length >= 2) charts.push(this.chartCard("sdh", "Diferencia de SOC 48 h (puntos)", C.amber, { kind: "history", hours: 48, unit: "%", min: 0, series: [{ name: "Δ SOC", spread: bats.filter((b) => pairIds.includes(b.id)).map((b) => b.soc), color: C.amber, type: "area" }] }));
    // TEMPORAL: desfase con el SOC real. Borrar este bloque cuando el BMS esté calibrado.
    const realPair = bats.filter((b) => pairIds.includes(b.id) && b.soc_real);
    if (realPair.length >= 2) charts.push(this.chartCard("sdr", "Diferencia de SOC real 48 h (puntos) · temporal", C.cyan, { kind: "history", hours: 48, unit: "%", min: 0, series: [{ name: "Δ SOC real", spread: realPair.map((b) => b.soc_real), color: C.cyan, type: "area" }, { name: "Δ SOC BMS", spread: realPair.map((b) => b.soc), color: C.amber, type: "line" }] }));
    sections.push({ cls: "w2", cards: [
      ...charts,
      this.chartCard("bw", "Potencia 24 h (W, + descarga)", C.green, { kind: "history", hours: 24, unit: "W", series: bats.map((bt, i) => ({ name: bt.name, entity: bt.power, scale: bt.positive_charge ? -1 : 1, type: "area", color: [C.lime, C.green, C.cyan][i % 3] })) }),
    ] });
    return sections;
  }

  // ---------------------------------------------------------------- 5 consumos
  v_consumos() {
    const per = this.period;
    const circuits = this.A("potencia_consumo", "circuitos") || [];
    const top = Math.max(1, ...circuits.map((c) => c.w || 0));
    const rows = circuits.map((c, i) => {
      const src = (this.cfg.circuits || []).find((x) => x.id === c.id);
      return `<div class="row" data-more="${esc(src?.power || "")}" style="cursor:pointer"><div class="n">${icon(c.icono || "mdi:flash")} ${esc(c.nombre)}${c.padre ? ` <span class="muted small">⤷ ${esc(c.padre)}</span>` : ""}</div><div class="bar"><i style="--b:${PALETTE[(i + 1) % PALETTE.length]};width:${(100 * (c.w || 0)) / top}%"></i></div><div class="x"><b>${fmtW(c.w)}</b><div class="small muted">${fmt(c.pct, 0)} % · ${kwh(c.periodo_kwh, 2)}</div></div></div>`;
    }).join("");
    const nm = this.A("potencia_consumo", "no_medido_w");
    const rank = this.card("rank", `<h3>${icon("mdi:podium")}Ahora · kWh ${PERIODS[per].toLowerCase()}</h3>${rows || `<div class="empty">Añade circuitos con «Añadir circuito».</div>`}${isNum(nm) ? `<div class="row"><div class="n" style="color:${C.violet}">${icon("mdi:help-circle-outline")} Sin medir</div><div class="bar"><i style="--b:${C.violet};width:${(100 * nm) / top}%"></i></div><div class="x"><b>${fmtW(nm)}</b></div></div>` : ""}`, { c: C.pink });
    const head = [
      this.title("t", "Consumos", "Total y cada circuito por separado", "mdi:home-lightning-bolt", C.pink),
      this.kpi("tot", this.id("potencia_consumo"), fmtW(this.N("potencia_consumo")), `Consumo total · ${kwh(this.N("energia_consumo"), 2)} hoy · ${kwh(this.bucket("energia_consumo"), 1)} ${PERIODS[per].toLowerCase()}`, "mdi:home-lightning-bolt", C.pink, 12),
      this.periodChips("per", C.pink),
    ];
    const groups = {};
    for (const c of this.cfg.circuits || []) (groups[c.group] = groups[c.group] || []).push(c);
    const groupSecs = Object.entries(groups).map(([g, items]) => ({
      cards: [this.title("g" + g, g, "", "mdi:electric-switch", C.pink), ...items.map((c) => this.kpi("c" + c.id, c.power, fmtW(this.watts(c.power)), `${esc(c.name)} · ${kwh(this.N(c.id + ":energia_circuito"), 2)} hoy · ${kwh(this.a(this.id(c.id + ":energia_circuito"), per), 1)} periodo`, c.icon || "mdi:flash", C.pink, 6))],
    }));
    const charts = [this.chartCard("d30", "Consumo 30 días (kWh)", C.pink, { kind: "days", unit: "kWh", series: [{ name: "Consumo", field: "consumo", color: C.pink }, { name: "Solar", field: "solar", color: C.amber }] })];
    const cs = (this.cfg.circuits || []).filter((c) => c.in_total);
    if (cs.length) charts.unshift(this.chartCard("c24", "Circuitos 24 h (W)", C.pink, { kind: "history", hours: 24, unit: "W", height: 280, series: cs.map((c, i) => ({ name: c.name, entity: c.power, color: PALETTE[(i + 1) % PALETTE.length] })) }));
    return [{ cards: [...head, rank] }, ...groupSecs, { cls: "w2", cards: charts }];
  }

  // ---------------------------------------------------------------- 6 problemas
  v_problemas() {
    const list = this.A("problemas", "lista") || [];
    const count = (l) => list.filter((p) => p.nivel === l).length;
    const big = (n, l, c) => `<div style="text-align:center;flex:1"><div class="big" style="--c:${c}">${n}</div><div class="small muted">${l}</div></div>`;
    const counts = this.card("cnt", `<div style="display:flex">${big(count("critico"), "CRÍTICOS", C.red)}${big(count("aviso"), "AVISOS", C.amber)}${big(count("info"), "INFO", C.blue)}</div><div class="small muted" style="margin-top:8px">Se revisa cada 30 s. Un problema solo aparece si dura lo bastante, para que una lectura suelta no dispare un aviso.</div>`, { c: C.red });
    const btns = this.card("btn", `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn full" style="--c:${C.green}" data-press="${this.id("reconocer_problemas")}">${icon("mdi:check-all")}Reconocer todo</button><button class="btn full" data-press="${this.id("regenerar_panel")}">${icon("mdi:refresh")}Regenerar panel</button></div>`, { c: C.cyan });
    const byArea = {};
    list.forEach((p) => (byArea[p.area] = byArea[p.area] || []).push(p));
    const order = { critico: 0, aviso: 1, info: 2 };
    const listing = Object.keys(byArea).length
      ? Object.entries(byArea).sort((a, b) => Math.min(...a[1].map((p) => order[p.nivel])) - Math.min(...b[1].map((p) => order[p.nivel]))).map(([a, ps]) => `<h3 style="margin-top:8px">${esc(a)}</h3>${this.problemsHTML(ps)}`).join("")
      : this.problemsHTML([]);
    const src = [];
    const add = (l, e) => e && src.push([l, e]);
    add("Red", this.set_("red_potencia")); add("Consumo total", this.set_("consumo_potencia")); add("Solar", this.set_("solar_potencia")); add("Precio", this.set_("precio_sensor"));
    (this.cfg.strings || []).forEach((s) => add(s.name, s.power));
    (this.cfg.batteries || []).forEach((b) => { add(b.name + " · SOC", b.soc); add(b.name + " · potencia", b.power); });
    (this.cfg.circuits || []).forEach((c) => add(c.name, c.power));
    (this.cfg.zones || []).forEach((z) => add(z.name, z.valve));
    const rows = src.map(([l, e]) => {
      const s = this.s(e), bad = s === undefined || s === "unavailable" || s === "unknown";
      return `<tr data-more="${esc(e)}" style="cursor:pointer"><td>${esc(l)}</td><td class="r"><span class="dot" style="--a:${bad ? C.red : C.green}"></span>${bad ? `<span style="color:${C.red}">${s === undefined ? "no existe" : esc(s)}</span>` : `${esc(s)} ${esc(this.unit(e))}`}</td></tr>`;
    }).join("");
    return [
      { cards: [this.title("t", "Diagnóstico", "Problemas detectados en la instalación", "mdi:alert-decagram", C.red), counts, btns] },
      { cls: "w2", cards: [this.card("list", listing, { c: C.red })] },
      { cards: [this.card("src", `<h3>${icon("mdi:heart-pulse")}Estado de las fuentes</h3><table>${rows}</table>`, { c: C.cyan })] },
    ];
  }

  // ---------------------------------------------------------------- 7 coste (luz + gas)
  billTable(attrs, { lines = "lineas", kind = "luz" } = {}) {
    const ls = attrs?.[lines] || [];
    if (!ls.length) return `<div class="loading">Calculando…</div>`;
    const rows = ls.map((l) => {
      const calc = kind === "gas" ? `${fmt(l.cantidad, l.unidad === "días" || l.unidad === "dias" ? 0 : 2)} ${esc(l.unidad || "")} × ${fmt(l.precio, 6)} ${esc(l.unidad_precio || "")}` : esc(l.calculo || "");
      return `<tr><td>${esc(l.concepto)}</td><td class="small muted">${calc}</td><td class="r">${eur(l.importe)}</td></tr>`;
    }).join("");
    return `<table><tr><th>Concepto</th><th>Cálculo</th><th class="r">Importe</th></tr>${rows}
      <tr><td><b>Base imponible</b></td><td></td><td class="r"><b>${eur(attrs.base_imponible)}</b></td></tr>
      <tr><td>IVA</td><td class="small muted">${fmt(attrs.iva_porcentaje, 0)} %</td><td class="r">${eur(attrs.iva)}</td></tr>
      <tr class="tot"><td>TOTAL</td><td></td><td class="r">${eur(attrs.total)}</td></tr></table>`;
  }
  v_coste() {
    const fa = this.st(this.id("factura_actual"))?.attributes || {};
    const pf = this.st(this.id("prevision_factura"))?.attributes || {};
    const sim = this.st(this.id("simulacion_factura"))?.attributes || {};
    const lost = toNum(fa.compensacion_perdida, 0);
    const luzNow = this.card("ln", `<h3>${icon("mdi:receipt-text-clock")}Factura en curso</h3><div class="small muted" style="margin-bottom:6px">${fmtDate(fa.desde)} – ${fmtDate(fa.hasta)} · ${fa.dias ?? "—"} días · ${kwh(fa.importada_kwh)}</div>${this.billTable(fa)}${lost > 0 ? `<div class="small" style="color:${C.amber};margin-top:6px">⚠ ${eur(lost)} de excedentes no se compensan (superan la energía del periodo).</div>` : ""}`, { c: C.gold });
    const luzEnd = this.card("le", `<div style="display:flex;justify-content:space-between;align-items:center"><h3>${icon("mdi:crystal-ball")}Previsión al cierre</h3><div class="big" style="--c:${C.gold};font-size:26px">${eur(pf.total)}</div></div><div class="small muted">${fmtDate(pf.desde)} – ${fmtDate(pf.hasta)} · ${kwh(pf.importada_kwh, 0)} importados</div>`, { c: C.gold });
    const nx = (pf.proximas || []).map((m) => `<tr><td>${esc(m.mes)} <span class="small muted">${m.fuente === "año_anterior" ? "📅" : "∿"}</span></td><td class="r">${kwh(m.consumo_kwh, 0)}</td><td class="r">${kwh(m.importada_kwh, 0)}</td><td class="r">${kwh(m.exportada_kwh, 0)}</td><td class="r" style="color:${C.gold}"><b>${eur(m.total)}</b></td></tr>`).join("");
    const next = this.card("nx", `<h3>${icon("mdi:calendar-arrow-right")}Próximas facturas</h3><table><tr><th>Mes</th><th class="r">Consumo</th><th class="r">Importado</th><th class="r">Vertido</th><th class="r">Total</th></tr>${nx}</table><div class="small muted" style="margin-top:6px">∿ tu media reciente ajustada a la producción solar de cada mes · 📅 mismo periodo del año pasado</div>`, { c: C.gold });
    // gas
    const g = this.cfg.gas || {};
    const gasCards = [];
    if (g.factura || g.prevision_factura || g.coste_hoy) {
      const gf = this.st(g.factura)?.attributes || {};
      if (g.factura) gasCards.push(this.card("gf", `<h3>${icon("mdi:fire")}Factura del gas en curso</h3><div class="small muted" style="margin-bottom:6px">Desde ${fmtDate(gf.fecha_lectura_anterior)} · ${gf.dias ?? "—"} días · ${fmt(gf.m3, 0)} m³ · ${fmt(gf.kwh, 0)} kWh</div>${this.billTable({ ...gf }, { kind: "gas" })}`, { c: C.violet }));
      const prev = g.prevision_factura ? this.n(g.prevision_factura) : toNum(gf.prevision);
      if (isNum(prev)) gasCards.push(this.card("gp", `<div style="display:flex;justify-content:space-between;align-items:center"><h3>${icon("mdi:crystal-ball")}Previsión del gas</h3><div class="big" style="--c:${C.violet};font-size:26px">${eur(prev)}</div></div><div class="small muted">Periodo de ${gf.dias_periodo ?? "—"} días · hoy ${eur(this.n(g.coste_hoy))} · mes ${eur(this.n(g.coste_mes))}</div>`, { c: C.violet }));
    } else gasCards.push(this.empty("ge", "Instala Gas TUR o indica tus sensores de gas en Configurar → Gas."));
    // total
    const totalNow = toNum(fa.total, 0) + toNum(this.st(g.factura)?.attributes?.total, 0);
    const totalCard = this.card("tot", `<div style="display:flex;gap:16px;flex-wrap:wrap;justify-content:space-around;text-align:center">
      <div><div class="small muted">LUZ · PREVISIÓN</div><div class="big" style="--c:${C.gold}">${eur(pf.total)}</div></div>
      <div><div class="small muted">GAS · PREVISIÓN</div><div class="big" style="--c:${C.violet}">${eur(g.prevision_factura ? this.n(g.prevision_factura) : this.st(g.factura)?.attributes?.prevision)}</div></div>
      <div><div class="small muted">GASTADO HASTA HOY</div><div class="big" style="--c:${C.text}">${eur(totalNow)}</div></div>
      <div><div class="small muted">AHORRO SOLAR · AÑO</div><div class="big" style="--c:${C.lime}">${eur(this.A("ahorro_solar", "ano"), 0)}</div></div></div>`, { c: C.gold });
    // simulator
    const simRow = (key, label, min, max, step, unit, neutral) => {
      const e = this.id(key), v = this.N(key, neutral);
      return `<div class="sim"><label>${label}</label><input type="range" min="${min}" max="${max}" step="${step}" value="${v}" data-number="${e}"><b>${v === -1 ? "actual" : fmt(v, step < 1 ? (step < 0.01 ? 3 : 2) : 0) + " " + unit}</b></div>`;
    };
    const s = sim.simulada || {}, b = sim.base || {}, d = toNum(sim.diferencia, 0);
    const simCard = this.card("sim", `<h3>${icon("mdi:flask-outline")}Simulador «¿y si…?»</h3>
      ${simRow("sim_potencia_p1", "Potencia punta (−1 = la actual)", -1, 10, 0.05, "kW", -1)}
      ${simRow("sim_potencia_p2", "Potencia valle (−1 = la actual)", -1, 10, 0.05, "kW", -1)}
      ${simRow("sim_consumo", "Cambio de consumo", -50, 100, 5, "%", 0)}
      ${simRow("sim_precio", "Cambio del precio de la energía", -50, 100, 5, "%", 0)}
      ${simRow("sim_paneles", "Paneles extra", 0, 10000, 100, "Wp", 0)}
      ${simRow("sim_bateria", "Batería extra", 0, 40, 1, "kWh", 0)}
      ${simRow("sim_excedentes", "Precio de excedentes (−1 = el actual)", -1, 0.3, 0.005, "€/kWh", -1)}
      <table style="margin-top:8px"><tr><th>${esc(s.mes || "")}</th><th class="r">Actual</th><th class="r">Simulada</th></tr>
      <tr><td>Potencia</td><td class="r">${eur(b.potencia)}</td><td class="r">${eur(s.potencia)}</td></tr>
      <tr><td>Energía</td><td class="r">${eur(b.energia)}</td><td class="r">${eur(s.energia)}</td></tr>
      <tr><td>Compensación</td><td class="r">−${eur(b.compensacion)}</td><td class="r">−${eur(s.compensacion)}</td></tr>
      <tr class="tot"><td>Total</td><td class="r">${eur(b.total)}</td><td class="r">${eur(s.total)}</td></tr></table>
      <div style="margin-top:8px;font-size:16px;font-weight:700;color:${d < 0 ? C.green : d > 0 ? C.red : C.muted}">${d < 0 ? "▼ Ahorras" : d > 0 ? "▲ Pagas" : "="} ${eur(Math.abs(d))}/mes · ${eur(Math.abs(toNum(sim.diferencia_anual, 0)), 0)}/año</div>`, { c: C.violet });
    const fcPts = (pf.proximas || []).map((m) => [new Date(m.mes + "-15T12:00:00").getTime(), m.total]);
    const fcChart = fcPts.length ? { k: "fc", html: `<h3>${icon("mdi:chart-bar")}Previsión luz (€)</h3><div class="chart" data-chart="fc"></div>`, c: C.gold, cls: "card", attrs: "", chart: { kind: "points", series: [{ name: "Factura", color: C.gold, type: "bar", points: fcPts }], opt: { start: fcPts[0][0] - 15 * 86400000, end: fcPts[fcPts.length - 1][0] + 15 * 86400000, slots: fcPts.length, unit: "€", height: 180, decimals: 2 } } } : null;
    return [
      { cls: "wall", cards: [this.title("t", "Coste energético", "Luz y gas: facturas en curso, previsiones y simulador", "mdi:cash-multiple", C.gold), totalCard] },
      { cards: [this.title("tl", "Luz", "", "mdi:flash", C.gold), luzNow, luzEnd] },
      { cards: [next, ...(fcChart ? [fcChart] : []), this.chartCard("d30", "Coste diario de la luz (€)", C.gold, { kind: "days", unit: "€", series: [{ name: "Energía", field: "coste", color: C.gold }, { name: "Compensación", field: "compensacion", color: C.lime }] })] },
      { cards: [this.title("tg", "Gas", "", "mdi:fire", C.violet), ...gasCards] },
      { cards: [simCard] },
    ];
  }

  // ---------------------------------------------------------------- 8 co2
  v_co2() {
    const tot = this.A("co2_evitado", "total") || {};
    const kg = toNum(tot.evitado_kg, 0);
    const hero = this.card("hero", `<div style="text-align:center"><div class="small muted">CO₂ EVITADO DESDE QUE MIDES</div><div class="big" style="--c:${C.lime};font-size:46px">${kg >= 1000 ? fmt(kg / 1000, 2) + " t" : fmt(kg, 1) + " kg"}</div>
      <div style="display:flex;justify-content:center;gap:28px;margin-top:8px;flex-wrap:wrap"><div>${icon("mdi:pine-tree")} <b>${fmt(tot.arboles, 1)}</b> <span class="muted">árboles absorbiendo un año</span></div><div>${icon("mdi:car")} <b>${fmt(tot.km_coche, 0)}</b> <span class="muted">km en coche</span></div></div></div>`, { c: C.lime });
    const B = ["hoy", "mes", "ano", "total"].map((k) => this.A("co2_evitado", k) || {});
    const r = (l, f, c, d = 1) => `<tr><td style="color:${c}">${l}</td>${B.map((x, i) => `<td class="r">${fmt(x[f], i >= 2 ? 0 : d)}</td>`).join("")}</tr>`;
    const table = this.card("tab", `<h3>${icon("mdi:leaf")}Balance de carbono (kg CO₂)</h3><table><tr><th></th><th class="r">Hoy</th><th class="r">Mes</th><th class="r">Año</th><th class="r">Total</th></tr>${r("Evitado (solar)", "evitado_kg", C.lime)}${r("Red eléctrica", "red_kg", C.cyan)}${r("Gas", "gas_kg", C.violet)}${r("Huella neta", "neto_kg", C.text)}</table><div class="small muted" style="margin-top:6px">Red: ${fmt(this.A("co2_evitado", "factor_red_kg_kwh"), 3)} kg CO₂/kWh. Cámbialo en Configurar → CO₂.</div>`, { c: C.lime });
    const m = toNum(this.A("autosuficiencia", "mes"), 0), y = toNum(this.A("autosuficiencia", "ano"), 0);
    const indep = this.card("ind", `<h3>${icon("mdi:shield-sun")}Independencia energética</h3><div class="row"><div class="n">Este mes</div><div class="bar"><i style="--b:${C.lime};width:${m}%"></i></div><div class="x"><b>${fmt(m, 0)} %</b></div></div><div class="row"><div class="n">Este año</div><div class="bar"><i style="--b:${C.lime};width:${y}%"></i></div><div class="x"><b>${fmt(y, 0)} %</b></div></div>`, { c: C.lime });
    return [
      { cls: "w2", cards: [this.title("t", "Huella de carbono", "Lo que dejas de emitir gracias al sol", "mdi:leaf-circle", C.lime), hero,
        this.card("g1", gauge(this.N("autosuficiencia"), 0, 100, C.lime, "Autosuficiencia hoy", "%"), { c: C.lime, w: 6, click: this.id("autosuficiencia") }),
        this.card("g2", gauge(this.N("autoconsumo"), 0, 100, C.lime, "Autoconsumo hoy", "%"), { c: C.lime, w: 6, click: this.id("autoconsumo") }), indep] },
      { cls: "w2", cards: [table, this.chartCard("m", "CO₂ por meses (kg)", C.lime, { kind: "months", unit: "kg", count: 12, series: [{ name: "Evitado", field: "co2_evitado", color: C.lime }, { name: "Red", field: "co2_red", color: C.cyan }, { name: "Gas", field: "co2_gas", color: C.violet }] })] },
    ];
  }

  // ---------------------------------------------------------------- 9 gas
  v_gas() {
    const g = this.cfg.gas || {};
    if (!Object.keys(g).length) return [{ cards: [this.title("t", "Gas", "", "mdi:fire", C.violet), this.empty("e", "Instala Gas TUR (se detecta solo) o indica tus sensores en Configurar → Gas.")] }];
    const cards = [this.title("t", "Gas", "Consumo y coste", "mdi:fire", C.violet)];
    const kwhG = this.A("consumo_gas", "kwh") || {};
    cards.push(this.kpi("hoy", g.consumo_hoy || this.id("consumo_gas"), `${fmt(g.consumo_hoy ? this.n(g.consumo_hoy) : this.N("consumo_gas"), 2)} m³`, `Hoy · ${fmt(kwhG.hoy, 1)} kWh`, "mdi:meter-gas", C.violet, 6));
    if (g.coste_hoy) cards.push(this.kpi("ch", g.coste_hoy, eur(this.n(g.coste_hoy)), "Gasto de hoy", "mdi:fire", C.violet, 6));
    if (g.coste_mes) cards.push(this.kpi("cm", g.coste_mes, eur(this.n(g.coste_mes)), "Este mes", "mdi:calendar-month", C.violet, 6));
    if (g.caudal) cards.push(this.kpi("cau", g.caudal, `${fmt(this.n(g.caudal), 3)} m³/h`, "Caudal ahora", "mdi:gauge", C.violet, 6));
    if (g.precio_kwh) cards.push(this.kpi("pr", g.precio_kwh, `${fmt(this.n(g.precio_kwh), 5)} €/kWh`, "Precio del gas", "mdi:cash", C.violet, 6));
    if (g.lectura) cards.push(this.kpi("lec", g.lectura, `${fmt(this.n(g.lectura), 2)} m³`, "Lectura del contador", "mdi:counter", C.violet, 6));
    cards.push(this.card("cost", `<button class="btn full" style="--c:${C.gold}" data-tab="coste">${icon("mdi:cash-multiple")}Ver la factura del gas en Coste</button>`, { c: C.gold }));
    const charts = [];
    if (g.caudal) charts.push(this.chartCard("cau24", "Caudal 24 h (m³/h)", C.violet, { kind: "history", hours: 24, unit: "m³/h", bucket: 10, series: [{ name: "Caudal", entity: g.caudal, color: C.violet, type: "area" }] }));
    charts.push(this.chartCard("g30", "Gas 30 días (m³)", C.violet, { kind: "days", unit: "m³", series: [{ name: "Gas", field: "gas_m3", color: C.violet }] }));
    charts.push(this.chartCard("g12", "Gas por meses (m³)", C.violet, { kind: "months", unit: "m³", count: 12, series: [{ name: "Gas", field: "gas_m3", color: C.violet }] }));
    return [{ cards }, { cls: "w2", cards: charts }];
  }

  // ---------------------------------------------------------------- 9c caldera (ebusd)
  /** Estado de una entidad de la caldera: si la lectura se pierde, conserva la última buena BOILER_GRACE. */
  _bs(e) {
    if (!e) return undefined;
    const raw = this.s(e);
    const cache = (this._bcache = this._bcache || {});
    if (raw !== undefined && raw !== null && !["unknown", "unavailable", ""].includes(String(raw))) {
      cache[e] = { v: raw, t: Date.now() };
      return raw;
    }
    const old = cache[e];
    return old && Date.now() - old.t < BOILER_GRACE ? old.v : raw;
  }
  _bn(e, d = null) {
    return toNum(this._bs(e), d);
  }
  /** Antigüedad (ms) de la lectura conservada más vieja; 0 si todas están en directo. */
  _boilerStale(b) {
    let age = 0;
    for (const e of Object.values(b)) {
      const c = this._bcache?.[e], raw = this.s(e);
      if (c && (raw === undefined || raw === null || ["unknown", "unavailable", ""].includes(String(raw))) && Date.now() - c.t < BOILER_GRACE) age = Math.max(age, Date.now() - c.t);
    }
    return age;
  }
  /** Lectura en directo, sin conservar la última (para las averías: «unknown» significa que no hay avería). */
  _bsLive(e) {
    const raw = e ? this.s(e) : undefined;
    return raw === undefined || raw === null || ["unknown", "unavailable", ""].includes(String(raw)) ? undefined : raw;
  }
  _boilerKnown(e) {
    const s = this._bs(e);
    return s !== undefined && s !== null && !["unknown", "unavailable", "", "-"].includes(String(s));
  }
  _boilerOn(e) {
    return ["on", "1", "true", "yes"].includes(String(this._bs(e) ?? "").toLowerCase());
  }
  /** History the burn-cycle checks need (flame and fault counters, 24 h), refreshed every 2 min. */
  _boilerLoad(b) {
    const now = Date.now();
    if (this._boilerBusy || (this._boiler && now - this._boiler.t < 120000)) return;
    const ids = [b.flame || b.gasvalve, b.counterstartattempts1, b.counterstartattempts2, b.deactivationsifc, b.deactivationstemplimiter].filter(Boolean);
    if (!ids.length) return;
    this._boilerBusy = true;
    this._history(ids, 24)
      .then((hist) => (this._boiler = { t: Date.now(), hist: hist || {} }))
      .catch(() => (this._boiler = { t: Date.now() - 90000, hist: this._boiler?.hist || {} })) // conserva el último historial bueno y reintenta en 30 s
      .finally(() => {
        this._boilerBusy = false;
        this._schedule(true);
      });
  }
  /** Burns of the last 24 h from the on/off history of the flame. */
  _boilerCycles(rows) {
    const now = Date.now(), from = now - 24 * 3600000;
    const ev = (rows || [])
      .filter((r) => !["unknown", "unavailable", ""].includes(String(r.s ?? "")))
      .map((r) => [Math.max(from, (r.lu ?? r.lc ?? 0) * 1000), ["on", "1", "true", "yes"].includes(String(r.s).toLowerCase())]);
    if (!ev.length) return null;
    const burns = [];
    let start = null, prev = null;
    for (const [t, on] of ev) {
      if (on && !prev) start = t;
      else if (!on && prev) burns.push([start, t, start > from]);
      prev = on;
    }
    if (prev) burns.push([start, now, false]);
    const mins = (x) => (x[1] - x[0]) / 60000;
    const done = burns.filter((x) => x[2]).map(mins).sort((x, y) => x - y);
    const starts = burns.filter((x) => x[0] > from).map((x) => x[0]);
    let perHour = 0;
    starts.forEach((t, i) => {
      let n = 0;
      for (let j = i; j < starts.length && starts[j] - t < 3600000; j++) n++;
      perHour = Math.max(perHour, n);
    });
    return {
      n: starts.length,
      done: done.length,
      onMin: burns.reduce((a, x) => a + mins(x), 0),
      avg: done.length ? done.reduce((a, x) => a + x, 0) / done.length : null,
      med: done.length ? done[Math.floor(done.length / 2)] : null,
      min: done.length ? done[0] : null,
      perHour,
    };
  }
  /** How much a counter has grown in the loaded history (null when it cannot be known). */
  _boilerDelta(entity) {
    const rows = this._boiler?.hist?.[entity];
    const first = (rows || []).map((r) => toNum(r.s)).find((v) => v !== null);
    const cur = this._bn(entity);
    return first === undefined || cur === null ? null : Math.max(0, cur - first);
  }
  /** Safety and burn-cycle checks: [{name, lvl (0 ok, 1 warning, 2 danger), text, e}]. */
  _calAvLoad() {
    if (this._calav) return this._calav;
    let r = null;
    try {
      r = JSON.parse(localStorage.getItem(BOILER_ALERTS_KEY) || "null");
    } catch (e) {
      r = null;
    }
    this._calav = Array.isArray(r) ? r.filter((k, i) => BOILER_ALERTS.some((a) => a[0] === k) && r.indexOf(k) === i) : [...BOILER_ALERTS_DEFAULT];
    return this._calav;
  }
  _calAvAction(d) {
    let r = this._calAvLoad();
    if (d.calav === "toggle" && BOILER_ALERTS.some((a) => a[0] === d.v)) r = r.includes(d.v) ? r.filter((k) => k !== d.v) : [...r, d.v];
    else if (d.calav === "only") r = [...BOILER_ALERTS_DEFAULT];
    else if (d.calav === "all") r = BOILER_ALERTS.map((a) => a[0]);
    else if (d.calav === "none") r = [];
    this._calav = r;
    try {
      localStorage.setItem(BOILER_ALERTS_KEY, JSON.stringify(r));
    } catch (e) {
      /* modo privado: la elección dura hasta recargar la página */
    }
    this._schedule(true);
  }
  /** Convivencia ebusd ↔ otro aparato del bus (Tado): cortes de señal de ebusd contados por la integración y pruebas por configuración. */
  _ebusAction(d) {
    if (d.ebus === "start") {
      const name = String(this.shadowRoot.querySelector(".ebusname")?.value || "").trim();
      if (!name) return;
      this._hass.callService("centro_control", "prueba_convivencia_iniciar", { nombre: name });
    } else if (d.ebus === "stop") this._hass.callService("centro_control", "prueba_convivencia_parar", {});
    else if (d.ebus === "clear") this._hass.callService("centro_control", "prueba_convivencia_borrar", {});
    this._force = true;
    this._schedule(true);
  }
  _ebusCards(b) {
    const key = "convivencia_ebus";
    if (!this.id(key) || !b.globalsignal || this.a(this.id(key), "disponible") !== true) return [];
    const A = (attr) => this.a(this.id(key), attr);
    const hour = A("hora") || {}, day = A("dia") || {}, live = A("prueba"), done = A("pruebas") || [];
    const lvl = A("nivel") || "ok", cut = Number(A("corte_actual_s")) || 0, tadoNow = Number(A("tado_actual_s")) || 0;
    const col = lvl === "critico" ? C.red : lvl === "aviso" ? C.amber : C.green;
    const when = (t) => new Date(t * 1000).toLocaleString("es-ES", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
    const sec = (v) => (v >= 60 ? fmtMin(v / 60) : `${Math.round(v)} s`);
    const out = [this.title("tv", "Convivencia con el Tado", "Cortes del bus eBUS que ve ebusd: señal perdida y reinicios", "mdi:swap-horizontal-bold", col)];
    const msg = tadoNow > 0 ? "El Tado ha perdido su bridge" : cut > 0 ? `Sin señal desde hace ${sec(cut)}` : lvl === "ok" ? "Sin colisiones en la última hora" : `${hour.cortes} corte${hour.cortes === 1 ? "" : "s"} en la última hora`;
    out.push(this.card("vs", `<h3 style="color:${col}">${icon(lvl === "ok" ? "mdi:check-circle" : "mdi:alert")}${esc(msg)}</h3>
      <table>
        <tr><td class="muted">Cortes · última hora</td><td><b>${hour.cortes ?? 0}</b> · ${sec(hour.sin_senal_s || 0)} sin señal</td></tr>
        <tr><td class="muted">Cortes · 24 h</td><td><b>${day.cortes ?? 0}</b> · ${sec(day.sin_senal_s || 0)} sin señal</td></tr>
        <tr><td class="muted">Reinicios de ebusd · 24 h</td><td><b>${day.reinicios ?? 0}</b></td></tr>
        <tr><td class="muted">Último corte</td><td>${A("ultimo_corte") ? when(A("ultimo_corte")) : "ninguno"}</td></tr>
        ${A("tado_vigilado") ? `<tr><td class="muted">Bridge del Tado · última hora</td><td>${tadoNow > 0 ? `<b style="color:${C.red}">sin conexión desde hace ${sec(tadoNow)}</b>` : hour.tado_cortes ? `<b style="color:${hour.tado_coinciden ? C.red : C.amber}">${hour.tado_cortes} caída${hour.tado_cortes === 1 ? "" : "s"}${hour.tado_coinciden ? " · coincide con ebusd" : ""}</b>` : "sin caídas"}</td></tr>
        <tr><td class="muted">Bridge del Tado · 24 h</td><td><b>${day.tado_cortes ?? 0}</b> caída${day.tado_cortes === 1 ? "" : "s"}${day.tado_coinciden ? ` · ${day.tado_coinciden} con ebusd` : ""}</td></tr>` : ""}
      </table>
      <div class="small muted" style="margin-top:8px">Es un indicador indirecto: Home Assistant no ve los choques en sí, pero cuando dos aparatos se pisan en el bus ebusd pierde la señal. Si hay Tado, su bridge lo confirma: una caída del bridge junto a un corte de ebusd es una colisión. Los avisos usan el servicio de notificación de las opciones.</div>`, { c: col }));
    const vd = (t) => EBUS_VERDICTS[t.veredicto] || EBUS_VERDICTS.insuficiente;
    const stats = (t) => `${fmt(t.horas, 1)} h · ${t.cortes} corte${t.cortes === 1 ? "" : "s"} · ${sec(t.sin_senal_s)} sin señal · peor ${sec(t.peor_s)} · ${t.reinicios} reinicio${t.reinicios === 1 ? "" : "s"}${t.tado_cortes ? ` · el Tado se cayó ${t.tado_cortes} vez${t.tado_cortes === 1 ? "" : "es"}${t.tado_coinciden ? " (con ebusd)" : ""}` : ""}`;
    let body;
    if (live) {
      const [vt, vc, vh] = vd(live);
      body = `<h3 style="color:${vc}">${icon("mdi:flask-outline")}Prueba en curso</h3>
        <div><b>${esc(live.nombre)}</b></div>
        <div class="small muted">Desde ${when(live.inicio)}</div>
        <div style="margin:8px 0">${esc(stats(live))}</div>
        <div class="alert" style="--a:${vc}"><b>${esc(vt)}</b> (provisional)<br>${esc(vh)}</div>
        <button class="btn" data-ebus="stop" style="margin-top:8px">Terminar prueba</button>`;
    } else {
      body = `<h3>${icon("mdi:flask-outline")}Prueba de convivencia</h3>
        <div class="small muted" style="margin-bottom:8px">Cambia los parámetros de ebusd (por ejemplo <i>pollinterval</i> o solo lectura), anótalos aquí y empieza. Déjala al menos 2 h y termínala para guardar el resultado.</div>
        <input class="bellin ebusname" placeholder="Qué configuración pruebas, p. ej. pollinterval 60, solo lectura" autocomplete="off" maxlength="80">
        <button class="btn" data-ebus="start" style="margin-top:8px">Empezar prueba</button>`;
    }
    out.push(this.card("vp", body, { c: C.violet }));
    if (done.length) {
      const rows = [...done].reverse().map((t) => {
        const [vt, vc] = vd(t);
        return `<div class="alert" style="--a:${vc}"><b>${esc(t.nombre)}</b> · <span style="color:${vc}">${esc(vt)}</span><br><span class="small muted">${esc(when(t.inicio))} · ${esc(stats(t))}</span></div>`;
      });
      out.push(this.card("vh", `<h3>${icon("mdi:history")}Pruebas hechas</h3>${rows.join("")}<button class="btn" data-ebus="clear" style="margin-top:8px">Borrar historial</button>`, { c: C.violet }));
    }
    return out;
  }
  /** Avisos que saltan ahora y que se han elegido en Configuración (el resto no se enseñan). */
  _boilerAlerts(b) {
    const on = this._calAvLoad();
    return this._boilerChecks(b).filter((c) => c.lvl && on.includes(BOILER_ALERTS.find((a) => a[1] === c.name)?.[0]));
  }
  _boilerChecks(b) {
    const out = [];
    const add = (name, lvl, text, e) => out.push({ name, lvl, text, e });
    const n = (k) => this._bn(b[k]);
    const fc = (v) => (/^\d+$/.test(String(v).trim()) ? "F." + String(v).trim() : String(v));
    // active faults
    const faults = ["currenterrorerror", "currenterrorerror1", "currenterrorerror2", "currenterrorerror3", "currenterrorerror4"]
      .filter((k) => this._bsLive(b[k]) !== undefined && !["0", "0.0", "-", "no error", "none", "ok"].includes(String(this._bsLive(b[k])).toLowerCase()));
    if (faults.length) add("Averías", 2, `Avería activa en la caldera: ${faults.map((k) => fc(this._bsLive(b[k]))).join(", ")}. Mira el manual de tu caldera y, si no se quita al rearmar, avisa al servicio técnico.`, b[faults[0]]);
    else if (b.currenterrorerror) add("Averías", 0, "Sin averías activas", b.currenterrorerror);
    // water pressure
    const pk = b.waterpressurepress || b.waterpressure, p = this._bn(pk);
    if (p !== null) {
      const L = BOILER_LIMITS;
      if (p < L.pMin) add("Presión", 2, `Presión del circuito muy baja (${fmt(p, 2)} bar): la caldera puede bloquearse. Rellena el circuito hasta 1–1,5 bar en frío.`, pk);
      else if (p >= L.pMax) add("Presión", 2, `Presión del circuito muy alta (${fmt(p, 2)} bar): está cerca del disparo de la válvula de seguridad (3 bar). Purga un radiador y revisa el vaso de expansión y la llave de llenado.`, pk);
      else if (p < L.pLow) add("Presión", 1, `Presión del circuito baja (${fmt(p, 2)} bar). Lo normal en frío es 1–1,5 bar.`, pk);
      else if (p >= L.pHigh) add("Presión", 1, `Presión del circuito alta (${fmt(p, 2)} bar). Si sube sola, revisa la llave de llenado y el vaso de expansión.`, pk);
      else add("Presión", 0, `${fmt(p, 2)} bar`, pk);
    }
    // flow temperature
    const flow = n("status01temp"), ret = n("status01temp1");
    if (flow !== null) {
      if (flow >= BOILER_LIMITS.tMax) add("Temperatura de ida", 2, `Temperatura de ida de ${fmt(flow, 1)} °C: riesgo de sobrecalentamiento. Comprueba la bomba y que haya radiadores abiertos.`, b.status01temp);
      else if (flow >= BOILER_LIMITS.tHigh) add("Temperatura de ida", 1, `Temperatura de ida alta (${fmt(flow, 1)} °C).`, b.status01temp);
      else add("Temperatura de ida", 0, `${fmt(flow, 1)} °C`, b.status01temp);
    }
    const burning = b.flame ? this._boilerOn(b.flame) : null;
    if (burning && flow !== null && ret !== null) {
      const dt = flow - ret;
      if (dt >= BOILER_LIMITS.dtHigh) add("Salto ida–retorno", 1, `Con el quemador encendido la ida está ${fmt(dt, 1)} °C por encima del retorno: circula poca agua (bomba, filtro, aire o válvulas cerradas).`, b.status01temp1);
      else add("Salto ida–retorno", 0, `${fmt(dt, 1)} °C`, b.status01temp1);
    }
    // state reported by the boiler
    const st = n("statenumber");
    if (st !== null && BOILER_STATE_WARN[st]) add("Estado", 1, `La caldera indica S.${st}: ${BOILER_STATE_WARN[st]}.`, b.statenumber);
    // lock-outs and failed ignitions in the last 24 h
    const grew = (k) => (b[k] ? this._boilerDelta(b[k]) : null);
    const locks = (grew("deactivationsifc") || 0) + (grew("deactivationstemplimiter") || 0);
    if (locks > 0) add("Bloqueos", 2, `La caldera se ha bloqueado ${locks} ${locks === 1 ? "vez" : "veces"} en las últimas 24 h (${grew("deactivationstemplimiter") ? "limitador de temperatura" : "control de llama"}). Que la revise el servicio técnico.`, b.deactivationsifc || b.deactivationstemplimiter);
    else if (grew("deactivationsifc") !== null || grew("deactivationstemplimiter") !== null) add("Bloqueos", 0, "Ninguno en 24 h", b.deactivationsifc || b.deactivationstemplimiter);
    const f1 = grew("counterstartattempts1"), f2 = grew("counterstartattempts2");
    if (f2 > 0) add("Encendido", 2, `El quemador ha fallado ${f2} ${f2 === 1 ? "vez" : "veces"} también al segundo intento de encendido en las últimas 24 h: el siguiente paso es el bloqueo. Revisa el gas y que revisen electrodos y sifón.`, b.counterstartattempts2);
    else if (f1 > 0) add("Encendido", 1, `${f1} ${f1 === 1 ? "encendido fallido" : "encendidos fallidos"} al primer intento en las últimas 24 h. Si se repite, conviene revisar electrodos y presión de gas.`, b.counterstartattempts1);
    else if (f1 !== null || f2 !== null) add("Encendido", 0, "Sin fallos en 24 h", b.counterstartattempts1 || b.counterstartattempts2);
    // short cycling
    const cyc = this._boiler ? this._boilerCycles(this._boiler.hist[b.flame || b.gasvalve]) : null;
    if (cyc) {
      if (cyc.done >= 4 && cyc.med < BOILER_LIMITS.burnMin) add("Ciclo de quemado", 1, `Ciclos cortos: ${cyc.n} encendidos en 24 h con quemados de ${fmtMin(cyc.med)} de mediana. La caldera enciende y apaga demasiado: baja la potencia máxima de calefacción o la temperatura de ida.`, b.flame || b.gasvalve);
      else if (cyc.perHour > BOILER_LIMITS.startsHour) add("Ciclo de quemado", 1, `Hasta ${cyc.perHour} encendidos en una hora: la caldera cicla demasiado.`, b.flame || b.gasvalve);
      else add("Ciclo de quemado", 0, cyc.n ? `${cyc.n} encendidos en 24 h` : "Sin encendidos en 24 h", b.flame || b.gasvalve);
    }
    const hh = n("hchours"), hs = n("hcstarts");
    if (hh > 0 && hs > 0 && (hh * 60) / hs < BOILER_LIMITS.burnMin) add("Media histórica", 1, `De media, cada arranque en calefacción dura solo ${fmtMin((hh * 60) / hs)}: la caldera ha trabajado a ciclos cortos.`, b.hcstarts);
    // link with the boiler
    if (b.globalsignal) {
      const sg = this.st(b.globalsignal), ss = String(sg?.state ?? "");
      const lc = Date.parse(sg?.last_changed);
      const since = Number.isFinite(lc) ? Date.now() - lc : 0;
      if (ss === "on") add("Conexión eBUS", 0, "Con señal", b.globalsignal);
      else if ((ss === "off" || ss === "unavailable") && since > BOILER_SIGNAL_GRACE) add("Conexión eBUS", 1, `Sin señal del bus desde hace ${fmtMin(since / 60000)}: ebusd no lee la caldera y los datos de esta pestaña pueden estar congelados.`, b.globalsignal);
      else if (ss === "off" || ss === "unavailable") add("Conexión eBUS", 0, "Corte breve", b.globalsignal);
    }
    return out;
  }
  v_caldera() {
    const b = this.cfg.caldera || {};
    const col = C.orange;
    const head = this.title("t", "Caldera", "eBUS en directo · ciclo de quemado y seguridad", "mdi:water-boiler", col);
    if (!Object.keys(b).length)
      return [{ cards: [head, this.empty("e", "Conecta la caldera por eBUS con ebusd (complemento eBUSd y la integración MQTT) y esta pestaña se rellena sola con las entidades del circuito «bai»: temperaturas, presión, llama, modulación, contadores y la comprobación del ciclo de quemado.")] }];
    this._boilerLoad(b);
    const n = (k) => this._bn(b[k]);
    const has = (k) => b[k] && this._boilerKnown(b[k]);
    const on = (k) => this._boilerOn(b[k]);
    const cards = [head];

    // --- avisos: solo los elegidos en Configuración; si no salta ninguno, no se enseña nada
    const en = this._calAvLoad();
    const A = (id) => en.includes(id);
    const alerts = this._boilerAlerts(b).sort((x, y) => y.lvl - x.lvl);
    const stale = this._boilerStale(b);
    const showStale = A("conexion") && stale > 120000;
    if (alerts.length || showStale) {
      const worst = alerts.some((c) => c.lvl === 2) ? 2 : 1;
      const vc = worst === 2 ? C.red : C.amber;
      const vt = worst === 2 ? "PELIGRO · revisa la caldera" : alerts.length === 1 ? "1 aviso" : alerts.length ? `${alerts.length} avisos` : "Lecturas sin refrescar";
      cards.push(this.card("v", `<h3 style="color:${vc}"${worst === 2 ? ' class="pulse"' : ""}>${icon(worst === 2 ? "mdi:alert-octagon" : "mdi:alert")}${vt}</h3>
      ${alerts.map((c) => `<div class="alert" style="--a:${c.lvl === 2 ? C.red : C.amber}"${c.e ? ` data-more="${esc(c.e)}"` : ""}><b>${c.lvl === 2 ? "Peligro" : "Aviso"} · ${esc(c.name)}</b><br>${esc(c.text)}</div>`).join("")}
      ${showStale ? `<div class="small muted">Sin lectura nueva de algunos datos desde hace ${fmtMin(stale / 60000)}: se muestran los últimos valores.</div>` : ""}`, { c: vc }));
    }

    // --- now
    const st = n("statenumber");
    const burning = b.flame ? on("flame") : null;
    const dot = (state, text, c = C.green) => `<span class="dot" style="--a:${state ? c : "#33455f"}"></span>${text}`;
    const rows = [];
    if (st !== null) rows.push(["Estado", `<b>S.${st}</b> · ${esc(BOILER_STATES[st] || "estado sin descripción")}${[4, 14, 24].includes(st) && burning === false ? ` <span class="muted small">(pendiente de refrescar)</span>` : ""}`, b.statenumber]);
    if (has("flame")) rows.push(["Llama", dot(burning, burning ? "Encendida" : "Apagada", C.orange), b.flame]);
    if (has("gasvalve")) rows.push(["Válvula de gas", dot(on("gasvalve"), on("gasvalve") ? "Abierta" : "Cerrada", C.amber), b.gasvalve]);
    const pumpKey = has("status01pumpstate") ? "status01pumpstate" : has("cirpump") ? "cirpump" : null;
    if (pumpKey) rows.push(["Bomba", dot(on(pumpKey), (on(pumpKey) ? "En marcha" : "Parada") + (n("wppwmpower") !== null ? ` · ${fmt(n("wppwmpower"), 0)} %` : ""), C.cyan), b[pumpKey]]);
    if (n("positionvalveset") !== null) {
      const v = n("positionvalveset");
      rows.push(["Válvula de tres vías", v <= 5 ? "Calefacción" : v >= 95 ? "Agua caliente" : `${fmt(v, 0)} %`, b.positionvalveset]);
    }
    if (has("setmodedisablehc")) {
      const off = n("setmodedisablehc") === 1;
      rows.push(["Demanda de calefacción", off ? `<span class="muted">Sin demanda del regulador</span>` : `Pide ${fmt(n("setmodeflowtempdesired"), 0)} °C de ida`, b.setmodedisablehc]);
    }
    if (n("setmodehwctempdesired") !== null) rows.push(["Agua caliente", `${has("setmodedisablehwctapping") && n("setmodedisablehwctapping") === 1 ? "Bloqueada" : "Disponible"} · consigna ${fmt(n("setmodehwctempdesired"), 0)} °C`, b.setmodehwctempdesired]);
    if (n("partloadhckw") !== null) rows.push(["Potencia máxima en calefacción", `${fmt(n("partloadhckw"), 0)} kW`, b.partloadhckw]);
    if (rows.length) cards.push(this.card("now", `<h3>${icon("mdi:fire-circle")}Ahora</h3><table>${rows.map(([l, v, e]) => `<tr data-more="${esc(e)}" style="cursor:pointer"><td class="muted">${esc(l)}</td><td class="r" style="white-space:normal">${v}</td></tr>`).join("")}</table>`, { c: burning ? C.orange : col }));

    // --- gauges
    const g = (k, key, value, min, max, c, label, unit) => cards.push(this.card(k, gauge(value, min, max, c, label, unit, 140), { c, w: 6, click: b[key] }));
    const L = BOILER_LIMITS;
    const flow = n("status01temp"), ret = n("status01temp1"), set = n("flowtempdesired") ?? n("setmodeflowtempdesired");
    if (flow !== null) g("gi", "status01temp", flow, 0, 90, A("ida") && flow >= L.tMax ? C.red : A("ida") && flow >= L.tHigh ? C.amber : C.orange, set ? `Ida · consigna ${fmt(set, 0)} °C` : "Ida", "°C");
    if (ret !== null) g("gr", "status01temp1", ret, 0, 90, C.amber, flow !== null ? `Retorno · salto ${fmt(flow - ret, 1)} °C` : "Retorno", "°C");
    const pk = b.waterpressurepress ? "waterpressurepress" : "waterpressure", p = n(pk);
    if (p !== null) g("gp", pk, p, 0, 4, A("presion") && (p < L.pMin || p >= L.pMax) ? C.red : A("presion") && (p < L.pLow || p >= L.pHigh) ? C.amber : C.cyan, `Presión · ${fmt(p, 2)} bar`, "bar");
    if (n("modulationdesired") !== null) g("gm", "modulationdesired", burning === false ? 0 : n("modulationdesired"), 0, 100, C.pink, burning === false ? "Modulación · apagado" : "Modulación", "%");
    if (n("fanspeed") !== null) g("gf", "fanspeed", n("fanspeed"), 0, Math.max(6000, n("targetfanspeed") || 0), C.blue, n("fanspeed") > 0 && n("targetfanspeed") ? `Ventilador · objetivo ${fmt(n("targetfanspeed"), 0)}` : "Ventilador", "rpm");
    if (n("status01temp3") !== null) g("ga", "status01temp3", n("status01temp3"), 0, 70, C.violet, n("setmodehwctempdesired") !== null ? `ACS · consigna ${fmt(n("setmodehwctempdesired"), 0)} °C` : "Agua caliente", "°C");
    if (n("hwcwaterflow") !== null) cards.push(this.kpi("kq", b.hwcwaterflow, `${fmt(n("hwcwaterflow"), 1)} l/min`, n("hwcwaterflow") > 0 ? "Caudal de agua caliente · grifo abierto" : "Caudal de agua caliente", "mdi:water-pump", C.violet, 6));
    if (n("ionisationvoltagelevel") !== null) cards.push(this.kpi("ki", b.ionisationvoltagelevel, fmt(n("ionisationvoltagelevel"), 1), "Señal de ionización (llama)", "mdi:flash-triangle", C.orange, 6));

    // --- burn cycle
    const cyc = this._boiler ? this._boilerCycles(this._boiler.hist[b.flame || b.gasvalve]) : null;
    const burn = [this.title("tc", "Ciclo de quemado", "Últimas 24 h según la llama que lee ebusd", "mdi:fire", C.orange)];
    const k = (key, ent, value, label, ic, c = C.orange, w = 6) => burn.push(this.kpi(key, ent || null, value, label, ic, c, w));
    const flameE = b.flame || b.gasvalve;
    if (cyc) {
      k("c1", flameE, String(cyc.n), "Encendidos en 24 h", "mdi:fire");
      k("c2", flameE, fmtMin(cyc.onMin), "Tiempo con llama en 24 h", "mdi:timer-outline");
      k("c3", flameE, cyc.avg === null ? "—" : fmtMin(cyc.avg), cyc.min === null ? "Duración media de cada quemado" : `Duración media · el más corto ${fmtMin(cyc.min)}`, "mdi:timer-sand", A("ciclo") && cyc.done >= 4 && cyc.med < L.burnMin ? C.amber : C.orange);
      k("c4", flameE, String(cyc.perHour), "Máximo de encendidos en una hora", "mdi:repeat", A("ciclo") && cyc.perHour > L.startsHour ? C.amber : C.orange);
    } else if (flameE) burn.push(this.empty("c0", this._boiler ? "Todavía no hay historial de la llama." : "Leyendo el historial de la llama…"));
    const hh = n("hchours"), hs = n("hcstarts");
    if (hh > 0 && hs > 0) k("c5", b.hcstarts, fmtMin((hh * 60) / hs), "Media histórica por arranque en calefacción", "mdi:chart-timeline", A("media") && (hh * 60) / hs < L.burnMin ? C.amber : C.green);
    if (n("averageignitiontime") !== null) k("c6", b.averageignitiontime, `${fmt(n("averageignitiontime"), 1)} s`, "Tiempo medio de encendido", "mdi:flash");
    if (n("counterstartattempts1") !== null || n("counterstartattempts2") !== null) {
      const d = (this._boilerDelta(b.counterstartattempts1) || 0) + (this._boilerDelta(b.counterstartattempts2) || 0);
      k("c7", b.counterstartattempts1 || b.counterstartattempts2, `${fmt(n("counterstartattempts1"), 0)} · ${fmt(n("counterstartattempts2"), 0)}`, `Encendidos fallidos al 1.er y al 2.º intento${d ? ` · +${d} en 24 h` : ""}`, "mdi:fire-off", A("encendido") && d ? C.amber : C.green);
    }
    if (n("deactivationsifc") !== null || n("deactivationstemplimiter") !== null) {
      const tot = (n("deactivationsifc") || 0) + (n("deactivationstemplimiter") || 0);
      k("c8", b.deactivationsifc || b.deactivationstemplimiter, `${fmt(n("deactivationsifc"), 0)} · ${fmt(n("deactivationstemplimiter"), 0)}`, "Bloqueos del control de llama y del limitador de temperatura", "mdi:lock-alert", A("bloqueos") && tot ? C.amber : C.green);
    }

    // --- counters
    const cnt = [this.title("tn", "Contadores", "Horas y arranques desde que se instaló", "mdi:counter", C.gold)];
    const c = (key, ek, value, label, ic) => n(ek) !== null && cnt.push(this.kpi(key, b[ek], value, label, ic, C.gold, 6));
    c("n1", "hchours", `${fmt(n("hchours"), 0)} h`, "Quemador en calefacción", "mdi:radiator");
    c("n2", "hwchours", `${fmt(n("hwchours"), 0)} h`, "Quemador en agua caliente", "mdi:water-boiler");
    c("n3", "hcstarts", fmt(n("hcstarts"), 0), "Arranques en calefacción", "mdi:fire");
    c("n4", "hwcstarts", fmt(n("hwcstarts"), 0), "Arranques en agua caliente", "mdi:fire");
    c("n5", "pumphours", `${fmt(n("pumphours"), 0)} h`, "Horas de bomba", "mdi:pump");
    c("n6", "hcpumpstarts", fmt(n("hcpumpstarts"), 0), "Arranques de la bomba", "mdi:pump");
    c("n7", "fanhours", `${fmt(n("fanhours"), 0)} h`, "Horas de ventilador", "mdi:fan");
    c("n8", "prenergycounthc1", fmt(n("prenergycounthc1"), 0), "Contador interno de energía en calefacción", "mdi:lightning-bolt");
    c("n9", "prenergycounthwc1", fmt(n("prenergycounthwc1"), 0), "Contador interno de energía en agua caliente", "mdi:lightning-bolt");

    // --- charts
    const charts = [];
    const temps = [
      b.status01temp && { name: "Ida", entity: b.status01temp, color: C.orange },
      b.status01temp1 && { name: "Retorno", entity: b.status01temp1, color: C.amber },
      b.status01temp3 && { name: "Agua caliente", entity: b.status01temp3, color: C.violet },
      (b.flowtempdesired || b.setmodeflowtempdesired) && { name: "Consigna de ida", entity: b.flowtempdesired || b.setmodeflowtempdesired, color: C.cyan, step: true },
    ].filter(Boolean);
    if (temps.length) charts.push(this.chartCard("ht", "Temperaturas 24 h (°C)", C.orange, { kind: "history", hours: 24, unit: "°C", bucket: 2, series: temps }));
    const fire = [
      flameE && { name: "Llama", entity: flameE, color: C.orange, type: "area", step: true, onoff: 100 },
      b.modulationdesired && { name: "Modulación", entity: b.modulationdesired, color: C.pink, step: true },
    ].filter(Boolean);
    if (fire.length) charts.push(this.chartCard("hf", "Quemador 24 h (%)", C.orange, { kind: "history", hours: 24, unit: "%", bucket: 1, min: 0, max: 100, series: fire }));
    if (b[pk]) charts.push(this.chartCard("hp", "Presión del circuito 7 días (bar)", C.cyan, { kind: "history", hours: 168, unit: "bar", bucket: 30, series: [{ name: "Presión", entity: b[pk], color: C.cyan }] }));
    if (b.fanspeed) charts.push(this.chartCard("hv", "Ventilador 24 h (rpm)", C.blue, { kind: "history", hours: 24, unit: "rpm", bucket: 2, series: [{ name: "Ventilador", entity: b.fanspeed, color: C.blue, step: true }] }));

    const sections = [{ cards }];
    const conv = this._ebusCards(b);
    if (conv.length) sections.push({ cards: conv });
    if (burn.length > 1) sections.push({ cards: burn });
    if (cnt.length > 1) sections.push({ cards: cnt });
    if (charts.length) sections.push({ cls: "w2", cards: charts });
    return sections;
  }

  // ---------------------------------------------------------------- 9b luz (Factusol)
  v_luz() {
    const f = this.cfg.luz || {};
    if (!Object.keys(f).length)
      return [{ cards: [this.title("t", "Luz", "Factura 2.0TD con Factusol", "mdi:flash", C.amber), this.empty("e", "Instala Factusol desde HACS (manu8613/Factusol) y esta pestaña se rellena sola, con la factura, la hucha, la calibración y la importación de facturas y CSV de la distribuidora.")] }];
    const N = (k) => this.n(f[k]);
    const at = (k) => this.st(f[k])?.attributes || {};
    const bill = at("factura_estimada");
    const cards = [this.title("t", "Luz", "Factura 2.0TD · neteo horario, excedentes y hucha (Factusol)", "mdi:flash", C.amber)];
    const alert = at("alerta_precios");
    if (f.alerta_precios && N("alerta_precios") > 0 && alert.hay_cambios) {
      const pct = (c) => (isNum(c.variacion_pct) ? `${c.variacion_pct > 0 ? "+" : ""}${fmt(c.variacion_pct, 2)} %` : "");
      const lines = (alert.cambios || []).map((c) => `<tr><td>${esc(c.nombre)}</td><td class="r">${fmt(c.antes, 6)} → <b>${fmt(c.despues, 6)}</b> ${esc(c.unidad)}</td><td class="r" style="color:${c.despues > c.antes ? C.red : C.green}">${pct(c)}</td></tr>`).join("");
      cards.push(this.card("pa", `<h3 style="color:${C.red}">${icon("mdi:alert-decagram")}Cambio de precios en tu última factura</h3><div class="small muted" style="margin-bottom:6px">Factura del ${fmtDate(alert.factura_inicio)}${alert.factura_fin ? ` al ${fmtDate(alert.factura_fin)}` : ""}, comparada con la anterior.</div><table>${lines}</table>`, { c: C.red, w: 12, click: f.alerta_precios }));
    }
    const per = this.s(f.periodo_actual);
    const perName = { punta: "Punta", llano: "Llano", valle: "Valle" }[per] || "—";
    const perCol = { punta: C.red, llano: C.amber, valle: C.green }[per] || C.muted;
    const k = (key, ent, value, label, ic, c, w = 6) => ent && cards.push(this.kpi(key, ent, value, label, ic, c, w));
    if (f.saldo_hucha_proyectado) {
      const proj = N("saldo_hucha_proyectado"), billed = N("saldo_hucha_facturado");
      const delta = isNum(proj) && isNum(billed) ? proj - billed : null;
      const trend = delta === null || Math.abs(delta) < 0.005 ? "" : `<div class="small" style="color:${delta > 0 ? C.green : C.amber}">${delta > 0 ? "▲ +" : "▼ −"}${eur(Math.abs(delta))} este ciclo</div>`;
      cards.push(this.card("hu", `<div class="kpi" style="align-items:center"><div class="ic">${icon("mdi:piggy-bank")}</div><div style="flex:1"><div class="l">Hucha restante</div><div class="big" style="--c:${C.pink};font-size:30px">${eur(proj)}</div><div class="small muted">Facturada hasta ahora: ${eur(billed)}</div>${trend}</div></div>`, { c: C.pink, w: 12, click: f.saldo_hucha_proyectado }));
    }
    k("pe", f.periodo_actual, perName, "Periodo ahora", "mdi:clock-time-four", perCol);
    k("pr", f.precio_energia, `${fmt(N("precio_energia"), 5)} €/kWh`, "Precio de la energía", "mdi:cash", C.amber);
    k("ps", f.precio_excedentes, `${fmt(N("precio_excedentes"), 5)} €/kWh`, "Precio de excedentes", "mdi:cash-plus", C.lime);
    k("fe", f.factura_estimada, eur(N("factura_estimada")), "Factura del ciclo (bruto)", "mdi:receipt-text", C.amber);
    k("fp", f.factura_a_pagar, eur(N("factura_a_pagar")), "A pagar (tras la hucha)", "mdi:cash-check", C.green);
    k("cr", f.coste_real, eur(N("coste_real")), "Coste real del ciclo", "mdi:cash-multiple", C.gold);
    k("ct", f.consumo_total, kwh(N("consumo_total")), "Consumo neto del ciclo", "mdi:home-lightning-bolt", C.cyan);
    k("ex", f.excedentes, kwh(N("excedentes")), "Excedentes del ciclo", "mdi:solar-power-variant", C.lime);
    const dec = (v) => (isNum(v) ? v : 0);
    const kw = bill.kwh || {}, en = bill.energia || {};
    const rows = [];
    const row = (label, calc, val, neg = false) => rows.push(`<tr><td>${esc(label)}</td><td class="small muted">${calc}</td><td class="r">${neg ? "−" : ""}${eur(Math.abs(dec(val)))}</td></tr>`);
    if (isNum(bill.potencia)) {
      row("Potencia contratada", `${fmt(bill.dias, 0)} días`, bill.potencia);
      for (const p of ["punta", "llano", "valle"]) row(`Energía ${p}`, kwh(kw[p], 2), en[p]);
      row("Compensación de excedentes", kwh(bill.excedente_kwh, 2), bill.compensacion, true);
      if (dec(bill.bono_social)) row("Bono social", "", bill.bono_social);
      row("Impuesto eléctrico", "", bill.impuesto_electrico);
      row("Alquiler y otros servicios", "", bill.servicios);
      row("IVA", "", bill.iva);
    }
    const hucha = `<div class="small muted" style="margin-top:8px">Hucha: ${eur(bill.saldo_hucha_inicial)} al empezar → aplicada ${eur(bill.hucha_aplicada)} · ingreso ${eur(bill.hucha_ingreso)} → <b style="color:${C.pink}">${eur(N("saldo_hucha_proyectado"))}</b> al cierre (facturada: ${eur(N("saldo_hucha_facturado"))}).</div>`;
    const cyc = isNum(bill.horas_oficiales) ? `<div class="small muted" style="margin-bottom:6px">${fmtDate(bill.ciclo_inicio)} – ${fmtDate(bill.ciclo_fin)} · horas con dato oficial ${bill.horas_oficiales ?? 0}, con pinza ${bill.horas_propias ?? 0}, sin dato ${bill.horas_sin_datos ?? 0}</div>` : "";
    const billCard = rows.length
      ? this.card("fb", `<h3>${icon("mdi:receipt-text-clock")}Factura del ciclo en curso</h3>${cyc}<table><tr><th>Concepto</th><th>Cálculo</th><th class="r">Importe</th></tr>${rows.join("")}<tr class="tot"><td>TOTAL</td><td></td><td class="r">${eur(bill.total_bruto)}</td></tr></table>${hucha}`, { c: C.amber })
      : this.card("fb", `<div class="loading">Calculando…</div>`, { c: C.amber });
    const prev = [];
    if (f.factura_anterior) prev.push(`Factura anterior: <b>${eur(N("factura_anterior"))}</b>`);
    if (f.coste_real_anterior) prev.push(`coste real <b>${eur(N("coste_real_anterior"))}</b>`);
    if (f.coste_real_ano) prev.push(`coste real del año <b>${eur(N("coste_real_ano"))}</b>`);
    const meses = at("historial_facturas").meses || [];
    const maxB = Math.max(1, ...meses.map((m) => Math.abs(dec(m.total_bruto))));
    const hist = meses.slice(-12).reverse().map((m) => `<tr><td>${fmtDate(m.ciclo)} ${m.real ? "" : `<span class="small muted" title="Estimada">∿</span>`}${m.cerrado ? "" : `<span class="small muted"> en curso</span>`}</td><td class="r">${kwh(m.consumo_kwh, 0)}</td><td class="r">${kwh(m.excedente_kwh, 0)}</td><td class="r" style="color:${C.amber}"><b>${eur(m.total_bruto)}</b><div style="height:3px;margin-top:2px;border-radius:2px;background:${C.amber};width:${Math.round((Math.abs(dec(m.total_bruto)) / maxB) * 100)}%"></div></td><td class="r">${eur(m.total_a_pagar)}</td><td class="r" style="color:${C.gold}">${eur(m.coste_real)}</td><td class="r" style="color:${C.pink}">${eur(m.saldo_hucha)}</td></tr>`).join("");
    const histCard = this.card("fh", `<h3>${icon("mdi:history")}Historial de facturas</h3>${prev.length ? `<div class="small muted" style="margin-bottom:6px">${prev.join(" · ")}</div>` : ""}${hist ? `<table><tr><th>Ciclo</th><th class="r">Consumo</th><th class="r">Excedente</th><th class="r">Bruto</th><th class="r">A pagar</th><th class="r">Coste real</th><th class="r">Hucha</th></tr>${hist}</table><div class="small muted" style="margin-top:6px">∿ estimada con el libro de horas · sin marca = factura registrada</div>` : `<div class="empty">Aún no hay ciclos. Importa un CSV de la distribuidora o registra una factura.</div>`}`, { c: C.amber });
    // precios que cobra cada factura
    const facs = at("historial_precios").facturas || [];
    const PCOLS = [["precio_potencia_punta", "Pot. punta"], ["precio_potencia_valle", "Pot. valle"], ["precio_punta", "Punta"], ["precio_llano", "Llano"], ["precio_valle", "Valle"], ["precio_excedentes", "Excedentes"]];
    const priceRows = facs.slice(-12).reverse().map((fa) => {
      const ch = Object.fromEntries((fa.cambios || []).map((c) => [c.campo, c]));
      const cells = PCOLS.map(([key]) => {
        const v = (fa.precios || {})[key];
        if (!isNum(v)) return `<td class="r muted">—</td>`;
        const c = ch[key];
        if (!c) return `<td class="r">${fmt(v, 6)}</td>`;
        return `<td class="r" style="color:${c.despues > c.antes ? C.red : C.green}" title="Antes ${fmt(c.antes, 6)} ${esc(c.unidad)}"><b>${c.despues > c.antes ? "▲" : "▼"} ${fmt(v, 6)}</b></td>`;
      }).join("");
      const extra = (fa.cambios || []).filter((c) => !PCOLS.some(([key]) => key === c.campo)).map((c) => `${esc(c.nombre)}: ${fmt(c.antes, 4)} → ${fmt(c.despues, 4)} ${esc(c.unidad)}`);
      return `<tr><td>${fmtDate(fa.inicio)}${fa.fin ? ` – ${fmtDate(fa.fin)}` : ""}${extra.length ? `<div class="small" style="color:${C.red}">${extra.join(" · ")}</div>` : ""}</td>${cells}</tr>`;
    }).join("");
    const priceCard = this.card("fpr", `<h3>${icon("mdi:chart-timeline-variant")}Precios en las facturas</h3>${priceRows ? `<div class="small muted" style="margin-bottom:6px">€/kW día en potencia y €/kWh en energía. ▲ sube · ▼ baja respecto a la factura anterior (pasa el ratón por encima para ver el precio anterior).</div><table><tr><th>Periodo</th>${PCOLS.map(([, l]) => `<th class="r">${l}</th>`).join("")}</tr>${priceRows}</table>` : `<div class="empty">Aún no hay precios guardados. Importa el PDF de cada factura (también las anteriores) para empezar el histórico.</div>`}`, { c: C.amber, click: f.historial_precios });
    // calibración
    const dImp = N("desfase_importacion"), dExp = N("desfase_exportacion");
    const ult = this.s(f.ultimo_dato_oficial);
    const num = (key, d) => (f[key] ? fmt(N(key), d) : "—");
    const calState = this.card("fc", `<h3>${icon("mdi:tune-vertical")}Calibración de la pinza</h3>
      <table><tr><th></th><th class="r">Desfase con la distribuidora</th><th class="r">Factor</th><th class="r">Desfase Wh/h</th></tr>
      <tr><td>Importación</td><td class="r">${isNum(dImp) ? fmt(dImp, 2) + " %" : "—"}</td><td class="r">${num("factor_importacion", 4)}</td><td class="r">${num("desfase_importacion_wh", 2)}</td></tr>
      <tr><td>Exportación</td><td class="r">${isNum(dExp) ? fmt(dExp, 2) + " %" : "—"}</td><td class="r">${num("factor_exportacion", 4)}</td><td class="r">${num("desfase_exportacion_wh", 2)}</td></tr></table>
      <div class="small muted" style="margin-top:6px">Último dato oficial: ${ult && ult !== "unknown" ? fmtDate(ult, true) : "ninguno todavía"}. Las horas con dato oficial se facturan con ese dato; el factor y el desfase solo corrigen las horas aún sin dato.</div>`, { c: C.cyan });
    const inp = (name, label, type = "number", extra = "") => `<label class="fld"><span>${esc(label)}</span><input data-luzf="${name}" type="${type}" ${type === "number" ? 'inputmode="decimal" step="0.01"' : ""} ${extra}></label>`;
    const pdfCard = this.card("fp2", `<h3>${icon("mdi:file-pdf-box")}Importar factura en PDF</h3>
      <div class="small muted" style="margin-bottom:8px">Sube la factura de luz en PDF (puedes elegir varias): se leen las fechas del periodo, los kWh por tramo, excedentes, hucha y total, y el ciclo pasa a durar los días que cobró la factura. Si los precios han cambiado, se actualiza la tarifa. El PDF no se guarda en ningún sitio y se quita del selector al terminar.</div>
      <input data-luzpdfs type="file" accept=".pdf,application/pdf" multiple style="width:100%;margin-bottom:8px">
      <button class="btn full" style="--c:${C.amber}" data-luz="pdf">${icon("mdi:file-upload-outline")}Importar factura(s)</button>`, { c: C.amber });
    const csvCard = this.card("fi", `<h3>${icon("mdi:file-delimited-outline")}Importar CSV de la distribuidora</h3>
      <div class="small muted" style="margin-bottom:8px">Descarga el CSV de curvas horarias (periodo o facturado) desde tu área de cliente de la distribuidora y súbelo aquí; puedes elegir varios. Después calcula la calibración.</div>
      <input data-luzfiles type="file" accept=".csv,.txt,text/csv" multiple style="width:100%;margin-bottom:8px">
      <button class="btn full" style="--c:${C.cyan}" data-luz="import">${icon("mdi:upload")}Importar CSV</button>`, { c: C.cyan });
    const calCard = this.card("fk", `<h3>${icon("mdi:scale-balance")}Ajuste y calibración</h3>
      <div class="fldrow">${inp("cal_desde", "Desde (opcional)", "date")}${inp("cal_hasta", "Hasta (opcional)", "date")}
      <label class="fld"><span>Modo</span><select data-luzf="cal_modo"><option value="factor">Solo factor</option><option value="factor_y_desfase">Factor y desfase</option></select></label></div>
      <div class="fldrow"><button class="btn" style="--c:${C.cyan}" data-luz="report">${icon("mdi:chart-bell-curve-cumulative")}Calcular informe</button>
      <button class="btn" style="--c:${C.green}" data-luz="apply">${icon("mdi:check-circle-outline")}Aplicar calibración</button></div>
      <div class="fldrow" style="margin-top:10px">${inp("rb_desde", "Reconstruir historial desde", "date")}<button class="btn" style="--c:${C.violet}" data-luz="rebuild">${icon("mdi:database-refresh")}Reconstruir</button></div>`, { c: C.green });
    const billForm = this.card("fr", `<h3>${icon("mdi:receipt-text-plus")}Registrar factura de luz</h3>
      <div class="small muted" style="margin-bottom:8px">Pasa los datos de la factura real para fijar el ciclo y la hucha. Solo la fecha de fin es obligatoria; lo que dejes vacío se calcula.</div>
      <div class="fldrow">${inp("b_fecha_inicio", "Primer día (opcional)", "date")}${inp("b_fecha_fin", "Último día del periodo", "date")}${inp("b_total_bruto", "Total (€)")}${inp("b_hucha_aplicada", "Hucha aplicada (€)")}${inp("b_total_a_pagar", "A pagar (€)")}${inp("b_hucha_ingreso", "Ingreso a la hucha (€)")}${inp("b_saldo_hucha_final", "Saldo hucha final (€)")}${inp("b_consumo_punta", "Consumo punta (kWh)")}${inp("b_consumo_llano", "Consumo llano (kWh)")}${inp("b_consumo_valle", "Consumo valle (kWh)")}${inp("b_excedente_kwh", "Excedente (kWh)")}</div>
      <button class="btn full" style="--c:${C.amber}" data-luz="bill">${icon("mdi:content-save-check")}Registrar factura</button>`, { c: C.amber });
    const o = this._luzOut;
    const outCard = this.card("fo", o ? `<h3>${icon(o.ok ? "mdi:check-circle" : "mdi:alert-circle")}${esc(o.title)}</h3>${o.html}` : `<div class="empty">${icon("mdi:information-outline")} Aquí verás el resultado de cada acción.</div>`, { c: o ? (o.ok ? C.green : C.red) : C.muted });
    return [{ cards }, { cls: "w2", cards: [billCard, histCard, priceCard] }, { cls: "w2", cards: [calState, pdfCard, csvCard, calCard, billForm, outCard] }];
  }
  async _luzCall(service, data = {}) {
    const r = await this._hass.callWS({ type: "call_service", domain: "factusol", service, service_data: data, return_response: true });
    return r?.response ?? {};
  }
  _luzVal(name) {
    return this.shadowRoot.querySelector(`[data-luzf="${name}"]`)?.value?.trim() || "";
  }
  _luzReport(rep) {
    const fits = ["importacion", "exportacion"].map((k) => {
      const r = rep?.[k];
      if (!r) return "";
      return `<tr><td>${k === "importacion" ? "Importación" : "Exportación"}</td><td class="r">${r.horas ?? "—"}</td><td class="r">${fmt(r.propio_kwh, 0)}</td><td class="r">${fmt(r.oficial_kwh, 0)}</td><td class="r">${fmt(r.desfase_pct, 2)} %</td><td class="r">${fmt(r.factor_minimos_cuadrados ?? r.factor, 4)}</td><td class="r">${fmt(r.desfase_wh_por_hora, 2)}</td><td class="r">${fmt(r.r2, 3)}</td></tr>`;
    }).join("");
    if (!fits) return `<pre class="small" style="white-space:pre-wrap">${esc(JSON.stringify(rep, null, 1).slice(0, 1500))}</pre>`;
    return `<table><tr><th></th><th class="r">Horas</th><th class="r">Pinza kWh</th><th class="r">Oficial kWh</th><th class="r">Desfase</th><th class="r">Factor</th><th class="r">Wh/h</th><th class="r">R²</th></tr>${fits}</table>${rep.aplicada ? `<div class="small" style="color:${C.green};margin-top:6px">✓ Calibración aplicada.</div>` : `<div class="small muted" style="margin-top:6px">Informe sin aplicar: pulsa «Aplicar calibración» para usarlo.</div>`}`;
  }
  async _luzAction(act) {
    if (this._luzBusy) return;
    const done = (title, html, ok = true) => {
      this._luzOut = { title, html, ok };
      this._luzBusy = false;
      this._schedule(true);
    };
    const fail = (title, err) => done(title, `<div class="small" style="color:${C.red}">${esc(err?.message || err?.code || String(err))}</div>`, false);
    const num = (name) => {
      const v = this._luzVal(name).replace(",", ".");
      return v === "" || isNaN(Number(v)) ? null : Number(v);
    };
    this._luzBusy = true;
    this._luzOut = { title: "Trabajando…", html: `<div class="loading">Un momento, esto puede tardar con ficheros grandes.</div>`, ok: true };
    this._schedule(true);
    try {
      if (act === "import") {
        const files = [...(this.shadowRoot.querySelector("[data-luzfiles]")?.files || [])];
        if (!files.length) return done("Importar CSV", `<div class="small">Elige antes uno o varios ficheros CSV.</div>`, false);
        const lines = [];
        for (const file of files) {
          const text = await file.text();
          if (text.length > 8000000) {
            lines.push(`<tr><td>${esc(file.name)}</td><td style="color:${C.red}">Demasiado grande (máx. 8 MB)</td></tr>`);
            continue;
          }
          try {
            const r = await this._luzCall("importar_datos_distribuidora", { contenido: text });
            const detail = Object.entries(r || {}).filter(([, v]) => typeof v !== "object").map(([kk, v]) => `${esc(kk.replace(/_/g, " "))}: ${esc(v)}`).join(" · ");
            lines.push(`<tr><td>${esc(file.name)}</td><td>${detail || "Importado"}</td></tr>`);
          } catch (err) {
            lines.push(`<tr><td>${esc(file.name)}</td><td style="color:${C.red}">${esc(err?.message || err?.code || String(err))}</td></tr>`);
          }
        }
        return done("Importar CSV", `<table>${lines.join("")}</table><div class="small muted" style="margin-top:6px">Ahora puedes calcular la calibración.</div>`);
      }
      if (act === "pdf") {
        const input = this.shadowRoot.querySelector("[data-luzpdfs]");
        const files = [...(input?.files || [])];
        if (!files.length) return done("Importar factura", `<div class="small">Elige antes uno o varios PDF.</div>`, false);
        // por orden de fechas no se puede saber antes de leer: se importan en el orden elegido
        const lines = [];
        for (const file of files) {
          if (file.size > 5000000) {
            lines.push(`<tr><td>${esc(file.name)}</td><td style="color:${C.red}">Demasiado grande (máx. 5 MB)</td></tr>`);
            continue;
          }
          try {
            const buf = new Uint8Array(await file.arrayBuffer());
            let bin = "";
            for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
            const r = await this._luzCall("importar_factura_pdf", { contenido: btoa(bin) });
            const p = r.periodo || {};
            const extra = [];
            if (isNum(r.desviacion_total_bruto)) extra.push(`la estimación difería ${eur(Math.abs(r.desviacion_total_bruto))}`);
            if (r.aviso) extra.push(esc(r.aviso));
            for (const w of r.avisos || []) extra.push(esc(w));
            for (const c of r.cambios_precio || []) extra.push(`<b style="color:${C.red}">⚠ ${esc(c.nombre)}: ${fmt(c.antes, 6)} → ${fmt(c.despues, 6)} ${esc(c.unidad)}${isNum(c.variacion_pct) ? ` (${c.variacion_pct > 0 ? "+" : ""}${fmt(c.variacion_pct, 2)} %)` : ""}</b>`);
            if (r.tarifa_actualizada) extra.push(`tarifa actualizada (${Object.keys(r.tarifa_actualizada).map((kk) => esc(kk.replace(/_/g, " "))).join(", ")})`);
            lines.push(`<tr><td>${esc(file.name.length > 28 ? file.name.slice(0, 25) + "…" : file.name)}</td><td>${fmtDate(p.inicio)} – ${fmtDate(p.fin)} · ${p.dias ?? "—"} días · bruto <b>${eur(p.total_bruto)}</b> · hucha aplicada ${eur(p.hucha_aplicada)} · ingreso ${eur(p.hucha_ingreso)} · saldo ${eur(p.saldo_hucha_final)}${extra.length ? `<div class="small muted">${extra.join(" · ")}</div>` : ""}</td></tr>`);
          } catch (err) {
            lines.push(`<tr><td>${esc(file.name.length > 28 ? file.name.slice(0, 25) + "…" : file.name)}</td><td style="color:${C.red}">${esc(err?.message || err?.code || String(err))}</td></tr>`);
          }
        }
        if (input) input.value = "";
        return done("Facturas importadas", `<table>${lines.join("")}</table><div class="small muted" style="margin-top:6px">Los PDF no se han guardado. Si cambiaron los precios, la integración se recarga unos segundos.</div>`);
      }
      if (act === "report" || act === "apply") {
        if (act === "apply" && !confirm("¿Aplicar la calibración? Cambia el factor y el desfase que se usan para las horas sin dato oficial.")) return done("Calibración", `<div class="small">Cancelado.</div>`, false);
        const data = { modo: this._luzVal("cal_modo") || "factor", aplicar: act === "apply" };
        if (this._luzVal("cal_desde")) data.desde = this._luzVal("cal_desde");
        if (this._luzVal("cal_hasta")) data.hasta = this._luzVal("cal_hasta");
        const rep = await this._luzCall("calibrar", data);
        return done(act === "apply" ? "Calibración aplicada" : "Informe de calibración", this._luzReport(rep));
      }
      if (act === "rebuild") {
        const desde = this._luzVal("rb_desde");
        if (!desde) return done("Reconstruir historial", `<div class="small">Indica la fecha desde la que reconstruir.</div>`, false);
        const r = await this._luzCall("reconstruir_historial", { desde });
        const detail = Object.entries(r || {}).filter(([, v]) => typeof v !== "object").map(([kk, v]) => `${esc(kk.replace(/_/g, " "))}: ${esc(v)}`).join(" · ");
        return done("Historial reconstruido", `<div class="small">${detail || "Hecho."}</div>`);
      }
      if (act === "bill") {
        const fin = this._luzVal("b_fecha_fin");
        if (!fin) return done("Registrar factura", `<div class="small">La fecha de fin del ciclo es obligatoria.</div>`, false);
        const data = { fecha_fin: fin };
        if (this._luzVal("b_fecha_inicio")) data.fecha_inicio = this._luzVal("b_fecha_inicio");
        for (const kk of ["total_bruto", "hucha_aplicada", "total_a_pagar", "hucha_ingreso", "saldo_hucha_final", "consumo_punta", "consumo_llano", "consumo_valle", "excedente_kwh"]) {
          const v = num("b_" + kk);
          if (v !== null) data[kk] = v;
        }
        const r = await this._luzCall("registrar_factura", data);
        const detail = Object.entries(r || {}).filter(([, v]) => typeof v !== "object").map(([kk, v]) => `${esc(kk.replace(/_/g, " "))}: ${esc(v)}`).join(" · ");
        return done("Factura registrada", `<div class="small">${detail || `Ciclo hasta el ${esc(fin)} registrado.`}</div>`);
      }
      done("Luz", `<div class="small">Acción desconocida.</div>`, false);
    } catch (err) {
      fail("No se pudo completar", err);
    }
  }

  // ---------------------------------------------------------------- 10 luces

  // ---------------------------------------------------------------- videoportero: ventana emergente al llamar
  /** Videoportero settings: what is chosen in this device's Configuración tab wins over the integration options. */
  _bellPrefs() {
    try {
      const v = JSON.parse(localStorage.getItem(BELL_KEY) || "{}");
      return v && typeof v === "object" ? v : {};
    } catch (_e) {
      return {};
    }
  }
  _bellSet(k) {
    const v = this._bellPrefs()[k];
    return Array.isArray(v) ? (v.length ? v : this.set_(k)) : v ? v : this.set_(k);
  }
  _bellSensors() {
    const set = this._list(this._bellSet("timbre_llamadas"));
    if (set.length) return set;
    return Object.keys(this._hass?.states || {}).filter((e) => /^(sensor|binary_sensor)\..*call_state$/.test(e));
  }
  _bellCamera() {
    const c = this._bellSet("timbre_camara");
    if (c) return c;
    return Object.keys(this._hass?.states || {}).find((e) => e.startsWith("camera.") && /videoportero|telefonillo|portero|doorbell|timbre|puerta/i.test(e + " " + this.name(e)));
  }
  /** Returns {key, entity} of the first bell that is ringing right now, or null. */
  _bellRinging() {
    for (const e of this._bellSensors()) {
      const st = this.st(e);
      if (!st) continue;
      const v = String(st.state).toLowerCase();
      if (v === "ringing" || v === "ring" || (e.startsWith("binary_sensor.") && v === "on")) return { key: e + "@" + (st.last_changed || ""), entity: e };
      if (e.startsWith("event.") && st.last_changed && Date.now() - Date.parse(st.last_changed) < 30000) return { key: e + "@" + st.last_changed, entity: e };
    }
    return null;
  }
  _bellCheck() {
    if (!this._hass || !this.cfg) return;
    const r = this._bellRinging();
    if (r) {
      clearTimeout(this._bellTimer);
      this._bellTimer = null;
      if (!this._bellEl && r.key !== this._bellDismissed) this._bellOpen(r);
    } else if (this._bellEl && !this._bellTimer && !this._bellTesting) {
      this._bellTimer = setTimeout(() => this._bellClose(), 30000);
    }
  }
  _bellDoor() {
    return this._bellAction("timbre_abrir");
  }
  /** Entity + service to call for a videoportero action (open door, hang up), or null if not configured. */
  _bellAction(key) {
    const d = this._bellSet(key);
    if (!d) return null;
    const dom = String(d).split(".")[0];
    const svc = { switch: ["switch", "turn_on"], button: ["button", "press"], input_button: ["input_button", "press"], lock: ["lock", "unlock"], script: ["script", "turn_on"], input_boolean: ["input_boolean", "turn_on"] }[dom];
    return svc ? { entity: d, domain: svc[0], service: svc[1] } : null;
  }
  async _bellOpen(r) {
    this._bellEl = document.createElement("div");
    this._bellEl.className = "bell";
    this._bellKey = r.key;
    this._bellTesting = !!r.test;
    this._bellSent = {};
    const cam = this._bellCamera();
    const door = this._bellDoor();
    this._bellEl.innerHTML = `<div class="bellbox"><div class="bellh">${icon("mdi:doorbell-video")}<b>${r.test ? "Prueba del videoportero" : "Llaman a la puerta"}</b><span class="muted small">${r.test ? "No hay ninguna llamada: es una comprobación" : esc(this.name(r.entity))}</span><button class="bellx" data-bell="close" title="Cerrar">${icon("mdi:close")}</button></div>
      <div class="bellv">${cam ? '<span class="muted small">Conectando con la cámara…</span>' : '<span class="muted small">Sin cámara configurada (Configurar → Videoportero).</span>'}</div>
      <div class="bellf"><button class="bellb bellaudio" data-bell="audio">${icon("mdi:volume-off")}<span>Activar audio</span></button>
      ${door ? `<button class="bellb bellopen" data-bell="open">${icon("mdi:door-open")}<span>Abrir puerta</span></button>` : ""}
      <button class="bellb bellhang" data-bell="hang">${icon("mdi:phone-hangup")}<span>Colgar</span></button></div>
      <div class="bellnote muted small">${r.test ? "Los botones actúan de verdad: «Abrir puerta» abre (con doble toque) y «Colgar» acciona su entidad." : ""}</div>${r.test ? '<div class="bellchk"></div>' : ""}</div>`;
    this.shadowRoot.appendChild(this._bellEl);
    if (r.test) {
      this._bellTestDraw();
      this._bellTestInt = setInterval(() => this._bellTestDraw(), 1000);
    }
    if (!cam) return;
    try {
      const helpers = await window.loadCardHelpers();
      if (!this._bellEl) return;
      const el = helpers.createCardElement({ type: "picture-entity", entity: cam, camera_view: "live", show_state: false, show_name: false });
      el.hass = this._hass;
      this._bellCard = el;
      this._bellEl.querySelector(".bellv").replaceChildren(el);
    } catch (e) {
      const v = this._bellEl && this._bellEl.querySelector(".bellv");
      if (v) v.innerHTML = `<span class="muted small">No se pudo abrir la imagen: ${esc((e && e.message) || String(e))}</span>`;
    }
  }
  _bellClose() {
    clearTimeout(this._bellTimer);
    clearTimeout(this._bellArm);
    clearInterval(this._bellTestInt);
    this._bellTimer = this._bellArm = this._bellTestInt = null;
    if (this._bellEl) {
      if (!this._bellTesting) this._bellDismissed = this._bellKey;
      this._bellEl.remove(); // removing the card element stops the video stream
    }
    this._bellEl = this._bellCard = null;
    this._bellAudio = this._bellTesting = false;
  }
  /** Opens the call window without a call (Configuración → Videoportero → Probar), with a live checklist. */
  _bellTest() {
    if (this._bellEl) return false;
    this._bellOpen({ key: "test@" + Date.now(), entity: null, test: true });
    return true;
  }
  /** Elements with the given tag inside the live card (nested shadow roots included). */
  _bellMedia(tag) {
    const out = [];
    const walk = (n) => {
      if (!n) return;
      if (n.tagName === tag) out.push(n);
      if (n.shadowRoot) walk(n.shadowRoot);
      for (const c of n.children || []) walk(c);
    };
    walk(this._bellCard);
    return out;
  }
  /** true = the stream carries sound, false = it does not, null = cannot tell yet. */
  _bellHasSound(v) {
    if (v.srcObject && v.srcObject.getAudioTracks) return v.srcObject.getAudioTracks().length > 0;
    if (typeof v.mozHasAudio === "boolean") return v.mozHasAudio;
    if (v.audioTracks && v.audioTracks.length) return true;
    if (typeof v.webkitAudioDecodedByteCount === "number") return v.webkitAudioDecodedByteCount > 0 ? true : v.currentTime > 3 ? false : null;
    return null;
  }
  /** What the test found: one row per thing to check. state: ok | warn | bad. */
  _bellTestRows() {
    const has = (e) => !!this.st(e);
    const ent = (e) => `${esc(this.name(e))}${has(e) ? "" : " (no existe)"}`;
    const rows = [];
    const sens = this._bellSensors();
    rows.push(["Sensor de llamada", !sens.length ? "bad" : sens.every(has) ? "ok" : "bad", sens.length ? sens.map((e) => `${ent(e)}: ${esc(this.s(e) ?? "—")}`).join(" · ") : "No se ha encontrado ninguno: la ventana no saldrá sola al llamar"]);
    const cam = this._bellCamera();
    const vids = this._bellMedia("VIDEO"), imgs = this._bellMedia("IMG");
    const playing = vids.some((v) => v.videoWidth > 0 || v.readyState >= 2), still = imgs.some((i) => i.naturalWidth > 0);
    rows.push(["Vídeo", !cam || !has(cam) ? "bad" : playing ? "ok" : "warn", !cam ? "Sin cámara configurada" : !has(cam) ? ent(cam) : playing ? `${ent(cam)}: recibiendo vídeo en directo` : still ? `${ent(cam)}: solo imagen fija (sin directo)` : `${ent(cam)}: esperando la imagen…`]);
    const snd = vids.map((v) => this._bellHasSound(v));
    const sound = snd.includes(true) ? true : snd.length && snd.every((x) => x === false) ? false : null;
    rows.push(["Audio", !vids.length ? "warn" : sound === true ? (this._bellAudio ? "ok" : "warn") : sound === false ? "bad" : "warn",
      !vids.length ? "Sin vídeo en directo no hay audio" : sound === true ? (this._bellAudio ? "La cámara envía sonido y está activado" : "La cámara envía sonido: pulsa «Activar audio» para oírlo") : sound === false ? "El vídeo llega sin sonido: la cámara o el flujo no lo envían" : this._bellAudio ? "Activado; comprobando si llega sonido…" : "Pulsa «Activar audio» para comprobarlo"]);
    const door = this._bellDoor(), dSent = this._bellSent.open;
    rows.push(["Abrir puerta", !door || !has(door.entity) || dSent === "err" ? "bad" : dSent ? "ok" : "warn", !door ? "Sin entidad: la ventana no muestra el botón" : `${ent(door.entity)}${dSent === "err" ? ": la orden ha fallado" : dSent ? ": orden enviada, comprueba que ha abierto" : ": pulsa «Abrir puerta» dos veces para probarla"}`]);
    const hang = this._bellAction("timbre_colgar");
    rows.push(["Colgar", hang && !has(hang.entity) ? "bad" : hang ? "ok" : "warn", hang ? `${ent(hang.entity)}: se acciona al pulsar «Colgar»` : "Sin entidad: «Colgar» solo cierra la ventana, no corta la llamada"]);
    return rows;
  }
  _bellTestDraw() {
    const box = this._bellEl && this._bellEl.querySelector(".bellchk");
    if (!box) return;
    const col = { ok: C.green, warn: C.amber, bad: C.red }, mark = { ok: "✓", warn: "•", bad: "✗" };
    const html = this._bellTestRows().map(([l, st, t]) => `<b style="color:${col[st]}">${mark[st]} ${l}</b><i>${t}</i>`).join("");
    if (html !== this._bellTestHtml) box.innerHTML = this._bellTestHtml = html;
  }
  _bellVideos() {
    return this._bellMedia("VIDEO");
  }
  /** Unmutes / mutes the live video. The browser only lets sound start from a tap, hence the button. */
  _bellToggleAudio() {
    const b = this._bellEl && this._bellEl.querySelector(".bellaudio");
    if (!b) return false;
    const note = this._bellEl.querySelector(".bellnote");
    const vids = this._bellVideos();
    if (!vids.length) {
      if (note) note.textContent = this._bellCard ? "Esta cámara no envía vídeo con sonido (imagen fija o MJPEG)." : "La imagen aún no está lista; prueba en un momento.";
      return false;
    }
    this._bellAudio = !this._bellAudio;
    vids.forEach((v) => {
      v.muted = !this._bellAudio;
      if (this._bellAudio) {
        v.volume = 1;
        const p = v.play && v.play();
        if (p && p.catch) p.catch(() => {});
      }
    });
    b.classList.toggle("on", this._bellAudio);
    b.querySelector("ha-icon").setAttribute("icon", this._bellAudio ? "mdi:volume-high" : "mdi:volume-off");
    b.querySelector("span").textContent = this._bellAudio ? "Silenciar" : "Activar audio";
    if (note) note.textContent = this._bellAudio ? "Audio activado. Si no se oye nada, la cámara no manda sonido en este flujo." : "";
    return this._bellAudio;
  }
  /** Hangs up: calls the configured entity (if any) and closes the window. */
  _bellHang() {
    const a = this._bellAction("timbre_colgar");
    const sent = a ? this._hass.callService(a.domain, a.service, { entity_id: a.entity }) : null;
    if (!this._bellTesting) {
      this._bellClose();
      return !!a;
    }
    const note = this._bellEl && this._bellEl.querySelector(".bellnote");
    const say = (t, c) => note && ((note.textContent = t), (note.style.color = c));
    say(a ? `Orden de colgar enviada a ${this.name(a.entity)}. Cerrando…` : "Sin entidad de colgar: solo se cierra la ventana. Cerrando…", a ? C.green : C.amber);
    if (sent && sent.catch) sent.catch((e) => say(`La orden de colgar ha fallado: ${(e && e.message) || e}`, C.red));
    clearTimeout(this._bellTimer);
    this._bellTimer = setTimeout(() => this._bellClose(), 2500);
    return !!a;
  }
  /** Two taps within 4 s: the first arms the button, the second opens the door. */
  _bellOpenDoor() {
    const d = this._bellDoor();
    const b = this._bellEl && this._bellEl.querySelector(".bellopen");
    if (!d || !b) return false;
    if (!this._bellArm) {
      b.classList.add("armed");
      b.querySelector("span").textContent = "Toca otra vez para abrir";
      this._bellArm = setTimeout(() => {
        this._bellArm = null;
        b.classList.remove("armed");
        b.querySelector("span").textContent = "Abrir puerta";
      }, 4000);
      return false;
    }
    clearTimeout(this._bellArm);
    this._bellArm = null;
    const sent = this._hass.callService(d.domain, d.service, { entity_id: d.entity });
    if (this._bellSent) this._bellSent.open = true;
    if (sent && sent.catch) sent.catch(() => this._bellSent && (this._bellSent.open = "err"));
    b.classList.remove("armed");
    b.querySelector("span").textContent = "Puerta abierta";
    return true;
  }

  // ---------------------------------------------------------------- embedded Home Assistant cards (maps)
  _hostConfig(kind) {
    if (kind === "radar") return { type: "custom:weather-radar-card", map_style: "dark" };
    return { type: "map", entities: [{ entity: "zone.home" }], geo_location_sources: ["blitzortung"], default_zoom: 8, dark_mode: true, aspect_ratio: "16:10" };
  }
  async _hostCreate(kind) {
    const H = (this._hosts = this._hosts || {});
    if (H[kind] || H[kind + ":busy"]) return;
    H[kind + ":busy"] = true;
    try {
      const helpers = await window.loadCardHelpers();
      const el = helpers.createCardElement(this._hostConfig(kind));
      el.hass = this._hass;
      H[kind] = el;
      delete H[kind + ":err"];
    } catch (e) {
      H[kind + ":err"] = (e && e.message) || String(e);
    }
    H[kind + ":busy"] = false;
    this._mountHosts();
  }
  /** Puts the (long-lived) card elements into their boxes; they survive tab changes and re-renders. */
  _mountHosts() {
    if (!this._grid) return;
    const H = (this._hosts = this._hosts || {});
    this._grid.querySelectorAll(".hostbox[data-host]").forEach((box) => {
      const kind = box.dataset.host, el = H[kind];
      if (el) {
        el.hass = this._hass;
        if (el.parentNode !== box) box.replaceChildren(el);
        return;
      }
      if (H[kind + ":err"]) box.innerHTML = `<div class="empty">${icon("mdi:alert-circle-outline")} No se pudo crear el mapa: ${esc(H[kind + ":err"])}</div>`;
      else this._hostCreate(kind);
    });
  }

  // ---------------------------------------------------------------- live device discovery (lights, plugs)
  _list(v) {
    return Array.isArray(v) ? v.map(String) : v ? [String(v)] : [];
  }
  /** Entities of a domain read from Home Assistant's live state list: a device added later shows up on its own, no "regenerate panel". */
  _live(domain, chosenKey, excludeKey, skipPlatforms = []) {
    const chosen = this._list(this.set_(chosenKey));
    if (chosen.length) return chosen;
    const excluded = new Set(this._list(this.set_(excludeKey)));
    const reg = this._hass.entities || {};
    return Object.keys(this._hass.states)
      .filter((e) => e.startsWith(domain + "."))
      .filter((e) => {
        if (excluded.has(e)) return false;
        const r = reg[e], st = this._hass.states[e];
        if (r && (r.entity_category || r.hidden)) return false; // diagnostic / config / hidden entities
        if (st && st.attributes && st.attributes.restored) return false; // leftovers
        if (r && skipPlatforms.includes(r.platform)) return false;
        return true;
      })
      .sort((x, y) => this.name(x).localeCompare(this.name(y), "es"));
  }
  _isOutdoor(entity) {
    let pat = this.set_("patron_exterior");
    if (typeof pat !== "string" || !pat) pat = "porche|patio|jard[ií]n|terraza|fachada|exterior|piscina|foco|calle";
    try {
      return new RegExp(pat, "i").test(`${entity} ${this.name(entity)}`);
    } catch (e) {
      return false;
    }
  }
  _areaOf(entity) {
    const r = (this._hass.entities || {})[entity];
    const areas = this._hass.areas || {};
    const id = (r && r.area_id) || (r && r.device_id && (this._hass.devices || {})[r.device_id]?.area_id);
    return id && areas[id] ? areas[id].name : "";
  }
  _lightList() {
    return this._live("light", "luces", "luces_excluir").map((entity) => {
      const modes = this.a(entity, "supported_color_modes") || [];
      return { entity, name: this.name(entity), outdoor: this._isOutdoor(entity), dimmable: modes.some((m) => m !== "onoff") };
    });
  }
  /** Power (W) of the plug: the power sensor of the same device, when there is one. */
  _plugPower(entity) {
    const reg = this._hass.entities || {};
    const dev = reg[entity] && reg[entity].device_id;
    if (!dev) return null;
    for (const [e, r] of Object.entries(reg)) {
      if (r.device_id !== dev || !e.startsWith("sensor.")) continue;
      const st = this._hass.states[e];
      if (st && st.attributes && st.attributes.device_class === "power") {
        const w = this.watts(e);
        if (w !== null) return w;
      }
    }
    return null;
  }
  v_enchufes() {
    const plugs = this._live("switch", "enchufes", "enchufes_excluir", ["centro_control", "solarman", "hacs"]).map((entity) => ({ entity, name: this.name(entity), area: this._areaOf(entity), outdoor: this._isOutdoor(entity), w: this._plugPower(entity) }));
    const on = plugs.filter((l) => this.s(l.entity) === "on");
    const na = plugs.filter((l) => ["unavailable", undefined].includes(this.s(l.entity))).length;
    const watts = on.reduce((sum, l) => sum + (l.w || 0), 0);
    const head = [
      this.title("t", "Enchufes", "Enchufes e interruptores de la casa, los nuevos aparecen solos", "mdi:power-socket-eu", C.cyan),
      this.kpi("on", null, `${on.length} / ${plugs.length}`, "Encendidos", "mdi:power-socket-eu", C.cyan, 6),
      this.kpi("w", null, `${fmt(watts, 0)} W`, "Consumo de los que miden", "mdi:flash", C.amber, 6),
      this.kpi("na", null, String(na), "Sin conexión", "mdi:lan-disconnect", na ? C.red : C.green, 6),
    ];
    const card = (l) => {
      const s = this.s(l.entity), isOn = s === "on";
      const sub = s === "unavailable" ? `<span style="color:${C.red}">Sin conexión</span>` : isOn ? `Encendido${l.w !== null ? ` · ${fmt(l.w, 0)} W` : ""}` : "Apagado";
      return this.card("p" + l.entity, `<div class="light ${isOn ? "on" : "off"}"><div class="kpi" style="flex:1"><div class="ic" data-toggle="${esc(l.entity)}">${icon(isOn ? "mdi:power-socket-eu" : "mdi:power-plug-off-outline")}</div><div class="grow" data-more="${esc(l.entity)}" style="cursor:pointer"><div style="font-weight:700">${esc(l.name)}</div><div class="l">${sub}</div></div></div></div>`, { c: isOn ? C.cyan : "#2a3b55", w: 6 });
    };
    const secs = [{ cards: head }];
    // by room when Home Assistant knows the areas; otherwise inside / outside
    const byArea = plugs.some((l) => l.area);
    const groups = new Map();
    for (const l of plugs) {
      const g = byArea ? l.area || "Sin área" : l.outdoor ? "Exterior" : "Interior";
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(l);
    }
    for (const [g, items] of groups) secs.push({ cards: [this.title("t" + g, g, "", byArea ? "mdi:floor-plan" : g === "Exterior" ? "mdi:outdoor-lamp" : "mdi:home", C.cyan), ...items.map(card)] });
    if (!plugs.length) secs.push({ cards: [this.empty("e", "No hay enchufes ni interruptores. Cuando los añadas a Home Assistant aparecerán aquí solos.")] });
    return secs;
  }
  v_luces() {
    const lights = this._lightList();
    const on = lights.filter((l) => this.s(l.entity) === "on");
    const off = lights.filter((l) => ["unavailable", undefined].includes(this.s(l.entity))).length;
    const head = [
      this.title("t", "Iluminación", "Todas las luces de la casa", "mdi:lightbulb-group", C.gold),
      this.kpi("on", null, `${on.length} / ${lights.length}`, `Encendidas · ${on.filter((l) => !l.outdoor).length} dentro · ${on.filter((l) => l.outdoor).length} fuera`, "mdi:lightbulb-group", C.gold, 6),
      this.kpi("na", null, String(off), "Sin conexión", "mdi:lan-disconnect", off ? C.red : C.green, 6),
      this.card("off", `<button class="btn full" style="--c:${C.gold}" data-press="${this.id("apagar_luces")}" data-confirm="¿Apagar todas las luces?">${icon("mdi:lightbulb-group-off")}Apagar todas</button>`, { c: C.gold }),
    ];
    const lightCard = (l) => {
      const s = this.s(l.entity), isOn = s === "on";
      const br = Math.round(((toNum(this.a(l.entity, "brightness"), 0)) / 255) * 100);
      const slider = l.dimmable ? `<input type="range" min="1" max="100" value="${isOn ? br : 0}" data-bright="${esc(l.entity)}" style="margin-top:8px">` : "";
      return this.card("l" + l.entity, `<div class="light ${isOn ? "on" : "off"}"><div class="kpi" style="flex:1"><div class="ic" data-toggle="${esc(l.entity)}">${icon(isOn ? "mdi:lightbulb-on" : "mdi:lightbulb-outline")}</div><div class="grow" data-more="${esc(l.entity)}" style="cursor:pointer"><div style="font-weight:700">${esc(l.name)}</div><div class="l">${s === "unavailable" ? `<span style="color:${C.red}">Sin conexión</span>` : isOn ? (l.dimmable ? `Encendida · ${br} %` : "Encendida") : "Apagada"}</div></div></div></div>${slider}`, { c: isOn ? C.gold : "#2a3b55", w: 6 });
    };
    const inside = lights.filter((l) => !l.outdoor), outside = lights.filter((l) => l.outdoor);
    const secs = [{ cards: head }];
    if (inside.length) secs.push({ cards: [this.title("ti", "Interior", "", "mdi:home-lightbulb", C.gold), ...inside.map(lightCard)] });
    if (outside.length) secs.push({ cards: [this.title("to", "Exterior", "", "mdi:outdoor-lamp", C.gold), ...outside.map(lightCard)] });
    if (!lights.length) secs.push({ cards: [this.empty("e", "No hay luces. Cuando las añadas a Home Assistant aparecerán aquí solas.")] });
    return secs;
  }

  // ---------------------------------------------------------------- 11 clima
  v_clima() {
    const temps = this.cfg.temperatures || [];
    const ext = this.set_("temperatura_exterior");
    const extV = ext ? (ext.startsWith("weather.") ? toNum(this.a(ext, "temperature")) : this.n(ext)) : null;
    const head = [
      this.title("t", "Temperaturas", "Clima de cada estancia", "mdi:thermometer", C.orange),
      this.kpi("avg", this.id("temperatura_interior"), `${fmt(this.N("temperatura_interior"), 1)} °C`, `Media interior · ▲ ${fmt(this.A("temperatura_interior", "maxima"), 1)} ${esc(this.A("temperatura_interior", "maxima_nombre") || "")} · ▼ ${fmt(this.A("temperatura_interior", "minima"), 1)} ${esc(this.A("temperatura_interior", "minima_nombre") || "")}`, "mdi:home-thermometer", C.orange, 12),
      this.kpi("hum", this.id("humedad_interior"), `${fmt(this.N("humedad_interior"), 0)} %`, "Humedad media", "mdi:water-percent", C.blue, 6),
    ];
    if (ext) head.push(this.kpi("ext", ext, `${fmt(extV, 1)} °C`, "Exterior", "mdi:thermometer", C.blue, 6));
    const list = temps.map((e) => ({ e, n: this.name(e), v: this.n(e) })).filter((x) => x.v !== null).sort((a, b) => b.v - a.v);
    const col = (v) => (v >= 28 ? C.red : v >= 24 ? C.orange : v >= 19 ? C.green : v >= 14 ? C.blue : C.violet);
    const heat = list.length ? this.card("heat", `<h3>${icon("mdi:thermometer-lines")}Mapa de calor</h3>${list.map((x) => `<div class="row" data-more="${esc(x.e)}" style="cursor:pointer"><div class="n">${esc(x.n)}</div><div class="bar"><i style="--b:${col(x.v)};width:${Math.max(3, Math.min(100, ((x.v + 5) / 40) * 100))}%"></i></div><div class="x" style="color:${col(x.v)}"><b>${fmt(x.v, 1)} °C</b></div></div>`).join("")}`, { c: C.orange }) : null;
    const climates = (this.cfg.climates || []).map((e) => {
      const st = this.st(e);
      if (!st) return null;
      const a = st.attributes, cur = toNum(a.current_temperature), tgt = toNum(a.temperature), act = a.hvac_action || st.state;
      const heating = ["heating", "heat"].includes(act);
      return this.card("cl" + e, `<div class="thermo"><div style="font-weight:700;cursor:pointer" data-more="${esc(e)}">${esc(this.name(e))}</div>
        ${gauge(cur, 5, 30, heating ? C.orange : C.blue, act === "off" ? "Apagado" : heating ? "Calentando" : act === "idle" ? "En espera" : act, "°C actual", 130)}
        <div class="ctr"><button class="btn" style="--c:${C.blue}" data-temp="${esc(e)}" data-delta="-0.5">−</button><div><div class="small muted">Objetivo</div><div style="font-size:20px;font-weight:800;color:${C.orange}">${tgt === null ? "—" : fmt(tgt, 1) + " °C"}</div></div><button class="btn" style="--c:${C.orange}" data-temp="${esc(e)}" data-delta="0.5">+</button></div>
        ${isNum(a.current_humidity) ? `<div class="small muted" style="margin-top:6px">Humedad ${fmt(a.current_humidity, 0)} %</div>` : ""}</div>`, { c: heating ? C.orange : C.blue, w: 6 });
    }).filter(Boolean);
    const secs = [{ cards: [...head, ...(heat ? [heat] : [])] }];
    if (climates.length) secs.push({ cls: climates.length > 2 ? "w2" : "", cards: [this.title("tc", "Calefacción y climatización", "", "mdi:radiator", C.orange), ...climates] });
    const charts = [];
    if (temps.length) charts.push(this.chartCard("t24", "Temperaturas 24 h (°C)", C.orange, { kind: "history", hours: 24, unit: "°C", bucket: 15, height: 280, series: temps.slice(0, 12).map((e, i) => ({ name: this.name(e), entity: e, color: PALETTE[i % PALETTE.length] })) }));
    if ((this.cfg.humidities || []).length) charts.push(this.chartCard("h24", "Humedad 24 h (%)", C.blue, { kind: "history", hours: 24, unit: "%", bucket: 15, series: this.cfg.humidities.slice(0, 8).map((e, i) => ({ name: this.name(e), entity: e, color: PALETTE[(i + 6) % PALETTE.length] })) }));
    if (charts.length) secs.push({ cls: "w2", cards: charts });
    secs.push(...this.mapCards());
    return secs;
  }

  // Live maps (clouds/rain radar and lightning) built from the cards the person already has in Home Assistant.
  mapCards() {
    const secs = [];
    secs.push({
      id: "map_radar",
      cls: "wall",
      cards: [this.title("tm1", "Mapa de nubes y lluvia en tiempo real", "Radar animado (Weather Radar Card)", "mdi:weather-cloudy-clock", C.cyan), this.card("mapradar", `<div class="hostbox" data-host="radar" style="min-height:380px"></div>`, { c: C.cyan })],
    });
    const lt = Object.keys(this._hass.states).filter((e) => /^sensor\..*lightning_(counter|distance|azimuth)$/.test(e));
    const pick = (suffix) => lt.find((e) => e.endsWith("lightning_" + suffix));
    const cnt = pick("counter"), dist = pick("distance"), az = pick("azimuth");
    const kpis = [];
    if (cnt) kpis.push(this.kpi("lc", cnt, fmt(this.n(cnt) ?? 0, 0), "Rayos detectados", "mdi:flash", C.amber, 6));
    if (dist) {
      const d = this.n(dist);
      kpis.push(this.kpi("ld", dist, d === null ? "—" : `${fmt(d, 1)} km`, "Último rayo, distancia", "mdi:map-marker-distance", d !== null && d < 10 ? C.red : d !== null && d < 30 ? C.amber : C.green, 6));
    }
    if (az) {
      const a = this.n(az);
      kpis.push(this.kpi("la", az, a === null ? "—" : `${fmt(a, 0)}°`, "Dirección del último rayo", "mdi:compass-outline", C.cyan, 6));
    }
    secs.push({
      id: "map_rayos",
      cls: "wall",
      cards: [this.title("tm2", "Mapa de rayos en tiempo real", "Tormentas cerca de casa (Blitzortung)", "mdi:weather-lightning", C.amber), ...kpis, this.card("maprayos", `<div class="hostbox" data-host="rayos" style="min-height:380px"></div>`, { c: C.amber })],
    });
    return secs;
  }

  // ---------------------------------------------------------------- 12 riego
  v_riego() {
    const zones = this.cfg.zones || [];
    if (!zones.length) return [{ cards: [this.title("t", "Riego", "", "mdi:sprinkler-variant", C.blue), this.empty("e", "Añade cada zona en la integración → «Añadir zona de riego».")] }];
    const watering = this.S("riego_activo") === "on";
    const skip = this.S("omitir_si_llueve") === "on";
    const rain = this.set_("lluvia_sensor");
    const head = [
      this.title("t", "Riego", "Zonas, humedad del suelo y lluvia", "mdi:sprinkler-variant", C.blue),
      this.kpi("act", this.id("riego_activo"), watering ? "Regando" : "Parado", watering ? "Hay alguna válvula abierta" : "Todas las válvulas cerradas", watering ? "mdi:sprinkler-variant" : "mdi:water-off-outline", watering ? C.blue : C.muted, 6),
      this.card("skip", `<div class="kpi" data-toggle="${this.id("omitir_si_llueve")}" style="cursor:pointer"><div class="ic">${icon(skip ? "mdi:weather-pouring" : "mdi:weather-sunny")}</div><div><div class="v">${skip ? "Sí" : "No"}</div><div class="l">Omitir si llueve${rain ? ` · ahora ${["on", "rain", "rainy"].includes(this.s(rain)) ? "llueve" : "no llueve"}` : ""}</div></div></div>`, { c: C.blue, w: 6 }),
      this.card("stop", `<button class="btn full" style="--c:${C.red}" data-press="${this.id("parar_riego")}" data-confirm="¿Cerrar todas las válvulas?">${icon("mdi:water-off")}Parar todo</button>`, { c: C.red }),
    ];
    const secs = [{ cards: head }];
    for (const z of zones) {
      const open = ["on", "open", "opening"].includes(this.s(z.valve));
      const rem = this.N(z.id + ":riego_restante", 0);
      const minE = this.id(z.id + ":minutos_riego");
      const mins = this.n(minE, 10);
      const remE = this.id(z.id + ":riego_restante");
      const last = this.a(remE, "ultimo_riego"), lastMin = this.a(remE, "ultimo_riego_minutos");
      const soil = z.soil ? this.n(z.soil) : null;
      const html = `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div class="kpi"><div class="ic ${open ? "pulse" : ""}" data-toggle="${esc(z.valve)}" style="cursor:pointer">${icon(open ? "mdi:sprinkler-variant" : "mdi:sprinkler")}</div><div><div class="v">${esc(z.name)}</div><div class="l">${open ? (rem > 0 ? `Regando · quedan ${fmt(rem, 0)} min` : "Válvula abierta") : "Cerrada"} · último ${last ? fmtDate(last, true) : "—"}${lastMin ? ` (${fmt(lastMin, 0)} min)` : ""}</div></div></div>
        ${soil !== null ? `<div style="width:110px" data-more="${esc(z.soil)}">${gauge(soil, 0, 100, soil < 20 ? C.amber : C.blue, "Suelo", "%", 110)}</div>` : ""}</div>
        <div class="sim"><label>Minutos de riego</label><input type="range" min="1" max="60" step="1" value="${mins}" data-number="${minE}"><b>${fmt(mins, 0)} min</b></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${open ? `<button class="btn full" style="--c:${C.red}" data-toggle="${esc(z.valve)}">${icon("mdi:stop")}Cerrar</button>` : `<button class="btn full" data-press="${this.id(z.id + ":regar")}">${icon("mdi:play")}Regar ${fmt(mins, 0)} min</button>`}<button class="btn full" style="--c:${C.muted}" data-more="${esc(z.valve)}">${icon("mdi:history")}Historial</button></div>`;
      secs[0].cards.push(this.card("z" + z.id, html, { c: C.blue, cls: open ? "" : "" }));
    }
    const soils = zones.filter((z) => z.soil);
    if (soils.length) secs.push({ cls: "w2", cards: [this.chartCard("soil", "Humedad del suelo 7 días (%)", C.blue, { kind: "history", hours: 168, unit: "%", bucket: 60, min: 0, max: 100, series: soils.map((z, i) => ({ name: z.name, entity: z.soil, color: PALETTE[(i + 6) % PALETTE.length] })) })] });
    secs.push({ cls: "w2", cards: [this.chartCard("valves", "Válvulas 7 días", C.blue, { kind: "history", hours: 168, unit: "", bucket: 5, min: 0, max: zones.length, series: zones.map((z, i) => ({ name: z.name, entity: z.valve, color: PALETTE[(i + 6) % PALETTE.length], step: true })) })] });
    return secs;
  }

  v_config() {
    const r = this._rotLoad();
    const keys = this._rotKeys();
    const chip = (act, v, label, on, extra = "") => `<button class="chip ${on ? "on" : ""}" data-rot="${act}" data-v="${esc(v)}">${extra}${esc(label)}</button>`;
    const power = `<button class="btn full" style="--c:${r.on ? C.green : C.muted}" data-rot="toggle">${icon(r.on ? "mdi:pause-circle-outline" : "mdi:play-circle-outline")}${r.on ? "Rotación activada · pulsa para parar" : "Rotación desactivada · pulsa para activar"}</button>`;
    const warn = r.on && keys.length < 2 ? `<div class="small" style="color:${C.amber};margin-top:8px">⚠ Marca al menos dos pestañas para que haya algo que rotar.</div>` : "";
    const rotCard = this.card(
      "rot",
      `<h3>${icon("mdi:monitor-dashboard")}Cambio automático de pestañas</h3>${power}
      <div class="small muted" style="margin:12px 0 6px">Tiempo en cada pestaña</div><div class="chips">${ROT_SECS.map((s) => chip("secs", s, fmtSecs(s), s === r.secs)).join("")}</div>
      <div class="small muted" style="margin:12px 0 6px">Si tocas la pantalla, seguir pasando pestañas tras</div><div class="chips">${ROT_RESUME.map((s) => chip("resume", s, fmtSecs(s), s === r.resume)).join("")}</div>
      ${warn}
      <div class="small muted" style="margin:12px 0 6px">Deslizar el dedo a izquierda o derecha para cambiar de pestaña (en este dispositivo)</div><div class="chips">${chip("swipe", "on", "Sí", r.swipe)}${chip("swipe", "off", "No", !r.swipe)}</div>
      <div class="small muted" style="margin-top:10px">También puedes activarlo con el botón <b>Rotar</b> de la barra. No cambia de pestaña mientras estás en Configuración ni en el modo Diseño.</div>`,
      { c: C.cyan }
    );
    const tabsCard = this.card(
      "rtabs",
      `<h3>${icon("mdi:tab-search")}Pestañas en la rotación</h3>
      <div class="chips">${this._orderedTabs().filter((t) => t[0] !== "config").map(([k, l, ic]) => (r.hide.includes(k) ? `<span class="chip dis" title="Oculta: actívala en «Pestañas visibles»">${icon(ic)}${esc(l)}</span>` : chip("tab", k, l, !r.off.includes(k), icon(ic)))).join("")}</div>
      <div class="chips" style="margin-top:12px"><button class="chip" data-rot="all">Todas</button><button class="chip" data-rot="none">Ninguna</button></div>
      <div class="small muted" style="margin-top:10px">${keys.length} de ${TABS.length - 1 - r.hide.length} pestañas visibles en la rotación; las ocultas no rotan. Estos ajustes se guardan solo en este dispositivo: la tablet y el PC pueden tener los suyos.</div>`,
      { c: C.violet }
    );
    const visCard = this.card(
      "rvis",
      `<h3>${icon("mdi:eye-outline")}Pestañas visibles</h3>
      <div class="chips">${this._orderedTabs().filter((t) => t[0] !== "config").map(([k, l, ic]) => chip("vis", k, l, !r.hide.includes(k), icon(ic))).join("")}</div>
      <div class="chips" style="margin-top:12px"><button class="chip" data-rot="visall">Mostrar todas</button><button class="chip" data-rot="visnone">Ocultar todas</button></div>
      <div class="small muted" style="margin-top:10px">Las pestañas ocultas desaparecen de la barra y tampoco entran en la rotación. Configuración siempre se ve. Se guarda solo en este dispositivo.</div>`,
      { c: C.green }
    );
    const ordTabs = this._orderedTabs().filter((t) => t[0] !== "config");
    const ordCard = this.card(
      "rord",
      `<h3>${icon("mdi:sort")}Orden de las pestañas</h3>
      <div class="ordl">${ordTabs.map(([k, l, ic], i) => `<div class="ordr ${r.hide.includes(k) ? "dis" : ""}">${icon(ic)}<span>${esc(l)}</span><button class="ordb" data-rot="ord" data-v="${k}" data-d="-1" title="Subir" ${i === 0 ? "disabled" : ""}>▲</button><button class="ordb" data-rot="ord" data-v="${k}" data-d="1" title="Bajar" ${i === ordTabs.length - 1 ? "disabled" : ""}>▼</button></div>`).join("")}</div>
      <div class="chips" style="margin-top:12px"><button class="chip" data-rot="ordreset">Orden original</button></div>
      <div class="small muted" style="margin-top:10px">Cambia el orden de la barra y de la rotación automática. Configuración siempre queda al final. Se guarda solo en este dispositivo.</div>`,
      { c: C.purple || C.cyan }
    );
    const ids = Object.keys(this._hass?.states || {}).sort();
    const opts = (re) => ids.filter((e) => re.test(e)).map((e) => `<option value="${esc(e)}">${esc(this.name(e))}</option>`).join("");
    const pr = this._bellPrefs();
    const field = (k, label, list, val, ph) => `<div class="small muted" style="margin:10px 0 4px">${label}</div><input class="bellin" data-bellcfg="${k}" list="dl_${k}" value="${esc(val)}" placeholder="${esc(ph)}" autocomplete="off" spellcheck="false"><datalist id="dl_${k}">${list}</datalist>`;
    const bellCard = this.card(
      "bellcfg",
      `<h3>${icon("mdi:doorbell-video")}Videoportero: ventana de llamada</h3>
      <div class="small muted">Escribe o elige la entidad. Vacío = usar la de la integración o, en llamada y cámara, detectarla sola. Se guarda solo en este dispositivo.</div>
      ${field("timbre_llamadas", "Sensor de llamada (varios, separados por coma)", opts(/^(sensor|binary_sensor|event)\..*(call|ring|timbre|bell|llam)/i), this._list(pr.timbre_llamadas).join(", "), this._list(this.set_("timbre_llamadas")).join(", ") || "automático (*_call_state)")}
      ${field("timbre_camara", "Cámara", opts(/^camera\./), pr.timbre_camara || "", this.set_("timbre_camara") || "automático (por nombre)")}
      ${field("timbre_abrir", "Abrir puerta (interruptor, botón, cerradura o script)", opts(/^(switch|button|input_button|lock|script|input_boolean)\./), pr.timbre_abrir || "", this.set_("timbre_abrir") || "sin botón de abrir")}
      ${field("timbre_colgar", "Colgar la llamada (botón, interruptor o script; opcional)", opts(/^(switch|button|input_button|script|input_boolean)\..*(hang|reject|colg|rechaz|cancel)/i), pr.timbre_colgar || "", "solo cerrar la ventana")}
      <button class="btn full" style="--c:${C.amber};margin-top:12px" data-bell="test">${icon("mdi:doorbell-video")}Probar ventana de llamada</button>
      <div class="small muted" style="margin-top:6px">Abre la ventana sin que llame nadie y marca qué funciona: sensor de llamada, vídeo, audio, abrir y colgar. Los botones actúan de verdad.</div>
      <div class="small muted" style="margin-top:10px">El botón de abrir pide un segundo toque para confirmar. «Activar audio» quita el silencio del vídeo (solo escucha). «Colgar» cierra la ventana y, si eliges una entidad, corta también la llamada en el videoportero.</div>`,
      { c: C.amber }
    );
    const calOn = this._calAvLoad();
    const calCard = Object.keys(this.cfg.caldera || {}).length
      ? this.card(
          "calav",
          `<h3>${icon("mdi:water-boiler")}Avisos de la caldera</h3>
      <div class="small muted" style="margin-bottom:8px">Elige qué avisos puede dar la pestaña Caldera. Si no salta ninguno de los elegidos, no se enseña nada. Por defecto, solo las averías que da la propia caldera.</div>
      <div class="chips">${BOILER_ALERTS.map(([k, l, d]) => `<button class="chip ${calOn.includes(k) ? "on" : ""}" data-calav="toggle" data-v="${k}" title="${esc(d)}">${esc(l)}</button>`).join("")}</div>
      <div class="small muted" style="margin-top:10px">${BOILER_ALERTS.filter(([k]) => calOn.includes(k)).map(([, l, d]) => `<b>${esc(l)}</b>: ${esc(d)}`).join(" · ") || "Ningún aviso activado."}</div>
      <div class="chips" style="margin-top:12px"><button class="chip" data-calav="only">Solo averías</button><button class="chip" data-calav="all">Todos</button><button class="chip" data-calav="none">Ninguno</button></div>
      <div class="small muted" style="margin-top:10px">Se guarda solo en este dispositivo.</div>`,
          { c: C.orange }
        )
      : null;
    return [{ cards: [this.title("t", "Configuración", "Ajustes del panel en este dispositivo", "mdi:cog", C.cyan)] }, { cls: "w2", cards: [rotCard, visCard, ordCard, tabsCard, ...(calCard ? [calCard] : []), bellCard] }];
  }
}

// Valve states are text: map on/open to 1 for the valve chart.
const _origPoints = CentroControlPanel.prototype._points;
CentroControlPanel.prototype._points = function (hist, entity, opts) {
  const rows = hist?.[entity] || [];
  if (rows.length && rows.every((r) => !isNum(r.s))) {
    const idx = (this.cfg.zones || []).findIndex((z) => z.valve === entity);
    const on = (s) => ["on", "open", "opening"].includes(s);
    const pts = rows.map((r) => [(r.lu ?? r.lc ?? 0) * 1000, on(r.s) ? idx + 0.8 : idx]);
    if (pts.length) pts.push([Date.now(), pts[pts.length - 1][1]]);
    return pts;
  }
  return _origPoints.call(this, hist, entity, opts);
};

if (!customElements.get("centro-control-panel")) customElements.define("centro-control-panel", CentroControlPanel);
