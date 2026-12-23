/* Launch: extra interactive pieces for Vibha's app (part of the Mana Illu family).
   Adds, without changing anything she already has:
   - Today: a deadline flipper (swipe or tap the arrows) and a 14-day strip
   - Aid tracker: money won and in play, and pins that keep chosen awards on top
   - Me: a Wins list of everything she has finished
   Reads only what this app already loads (her own saved data and her unlocked status).
   Saves only on this phone (key vibha.launch). Any error leaves the app as it was. */
(function () {
  "use strict";
  var LKEY = "vibha.launch";
  var ON = true;
  var sel = 0, flip = 0;

  function L() { try { var o = JSON.parse(localStorage.getItem(LKEY) || "{}"); if (!o || typeof o !== "object" || Array.isArray(o)) o = {}; if (!Array.isArray(o.pins)) o.pins = []; o.pins = o.pins.filter(function (x) { return typeof x === "string"; }).slice(0, 50); return o; } catch (e) { return { pins: [] }; } }
  function LS(o) { try { localStorage.setItem(LKEY, JSON.stringify(o)); } catch (e) {} }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ymd(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function today() { return ymd(new Date()); }
  function isDate(d) { return typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d + "T12:00:00")); }
  function daysTo(d) { return Math.round((Date.parse(d + "T12:00:00") - Date.parse(today() + "T12:00:00")) / 864e5); }
  function fmt(d) { return new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }); }
  function G(name) { try { return (0, eval)(name); } catch (e) { return undefined; } }
  function st() { return G("state") || {}; }
  function statusOk() { return G("STATUS_STATE") === "ok" && G("STATUS"); }
  function safe(fn, dflt) { try { var r = fn(); return r == null ? dflt : r; } catch (e) { return dflt; } }

  /* every dated thing still open, from what the app already has */
  function items() {
    var s = st(), out = [], seen = {};
    function add(t, sub, d, act) {
      if (!t || !isDate(d)) return;
      var k = String(t).toLowerCase().trim() + "|" + d;
      if (seen[k]) return; seen[k] = 1;
      out.push({ t: String(t), sub: String(sub || ""), d: d, act: act });
    }
    (Array.isArray(s.tasks) ? s.tasks : []).forEach(function (t) { if (t && !t.done) add(t.t, [t.type, t.s].filter(Boolean).join(" · "), t.d, "plan"); });
    if (statusOk()) {
      var S = G("STATUS"), td = s.td || {};
      (Array.isArray(S.todos) ? S.todos : []).forEach(function (t) { if (t && !td[t.id]) add(t.t, t.who === "Parents" ? "Parents are on it" : "Your step", t.due, "status"); });
      safe(function () { return G("openItems")(); }, []).forEach(function (x) { add(x.t, x.amt ? "Scholarship · " + x.amt : "Scholarship", x.d, "aid"); });
    }
    safe(function () { return G("seasonOpen")(); }, []).forEach(function (o) { add(o.t, o.why || "Season goal", o.d, "college"); });
    var t0 = today();
    var ap = safe(function () { return window.FEEL.applyKeys().names; }, []);
    return out.filter(function (x) { return x.d >= t0 && (G("state").view !== "today" || ap.indexOf(x.t) < 0); }).sort(function (a, b) { return a.d.localeCompare(b.d) || a.t.localeCompare(b.t); });
  }

  function money(str) {
    var s = String(str || "").replace(/,/g, ""), m, best = 0, re = /\$?\s*(\d+(?:\.\d+)?)\s*(k|K|thousand)?/g;
    if (!/\d/.test(s)) return 0;
    while ((m = re.exec(s))) { var v = parseFloat(m[1]) * (m[2] ? 1000 : 1); if (v > best && v < 1e7) best = v; }
    return Math.round(best);
  }
  function usd(n) { return "$" + Math.round(n).toLocaleString("en-US"); }

  function go(v) { var g = G("go"); if (typeof g === "function") g(v); }

  /* ---------- Today: flipper + 14-day strip ---------- */
  function flipHtml(list) {
    if (!list.length) return '<div class="card lz-flip" role="group" aria-label="Next deadlines" tabindex="0"><div class="lz-big">✓</div><div class="lz-t">Nothing dated is coming up</div><div class="m-sub">Add homework or a test in Plan and it shows here.</div></div>';
    if (flip >= list.length) flip = 0; if (flip < 0) flip = list.length - 1;
    var x = list[flip], n = daysTo(x.d);
    var dots = list.map(function (_, i) { return '<i class="' + (i === flip ? "on" : "") + '"></i>'; }).join("");
    return '<div class="card lz-flip" role="group" aria-roledescription="carousel" aria-label="Next deadlines" tabindex="0">' +
      '<div class="lz-top"><span class="m-sub">Next up · ' + (flip + 1) + " of " + list.length + "</span>" +
      '<span class="lz-nav"><button type="button" class="lz-arrow" data-lz="prev" aria-label="Previous deadline">‹</button><button type="button" class="lz-arrow" data-lz="next" aria-label="Next deadline">›</button></span></div>' +
      '<div class="lz-body" aria-live="polite"><div class="lz-big">' + (n === 0 ? "Today" : n === 1 ? "1 day" : n + " days") + '</div>' +
      '<div class="lz-t">' + esc(x.t) + '</div><div class="m-sub">' + esc(fmt(x.d)) + (x.sub ? " · " + esc(x.sub) : "") + '</div></div>' +
      '<div class="lz-dots" aria-hidden="true">' + dots + '</div>' +
      '<div class="m-row"><button type="button" class="m-btn" data-lz="open">Open</button></div></div>';
  }
  function stripHtml(list) {
    var d0 = new Date(), cells = [], i;
    for (i = 0; i < 14; i++) {
      var d = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + i), k = ymd(d);
      var c = list.filter(function (x) { return x.d === k; }).length;
      cells.push('<button type="button" class="lz-day' + (c ? " has" : "") + '" data-day="' + i + '" aria-pressed="' + (i === sel) + '" aria-label="' + esc(fmt(k)) + ", " + (c ? c + " due" : "nothing due") + '">' +
        '<span>' + "SMTWTFS"[d.getDay()] + "</span><b>" + d.getDate() + "</b><i>" + (c ? c : "") + "</i></button>");
    }
    var dk = ymd(new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + sel));
    var on = list.filter(function (x) { return x.d === dk; });
    return '<div class="card lz-two"><div class="card-label"><span>Next 14 days</span><span class="badge">' + list.filter(function (x) { return daysTo(x.d) < 14; }).length + ' due</span></div>' +
      '<div class="lz-strip">' + cells.join("") + "</div>" +
      '<div class="lz-list"><div class="m-sub"><b>' + esc(fmt(dk)) + "</b></div>" +
      (on.length ? on.map(function (x, j) { return '<button type="button" class="item tap lz-row" data-row="' + j + '"><div style="flex:1;min-width:0;text-align:left"><b>' + esc(x.t) + '</b><div class="m-sub">' + esc(x.sub) + "</div></div></button>"; }).join("") : '<div class="m-sub">Nothing due. A free day.</div>') +
      "</div></div>";
  }
  function paintToday() {
    var app = document.getElementById("app"); if (!app) return;
    var old = app.querySelector(".lz-wrap"); if (old) old.remove();
    var list = items(), w = document.createElement("div");
    w.className = "lz-wrap"; w.innerHTML = flipHtml(list.slice(0, 8)) + stripHtml(list);
    var after = (app.querySelector(".bn1") || app.querySelector(".aes-banner"));
    if (after && after.parentNode) after.parentNode.insertBefore(w, after.nextSibling); else app.insertBefore(w, app.firstChild);
    var fl = list.slice(0, 8);
    w.addEventListener("click", function (e) {
      var b = e.target.closest("[data-lz],[data-day],[data-row]"); if (!b) return;
      if (b.dataset.lz === "prev") { flip--; paintToday(); focusFlip(); }
      else if (b.dataset.lz === "next") { flip++; paintToday(); focusFlip(); }
      else if (b.dataset.lz === "open" && fl[flip]) go(fl[flip].act);
      else if (b.dataset.day != null) { sel = +b.dataset.day; paintToday(); var nb = document.querySelector('.lz-day[data-day="' + sel + '"]'); if (nb) nb.focus(); }
      else if (b.dataset.row != null) { var dk = ymd(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + sel)); var on = list.filter(function (x) { return x.d === dk; }); if (on[+b.dataset.row]) go(on[+b.dataset.row].act); }
    });
    var f = w.querySelector(".lz-flip");
    if (f && fl.length > 1) {
      f.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") { flip--; paintToday(); focusFlip(); e.preventDefault(); } else if (e.key === "ArrowRight") { flip++; paintToday(); focusFlip(); e.preventDefault(); } });
      var x0 = null, y0 = null;
      f.addEventListener("touchstart", function (e) { var t = e.touches && e.touches[0]; x0 = t ? t.clientX : null; y0 = t ? t.clientY : null; }, { passive: true });
      f.addEventListener("touchend", function (e) { if (x0 == null) return; var t = e.changedTouches && e.changedTouches[0]; var dx = t ? t.clientX - x0 : 0, dy = t && y0 != null ? t.clientY - y0 : 0; x0 = y0 = null; if (Math.abs(dx) > 40 && Math.abs(dx) > 1.5 * Math.abs(dy)) { flip += dx < 0 ? 1 : -1; paintToday(); focusFlip(); } });
    }
  }
  function focusFlip() { var f = document.querySelector(".lz-flip"); if (f) f.focus(); }

  /* ---------- Aid: money + pins ---------- */
  function paintAid() {
    var app = document.getElementById("app"); if (!app) return;
    var all = safe(function () { return G("allSch")(); }, []), sget = G("sget");
    if (!Array.isArray(all) || typeof sget !== "function") return;
    var o = L(), won = 0, play = 0, nWon = 0;
    all.forEach(function (s) { var v = safe(function () { return sget(s.id); }, {}), a = money(s.amt); if (v.st === "won") { won += a; nWon++; } else if (v.st !== "won" && (typeof s.d !== "string" || daysTo(s.d) >= 0 || v.st === "sub")) play += a; });
    var cards = Array.prototype.slice.call(app.querySelectorAll(".m-item"));
    var card = document.createElement("div");
    card.className = "card lz-money";
    card.innerHTML = '<div class="card-label"><span>Money</span><span class="badge">' + o.pins.filter(function (p) { return all.some(function (s) { return s.id === p; }); }).length + ' pinned</span></div>' +
      '<div class="lz-cols"><div><div class="lz-big">' + usd(won) + '</div><div class="m-sub">won · ' + nWon + ' award' + (nWon === 1 ? "" : "s") + '</div></div>' +
      '<div><div class="lz-big">' + (play ? "up to " + usd(play) : "$0") + '</div><div class="m-sub">still in play</div></div></div>' +
      '<div class="m-sub">Totals use the amounts listed. Awards that say varies count as $0.</div>';
    var sub = app.querySelector(".detail-sub");
    if (sub && sub.parentNode) sub.parentNode.insertBefore(card, sub.nextSibling); else app.insertBefore(card, app.firstChild);
    var pinned = [];
    cards.forEach(function (c, i) {
      var s = all[i]; if (!s) return;
      var p = o.pins.indexOf(s.id) >= 0, top = c.querySelector(".m-top"); if (!top) return;
      var b = document.createElement("button");
      b.type = "button"; b.className = "lz-pin"; b.setAttribute("aria-pressed", String(p));
      b.setAttribute("aria-label", (p ? "Unpin " : "Pin ") + s.t); b.textContent = p ? "★" : "☆";
      b.addEventListener("click", function () { var q = L(), k = q.pins.indexOf(s.id); if (k >= 0) q.pins.splice(k, 1); else q.pins.unshift(s.id); LS(q); var r = G("render"); if (typeof r === "function") r(); var nb = document.querySelector('.lz-pin[aria-label$="' + CSS_ESC(s.t) + '"]'); if (nb) nb.focus(); });
      top.appendChild(b);
      if (p) pinned.push(c);
    });
    for (var j = pinned.length - 1; j >= 0; j--) card.parentNode.insertBefore(pinned[j], card.nextSibling);
  }
  function CSS_ESC(s) { return String(s).replace(/["\\]/g, "\\$&"); }

  /* ---------- Me: wins ---------- */
  function wins() {
    var s = st(), w = [], sget = G("sget");
    safe(function () { return G("allSch")(); }, []).forEach(function (x) { var v = safe(function () { return sget(x.id); }, {}); if (v.st === "won") w.push(["★", x.t, "Won"]); else if (v.st === "sub") w.push(["✓", x.t, "Submitted"]); });
    (Array.isArray(s.tasks) ? s.tasks : []).forEach(function (t) { if (t && t.done && t.t) w.push(["✓", t.t, t.type || "Done"]); });
    var sz = safe(function () { return G("season")(); }, null), col = s.col || {};
    if (sz && Array.isArray(sz.items)) sz.items.forEach(function (it) { if (col[it[0]]) w.push(["✓", it[1], sz.n + " goal"]); });
    if (statusOk()) { var td = s.td || {}; (G("STATUS").todos || []).forEach(function (t) { if (t && td[t.id] && t.who !== "Parents") w.push(["✓", t.t, "College step"]); }); }
    return w;
  }
  function paintMe() {
    var app = document.getElementById("app"); if (!app) return;
    var w = wins(), c = document.createElement("div");
    c.className = "card lz-wins";
    c.innerHTML = '<div class="card-label"><span>Wins</span><span class="badge">' + w.length + "</span></div>" +
      (w.length ? '<div class="lz-wl">' + w.slice(0, 10).map(function (x) { return '<div class="lz-w"><span class="lz-wi" aria-hidden="true">' + x[0] + '</span><span style="flex:1;min-width:0"><b>' + esc(x[1]) + '</b><span class="m-sub"> · ' + esc(x[2]) + "</span></span></div>"; }).join("") + "</div>" +
        (w.length > 10 ? '<button type="button" class="m-btn alt lz-more">Show all ' + w.length + "</button>" : "") :
        '<div class="m-sub">Finish a task, a season goal or an application and it lands here.</div>');
    var hdr = app.querySelector(".hdr");
    if (hdr && hdr.parentNode) hdr.parentNode.insertBefore(c, hdr.nextSibling); else app.insertBefore(c, app.firstChild);
    var mb = c.querySelector(".lz-more");
    if (mb) mb.addEventListener("click", function () { var wl = c.querySelector(".lz-wl"); wl.innerHTML = w.map(function (x) { return '<div class="lz-w"><span class="lz-wi" aria-hidden="true">' + x[0] + '</span><span style="flex:1;min-width:0"><b>' + esc(x[1]) + '</b><span class="m-sub"> · ' + esc(x[2]) + "</span></span></div>"; }).join(""); mb.remove(); var r = wl.children[10]; if (r) { r.setAttribute("tabindex", "-1"); r.focus(); } else { c.setAttribute("tabindex", "-1"); c.focus(); } });
  }

  function css() {
    if (document.getElementById("lz-css")) return;
    var s = document.createElement("style"); s.id = "lz-css";
    s.textContent = ".lz-flip{position:relative;outline:none}.lz-flip:focus-visible{box-shadow:0 0 0 2px var(--ac,#7dd3fc)}" +
      ".lz-top{display:flex;justify-content:space-between;align-items:center;gap:8px}.lz-nav{display:flex;gap:6px}" +
      ".lz-arrow{min-width:44px;min-height:44px;border-radius:12px;border:1px solid var(--ln,#333);background:var(--s2,transparent);color:inherit;font-size:22px;line-height:1;cursor:pointer}" +
      ".lz-big{font-size:34px;font-weight:800;line-height:1.1;margin-top:6px;word-break:break-word}.lz-t{font-weight:700;margin:4px 0 2px;overflow-wrap:anywhere}" +
      ".lz-dots{display:flex;gap:6px;margin:10px 0 2px}.lz-dots i{width:7px;height:7px;border-radius:50%;background:var(--ln,#444)}.lz-dots i.on{background:var(--ac,#7dd3fc)}" +
      ".lz-strip{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin:8px 0}" +
      ".lz-day{min-height:52px;border-radius:12px;border:1px solid var(--ln,#333);background:transparent;color:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:4px 0;cursor:pointer;font:inherit}" +
      ".lz-day span{font-size:11px;opacity:.7}.lz-day b{font-size:15px}.lz-day i{font-style:normal;font-size:11px;min-height:13px;color:var(--ac,#7dd3fc)}" +
      ".lz-day.has{border-color:var(--ac,#7dd3fc)}.lz-day[aria-pressed=true]{background:var(--ac,#7dd3fc);color:#0b0c10}.lz-day[aria-pressed=true] i{color:#0b0c10}" +
      ".lz-row{width:100%;background:transparent;border:0;color:inherit;font:inherit;cursor:pointer}" +
      ".lz-cols{display:grid;grid-template-columns:1fr 1fr;gap:12px}.lz-money .lz-big{font-size:26px}" +
      ".lz-pin{min-width:44px;min-height:44px;border:0;background:transparent;color:var(--ac,#fbbf24);font-size:22px;cursor:pointer;flex:none}" +
      ".lz-w{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--ln,#333)}.lz-w:last-child{border-bottom:0}.lz-wi{width:20px;text-align:center;color:var(--ac,#7dd3fc)}" +
      "@media (prefers-reduced-motion:no-preference){.lz-body{animation:lzIn .18s ease-out}@keyframes lzIn{from{opacity:.3;transform:translateX(8px)}to{opacity:1;transform:none}}}";
    document.head.appendChild(s);
  }

  function wrap(name, after) {
    var f = G(name); if (typeof f !== "function" || f.__lz) return;
    var w = function () { var r = f.apply(this, arguments); if (ON) { try { css(); after(); } catch (e) { /* leave the app as it was */ } } return r; };
    w.__lz = true;
    window[name] = w;
  }

  try {
    wrap("renderToday", paintToday);
    wrap("renderAid", paintAid);
    wrap("renderMe", paintMe);
    var r = G("render"); if (typeof r === "function") r();
  } catch (e) {}
  window.__launch = { items: items, money: money, wins: wins, version: "launch-1.0" };
})();
