"""Jeevika's app has the same Feel good page. After changing vibha/feel.js run:  python tools/make_jeevika_copy.py
It writes ../jeevika/feel.js and copies the voice clips."""
import os, shutil
H = os.path.dirname(os.path.abspath(__file__)); V = os.path.join(H, '..'); J = os.path.join(V, '..', 'jeevika')
s = open(os.path.join(V, 'feel.js')).read()
def r(a, b):
    global s
    assert a in s, a
    s = s.replace(a, b)
r('(() => {\nconst $ =', '''globalThis.FEEL_S = S; globalThis.FEEL_V = () => view;
(() => {
/* made from vibha/feel.js by tools/make_jeevika_copy.py: change it there */
const state = globalThis.FEEL_S, TODAY = today, STATUS_STATE = "", E = esc, mark = () => { if (!state.days.includes(today())) state.days.push(today()); };
const render = () => go(FEEL_V(), 1), topBar = t => ``;
const $ =''')
r('$("app").innerHTML = h;', '''{ const w = document.createElement("div"); w.className = "fl-page"; w.innerHTML = h; show("Feel good", [w]); }''')
r('window.FEEL = {', '''V.feel = view;
{ const t0 = V.today; V.today = function () { t0(); const m = document.getElementById("main"); if (!m || !state.name) return; const w = document.createElement("div"); w.className = "fl-home"; w.innerHTML = card(); const h = [...m.children].find(x => x.classList.contains("sp-coach")); if (h) h.after(w); else m.append(w); }; }
if (state.name && FEEL_V() === "today") V.today();
window.FEEL = {''')
r('c.textContent = `', '''c.textContent = `
.fl-page,.fl-home{grid-column:1/-1;min-width:0}.fl-page h2,.fl-home h2{margin:22px 2px 10px}.fl-page .card,.fl-home .card{margin:0 0 10px;text-align:left}.fl-page .m-sub,.fl-home .m-sub,.fl-dlg .m-sub{color:var(--mu);font-size:14px;line-height:1.45}
.fl-page .m-btn,.fl-home .m-btn,.fl-dlg .m-btn{border:0;border-radius:980px;background:var(--ac);color:#fff;font:inherit;font-size:16px;font-weight:650;padding:0 18px;min-height:44px;cursor:pointer}.fl-page .m-btn.alt,.fl-home .m-btn.alt,.fl-dlg .m-btn.alt{background:var(--s3);color:var(--tx)}.m-btn:disabled{opacity:.6}
.m-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}.fl-page .back-btn{border:0;background:none;color:var(--mu);font:inherit;font-weight:600;min-height:44px;padding:0;cursor:pointer}.fl-page .chip{flex:none;padding:8px 14px}.fl-page .m-sub,.fl-home .m-sub{font-weight:400}.fl-page label b,.fl-home label b{font-size:17px;color:var(--tx);font-weight:650}
#main:has(>.fl-page){display:block!important;columns:auto!important}.fl-page>.back-btn{display:block;margin:0 0 6px!important}''')
# her notes box on Today: Vibha's app draws hers in index.html, so this line has to be added here (12/30: a new copy had lost it)
NOTES_LINE = r'''{ const t1 = V.today; V.today = function () { t1(); const w = document.querySelector("#main .fl-home"); if (!w) return; const n = document.createElement("section"); n.className = "fl-home"; n.innerHTML = '<div class="card" id="nt-box" style="padding:16px"></div>'; w.before(n); const put = () => window.NOTES && NOTES.kid("nt-box", "jeevika"); if (window.NOTES) put(); else addEventListener("load", put, { once: true }); }; }'''
i = s.rindex('`;')
s = s[:i] + '.fl-dlg{background:#fff!important}.fl-plate .p0,.fl-seg i{fill:var(--s3)}.fl-undo{background:#1d1d1f!important;color:#fff!important}.fl-week i{color:#fff!important}.fl-wake input{color-scheme:light!important}.k1{color:#1b7f3b!important}.k2{color:#8f5200!important}.k3{color:#0b6b87!important}' + s[i:]
k = s.rindex('if (state.name && FEEL_V() === "today") V.today();'); s = s[:k] + NOTES_LINE + '\n' + s[k:]
assert 'NOTES' in s
open(os.path.join(J, 'feel.js'), 'w').write(s)
d = os.path.join(J, 'voice'); os.makedirs(d, exist_ok=True)
for f in os.listdir(os.path.join(V, 'voice')): shutil.copy2(os.path.join(V, 'voice', f), d)
