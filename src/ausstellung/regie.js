// Ausstellungsmodus, Teil 3 von 3: die Regie „Unsichtbare Hand“.
// Sie bewegt die Hand und hört sofort auf, wenn ein Mensch übernimmt.
// Website: läuft direkt auf jeder normalen Seite und macht nach einem Seitenwechsel dort weiter.
// App: zeigt die App in einem Rahmen (#rahmen).
//
//   Start      nach PAUSE Sekunden ohne Eingabe oder sofort mit der Leertaste
//   Stopp      Maus bewegen, tippen, scrollen oder eine Taste drücken
//   Zum Testen ?pause=10 an die Adresse hängen (Sekunden bis zum Start)
import { ROUTE } from './route.js';

export const PAUSE = 90;

const TEXT = {
  maus: 'Maus bewegen und selbst ausprobieren',
  finger: 'Tippen und selbst ausprobieren',
  dran: 'Du bist dran',
};

// art: 'website' oder 'app'. src: Startseite. helfer: Quelltext von helfer.js, nur für den Rahmen.
export function buehne({ art, src, helfer = '', pause = PAUSE }) {
  const C = ROUTE[art];
  const web = art === 'website';
  const $ = (q) => document.querySelector(q);
  const F = $('#rahmen');
  const direkt = !F;
  const schicht = $('#vorfuehrung');
  const hand = $('.vf-hand');
  const streifen = $('.vf-streifen');
  const streifenText = $('.vf-streifen span');

  let warten = pause * 1000;
  let maus = true; // Mausgerät oder Touch, wird bei jedem Start neu bestimmt
  let lauf = 0; // Nummer des Laufs: ändert sie sich, bricht alles Laufende ab
  let an = false;
  let letzter = -1; // zuletzt gezeigter Schritt der Route
  let angebot = null; // offene Einladung zum Antippen
  let geladen = 0; // wie oft der Rahmen eine Seite geladen hat
  let puls = 0; // letztes Lebenszeichen, für den Aufpasser
  let p = { x: 0, y: 0 };
  let k = 1;
  let uhr = 0;
  let uhr2 = 0;
  let m0 = null; // letzte Mausposition, um kleine Wackler zu erkennen
  let mt = 0;

  /* ───────────── Werkzeug ───────────── */
  const R = Math.random;
  const rnd = (a, b) => a + R() * (b - a);
  const io = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const out = (t) => 1 - (1 - t) ** 3;
  const soft = (t) => t * t * t * (t * (6 * t - 15) + 10);
  const lin = (t) => t;
  const mid = (b) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
  class Halt extends Error {}

  const anim = (ms, fn, e = io) => {
    const id = lauf;
    return new Promise((ok, no) => {
      const t0 = performance.now();
      const f = (n) => {
        if (id !== lauf) return no(new Halt());
        const t = Math.min(1, Math.max(0, n - t0) / ms);
        fn(e(t), t);
        t < 1 ? requestAnimationFrame(f) : ok();
      };
      requestAnimationFrame(f);
    });
  };
  const wait = (ms) => anim(ms, () => {}, lin);

  // Aufträge an die Seite im Rahmen. Keine Antwort (Seite wechselt gerade): null
  let nr = 0;
  const offen = new Map();
  const seite = () => (direkt ? window : F.contentWindow);
  const post = (m) => seite()?.postMessage({ ...m, regie: 1 }, '*');
  const ask = (cmd, a, lim = 4000) => {
    const id = lauf;
    const n = ++nr;
    return new Promise((ok, no) => {
      const fertig = (r) => (id === lauf ? ok(r) : no(new Halt()));
      offen.set(n, fertig);
      post({ cmd, a, id: n });
      setTimeout(() => offen.delete(n) && fertig(null), lim);
    });
  };

  /* ───────────── Gedächtnis ─────────────
     Auf der Website lädt jeder Menüpunkt eine neue Seite. Damit die Hand dort weitermacht, merkt sich der
     Browser den Stand, bis der Tab geschlossen wird (sessionStorage). */
  const FACH = 'vorfuehrung';
  const gesagt = new Set(); // jedes Schild kommt einmal pro Runde
  let pannen = [];
  const stand = (() => {
    try { return (direkt && JSON.parse(sessionStorage.getItem(FACH))) || {}; } catch { return {}; }
  })();
  const merken = (laeuft) => {
    if (!direkt) return;
    try {
      sessionStorage.setItem(FACH, JSON.stringify({
        laeuft: laeuft ? Date.now() : 0, nr: letzter, gesagt: [...gesagt], pannen, p,
      }));
    } catch {}
  };
  letzter = stand.nr ?? -1;
  pannen = stand.pannen || [];
  (stand.gesagt || []).forEach((t) => gesagt.add(t));

  /* ───────────── Hand ───────────── */
  const put = () => (hand.style.transform = `translate(${p.x}px,${p.y}px) scale(${k})`);
  const go = async (to, q = 1) => {
    const a = { ...p };
    const d = Math.hypot(to.x - a.x, to.y - a.y);
    if (d < 3) return;
    const ux = (to.x - a.x) / d;
    const uy = (to.y - a.y) / d;
    const b = rnd(-0.2, 0.2) * d; // leichter Bogen
    const o = d > 120 && R() < 0.7 ? rnd(4, 12) : 0; // manchmal ein Stück zu weit
    await anim((340 + d * (maus ? 1 : 1.2) + rnd(0, 220)) * q, (v) => {
      const w = Math.sin(Math.PI * v) * b;
      p = { x: a.x + ux * (d + o) * v - uy * w, y: a.y + uy * (d + o) * v + ux * w };
      put();
    }, soft);
    if (o) {
      await wait(rnd(40, 110));
      const c = { ...p };
      await anim(140, (v) => { p = { x: c.x + (to.x - c.x) * v, y: c.y + (to.y - c.y) * v }; put(); });
    }
  };
  const press = (d) => {
    const a = k;
    return anim(95, (v) => { k = a + (d - a) * v; put(); }, out);
  };
  const ring = () => {
    schicht.insertAdjacentHTML('beforeend', `<i class="vf-ring" style="left:${p.x}px;top:${p.y}px"></i>`);
    const r = schicht.lastElementChild;
    anim(420, (v) => { r.style.transform = `scale(${1 + v * 1.1})`; r.style.opacity = 1 - v; }, out)
      .catch(() => {})
      .then(() => r.remove());
  };
  const drift = (ms) => {
    const c = { ...p };
    const f = rnd(1.5, 3);
    return anim(ms, (v, w) => {
      const e = Math.sin(Math.PI * w);
      p = { x: c.x + Math.sin(((w * ms) / 1000) * f) * 5 * e, y: c.y + Math.sin(((w * ms) / 1000) * f * 1.6) * 4 * e };
      put();
    }, lin);
  };

  /* ───────────── Scrollen ───────────── */
  // Finger: Der Schwung ist so bemessen, dass die Seite genau am Ziel ausrollt.
  const flick = async (n, v) => {
    const g = Math.sign(n);
    const N = Math.abs(n);
    const slow = N < 120;
    const f = slow ? N : Math.min(N, 170);
    const m = mid(v);
    await go({ x: m.x + rnd(20, 95), y: m.y + g * Math.max(rnd(70, 125), f / 2) }, 0.8);
    await press(0.78);
    const c = { ...p };
    const T = slow ? 420 + N * 2.4 : rnd(200, 290);
    const r = ask('flick', { n, drag: f, ms: T, slow });
    r.catch(() => {});
    await anim(T, (t) => { p.y = c.y - g * f * t; put(); }, slow ? io : (t) => t * t);
    press(1).catch(() => {});
    return r;
  };
  // Mausrad
  const glide = async (to, slow) => {
    const r = ask('glide', { to, slow }, 25000);
    let fertig = false;
    r.then(() => (fertig = true), () => (fertig = true));
    const c = { ...p };
    const f = rnd(2, 4);
    let u = 0;
    while (!fertig) {
      await anim(260, (t) => {
        const q = u + t * 0.26;
        p = { x: c.x + Math.sin(q * f) * 5, y: c.y + Math.sin(q * f * 1.7) * 4 };
        put();
      }, lin);
      u += 0.26;
    }
    return r;
  };
  const travel = async (to, slow) => {
    puls = Date.now();
    const r = await ask('room');
    if (!r) return;
    if (maus) {
      // Maus erst in den Inhalt nehmen: Über dem Header scrollt niemand
      if (p.y < r.v.y + 40 || p.y > r.v.y + r.v.h * 0.9) {
        await go({ x: innerWidth * rnd(0.4, 0.7), y: r.v.y + r.v.h * rnd(0.4, 0.66) });
      }
      return glide(to, slow);
    }
    const D = Math.abs(to - r.y);
    const g = Math.sign(to - r.y);
    if (D < 3) return;
    const n = D <= 470 ? 1 : Math.ceil(D / 430);
    const w = Array.from({ length: n }, () => rnd(0.8, 1.2));
    const sum = w.reduce((a, b) => a + b);
    for (let i = 0; i < n; i++) {
      const a = await ask('room');
      if (!a) return;
      const rest = Math.abs(to - a.y);
      await flick(g * (i === n - 1 ? rest : (D * w[i]) / sum), a.v);
      await wait(i === n - 1 ? 60 : rnd(70, 240));
    }
  };
  // Element in Sicht bringen und seine Lage zurückgeben
  const show = async (q, mit) => {
    let b = await ask('find', { q, mit });
    if (b && Math.abs(b.d) >= 4) {
      const r = await ask('room');
      if (!r) return null;
      await travel(r.y + b.d);
      await wait(rnd(250, 480));
      b = await ask('find', { q });
    }
    if (b?.quer) {
      await ask('quer', { q });
      await wait(200);
      b = await ask('find', { q });
    }
    return b;
  };

  /* ───────────── Schilder ───────────── */
  const lesen = (t) => 1300 + t.length * 55;
  const schild = async (t, q, avoid) => {
    schicht.insertAdjacentHTML('beforeend', '<div class="vf-schild"></div>');
    const e = schicht.lastElementChild;
    e.textContent = t;
    const at = await ask('spot', { q, w: e.offsetWidth, h: e.offsetHeight, avoid });
    if (!at) { e.remove(); return null; }
    e.style.left = at.x + 'px';
    e.style.top = at.y + 'px';
    e.classList.add('da');
    return e;
  };
  const notiz = async () => {
    const c = await ask('cur');
    const N = C.notes.filter((n) => n.on === c && !n.beim && !gesagt.has(n.t));
    if (!N.length) return null;
    const i = await ask('has', { list: N.map((n) => n.q) });
    if (i == null || i < 0) return null;
    gesagt.add(N[i].t);
    return schild(N[i].t, N[i].q === '*' ? '#v>*:last-child' : N[i].q);
  };
  const einladen = async (b, sel, t) => {
    const m = 6;
    const r = document.createElement('i');
    r.className = 'vf-hin';
    r.style.cssText = `left:${b.x - m}px;top:${b.y - m}px;width:${b.w + 2 * m}px;height:${b.h + 2 * m}px;border-radius:${Math.min(30, b.h / 2 + m)}px`;
    const l = document.createElement('div');
    l.className = 'vf-einladung';
    l.textContent = t;
    schicht.append(r, l);
    const at = (await ask('spot', { q: sel, w: l.offsetWidth, h: l.offsetHeight, avoid: 1 })) || { x: b.x, y: b.y - l.offsetHeight - 26 };
    l.style.left = at.x + 'px';
    l.style.top = at.y + 'px';
    l.classList.add('da');
    angebot = { sel, range: b.range, b };
    try {
      const c = { x: Math.min(innerWidth - 30, b.x + b.w - 6), y: Math.min(innerHeight - HOEHE() - 10, b.y + b.h + 14) };
      await go(c);
      await anim(3400, (v) => { p = { x: c.x + Math.sin(v * 12) * 5, y: c.y + Math.sin(v * 17) * 4 }; put(); }, lin);
    } finally {
      angebot = null;
      l.remove();
      r.remove();
    }
  };

  /* ───────────── Ansehen ───────────── */
  const probe = window.__pruefen; // nur für die automatische Prüfung
  let gesehen = new Set();
  const look = async (s, q = 1) => {
    puls = Date.now();
    if (probe) await probe({ art: 'halt', s: s.s, ask });
    // Wie lange, hängt davon ab, was da steht
    let ms = s.low || s.nx
      ? rnd(750, 1300)
      : Math.min(5600, Math.max(1700, 1100 + Math.min(s.chars, 430) * 5.2 + (s.img ? 900 : 0) + (s.star ? 1500 : 0))) * rnd(0.85, 1.2);
    ms *= q;
    const nt = await notiz();
    if (nt) ms = Math.max(ms, lesen(nt.textContent) + 500);
    const t0 = performance.now();
    const rest = () => ms - (performance.now() - t0);
    if (maus && !s.low && s.poi.length && ms > 1500) {
      await drift(rnd(350, 900));
      let P = s.poi.filter((o) => o.img);
      if (P.length < 2) P = s.poi;
      P = [...P].sort((a, b) => a.x - b.x);
      const n = Math.min(P.length, s.star ? Math.floor(rnd(2, 3.9)) : ms > 3000 ? 2 : 1);
      const i0 = Math.floor(R() * (P.length - n + 1));
      for (let i = 0; i < n && rest() > 900; i++) {
        const c = P[i0 + i];
        const y = Math.min(c.y + c.h * rnd(0.5, 0.75), innerHeight - HOEHE() - 24);
        await go({ x: c.x + c.w * rnd(0.5, 0.72), y }, 1.5);
        await drift(Math.max(350, Math.min(rest(), rnd(500, 1300))));
      }
    }
    if (rest() > 60) await drift(rest());
    nt?.remove();
  };
  // Neue Ansicht: erst einmal ansehen
  const arrive = async (q = 1) => {
    const r = await ask('stops');
    if (!r?.list.length) return wait(900);
    const s = r.list.reduce((a, b) => (Math.abs(b.s - r.y) < Math.abs(a.s - r.y) ? b : a));
    gesehen = new Set([s.s]);
    await look({ ...s, low: false, poi: s.poi.map((o) => ({ ...o, y: o.y + s.s - r.y })), s: r.y }, q);
  };
  // Von Block zu Block
  const scan = async (o) => {
    let ruhig = false;
    for (let n = 0; n < o.scan; n++) {
      const r = await ask('stops', { till: o.till });
      if (!r) return;
      const darf = (i) => i < r.list.length && !(r.till != null && i > r.till);
      let i = r.list.findIndex((x) => x.s > r.y + Math.min(150, r.vh * 0.24));
      if (i < 0 || !darf(i)) return;
      if (r.list[i].low && R() < 0.3 && darf(i + 1)) i++;
      if (r.list[i].rest && R() < 0.8 && darf(i + 1)) i++;
      const s = r.list[i];
      if (s.nx && R() < 0.75) return;
      let t = null;
      if (s.slow) {
        if (r.y < s.von - 8) await travel(s.von);
        const beim = C.notes.find((x) => x.on === r.cur && x.beim && !gesagt.has(x.t));
        if (beim) {
          gesagt.add(beim.t);
          await wait(250);
          t = await schild(beim.t, beim.beim);
        }
      }
      try {
        await travel(s.s, s.slow);
      } finally {
        t?.remove();
      }
      const alt = gesehen.has(s.s);
      gesehen.add(s.s);
      await look(s, alt ? 0.35 : ruhig && R() < 0.4 && !s.star ? 0.7 : 1);
      ruhig = s.star;
    }
  };

  /* ───────────── Ein Schritt der Route ───────────── */
  const innen = (b) => {
    const m = mid(b);
    return { x: m.x + rnd(-0.16, 0.16) * Math.min(b.w, 260), y: m.y + rnd(-0.14, 0.14) * Math.min(b.h, 60) };
  };
  // Hinfahren und prüfen, ob die Stelle wirklich frei liegt. Sonst neu ausrichten.
  const ansteuern = async (sel, mit, b) => {
    for (let i = 0; i < 3; i++) {
      await go(innen(b));
      const n = await ask('find', { q: sel });
      if (!n) return false;
      const ruhig = Math.abs(n.y - b.y) < 6 && Math.abs(n.x - b.x) < 6;
      if (ruhig && (await ask('frei', { q: sel, x: p.x, y: p.y }))) return true;
      b = (await show(sel, mit)) || n;
    }
    probe?.({ art: 'verdeckt', sel });
    return false;
  };
  const verdeckt = new Set();
  const erreichbar = async (sel) => {
    const a = [...document.querySelectorAll(sel)].find((x) => x.href);
    try { return !a || (await fetch(a.href, { method: 'HEAD', signal: AbortSignal.timeout(6000) })).ok; } catch { return false; }
  };
  const aufraeumen = async () => {
    // Runde fertig: Warenkorb leeren, dann von vorn
    await ask('tidy');
    gesagt.clear();
    probe?.({ art: 'runde' });
  };
  const naechsteSeite = async (n) => { for (let i = 0; i < 90 && geladen === n; i++) await wait(70); };

  const step = async (s) => {
    puls = Date.now();
    if (s.scan) return scan(s);
    const q = s.fast ? 0.7 : 1.3;
    const sel = s.tap || s.drag || s.type;
    await wait(rnd(120, 320) * q);
    if (s.menu) {
      const t = await show('.menu-toggle');
      if (t && (await ansteuern('.menu-toggle', null, t))) {
        await press(0.74);
        ring();
        await ask('click', { q: '.menu-toggle' });
        await press(1);
        await wait(900);
      }
    }
    let b = await show(sel, s.mit);
    if (!b) return;
    if (s.offer) {
      await einladen(b, sel, s.offer);
      b = (await show(sel, s.mit)) || b;
    }

    if (s.drag) {
      const griff = (v) => ({ x: b.x + 12 + (v / 100) * (b.w - 24), y: b.y + b.h / 2 });
      let v = b.val;
      await go(griff(v));
      await press(0.78);
      for (const to of s.to) {
        const a = v;
        const r = ask('slide', { q: sel, to, ms: 1500 });
        r.catch(() => {});
        await anim(1500, (t) => { p = griff(a + (to - a) * t); put(); }, soft);
        await r;
        v = to;
        await wait(rnd(500, 900));
      }
      return press(1);
    }

    if (direkt && s.load && !(await erreichbar(sel))) return void (await wait(3000)); // gerade kein Netz: hier bleiben
    if (!(await ansteuern(sel, s.mit, b)) && !s.nav && !s.load) {
      // Verdeckt: auslassen. Beim zweiten Mal trotzdem auslösen, damit die Runde nie festhängt
      if (!verdeckt.has(sel)) return void verdeckt.add(sel);
      verdeckt.delete(sel);
    }
    await wait(rnd(60, 220) * q);
    if (probe) await probe({ art: 'klick', sel, x: p.x, y: p.y, ask });
    await press(0.74);
    ring();
    if (s.type) {
      await press(1);
      await wait(220);
      for (const c of s.text) {
        await ask('type', { q: sel, c });
        await wait(rnd(130, 330));
      }
      return wait(1300);
    }
    const n = geladen;
    if (direkt && s.load) {
      if (s.end) await aufraeumen();
      press(1).catch(() => {});
      merken(true); // ab hier übernimmt die nächste Seite
      post({ cmd: 'click', a: { q: sel } });
      return wait(8000).finally(() => an && merken(false));
    }
    if (s.load) post({ cmd: 'click', a: { q: sel } });
    else await ask('click', { q: sel });
    heben();
    await press(1);
    if (s.load) {
      await naechsteSeite(n);
      await wait(450);
      return arrive();
    }
    if (s.until) {
      for (let i = 0; i < 40 && (await ask('cur')) !== s.until; i++) await wait(120);
      return wait(1500);
    }
    if (s.say && !gesagt.has(s.say)) {
      gesagt.add(s.say);
      await wait(350);
      const e = await schild(s.say, s.bei || sel, !s.bei);
      await wait(Math.max(s.hold || 0, lesen(s.say)));
      e?.remove();
    } else if (s.hold) await wait(s.hold * rnd(0.85, 1.2));
    if (s.nav) {
      await wait(380);
      return s.tap === '[data-back]' ? wait(rnd(500, 900)) : arrive(s.fast ? 0.6 : 0.9);
    }
    await wait(rnd(700, 1150) * (s.fast ? 0.8 : 1));
  };

  // Sucht ab der letzten Stelle den nächsten Schritt, der zur offenen Ansicht passt.
  // So geht es genau dort weiter, wo jemand aufgehört hat.
  const next = async () => {
    const N = C.steps.length;
    const L = [];
    for (let i = 1; i <= N; i++) {
      const s = C.steps[(letzter + i) % N];
      L.push({ on: s.on, q: s.tap || s.drag || s.type, scan: s.scan });
    }
    for (const q of C.leave) L.push({ q });
    const r = await ask('match', { list: L });
    if (!r) return null;
    if (r.i < N) {
      letzter = (letzter + 1 + r.i) % N;
      return { ...C.steps[letzter], menu: r.menu };
    }
    const q = C.leave[r.i - N];
    return { tap: q, nav: 1, fast: 1, load: web && !/cart-close/.test(q) };
  };

  /* ───────────── Start und Stopp ───────────── */
  const HOEHE = () => Math.round(Math.max(58, Math.min(84, innerHeight * 0.09)));
  const platz = () => {
    if (!direkt) F.style.height = an ? innerHeight - HOEHE() + 'px' : '100%';
    streifen.style.height = HOEHE() + 'px';
  };
  const melde = () => post({ on: an ? 1 : 0, streifen: an && direkt ? HOEHE() : 0 });
  // Die Hand liegt immer ganz oben, auch über dem Warenkorb-Fenster
  const zeigen = (v) => {
    schicht.classList.toggle('offen', v);
    try { v ? schicht.showPopover() : schicht.hidePopover(); } catch {}
  };
  const heben = () => {
    if (document.querySelector('dialog[open]')) { zeigen(false); zeigen(true); }
  };
  // Bildschirm wach halten, solange die Hand läuft
  let wach = null;
  const wachen = async (v) => {
    try {
      if (v && !document.hidden) wach = await navigator.wakeLock?.request('screen');
      else if (!v) { await wach?.release(); wach = null; }
    } catch {}
  };
  const sagen = (m) => parent !== window && parent.postMessage(m, '*');
  const stellen = () => {
    clearTimeout(uhr);
    uhr = setTimeout(() => (document.hidden ? stellen() : start()), warten);
  };

  // weiter: Die Vorführung lief auf der vorigen Seite schon
  async function start(weiter) {
    if (an || !geladen) return stellen();
    clearTimeout(uhr);
    clearTimeout(uhr2);
    const id = ++lauf;
    an = true;
    puls = Date.now();
    m0 = null;
    maus = matchMedia('(hover: hover) and (pointer: fine)').matches;
    zeigen(true);
    schicht.classList.remove('maus', 'finger');
    schicht.classList.add('an', maus ? 'maus' : 'finger');
    streifenText.textContent = maus ? TEXT.maus : TEXT.finger;
    streifen.classList.remove('kurz');
    void streifen.offsetHeight; // damit der Streifen hereinfährt
    streifen.classList.add('da');
    platz();
    melde();
    wachen(true);
    merken(false);
    sagen({ show: 'on' });
    p = weiter && stand.p ? stand.p : { x: innerWidth * 0.64, y: maus ? innerHeight * 0.7 : innerHeight + 40 };
    k = 1;
    put();
    hand.style.opacity = weiter ? 1 : 0;
    try {
      await wait(weiter ? 450 : 700);
      await ask('leeren');
      hand.style.opacity = 1;
      await arrive(weiter ? 1 : 0.7);
      for (let leer = 0; ; ) {
        const s = await next();
        if (!s) {
          if (++leer > 20) throw Error('Kein passender Schritt');
          await wait(250);
          continue;
        }
        leer = 0;
        if (probe) await probe({ art: 'schritt', nr: letzter, s });
        await step(s);
        sagen({ show: 'at', at: letzter, of: C.steps.length });
        if (s.end && !direkt) {
          await aufraeumen();
          if (!web) {
            const n = geladen;
            F.src = src;
            await naechsteSeite(n);
          }
        }
      }
    } catch (e) {
      if (e instanceof Halt || id !== lauf) return;
      console.error('Ausstellungsmodus:', e);
      neu();
    }
  }

  // still: ohne „Du bist dran“
  function stop(still) {
    if (!an) return stellen();
    an = false;
    lauf++;
    melde();
    merken(false);
    wachen(false);
    schicht.classList.remove('an');
    platz();
    schicht.querySelectorAll('.vf-ring,.vf-hin,.vf-einladung,.vf-schild').forEach((x) => x.remove());
    // Der Streifen sagt kurz Bescheid und fährt weg. Er liegt über der Seite, fängt aber keine Klicks ab.
    const weg = () => {
      streifen.classList.remove('da');
      uhr2 = setTimeout(() => zeigen(false), 700);
    };
    if (still) weg();
    else {
      streifenText.textContent = TEXT.dran;
      streifen.classList.add('kurz');
      uhr2 = setTimeout(weg, 900);
    }
    const a = { ...p };
    const s = { x: a.x > innerWidth / 2 ? innerWidth + 70 : -70, y: a.y + 90 };
    anim(260, (v) => {
      p = { x: a.x + (s.x - a.x) * v, y: a.y + (s.y - a.y) * v };
      put();
      hand.style.opacity = 1 - v;
    }, (t) => t * t).catch(() => {});
    sagen({ show: 'off' });
    stellen();
  }

  // Etwas ist hängen geblieben (z. B. kurz kein Netz): Seite neu laden und weitermachen
  function neu() {
    const weiter = an;
    stop(true);
    pannen = pannen.filter((t) => Date.now() - t < 120000).concat(Date.now());
    letzter = -1;
    const n = geladen;
    if (direkt) {
      merken(weiter && pannen.length < 4);
      location.href = src;
      return;
    }
    F.src = src;
    if (weiter && pannen.length < 4) {
      const i = setInterval(() => {
        if (geladen === n) return;
        clearInterval(i);
        if (!an) start();
      }, 300);
      setTimeout(() => clearInterval(i), 20000);
    }
  }
  setInterval(() => {
    if (document.hidden) puls = Date.now();
    else if (an && Date.now() - puls > 45000) neu();
  }, 5000);

  /* ───────────── Eingaben ───────────── */
  const mensch = (m) => {
    if (m.user === 'leer') return an ? stop(true) : start();
    if (!an) return stellen();
    const o = angebot;
    const b = o?.b;
    const treffer = m.user === 'down' && b && m.x > b.x - 14 && m.x < b.x + b.w + 14 && m.y > b.y - 14 && m.y < b.y + b.h + 14;
    stop();
    // Wer genau auf die Einladung tippt, bekommt sie auch
    if (treffer && !o.range) setTimeout(() => post({ cmd: 'click', a: { q: o.sel } }), 60);
  };
  addEventListener('message', (e) => {
    const m = e.data || {};
    if (e.source === seite() && m.agent) {
      if (m.ready) {
        geladen++;
        melde();
        if (geladen === 1) {
          sagen({ show: 'ready' });
          direkt && Date.now() - (stand.laeuft || 0) < 15000 ? start(true) : stellen();
        }
      } else if (m.id) {
        const f = offen.get(m.id);
        offen.delete(m.id);
        f?.(m.res);
      } else if (m.user) mensch(m);
      return;
    }
    if (e.source !== parent || parent === window) return;
    if (m.start) start();
    if (m.stop) stop(true);
    if (m.idle) { warten = m.idle * 1000; stellen(); }
  });
  if (direkt) {
    // Eingaben meldet hier der Helfer. Beim Verlassen der Seite alles anhalten. Kommt sie über „Zurück“ wieder,
    // ist sie eine ganz normale Seite.
    addEventListener('pagehide', () => {
      an = false;
      lauf++;
      clearTimeout(uhr);
    });
    addEventListener('pageshow', (e) => {
      if (!e.persisted) return;
      schicht.classList.remove('an');
      schicht.querySelectorAll('.vf-ring,.vf-hin,.vf-einladung,.vf-schild').forEach((x) => x.remove());
      streifen.classList.remove('da');
      zeigen(false);
      melde();
      stellen();
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) an ? wachen(true) : stellen();
    });
    addEventListener('resize', () => { platz(); melde(); });
    platz();
    window.REGIE = { start, stop, an: () => an };
    return;
  }
  document.addEventListener('visibilitychange', () => an && wachen(true));

  // Während der Vorführung liegt bei Mausgeräten eine unsichtbare Fläche über der Seite. Sie blendet den
  // echten Mauszeiger aus. Berührungen auf dem Streifen kommen ebenfalls hier an.
  addEventListener('pointerdown', (e) => mensch({ user: 'down', x: e.clientX, y: e.clientY }));
  addEventListener('wheel', () => mensch({ user: 'scroll' }), { passive: true });
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    if (e.timeStamp - mt > 500) m0 = null; // kleine Wackler zählen nicht
    mt = e.timeStamp;
    m0 ??= [e.screenX, e.screenY];
    if (Math.hypot(e.screenX - m0[0], e.screenY - m0[1]) > 12) { m0 = null; mensch({ user: 'move' }); }
  });
  addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      if (!e.repeat) mensch({ user: 'leer' });
    } else mensch({ user: 'key' });
  });
  addEventListener('resize', platz);

  /* ───────────── Rahmen ───────────── */
  // Helfer in jede geladene Seite einsetzen. Kommt keine Seite (kein Netz), nach ein paar Sekunden neu versuchen.
  if (helfer) {
    let fremd = 0;
    setInterval(() => {
      let d = null;
      try { d = F.contentDocument; } catch {}
      const w = F.contentWindow;
      if (!d) {
        if (++fremd > 50) { fremd = 0; F.src = src; }
        return;
      }
      fremd = 0;
      if (d.readyState === 'loading' || w.location.href === 'about:blank' || d.__helfer || !d.head) return;
      d.__helfer = true;
      const s = d.createElement('script');
      s.textContent = helfer;
      d.head.append(s);
    }, 100);
  }

  window.REGIE = { start, stop, an: () => an };
  platz();
  F.src = src;
}
