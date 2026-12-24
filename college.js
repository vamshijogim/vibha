/* College page: every school, to-do, date, cost and question is a row that opens.
   A row opens inside the app: the steps, what to do, and the official page when there is one.
   Personal facts come only from the locked status file; this file holds public college links. */
(() => {
const A = "https://", L = [ // words in a row -> official pages (addresses checked 12/23/2026)
 [/live m[aá]s|taco bell/i, [["Live Más Scholarship: rules and application", "tacobellfoundation.org/live-mas-scholarship/"], ["Who can apply (read this first)", "tacobellfoundation.org/live-mas-scholarship/eligibilityfaq/"]]],
 [/take care of texas/i, [["Take Care of Texas student art contest", "takecareoftexas.org/education/take-care-texas-art-contest"]]],
 [/frisco education foundation|\bFEF\b/i, [["Frisco Education Foundation scholarships", "www.friscoisd.org/departments/frisco-education-foundation/student-scholarships"]]],
 [/\bSWE\b|women engineers/i, [["SWE scholarship application", "swe.org/apply-for-a-swe-scholarship/"]]],
 [/ashrae/i, [["ASHRAE scholarship application", "info.ashrae.org/ScholarshipApplication/"]]],
 [/food bank/i, [["North Texas Food Bank: volunteer", "ntfb.org/get-involved/volunteer/"]]],
 [/parchment|transcript/i, [["Parchment: order a transcript", "www.parchment.com"]]],
 [/ap stat/i, [["AP Statistics exam: official page", "apcentral.collegeboard.org/courses/ap-statistics/exam"]]],
 [/\bAP\b.*(exam|score)/i, [["AP exam dates and fees", "apcentral.collegeboard.org/courses/exam-dates-and-fees"]]],
 [/applytexas/i, [["ApplyTexas", "applytexas.org"]]],
 [/graduat|liberty/i, [["Liberty High School", "www.friscoisd.org/o/lhs"]]],
 [/fair|event/i, [], "ou", [["OU events and the Majors and Minors Fair", "www.ou.edu/admissions/visit/events"]]]];
const S = { // schools
 utd: [/\bUTD\b|UT Dallas|texas at dallas|\bAES\b/i, "UTD", "#ad4a08", [["Steps after you are admitted", "enroll.utdallas.edu/freshman/steps-after-admission/"], ["First-year housing", "housing.utdallas.edu/resources/first-year-housing/"]], [[/residen|in-state|decision/i, "Texas residency: UTD Registrar", "registrar.utdallas.edu/residence/"]]],
 ou: [/\bOU\b|oklahoma/i, "OU", "#841617", [["Accept your offer: enrollment steps", "www.ou.edu/admissions/admitted/enrollment-commitment"], ["OU scholarships", "www.ou.edu/admissions/affordability/scholarships"], ["OU events", "www.ou.edu/admissions/visit/events"]], []],
 ttu: [/texas tech|\bTTU\b/i, "TTU", "#c00", [["Freshman scholarships", "www.depts.ttu.edu/scholarships/incFreshman.php"], ["Cost and value", "www.depts.ttu.edu/admissions/value/"]], []],
 smu: [/\bSMU\b|southern methodist/i, "SMU", "#354ca1", [["How to apply to SMU", "www.smu.edu/admission/apply/undergraduate-admission/process"]], []],
 am: [/a&m|\bTAMU\b/i, "A&M", "#500000", [["Texas A&M admissions", "admissions.tamu.edu"]], []],
 ut: [/ut austin|texas at austin/i, "UT", "#a84c00", [["MyStatus: see your application", "admissions.utexas.edu/mystatus/"]], []],
 utsa: [/\bUTSA\b/i, "SA", "#0c2340", [["Check your UTSA status", "future.utsa.edu/check-status/"]], []],
 uh: [/\bUH\b|houston/i, "UH", "#c8102e", [["UH freshman applications", "www.uh.edu/undergraduate-admissions/apply/incoming-freshman/"]], []] };
const x = escapeH, ok = u => /^https:\/\//.test(u || "");
const school = t => Object.keys(S).filter(k => S[k][0].test(t));
function links(t, u, brief) {
  const out = [], add = (n, v) => { v = ok(v) ? v : A + v; if (!out.some(o => o[1].replace(/\/$/, "") === v.replace(/\/$/, ""))) out.push([n, v]); };
  if (ok(u)) add("Open the official page", u);
  for (const r of L) if (r[0].test(t)) { r[1].forEach(l => add(l[0], l[1])); if (r[2] && school(t).includes(r[2])) r[3].forEach(l => add(l[0], l[1])); }
  const named = out.length > (ok(u) ? 1 : 0);
  school(t).forEach(k => { S[k][4].forEach(s => { if (s[0].test(t)) add(s[1], s[2]); }); if (!named || !brief) S[k][3].slice(0, brief ? 1 : 9).forEach(l => add(l[0], l[1])); });
  return out;
}
const linkHTML = ls => ls.map(l => `<a class="cg-lk" href="${x(l[1])}" target="_blank" rel="noopener noreferrer"><span>${x(l[0])}<small>${x(l[1].replace(/^https:\/\/(www\.)?/, "").split("/")[0])}</small></span><span aria-hidden="true">↗</span></a>`).join("");
const pill = s => `<span class="cg-p ${/admit|accept|award/i.test(s) ? "g" : /progress|review|submit|pending/i.test(s) ? "b" : /stretch|optional|maybe/i.test(s) ? "o" : ""}">${x(s)}</span>`;
const ab = n => { const k = school(n)[0]; return k ? [S[k][1], S[k][2]] : [n.replace(/[^A-Z]/g, "").slice(0, 3) || n.slice(0, 2).toUpperCase(), "#0071e3"]; };
const row = (k, i, t, sub, chip) => `<div class="cg-r"><button class="cg-o" onclick="CG.open('${k}',${i})"><span><b>${x(t)}</b>${sub ? `<small>${x(sub)}</small>` : ""}</span>${chip || ""}</button></div>`;
const list = (h, rows) => rows.length ? `<section><h2>${h}</h2><div class="cg-l">${rows.join("")}</div></section>` : "";
const todos = () => (STATUS.todos || []).slice().sort((a, b) => (a.due || "9").localeCompare(b.due || "9"));
const who = w => w === "Parents" ? "Mom or Dad does this one" : "";
let more = 0, cur = null;
function todoRow(t) { const d = !!state.td[t.id], i = STATUS.todos.indexOf(t); return `<div class="cg-r ${d ? "dn" : ""}"><button class="cg-ck" aria-pressed="${d}" aria-label="${d ? "Not done" : "Mark done"}: ${x(t.t)}" onclick="tdToggle('${x(t.id)}')"><i>✓</i></button><button class="cg-o" onclick="CG.open('todo',${i})"><span><b>${x(t.t)}</b><small>${x([who(t.who), (t.how || []).length + ((t.how || []).length === 1 ? " step" : " steps")].filter(Boolean).join(" · "))}</small></span>${t.due && !d ? dchip(t.due) : ""}</button></div>`; }
const cf = () => (state.cf = state.cf || {});

function schoolsHTML(n) { return (STATUS.schools || []).slice(0, n || 99).map((s, i) => { const m = ab(s.n); return `<button class="cg-c" onclick="CG.open('school',${i})"><span class="cg-m" style="--mc:${m[1]}">${x(m[0])}</span><span class="cg-n">${x(s.n)}</span>${pill(s.s)}<span class="no">${x(s.note || "")}</span><span class="go">Open ›</span></button>`; }).join(""); }
function page() {
  const sz = season(), items = allSch(), sub = items.filter(s => ["sub", "won"].includes(sget(s.id).st)).length;
  let h = `<div class="cg-h">College</div>`;
  if (STATUS_STATE !== "ok") h += lockCard(); else {
    const T = todos(), open = T.filter(t => !state.td[t.id]), done = T.filter(t => state.td[t.id]);
    h += `<p class="cg-s">Updated ${fmtD(STATUS.updated)}. Tap anything to see what to do.</p>${staleNote()}<div class="cg-sc">${schoolsHTML()}</div><div class="cg-g"><div>`;
    h += `<section><h2>Your to-dos</h2><div class="cg-l">${open.map(todoRow).join("") || `<div class="cg-r" style="padding:16px">All done. Nice.</div>`}${more ? done.map(todoRow).join("") : ""}${done.length ? `<button class="cg-more" onclick="CG.more()">${more ? "Hide finished" : "Show " + done.length + " finished"}</button>` : ""}</div></section>`;
    h += goals(sz);
    h += list("Events for you", (STATUS.events || []).map((e, i) => row("event", i, e.t, e.where || "", e.date ? dchip(e.date) : "")));
    h += list("Your visa: what to know", (STATUS.imm || []).map((m, i) => row("visa", i, m.t, m.note || "", m.due ? dchip(m.due) : "")));
    h += list("Cost and aid", (STATUS.money || []).map((m, i) => row("money", i, m.split(": ")[0], m.split(": ").slice(1).join(": "))));
    h += `</div><div>`;
    h += list("Questions for you", (STATUS.confirm || []).map((t, i) => { const a = cf()[t], q = t.split(": "); return row("confirm", i, q.length > 1 ? q[0] : t, a ? "Your answer: " + a : q.slice(1).join(": ") || "Tap to answer"); }));
    h += list("Scholarships", [row("sch", 0, "Scholarship tracker", sub + " submitted, " + items.length + " tracked")]);
    if ((STATUS.opps || []).length) h += `<section>${oppsCard(STATUS.opps)}</section>`;
    h += tools() + `</div></div>`;
    return h;
  }
  return h + `<div class="cg-g"><div>${goals(sz)}</div><div>${tools()}</div></div>`;
}
const goals = sz => `<section><h2>${x(sz.n)} goals</h2><div class="cg-l">${sz.items.map((it, i) => `<div class="cg-r ${state.col[it[0]] ? "dn" : ""}"><button class="cg-ck" aria-pressed="${!!state.col[it[0]]}" aria-label="Mark: ${x(it[1])}" onclick="colCheck('${it[0]}')"><i>✓</i></button><button class="cg-o" onclick="CG.open('goal',${i})"><span><b>${x(it[1])}</b>${it[2] ? `<small>${x(it[2])}</small>` : ""}</span>${state.col[it[0]] || !itemDate(it, sz) || dTo(itemDate(it, sz)) < -5 ? "" : dueTag(itemDate(it, sz))}</button></div>`).join("")}</div></section>`;
const tools = () => `<section><h2>More</h2><div class="cg-l">${window.MYPATH ? `<div class="cg-r"><button class="cg-o" data-mypath><span><b>My direction</b><small>Type a goal. Steps and topics follow it, every year</small></span></button></div>` : ""}${window.CLASSPATH && (!window.MYPATH || MYPATH.field().id === "mech") ? `<div class="cg-r"><button class="cg-o" data-cpo="utdme"><span><b>My classes: UTD Mechanical</b><small>Every semester, what it teaches, clubs and internships</small></span></button></div>` : ""}${[["collegeplan", "Engineering prep", "What to learn before the first day"], ["mentor", "Weekly check-in", "Two minutes with your mentor"]].map(r => `<div class="cg-r"><button class="cg-o" onclick="go('${r[0]}')"><span><b>${r[1]}</b><small>${r[2]}</small></span></button></div>`).join("")}<div class="cg-r"><details class="safe" style="padding:14px 6px;width:100%"><summary style="min-height:28px">Stay safe online</summary>${SAFE_RULES.map(t => `<p class="m-sub">• ${x(t)}</p>`).join("")}</details></div>${STATUS_STATE === "ok" ? `<div class="cg-r"><button class="cg-o" onclick="if(confirm('Lock college status on this device? You will need your Vibha link to open it again.'))forgetDevice()"><span><b>Lock college status on this device</b></span></button></div>` : ""}</div></section>`;

const GOAL = { sf1: ["Write down every final with its date.", "Work backwards: hardest subject first, 45 minutes a day.", "Do one old test under time, then fix what you missed."], sf2: ["Open the scholarship tracker and pick the nearest date.", "Check that you are allowed to receive it.", "Reuse one story from your story bank."], sf3: ["Sign in to each college portal.", "Open Financial Aid, then To-Do or Checklist.", "Write down anything marked missing and show Dad."], sf4: ["Open each college's housing page.", "Write down the opening date, the deposit and the last date.", "Agree on one plan with Dad before paying anything."], sf5: ["Pick two teachers who know your work.", "Ask in person, then send a short thank-you email with your dates.", "Give them at least three weeks."] };
function body(k, i) {
  if (k === "school") { const s = STATUS.schools[i], ks = school(s.n), has = t => ks.length ? school(t).some(q => ks.includes(q)) : t.includes(s.n), T = todos().filter(t => has(t.t) && !state.td[t.id]), M = (STATUS.money || []).filter(has), C = (STATUS.confirm || []).filter(has);
    return { t: s.n, h: `${pill(s.s)}${s.due ? " " + dchip(s.due) : ""}<p>${x(s.note || "")}</p>${T.length ? `<h4>To do for this school</h4><div class="cg-l" style="box-shadow:none;border:1px solid var(--ln)">${T.map(todoRow).join("")}</div>` : ""}${M.length ? `<h4>Cost and aid</h4>${M.map(m => `<p>${x(m)}</p>`).join("")}` : ""}${C.length ? `<h4>Still open</h4>${C.map(m => `<p>${x(m)}</p>`).join("")}` : ""}<h4>Official pages</h4>`, l: links(s.n, s.url) }; }
  if (k === "todo") { const t = STATUS.todos[i], q = (state.tdst = state.tdst || {})[t.id] || []; return { t: t.t, d: t.due, id: t.id, h: `${t.due ? dchip(t.due) + ` <span class="m-sub">${fmtD(t.due)}</span>` : ""}${who(t.who) ? `<p>${who(t.who)}. Remind them if the date is close.</p>` : ""}${(t.how || []).length ? `<h4>How to do it</h4>${t.how.map((s, n) => `<label class="cg-st"><input type="checkbox" ${q[n] ? "checked" : ""} onchange="CG.step('${x(t.id)}',${n},this.checked)"><span>${x(s)}</span></label>`).join("")}` : ""}`, l: links(t.t, t.url, 1), b: `<button class="m-btn" onclick="tdToggle('${x(t.id)}');CG.close()">${state.td[t.id] ? "Not done yet" : "Mark done"}</button>` }; }
  if (k === "confirm") { const t = STATUS.confirm[i], a = cf()[t] || ""; return { t: t.split(": ")[0], h: `${t.includes(": ") ? `<p>${x(t.split(": ").slice(1).join(": "))}</p>` : ""}<h4>Your answer</h4><div class="cg-b" style="margin-top:4px">${["Yes", "No", "Not sure yet"].map(v => `<button class="chip" aria-pressed="${a === v}" onclick="CG.ans(${i},'${v}')">${v}</button>`).join("")}</div><input class="chat-in" id="cgA" style="margin-top:12px" placeholder="Or type it" value="${x(/^(Yes|No|Not sure yet)$/.test(a) ? "" : a)}" onchange="if(this.value.trim())CG.ans(${i},this.value.trim().slice(0,200))">`, l: links(t, "", 1), b: `<button class="m-btn" onclick="CG.dad(${i})">Send to Dad</button>` }; }
  if (k === "event") { const e = STATUS.events[i]; return { t: e.t, d: e.date, h: `${e.date ? dchip(e.date) + ` <span class="m-sub">${fmtD(e.date)}</span>` : ""}<p>${x([e.where, e.why].filter(Boolean).join(". "))}</p>`, l: links(e.t + " " + (e.where || "") + " event", e.url, 1) }; }
  if (k === "visa") { const m = STATUS.imm[i]; return { t: m.t, d: m.due, h: `${m.due ? dchip(m.due) : ""}<p>${x(m.note || "")}</p><p class="m-sub">Keep this in the family. Ask Dad before you act on it.</p>`, l: ok(m.url) ? links("", m.url) : [] }; }
  if (k === "money") { const m = STATUS.money[i]; return { t: m.split(": ")[0], h: `<p>${x(m.split(": ").slice(1).join(": "))}</p><h4>What to compare</h4><p>Add tuition, housing and food. Take away every award. The number left is what the family pays each year.</p>`, l: links(m) }; }
  if (k === "goal") { const sz = season(), it = sz.items[i], g = GOAL[it[0]] || []; return { t: it[1], d: itemDate(it, sz), h: `<p>${x(it[2] || "")}</p>${g.length ? `<h4>How to do it</h4>${g.map((s, n) => `<label class="cg-st"><input type="checkbox" ${((state.tdst || {})[it[0]] || [])[n] ? "checked" : ""} onchange="CG.step('${it[0]}',${n},this.checked)"><span>${x(s)}</span></label>`).join("")}` : ""}`, l: STATUS_STATE === "ok" && /housing|portal|aid|deposit|orientation/i.test(it[1]) ? (STATUS.schools || []).filter(s => /admit/i.test(s.s)).flatMap(s => links(s.n + " " + it[1]).slice(0, /housing/i.test(it[1]) ? 2 : 1)) : links(it[1], "", 1), b: `<button class="m-btn" onclick="colCheck('${it[0]}');CG.close()">${state.col[it[0]] ? "Not done yet" : "Mark done"}</button>${it[0] === "sf2" ? `<button class="m-btn alt" onclick="CG.close();go('aid')">Scholarship tracker</button>` : ""}` }; }
}
function open(k, i) {
  if (k === "sch") return go("aid");
  const o = body(k, i); if (!o) return; cur = [k, i, o]; const d = document.getElementById("dlg"); d.classList.add("cg-d"); d.setAttribute("aria-label", o.t);
  d.innerHTML = `<div class="tp"><h3>${x(o.t)}</h3><button class="cg-x" aria-label="Close" onclick="CG.close()">✕</button></div>${o.h}${linkHTML(o.l)}<div class="cg-b">${o.b || ""}${o.d && dTo(o.d) >= 0 ? `<button class="m-btn alt" onclick="CG.plan()">Add to my plan</button>` : ""}</div>`;
  if (!d.open) d.showModal(); d.scrollTop = 0; const f = d.querySelector(".cg-x"); if (f) f.focus({ preventScroll: true });
}
const close = () => document.getElementById("dlg").close();
document.getElementById("dlg").addEventListener("close", e => e.target.classList.remove("cg-d"));
async function say(text) { try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { return; } try { await navigator.clipboard.writeText(text); toast("Copied. Paste it to Dad."); } catch (e) { prompt("Copy this and send it to Dad:", text); } }
window.CG = { open, close, links, more() { more = !more; render(); },
  openTodo(id) { const i = (STATUS.todos || []).findIndex(t => t.id === id); if (i >= 0) open("todo", i); },
  step(id, n, v) { const s = state.tdst = state.tdst || {}; (s[id] = s[id] || [])[n] = v; save(); },
  ans(i, v) { cf()[STATUS.confirm[i]] = v; save(); render(); open("confirm", i); },
  dad(i) { const t = STATUS.confirm[i], a = cf()[t]; if (!a) return toast("Pick or type an answer first"); say("Dad, about: " + t + "\nMy answer: " + a); },
  plan() { const o = cur && cur[2]; if (!o) return; if (state.tasks.some(t => t.t === o.t.slice(0, 80) && !t.done)) return toast("Already in your plan"); state.tasks.push({ id: Date.now(), t: o.t.slice(0, 80), s: "Other", type: "College", d: o.d, done: false }); save(); toast("Added to Plan"); } };

window.renderStatus = renderStatus = renderCollegeTab = function () { appEl.innerHTML = page(); };
const old = statusCard;
statusCard = function () { if (STATUS_STATE !== "ok") return old();
  const T = todos().filter(t => !state.td[t.id]).slice(0, 3);
  return `<div class="cg-l"><div class="cg-r" style="padding:14px"><b>${x(STATUS.headline || "Where things stand")}</b></div>${(STATUS.schools || []).slice(0, 4).map((s, i) => row("school", i, s.n, "", pill(s.s))).join("")}${T.map(todoRow).join("")}<button class="cg-more" onclick="go('college')">Open College</button></div>`; };
if (["college", "status", "today"].includes(state.view)) render();
})();
