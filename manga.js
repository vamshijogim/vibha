/* Vibha: Today's one quest (her real to-dos, one 2-minute step at a time) + manga lessons. Original story and art. */
(() => {
const LS = "quest.v1";
let Q; try { Q = JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { Q = {}; }
Q.step = Q.step || {}; Q.skip = Q.skip || []; Q.done = Q.done || 0; Q.ep = Q.ep || {}; Q.days = Q.days || [];
const saveQ = () => { try { localStorage.setItem(LS, JSON.stringify(Q)); } catch (e) {} };
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const p2 = n => String(n).padStart(2, "0"), day = (d = new Date()) => d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
function toast(t) { const d = document.createElement("div"); d.className = "mw-toast"; d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 2600); }
const appSave = () => { try { if (typeof save === "function") save(); } catch (e) {} };
const addXP = n => { try { if (typeof state !== "undefined") { state.xp = (state.xp || 0) + n; if (typeof mark === "function") mark(); } } catch (e) {} };
const reRender = () => { try { if (typeof render === "function") render(); else if (window.MW) MW.mount(); } catch (e) { if (window.MW) MW.mount(); } };
function streak() { let n = 0; const d = new Date(); while (Q.days.includes(day(d))) { n++; d.setDate(d.getDate() - 1); } return n; }

/* ---------- today's one quest ---------- */
function pickTodo() {
  if (typeof STATUS === "undefined" || !STATUS || !STATUS.todos) return null;
  const td = (typeof state !== "undefined" && state.td) || {};
  const ap = window.FEEL ? FEEL.applyKeys().id : null; // that one has its own card above
  const open = STATUS.todos.filter(t => !td[t.id] && t.due && t.id !== ap && t.who !== "Parents").sort((a, b) => a.due.localeCompare(b.due));
  if (!open.length) return null;
  if (Q.skipDay !== day()) { Q.skip = []; Q.skipDay = day(); }
  return open.find(t => !Q.skip.includes(t.id)) || open[0];
}
function questHTML() {
  const t = pickTodo(); if (!t) return "";
  const how = t.how && t.how.length ? t.how : ["Open it and start"], i = Math.min(Q.step[t.id] || 0, how.length);
  const dl = Math.round((new Date(t.due + "T12:00") - new Date()) / 864e5), hot = dl <= 3;
  let h = `<div class="card" style="border-color:var(--ac);margin-bottom:14px"><div class="mw-h"><b>⚔️ Today's one quest</b><span class="mw-s" style="${hot ? "color:#f87171;font-weight:700" : ""}">${dl < 0 ? "overdue" : dl === 0 ? "due today" : dl === 1 ? "due tomorrow" : dl + " days left"}</span></div>
    <div style="font-weight:700;font-size:16px;margin:2px 0 10px">${esc(t.t)}</div>
    <div style="display:flex;gap:4px;margin-bottom:10px">${how.map((_, k) => `<i style="flex:1;height:6px;border-radius:3px;background:${k < i ? "var(--ac)" : "var(--s3)"}"></i>`).join("")}</div>`;
  if (i < how.length) h += `<div class="mw-note" style="margin-top:0"><span class="mw-s">Step ${i + 1} of ${how.length} · only this, about 2 minutes</span><div style="font-weight:700;margin-top:4px">${esc(how[i])}</div></div>
    <div class="mw-btns"><button class="mw-btn" onclick="QUEST.step('${t.id}')">Done ✓ +15 XP</button><button class="mw-btn s" onclick="QUEST.skip('${t.id}')">Pick another quest</button></div>`;
  else h += `<div class="mw-note" style="margin-top:0">Every step done. Finish it and claim it.</div><div class="mw-btns"><button class="mw-btn" onclick="QUEST.finish('${t.id}')">Quest complete 🏆 +50 XP</button></div>`;
  h += `<div class="mw-s" style="margin-top:10px">🔥 ${streak()}-day quest streak · ${Q.done} quest${Q.done === 1 ? "" : "s"} finished</div></div>`;
  return h;
}
function step(id) { Q.step[id] = (Q.step[id] || 0) + 1; if (!Q.days.includes(day())) Q.days.push(day()); saveQ(); addXP(15); appSave(); toast(Q.step[id] === 1 ? "Started. That's the hardest part done." : "Step done. +15 XP"); reRender(); }
function skip(id) { Q.skip.push(id); saveQ(); reRender(); }
async function finish(id) {
  const t = STATUS.todos.find(x => x.id === id); try { state.td[id] = true; } catch (e) {}
  Q.done++; if (!Q.days.includes(day())) Q.days.push(day()); saveQ(); addXP(50); appSave();
  const text = "Vibha finished a quest: " + (t ? t.t : "") + " ✅";
  try { if (navigator.share && confirm("Quest complete! Tell Dad?")) await navigator.share({ text }); } catch (e) {}
  reRender();
}

/* ---------- manga ---------- */
const INK = "#111";
const BODY = { hana: ["#fff", "M-12,42 L0,56 L12,42"], kenji: ["#222", ""], mori: ["#f5f5f5", "M-6,42 L0,70 L6,42"] };
function face(c, e) {
  let s = "";
  if (c === "hana") s += `<path d="M-42,-8 Q-50,52 -34,76 L34,76 Q50,52 42,-8 Q0,-64 -42,-8Z" fill="${INK}"/>`;
  s += `<path d="M-48,84 Q-46,46 0,42 Q46,46 48,84Z" fill="${BODY[c][0]}" stroke="${INK}" stroke-width="3"/>${BODY[c][1] ? `<path d="${BODY[c][1]}" fill="none" stroke="${INK}" stroke-width="3"/>` : ""}`;
  s += `<ellipse cx="0" cy="2" rx="34" ry="38" fill="#fff" stroke="${INK}" stroke-width="3"/>`;
  if (c === "hana") s += `<path d="M-36,-10 Q-32,-46 0,-44 Q32,-46 36,-10 Q24,-24 14,-12 Q6,-26 -4,-12 Q-14,-26 -26,-10Z" fill="${INK}"/><path d="M22,-30 l5,-6 l5,6 l-5,6z" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
  if (c === "kenji") s += `<path d="M-36,-6 L-42,-40 L-24,-30 L-18,-56 L-4,-36 L6,-60 L14,-34 L30,-52 L28,-28 L42,-34 L36,-6 Q0,-28 -36,-6Z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M-20,-30 L-14,-16 M4,-34 L4,-18 M22,-30 L16,-16" stroke="${INK}" stroke-width="2"/>`;
  if (c === "mori") s += `<path d="M-34,-12 Q-30,-46 0,-44 Q30,-46 34,-12 Q20,-30 0,-30 Q-20,-30 -34,-12Z" fill="#9ca3af" stroke="${INK}" stroke-width="2"/>`;
  const eye = x => {
    if (e === "happy") return `<path d="M${x - 7},6 Q${x},-3 ${x + 7},6" stroke="${INK}" stroke-width="3" fill="none"/>`;
    if (e === "shock") return `<circle cx="${x}" cy="4" r="6" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="4" r="1.8" fill="${INK}"/>`;
    return `<ellipse cx="${x}" cy="4" rx="5.5" ry="8.5" fill="${INK}"/><circle cx="${x + 2}" cy="0" r="2.2" fill="#fff"/>`;
  };
  s += e === "think" ? `${eye(-13)}<path d="M7,5 L19,5" stroke="${INK}" stroke-width="3"/>` : eye(-13) + eye(13);
  if (c === "mori") s += `<circle cx="-13" cy="4" r="11" fill="none" stroke="${INK}" stroke-width="2"/><circle cx="13" cy="4" r="11" fill="none" stroke="${INK}" stroke-width="2"/><path d="M-2,4 L2,4" stroke="${INK}" stroke-width="2"/><path d="M-12,22 Q0,16 12,22 Q0,20 -12,22Z" fill="#6b7280" stroke="${INK}" stroke-width="1.5"/>`;
  const brow = e === "determined" ? `<path d="M-21,-11 L-6,-6 M21,-11 L6,-6" stroke="${INK}" stroke-width="3"/>` : e === "shock" ? `<path d="M-20,-12 Q-13,-17 -6,-12 M6,-12 Q13,-17 20,-12" stroke="${INK}" stroke-width="2" fill="none"/>` : "";
  const mouth = { happy: `<path d="M-9,20 Q0,31 9,20Z" fill="${INK}"/>`, shock: `<ellipse cx="0" cy="24" rx="5" ry="7" fill="${INK}"/>`, determined: `<path d="M-7,24 L7,24" stroke="${INK}" stroke-width="3"/>`, think: `<circle cx="6" cy="24" r="3" fill="none" stroke="${INK}" stroke-width="2"/>` }[e] || `<path d="M-6,23 Q0,27 6,23" stroke="${INK}" stroke-width="2.5" fill="none"/>`;
  s += brow + (c === "mori" && e !== "shock" ? "" : mouth);
  if (e === "shock") s += `<path d="M30,-20 q6,10 0,14 q-6,-4 0,-14z" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
  if (e === "happy") s += `<path d="M-26,14 l4,-4 M-22,16 l4,-4 M22,14 l4,-4 M26,16 l4,-4" stroke="${INK}" stroke-width="1.5"/>`;
  return s;
}
const BG = {
  dots: `<defs><pattern id="dt" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.4" fill="#bbb"/></pattern></defs><rect width="360" height="240" fill="url(#dt)"/>`,
  speed: Array.from({ length: 36 }, (_, i) => { const a = i / 36 * Math.PI * 2; return `<line x1="${180 + Math.cos(a) * 70}" y1="${120 + Math.sin(a) * 50}" x2="${180 + Math.cos(a) * 300}" y2="${120 + Math.sin(a) * 300}" stroke="#222" stroke-width="${1 + (i % 3)}"/>`; }).join(""),
  lab: `<rect width="360" height="240" fill="#fafafa"/><path d="M0 40 H360 M0 80 H360 M60 0 V100 M140 0 V100 M220 0 V100 M300 0 V100" stroke="#e5e5e5"/><rect x="0" y="190" width="360" height="50" fill="#e5e5e5" stroke="${INK}" stroke-width="2"/>`,
  plain: ""
};
function arm(crash) {
  return `<g transform="translate(250,150)"><rect x="-22" y="30" width="44" height="12" fill="#ddd" stroke="${INK}" stroke-width="3"/><path d="M0,30 L-20,-10 L40,-30" stroke="${INK}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M0,30 L-20,-10 L40,-30" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="-20" cy="-10" r="6" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M40,-30 l14,-6 M40,-30 l14,6" stroke="${INK}" stroke-width="4"/>
    <g transform="translate(${crash ? 70 : 62},${crash ? 8 : 6}) rotate(${crash ? 35 : 0})"><path d="M-9,-12 L9,-12 L7,14 L-7,14Z" fill="#fff" stroke="${INK}" stroke-width="3"/></g>${crash ? `<path d="M78,-4 l10,-8 M84,6 l12,0 M78,16 l10,8" stroke="${INK}" stroke-width="3"/>` : ""}</g>`;
}
function graph(kind) {
  const ax = `<path d="M40 200 L40 30 M40 200 L330 200" stroke="${INK}" stroke-width="3"/><text x="44" y="26" font-size="13" font-weight="700">position</text><text x="292" y="220" font-size="13" font-weight="700">time</text><path d="M40 80 L330 80" stroke="${INK}" stroke-width="2" stroke-dasharray="7 6"/><text x="300" y="72" font-size="13" font-weight="800">cup</text>`;
  if (kind === "overshoot") return ax + `<path d="M40 200 L190 80 L230 48 Q250 40 270 60 L300 92" stroke="#dc2626" stroke-width="4" fill="none"/><text x="214" y="38" font-size="13" font-weight="800" fill="#dc2626">overshoot!</text><text x="80" y="170" font-size="12">same steep slope = full speed</text>`;
  return ax + `<path d="M40 200 C120 90 190 82 330 80" stroke="#16a34a" stroke-width="4" fill="none"/><text x="70" y="120" font-size="12">steep = fast</text><text x="232" y="104" font-size="12">flat = slowing to a stop</text>`;
}
const EP = { 1: { title: "The Overshooting Arm", panels: [
  { k: "title", t: "HANA'S ENGINEERING FILES", sub: "Episode 1 · The Overshooting Arm" },
  { bg: "lab", art: arm(true), chars: [["hana", "shock", 80, 130, 1]], sfx: "CRASH!!", say: [["Demo day is TOMORROW and our robot arm keeps smashing the cup!", 4, 6]] },
  { bg: "dots", chars: [["kenji", "normal", 250, 130, 1.05]], say: [["I programmed it simple: full speed to the cup, then stop.", 6, 8]] },
  { bg: "plain", chars: [["mori", "normal", 90, 130, 1.05], ["kenji", "shock", 270, 140, .8]], cap: "Professor Mori, robotics club", say: [["Nothing with mass stops instantly. Let's draw what 'full speed, then stop' looks like.", 4, 5]] },
  { bg: "plain", art: graph("overshoot"), say: [["Speed is how steep the position line is. Mathematicians call that steepness the DERIVATIVE.", 4, 62]] },
  { bg: "dots", chars: [["hana", "think", 180, 135, 1.1]], think: [["So the derivative tells me how fast the position is changing... right at that moment.", 6, 6]] },
  { k: "choice", q: "Hana has one night to fix it. What should the arm do?", opts: [
      { t: "Cut the power right when it reaches the cup", ok: false, res: [{ bg: "lab", art: arm(true), chars: [["kenji", "shock", 80, 130, .9]], sfx: "CRASH (again)", say: [["It's still moving when the power cuts. Momentum doesn't care about our plan!", 4, 6]] }] },
      { t: "Slow down as it gets closer: speed shrinks with the distance left", ok: true, res: [{ bg: "plain", art: graph("smooth"), say: [["The slope shrinks to ZERO exactly at the cup. A smooth stop!", 4, 62]] }] }] },
  { bg: "speed", chars: [["hana", "happy", 180, 135, 1.15]], sfx: "IT WORKS!", say: [["Speed proportional to the distance left. The arm glides in!", 4, 6]] },
  { bg: "plain", chars: [["mori", "happy", 90, 135, 1], ["kenji", "shock", 270, 140, .85]], say: [["You just built a proportional controller. Cruise control, drones and elevators all use it.", 4, 6], ["Wait... so calculus is how robots know when to slow down?", 46, 64]] },
  { bg: "dots", chars: [["hana", "shock", 110, 140, 1]], art: `<g transform="translate(270,70)"><rect x="-28" y="-44" width="56" height="88" rx="8" fill="#fff" stroke="${INK}" stroke-width="3"/><text x="0" y="-12" text-anchor="middle" font-size="10" font-weight="800">REMINDER</text><text x="0" y="6" text-anchor="middle" font-size="9">Big deadline</text><text x="0" y="18" text-anchor="middle" font-size="9">due Friday</text></g>`, sfx: "bzzt", say: [["...I've been coasting at full speed on my own deadlines too. Same crash, just slower.", 4, 70]] },
  { bg: "plain", chars: [["mori", "determined", 180, 135, 1.05]], say: [["Same rule as the arm. The closer the deadline, the more you act. One small step today, not a crash on Friday.", 4, 6]] },
  { k: "quiz", qs: [
      ["The derivative of position tells you the...", ["speed (how fast it changes)", "distance to the cup", "weight of the arm"], 0, "Derivative = rate of change. For position, that's speed."],
      ["On a position graph, a steeper line means...", ["moving faster", "moving slower", "stopped"], 0, "Steep = more position change per second = faster."],
      ["Where the curve goes flat at the cup, the speed is...", ["zero", "at its maximum", "negative"], 0, "Flat line = position not changing = speed zero. Smooth stop."]] },
  { k: "end" }] } };

let cur = null, reveal = 0, xpGiven = false;
function panelHTML(p) {
  if (p.k === "title") return `<div class="mg-p mg-title"><div style="font-size:12px;letter-spacing:.2em">MANGA LESSON</div><div style="font-size:26px;font-weight:900;line-height:1.1;margin:8px 0">${p.t}</div><div style="font-weight:700">${p.sub}</div></div>`;
  if (p.k === "choice") return `<div class="mg-p mg-choice" id="mgc"><div style="font-weight:900;font-size:17px;margin-bottom:10px">YOUR CALL</div><div style="font-weight:700;margin-bottom:10px">${p.q}</div>${p.opts.map((o, i) => `<button class="mg-opt" onclick="MANGA.choose(${i})">${o.t}</button>`).join("")}<div id="mgres"></div></div>`;
  if (p.k === "quiz") return `<div class="mg-p mg-choice"><div style="font-weight:900;font-size:17px">POWER CHECK</div><div class="mg-s">3 quick taps. +10 XP each on the first try.</div>${p.qs.map((q, i) => `<div style="margin-top:12px"><b>${i + 1}. ${q[0]}</b>${q[1].map((o, j) => `<button class="mg-opt" id="q${i}_${j}" onclick="MANGA.answer(${i},${j})">${o}</button>`).join("")}<div class="mg-s" id="qx${i}"></div></div>`).join("")}</div>`;
  if (p.k === "end") return `<div class="mg-p mg-choice"><div style="font-weight:900;font-size:17px">END OF EPISODE ${cur.n}</div><p>Hana's rule: <b>${p.rule || "the closer the deadline, the more you act."}</b> One small step today.</p><button class="mg-opt mg-go" onclick="MANGA.close(true)">⚔️ Go to my quest</button><button class="mg-opt" onclick="MANGA.teach()">✏️ ${p.teachBtn || "Explain derivatives in one panel, send it to Dad"}</button><p class="mg-s">A new episode arrives every Sunday night.</p></div>`;
  let svg = (BG[p.bg] || "") + (p.art || "") + (p.board ? board(p.board) : "");
  (p.chars || []).forEach(([c, e, x, y, sc]) => { svg += `<g transform="translate(${x},${y}) scale(${sc || 1})">${face(c, e)}</g>`; });
  let h = `<div class="mg-p">` + (p.flow ? `<div class="mg-flow">${p.flow.map(([t, c]) => `<div class="mg-fb"><span class="mg-nm">${NAME[c]}</span>${t}</div>`).join("")}${p.think ? `<div class="mg-fb mg-think">${p.think}</div>` : ""}</div>` : "") + `<svg viewBox="0 0 360 240" style="display:block;width:100%">${svg}</svg>`;
  if (p.sfx) h += `<div class="mg-sfx">${p.sfx}</div>`;
  if (p.cap) h += `<div class="mg-cap">${p.cap}</div>`;
  (p.say || []).forEach(([t, x, y]) => { h += `<div class="mg-bub" style="left:${x}%;top:${y}%">${t}</div>`; });
  (Array.isArray(p.think) ? p.think : []).forEach(([t, x, y]) => { h += `<div class="mg-bub mg-think" style="left:${x}%;top:${y}%">${t}</div>`; });
  return h + `</div>`;
}
const CSS = `.mg-ov{position:fixed;inset:0;z-index:50;background:#e7e5e4;overflow-y:auto;-webkit-overflow-scrolling:touch;color:#111;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.mg-bar{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;background:#111;color:#fff;padding:10px 14px;font-weight:800}
.mg-bar button{background:#fff;color:#111;border:0;border-radius:10px;padding:8px 12px;font-weight:800;font-size:14px;cursor:pointer}
.mg-wrap{max-width:520px;margin:0 auto;padding:14px 12px 60px}
.mg-p{position:relative;background:#fff;border:3px solid #111;margin:0 0 14px;overflow:hidden;box-shadow:4px 4px 0 #111}
.mg-title{padding:34px 18px;text-align:center;background:#111;color:#fff}
.mg-choice{padding:16px}
.mg-bub{position:absolute;max-width:56%;background:#fff;border:2.5px solid #111;border-radius:18px;padding:7px 10px;font-size:13.5px;font-weight:700;line-height:1.3}
.mg-think{border-style:dashed;border-radius:24px}
.mg-sfx{position:absolute;right:10px;bottom:10px;font-size:26px;font-weight:900;font-style:italic;color:#fff;-webkit-text-stroke:2px #111;transform:rotate(-8deg);letter-spacing:.04em}
.mg-cap{position:absolute;left:0;bottom:0;background:#fef9c3;border-top:2px solid #111;border-right:2px solid #111;padding:4px 8px;font-size:12px;font-weight:700}
.mg-opt{display:block;width:100%;text-align:left;margin-top:8px;padding:12px;border:2.5px solid #111;border-radius:12px;background:#fff;font:inherit;font-weight:700;cursor:pointer;color:#111;min-height:46px}
.mg-opt.ok{background:#bbf7d0}.mg-opt.no{background:#fecaca}.mg-go{background:#111;color:#fff}
.mg-s{font-size:13px;color:#444;margin-top:4px}
.mg-flow{display:grid;gap:6px;padding:10px 10px 0}.mg-fb{background:#fff;border:2.5px solid #111;border-radius:16px;padding:7px 10px;font-size:14px;font-weight:700;line-height:1.35}.mg-nm{display:block;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#555}
.mg-more{display:flex;gap:6px;flex-wrap:wrap;margin:-6px 0 14px}.mg-more button{border:2px solid #111;background:#fff;color:#111;border-radius:10px;padding:6px 10px;font-weight:700;font-size:13px;cursor:pointer;min-height:36px}`;
function open(n) {
  cur = EP[n]; if (!cur) return;
  if (!document.getElementById("mgcss")) { const st = document.createElement("style"); st.id = "mgcss"; st.textContent = CSS; document.head.append(st); }
  const ov = document.createElement("div"); ov.className = "mg-ov"; ov.id = "mgov";
  ov.innerHTML = `<div class="mg-bar"><span style="flex:1">Ep ${n} · ${cur.title}</span><button onclick="MANGA.close()">Close</button></div><div class="mg-wrap" id="mgw"></div>`;
  document.body.append(ov); document.body.style.overflow = "hidden";
  cur.n = n; cur.quiz = {}; reveal = cur.panels.findIndex(p => p.k === "choice"); xpGiven = !!Q.ep[n];
  document.getElementById("mgw").innerHTML = cur.panels.slice(0, reveal + 1).map(panelHTML).join("");
}
function choose(i) {
  const c = cur.panels[reveal], o = c.opts[i], box = document.getElementById("mgres");
  box.innerHTML = o.res.map(panelHTML).join("") + (o.ok ? "" : `<div class="mg-s" style="margin:6px 0 4px">That's what happened. Pick again.</div>`);
  document.querySelectorAll("#mgc .mg-opt").forEach((b, j) => { if (j === i) b.classList.add(o.ok ? "ok" : "no"); });
  if (o.ok) { document.querySelectorAll("#mgc .mg-opt").forEach(b => b.disabled = true); document.getElementById("mgw").insertAdjacentHTML("beforeend", cur.panels.slice(reveal + 1).map(panelHTML).join("")); }
}
function answer(i, j) {
  const q = cur.panels.find(p => p.k === "quiz").qs[i]; if (cur.quiz[i] === "ok") return;
  const ok = j === q[2], b = document.getElementById(`q${i}_${j}`); b.classList.add(ok ? "ok" : "no");
  document.getElementById("qx" + i).textContent = q[3];
  if (ok) { if (cur.quiz[i] !== "tried" && !xpGiven) addXP(10); cur.quiz[i] = "ok"; } else cur.quiz[i] = "tried";
  if (Object.values(cur.quiz).filter(v => v === "ok").length === 3 && !Q.ep[cur.n]) { Q.ep[cur.n] = day(); saveQ(); addXP(20); appSave(); toast("Episode complete! +20 XP"); }
}
async function teach() {
  const text = cur && cur.teach ? cur.teach : "Vibha explains derivatives in one panel (photo attached): the derivative is how fast something changes, the slope at one moment.";
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { return; }
  toast("Draw it on paper, snap a photo, send it to Dad.");
}
function close(toQuest) { const ov = document.getElementById("mgov"); if (ov) ov.remove(); document.body.style.overflow = ""; appSave(); reRender(); if (toQuest) setTimeout(() => { const m = document.getElementById("mw"); if (m) m.scrollIntoView({ behavior: "smooth" }); }, 80); }
function mangaCard() {
  const ns = Object.keys(EP).map(Number).sort((a, b) => b - a), n = ns[0], e = EP[n], done = !!Q.ep[n];
  let h = `<div class="card" onclick="MANGA.open(${n})" style="cursor:pointer;display:flex;gap:12px;align-items:center;margin-bottom:14px;background:#fafafa;color:#111;border:3px solid #111;box-shadow:4px 4px 0 #111">
    <svg viewBox="-50 -60 100 150" width="56" height="84" style="flex:none">${face("hana", "determined")}</svg>
    <span style="flex:1;min-width:0"><b style="display:block;font-size:16px">Hana's Engineering Files</b><span style="font-size:13px;color:#444">Manga · Ep ${n} · ${e.title} · 6 min${done ? " · read ✓" : " · NEW"}</span></span>
    <span class="mw-btn" style="background:#111;color:#fff;display:inline-flex;align-items:center">Read</span></div>`;
  if (ns.length > 1) h += `<div class="mg-more"><span style="font-size:13px;align-self:center">Earlier:</span>${ns.slice(1, 7).map(k => `<button onclick="MANGA.open(${k})">Ep ${k}${Q.ep[k] ? " ✓" : ""}</button>`).join("")}</div>`;
  if (!document.getElementById("mgcss")) { const st = document.createElement("style"); st.id = "mgcss"; st.textContent = CSS; document.head.append(st); }
  return h;
}
// Weekly episodes: written by Gemini every Sunday night (learn-hub repo), checked there and again here.
const NAME = { hana: "Hana", kenji: "Kenji", mori: "Prof. Mori" }, CH = ["hana", "kenji", "mori"], EXS = ["normal", "happy", "shock", "think", "determined"], BGS = ["dots", "speed", "lab", "plain"], POS = { left: 80, center: 180, right: 280 };
const T = (v, n) => esc(String(v == null ? "" : v).slice(0, n));
const BLOCK = /\b(sex|porn|nude|naked|drug|weed|cannabis|cocaine|alcohol|beer|wine|vodka|drunk|vape|vaping|smok|cigar|gambl|casino|betting|gun|rifle|weapon|bomb|kill|suicide|self-harm|cutting|dating|kiss|hack)/i;
function board(lines) { return `<g><rect x="95" y="14" width="170" height="${18 + lines.length * 22}" rx="6" fill="#fff" stroke="${INK}" stroke-width="3"/>${lines.map((l, i) => `<text x="180" y="${38 + i * 22}" text-anchor="middle" font-size="15" font-weight="800">${l}</text>`).join("")}</g>`; }
function cv(p) {
  if (!p || typeof p !== "object") return null;
  const bd = Array.isArray(p.board) && p.board.length ? p.board.slice(0, 3).map(l => T(l, 30)) : null;
  const chars = (Array.isArray(p.chars) ? p.chars : []).slice(0, 2).filter(c => Array.isArray(c) && CH.includes(c[0])).map(c => [c[0], EXS.includes(c[1]) ? c[1] : "normal", POS[c[2]] || 180, bd ? 175 : 135, bd ? .8 : 1]);
  const flow = (Array.isArray(p.say) ? p.say : []).slice(0, 2).filter(x => Array.isArray(x)).map(x => [T(x[1], 140), CH.includes(x[0]) ? x[0] : "hana"]);
  return { bg: BGS.includes(p.bg) ? p.bg : "plain", chars, flow, think: p.think ? T(p.think, 140) : "", sfx: T(p.sfx, 18), cap: T(p.cap, 60), board: bd };
}
function convert(e) {
  const n = +e.n; if (!(n >= 2 && n < 1000) || BLOCK.test(JSON.stringify(e))) return null;
  const before = (e.panels || []).slice(0, 8).map(cv).filter(Boolean), after = (e.after || []).slice(0, 4).map(cv).filter(Boolean);
  const c = e.choice || {}, opts = (c.opts || []).slice(0, 3).map(o => ({ t: T(o.t, 90), ok: o.ok === true, res: [cv(o.res)].filter(Boolean) }));
  const qs = (e.quiz || []).slice(0, 3).map(q => [T(q[0], 110), (q[1] || []).slice(0, 3).map(o => T(o, 70)), +q[2], T(q[3], 140)]).filter(q => q[1].length === 3 && q[2] >= 0 && q[2] < 3);
  if (before.length < 3 || opts.filter(o => o.ok).length !== 1 || opts.length < 2 || qs.length !== 3) return null;
  return { n, title: T(e.title, 60), teach: String(e.teach || "").slice(0, 220), panels: [{ k: "title", t: "HANA'S ENGINEERING FILES", sub: `Episode ${n} · ${T(e.title, 60)}` }, ...before, { k: "choice", q: T(c.q, 120), opts }, ...after, { k: "quiz", qs }, { k: "end", rule: T(e.rule, 110), teachBtn: `Explain ${T(e.topic, 40)} in one panel, send it to Dad` }] };
}
fetch("/learn-hub/manga/episodes.json", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(j => {
  if (!j || !Array.isArray(j.items)) return; let added = 0;
  j.items.forEach(e => { try { const x = convert(e); if (x) { EP[x.n] = x; added++; } } catch (err) {} });
  if (added) reRender();
}).catch(() => {});
window.QUEST = { html: () => questHTML() + mangaCard() + '<div class="cxslot" data-track="eng"></div>', step, skip, finish };
window.MANGA = { open, close, choose, answer, teach };
if (window.MW) MW.mount();
})();
