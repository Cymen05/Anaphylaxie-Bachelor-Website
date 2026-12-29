// Ausstellungsmodus, Teil 1 von 3: der Helfer.
// Er läuft in der gezeigten Seite (Website oder App), misst, wo die Inhalte liegen, und führt kleine
// Aufträge der Regie aus (regie.js). Außerdem meldet er, wenn ein Mensch etwas berührt.
// Website: läuft zusammen mit der Regie direkt auf jeder Seite. App: Die Regie setzt ihn in den Rahmen ein.
{
  // web: Website oder App. direkt: Regie läuft auf derselben Seite. page/cur(): offene Ansicht, z. B. "produkt".
  const A = window.AGENT;
  const chef = A.direkt ? window : parent;
  const melden = (m) => chef.postMessage({ ...m, agent: 1 }, '*');
  const eigen = (e) => !!e.closest('#vorfuehrung'); // Hand und Schilder der Vorführung selbst
  let streifen = 0; // so viel verdeckt der Streifen am unteren Rand
  let an = 0; // läuft gerade die Vorführung?
  let klickSperre = 0; // bis wann der Klick zur ersten Berührung geschluckt wird

  // Interessante Stellen: hier bleibt die Hand länger
  const STERNE = A.web
    ? '.hero-set,.o-tabpanel__media,.compare,.configs-row,.app-teaser__media,.o-tiles,.render--fill,.xv,.display-block,.td,.models,.screens,.shop-gallery,.o-steps,.nasal,.symbols__large'
    : '#xr,.slot,video,svg.big';

  // Vorschau ohne lokalen Speicher (nur im Claude-Artifact): Warenkorb im Fensternamen merken
  if (A.web && !A.direkt) {
    try {
      localStorage.getItem('x');
    } catch {
      let d = {};
      try { d = JSON.parse(window.name || '{}'); } catch {}
      const merken = () => (window.name = JSON.stringify(d));
      try {
        Object.defineProperty(window, 'localStorage', {
          value: {
            getItem: (k) => d[k] ?? null,
            setItem(k, v) { d[k] = String(v); merken(); },
            removeItem(k) { delete d[k]; merken(); },
          },
        });
      } catch {}
    }
  }

  /* ───────────── Grundlagen ───────────── */
  const cur = () => (A.web ? A.page : A.cur());
  const S = () => (A.web ? document.scrollingElement : document.querySelector('#v'));
  const box = (e) => {
    const r = e.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  };
  const seen = (e) => {
    const b = e.getBoundingClientRect();
    return b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== 'hidden';
  };
  const pick = (q) => q && [...document.querySelectorAll(q)].find(seen);
  const modal = () => (A.web ? document.querySelector('dialog[open]') : document.querySelector('#ov')?.firstElementChild);

  // Sichtfläche für Inhalte. "oben" ist die Unterkante des Headers. Darunter bleibt immer Luft,
  // damit nichts am Header klebt und die Maus nie auf ihn klickt.
  const LUFT = () => (A.web ? Math.round(Math.max(18, Math.min(30, innerHeight * 0.03))) : 0);
  const kante = () => {
    if (!A.web) return box(S()).y;
    const h = document.querySelector('.site-header__main')?.getBoundingClientRect();
    const n = document.querySelector('.area-nav')?.getBoundingClientRect();
    const k = document.querySelector('.site-header')?.getBoundingClientRect();
    return Math.max(0, h?.bottom ?? 0, n?.bottom ?? 0, k?.bottom ?? 0);
  };
  const view = () => {
    if (!A.web) {
      const b = box(S());
      return { ...b, oben: b.y, unten: b.y + b.h };
    }
    const oben = kante();
    const l = LUFT();
    const unten = innerHeight - streifen;
    return { x: 0, y: oben + l, w: innerWidth, h: unten - oben - l - 12, oben, unten };
  };
  const ende = () => S().scrollHeight - S().clientHeight;
  const klebt = (e) => {
    for (let x = e; x && x !== document.body; x = x.parentElement) {
      const p = getComputedStyle(x).position;
      if (p === 'fixed' || (p === 'sticky' && x.matches('.site-header'))) return true;
    }
    return !A.web && !S().contains(e);
  };

  /* ───────────── Inhaltsblöcke ─────────────
     Wo muss die Seite stehen, damit ein Block ganz zu sehen ist und oben und unten möglichst
     nichts durchgeschnitten wird? */
  const LEAF = 'h1,h2,h3,h4,p,img,svg,button,input,textarea,select,figcaption,legend,summary,label,tr,dt,dd,a.btn,small,b';
  const BOX = 'li,figure,.o-card,.card,.row,fieldset,.notice,details,.slot';
  const imFluss = (e) => {
    for (; e && e !== S(); e = e.parentElement) {
      const p = getComputedStyle(e).position;
      if (p === 'fixed' || p === 'sticky') return false;
    }
    return true;
  };
  const root = () => (A.web ? document.querySelector('main') : S());

  const atoms = () => {
    const v = view();
    const y0 = S().scrollTop - v.y;
    const L = [];
    for (const e of root().querySelectorAll(LEAF + ',' + BOX)) {
      const r = e.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) continue;
      const svg = e.closest('svg');
      if (svg && svg !== e) continue;
      if (!imFluss(e) || getComputedStyle(e).visibility === 'hidden') continue;
      const w = e.matches(BOX) ? 1 : e.matches('img,svg') ? 1.6 : e.matches('h1,h2') ? 8 : 3;
      L.push({ e, t: r.top + y0, b: r.bottom + y0, w });
    }
    if (A.web) {
      for (const e of root().querySelectorAll('.xv__stage')) {
        const q = e.parentElement.getBoundingClientRect();
        L.push({ e, t: q.bottom - e.offsetHeight + y0, b: q.bottom + y0, w: 9 });
      }
    }
    return L;
  };

  // Wie viel wäre angeschnitten, wenn die Seite bei s steht? Gemessen an Header und Unterkante.
  const cost = (L, s, v) => {
    const o = s - (v.y - v.oben);
    const u = o + (v.unten - v.oben);
    const nah = o + (v.y - v.oben) * 0.75;
    let c = 0;
    for (const a of L) {
      const h = a.b - a.t;
      if (h > v.h + 8) continue;
      if (a.w >= 3 && a.t >= o - 2 && a.t < nah) c += a.w * 0.3; // klebt am Header
      for (const k of [o, u]) {
        if (a.t < k - 2 && a.b > k + 2) c += a.w * Math.min(1, 0.35 + Math.min(k - a.t, a.b - k) / h);
      }
    }
    return c;
  };

  const place = (L, t, b) => {
    const v = view();
    const h = v.h;
    const max = ende();
    const cl = (x) => Math.max(0, Math.min(max, x));
    const mitte = (t + b - h) / 2;
    let lo = b - h;
    let hi = t;
    if (lo > hi) {
      // Block ist höher als die Fläche: oben anlegen, nie unter den Header schieben
      lo = t;
      hi = t;
    }
    let best = cl(lo);
    let bc = 1e9;
    for (let x = lo; x <= hi; x += 2) {
      const s = cl(x);
      const c = cost(L, s, v) * 60 + Math.abs(s - mitte) * 0.1;
      if (c < bc) { bc = c; best = s; }
    }
    return best < 70 && t < h * 0.4 ? 0 : Math.round(best);
  };

  const stops = () => {
    const L = atoms();
    const v = view();
    const av = v.h + 6;
    const out = [];
    const sticky = (x) =>
      getComputedStyle(x).position === 'sticky' && x.offsetHeight > v.h * 0.6 && x.offsetWidth > x.parentElement.offsetWidth * 0.8;
    const bound = (e) => {
      if ([...e.children].some(sticky)) {
        const q = e.getBoundingClientRect().top + S().scrollTop - v.y;
        return { t: q, b: q + e.offsetHeight };
      }
      let t = 1e9;
      let b = -1e9;
      for (const a of L) if (e === a.e || e.contains(a.e)) { t = Math.min(t, a.t); b = Math.max(b, a.b); }
      return b > t ? { t, b } : null;
    };
    const units = (e) => {
      const c = bound(e);
      if (!c) return [];
      const st = [...e.children].find(sticky);
      if (st && e.offsetHeight > st.offsetHeight * 1.3) {
        // Explosionsansicht: Die Bühne bleibt stehen, während man scrollt. Ein langer Zug bis zum Ende.
        const an0 = e.getBoundingClientRect().top + S().scrollTop - (parseFloat(getComputedStyle(st).top) || 0);
        return [{ e, at: Math.round(an0 + e.offsetHeight - st.offsetHeight), von: Math.round(an0), t: c.t, b: c.t + v.h }];
      }
      if (c.b - c.t <= av || !e.children.length || e.matches('img,svg,figure')) return [{ e, ...c }];
      const rows = [];
      for (const k of e.children) {
        const q = bound(k);
        if (!q) continue;
        const l = rows.at(-1);
        if (l && q.t < l.b - 6) {
          l.k.push({ k, ...q });
          l.t = Math.min(l.t, q.t);
          l.b = Math.max(l.b, q.b);
        } else rows.push({ k: [{ k, ...q }], t: q.t, b: q.b });
      }
      return rows.flatMap((o) => {
        if (o.k.length === 1) return units(o.k[0].k);
        if (o.b - o.t <= v.h * 1.36) return [{ e: o.k[0].k, es: o.k.map((x) => x.k), t: o.t, b: o.b }];
        const u = units(o.k.reduce((p, q) => (q.b - q.t > p.b - p.t + 4 ? q : p)).k);
        // Überschrift daneben beginnt etwas höher: mitnehmen, sonst läge sie unter dem Header
        if (u[0] && !u[0].at && u[0].t > o.t && u[0].t - o.t < 90) u[0].t = o.t;
        return u;
      });
    };
    const sec = A.web
      ? [...root().querySelectorAll('section,.container.page-sections,.container.contact')].filter(
          (e) => !e.parentElement.closest('section,.page-sections,.contact'),
        )
      : [root()];
    for (const s of sec) {
      let g = null;
      const nx = s.matches('.next-steps');
      for (const u of units(s)) {
        if (g && !u.at && !g.at && u.b - g.t <= (u.e.matches('tr') ? v.h - 40 : av)) {
          g.b = Math.max(g.b, u.b);
          g.es.push(...(u.es || [u.e]));
        } else {
          g = { ...u, es: u.es || [u.e], nx, sec: s };
          out.push(g);
        }
      }
    }
    for (let i = 1; i < out.length; i++) {
      const p = out[i - 1];
      const q = out[i];
      if (!p.at && !q.at && p.sec !== q.sec && !p.nx && q.b - p.t <= av && q.b - q.t < v.h * 0.45) {
        p.b = q.b;
        p.es.push(...q.es);
        p.sec = q.sec;
        out.splice(i--, 1);
      }
    }
    return out.map((u, i) => {
      const s = u.at ?? place(L, u.t, u.b);
      const drin = L.filter((a) => a.b > s && a.t < s + v.h && a.t >= u.t - 2 && a.b <= u.b + 2);
      const chars = u.at
        ? 160
        : drin
            .filter((a) => a.e.matches('h1,h2,h3,p,tr,dt,dd,small,b,summary,figcaption'))
            .reduce((n, a) => n + a.e.textContent.trim().length, 0);
      const vor = out[i - 1];
      const nach = out[i + 1];
      const star = u.es.some((e) => e.matches(STERNE) || e.querySelector(STERNE));
      const klein = !star && !u.at && u.b - u.t < v.h * 0.33;
      const poi = (u.at ? [] : drin.filter((a) => a.e.matches('img,h2,h3,li,figure') && a.b - a.t > 16)).map((a) => {
        const r = a.e.getBoundingClientRect();
        return { x: r.left, y: a.t - s + v.y, w: r.width, h: a.b - a.t, img: a.e.matches('img,figure') };
      });
      return {
        s, chars, star, poi, es: u.es,
        slow: !!u.at, von: u.von ?? 0, nx: !!u.nx,
        img: poi.some((q) => q.img) || !!u.at,
        low: klein && !!nach && nach.sec === u.sec, // Überschrift, der Inhalt kommt gleich
        rest: klein && !!vor && vor.sec === u.sec && nach?.sec !== u.sec, // kleiner Rest eines Abschnitts
      };
    });
  };

  // Wo liegt ein Element, und wie weit muss dafür gescrollt werden? mit: soll auch zu sehen sein (z. B. das Bild zum Reiter)
  const find = (q, mit) => {
    const e = pick(q);
    if (!e) return null;
    const v = view();
    const s = S();
    let b = box(e);
    let d = 0;
    let quer = 0;
    if (A.web && e.closest('.area-nav__inner') && (b.x < 8 || b.x + b.w > innerWidth - 8)) quer = 1;
    if (!klebt(e) && !modal()?.contains(e)) {
      const y0 = s.scrollTop - v.y;
      const m = mit && pick(mit);
      if (m) {
        const g = box(m);
        const ziel = place(atoms(), Math.min(b.y, g.y) + y0, Math.max(b.y + b.h, g.y + g.h) + y0);
        d = ziel - s.scrollTop;
        if (Math.abs(d) < 60 && b.y >= v.y - 2) d = 0;
      } else if (b.y < v.y - 2 || b.y + b.h > v.y + v.h + 2) {
        d = place(atoms(), b.y + y0 - 30, b.y + b.h + y0 + 30) - s.scrollTop;
      }
      if (Math.abs(d) < 4) d = 0;
    }
    return { ...b, d, v, quer, val: +e.value || 0, range: e.type === 'range' };
  };

  /* ───────────── Bewegung ───────────── */
  const run = (ms, fn) =>
    new Promise((ok) => {
      const t0 = performance.now();
      const f = (n) => {
        if (!an) return ok();
        const t = Math.min(1, Math.max(0, n - t0) / ms);
        fn(t);
        t < 1 ? requestAnimationFrame(f) : ok();
      };
      requestAnimationFrame(f);
    });
  const jump = (y) => (A.web ? scrollTo({ top: y, behavior: 'instant' }) : (S().scrollTop = y));
  const io = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const oc = (t) => 1 - (1 - t) ** 3;
  const rn = (p, q) => p + Math.random() * (q - p);

  /* ───────────── Aufträge der Regie ───────────── */
  const act = {
    cur: () => cur(),
    room: () => ({ y: S().scrollTop, v: view() }),
    find: ({ q, mit }) => find(q, mit),
    click: ({ q }) => void pick(q)?.click(),
    // Trifft ein Klick an dieser Stelle wirklich das Ziel, oder liegt etwas darüber (z. B. der Header)?
    frei: ({ q, x, y }) => {
      const e = pick(q);
      const t = document.elementsFromPoint(x, y).find((o) => !eigen(o));
      return !!e && !!t && (e.contains(t) || t.contains(e) && t.matches('label,button,a'));
    },
    // Leiste unter dem Header seitlich schieben (schmale Bildschirme)
    quer: async ({ q }) => {
      const e = pick(q);
      const l = e?.closest('.area-nav__inner');
      if (!l) return;
      const a = l.scrollLeft;
      const r = e.getBoundingClientRect();
      const z = Math.max(0, Math.min(l.scrollWidth - l.clientWidth, a + r.left + r.width / 2 - innerWidth / 2));
      await run(520, (t) => (l.scrollLeft = a + (z - a) * io(t)));
    },
    // Erster Schritt aus der Liste, der hier gerade möglich ist
    match: ({ list }) => {
      const m = modal();
      for (let i = 0; i < list.length; i++) {
        const s = list[i];
        if (s.on && s.on !== cur()) continue;
        if (s.scan) { if (!m) return { i }; continue; }
        const e = pick(s.q);
        if (!e) {
          // Punkt steckt im zugeklappten Menü (schmale Bildschirme): erst das Menü öffnen
          if (A.web && !m && document.querySelector(s.q)?.closest('.site-nav') && pick('.menu-toggle')) return { i, menu: 1 };
          continue;
        }
        if (m && !m.contains(e)) continue;
        return { i };
      }
      return null;
    },
    stops: ({ till } = {}) => {
      const v = view();
      const ziel = pick(till);
      const o = [];
      let last = null;
      for (const x of stops()) {
        const has = ziel && x.es.some((e) => e.contains(ziel));
        delete x.es;
        const l = o.at(-1);
        if (l && x.s - l.s < Math.min(250, v.h * 0.38)) {
          if (l.low && !x.low && o.length > 1) o[o.length - 1] = x;
        } else o.push(x);
        if (has) last = o.length - 1;
      }
      return { cur: cur(), vh: v.h, y: S().scrollTop, max: ende(), list: o, till: last };
    },
    // Mausrad oder Trackpad: ein Zug, bei langen Strecken mehrere ineinander laufende Schübe.
    // Endet immer genau am Ziel, ohne Korrektur.
    glide: async ({ to, slow }) => {
      const y = S().scrollTop;
      const D = to - y;
      const n = Math.abs(D);
      if (n < 3) return 0;
      if (slow) {
        const e = 0.07;
        const v = 1 / (1 - e);
        const f = (t) => (t < e ? (v * t * t) / (2 * e) : t > 1 - e ? 1 - (v * (1 - t) ** 2) / (2 * e) : v * (t - e / 2));
        await run(Math.max(1500, n * rn(6, 6.8)), (t) => jump(y + D * f(t)));
      } else {
        const c = rn(0.2, 0.32);
        const k = 2.1;
        const v = ((k / ((k * c) / 2 + (1 - c))) * c) / 2;
        const push = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < c ? v * (t / c) ** 2 : v + (1 - v) * (1 - (1 - (t - c) / (1 - c)) ** k));
        const w = Array.from({ length: n < 620 ? 1 : Math.max(2, Math.round(n / rn(420, 640))) }, () => rn(0.6, 1.4));
        const sum = w.reduce((p, q) => p + q);
        let at = 0;
        const P = w.map((q) => {
          const d = q / sum;
          const T = 560 + n * d * rn(1, 1.45);
          const o = { d, T, at };
          at += T * rn(0.42, 0.62);
          return o;
        });
        const all = Math.max(...P.map((o) => o.at + o.T));
        await run(all, (t) => jump(y + D * P.reduce((p, o) => p + o.d * push((t * all - o.at) / o.T), 0)));
      }
      if (an) jump(to);
      return n;
    },
    // Wisch mit dem Finger
    flick: async ({ n, drag, ms, slow }) => {
      const y = S().scrollTop;
      const g = Math.sign(n);
      const a = Math.abs(n);
      await run(ms, (t) => jump(y + g * drag * (slow ? io(t) : t * t)));
      if (a > drag + 1) await run(420 + (a - drag) * 1.3, (t) => jump(y + g * (drag + (a - drag) * oc(t))));
      if (an) jump(y + n);
      return Math.abs(S().scrollTop - y);
    },
    type: ({ q, c }) => {
      const e = pick(q);
      if (e) { e.value += c; e.dispatchEvent(new Event('input', { bubbles: true })); }
    },
    slide: async ({ q, to, ms }) => {
      const e = pick(q);
      if (!e) return;
      const a = +e.value;
      await run(ms, (t) => {
        e.value = a + (to - a) * (t * t * t * (t * (6 * t - 15) + 10));
        e.dispatchEvent(new Event('input', { bubbles: true }));
      });
    },
    // Welches Schild passt zu dem, was gerade zu sehen ist?
    has: ({ list }) => {
      const v = view();
      return list.findIndex((q) => {
        const e = q === '*' ? root() : pick(q);
        if (!e) return false;
        if (q === '*') return true;
        const b = box(e);
        return Math.min(b.y + b.h, v.y + v.h) - Math.max(b.y, v.y) > Math.min(b.h, v.h) * 0.6;
      });
    },
    // Freier Platz für ein Schild: möglichst nah an der Sache, ohne Text zu verdecken, nie auf dem Header
    spot: ({ q, w, h, avoid }) => {
      const e = pick(q);
      const W = innerWidth;
      const H = innerHeight - streifen;
      const m = 12;
      const v = view();
      const b = e ? box(e) : { x: W / 2, y: H / 2, w: 0, h: 0 };
      const tabs = !A.web && pick('.tabs');
      const top = v.oben + 10;
      const bot = tabs ? Math.min(H, box(tabs).y) : H;
      const M = modal();
      const O = [];
      const g = document.createRange();
      const tw = document.createTreeWalker(M || document.body, NodeFilter.SHOW_TEXT);
      for (let x; (x = tw.nextNode()); ) {
        const p = x.parentElement;
        if (!x.data.trim() || eigen(p) || p.closest('script,style,[hidden]') || !p.checkVisibility({ visibilityProperty: true })) continue;
        g.selectNodeContents(x);
        for (const l of g.getClientRects()) if (l.bottom > 0 && l.top < H) O.push([l.left, l.top, l.right, l.bottom, 16]);
      }
      for (const x of (M || document).querySelectorAll('img,svg,button,input,textarea,select,.btn')) {
        const r = x.getBoundingClientRect();
        if (eigen(x) || r.width < 6 || r.height < 6 || r.bottom < 0 || r.top > H || !x.checkVisibility({ visibilityProperty: true })) continue;
        O.push([r.left, r.top, r.right, r.bottom, x.matches('img,svg') ? (r.width > 120 ? 0.5 : 4) : 5]);
      }
      if (avoid) O.push([b.x - 22, b.y - 22, b.x + b.w + 22, b.y + b.h + 22, 60]);
      const cx = b.x + b.w / 2;
      const cy = (Math.min(H, Math.max(top, b.y)) + Math.min(H, Math.max(top, b.y + b.h))) / 2;
      let best = null;
      let bc = 1e12;
      for (let y = top; y <= bot - h - m; y += 10) {
        for (let x = m; x <= W - w - m; x += 14) {
          let c = 0;
          for (const o of O) {
            const ix = Math.min(x + w + 8, o[2]) - Math.max(x - 8, o[0]);
            const iy = Math.min(y + h + 6, o[3]) - Math.max(y - 6, o[1]);
            if (ix > 0 && iy > 0) c += ix * iy * o[4];
          }
          const dx = Math.max(0, Math.abs(x + w / 2 - cx) - (avoid ? 0 : b.w / 2));
          const dy = Math.max(0, Math.abs(y + h / 2 - cy) - (avoid ? 0 : b.h / 2));
          c += Math.hypot(dx, dy) * (avoid ? 26 : 14) + Math.abs(x + w / 2 - cx) * 1.5;
          if (c < bc) { bc = c; best = { x, y }; }
        }
      }
      return best;
    },
    // Was jemand in Textfelder getippt hat, wird nicht vorgeführt
    leeren: () => {
      if (A.web) for (const e of document.querySelectorAll('main input:not([type=radio],[type=checkbox],[type=hidden]),main textarea')) e.value = '';
    },
    // Ende der Runde: Warenkorb leeren bzw. die App auf Anfang setzen
    tidy: () => {
      if (A.web) return void document.dispatchEvent(new CustomEvent('cart:clear'));
      A.tidy?.();
      try { localStorage.removeItem('nset-schau'); } catch {}
    },
    // Nur für die Prüfung: Welche Texte sind gerade angeschnitten oder kleben am Header?
    cut: () => {
      const v = view();
      const o = v.oben;
      const y0 = v.y - S().scrollTop;
      return atoms()
        .filter((a) => a.w >= 3 && a.w < 9 && a.b - a.t < v.h)
        .map((a) => ({ a, t: a.t + y0, b: a.b + y0 }))
        .filter(({ t, b }) => (t < o - 4 && b > o + 4) || (t < v.unten - 4 && b > v.unten + 4))
        .map(({ a, t }) => (t < o ? 'oben ' : 'unten ') + a.e.tagName + ' ' + a.e.textContent.trim().slice(0, 30));
    },
  };
  addEventListener('message', async (e) => {
    const m = e.data || {};
    if (e.source !== chef || !m.regie) return;
    if ('on' in m) {
      an = m.on;
      streifen = m.streifen || 0;
      // Fokusrahmen gehören zur Tastatur, nicht zur Vorführung
      document.documentElement.toggleAttribute('data-vorfuehrung', !!an);
      if (!an && !document.querySelector('dialog[open]')) document.activeElement?.blur?.();
      return;
    }
    if (act[m.cmd]) melden({ id: m.id, res: (await act[m.cmd](m.a || {})) ?? null });
  });

  /* ───────────── Echte Eingaben ───────────── */
  let letzte = 0;
  const mensch = (art, e) => {
    const t = Date.now();
    if (an || t - letzte > 400 || art !== 'move') {
      letzte = t;
      melden({ user: art, x: e.clientX, y: e.clientY });
    }
    an = 0;
  };
  addEventListener('pointerdown', (e) => {
    if (!e.isTrusted) return;
    if (an) klickSperre = Date.now() + 700;
    mensch('down', e);
  }, true);
  for (const t of ['wheel', 'touchmove']) {
    addEventListener(t, (e) => { if (e.isTrusted) mensch('scroll', e); }, { capture: true, passive: true });
  }
  // Bewegung in Bildschirmkoordinaten messen. Kleine Wackler (Tisch angestoßen) zählen nicht.
  let m0 = null;
  let mt = 0;
  addEventListener('pointermove', (e) => {
    if (!e.isTrusted || e.pointerType === 'touch') return;
    if (e.timeStamp - mt > 500) m0 = null;
    mt = e.timeStamp;
    m0 ??= [e.screenX, e.screenY];
    if (Math.hypot(e.screenX - m0[0], e.screenY - m0[1]) > 12) { m0 = null; mensch('move', e); }
  }, true);
  addEventListener('click', (e) => {
    if (e.isTrusted && Date.now() < klickSperre) {
      klickSperre = 0;
      e.stopPropagation();
      e.preventDefault();
    }
  }, true);

  // Leertaste startet (oder stoppt) die Vorführung. Ausnahmen: Man schreibt gerade in ein Textfeld, oder man
  // bedient die Seite mit der Tastatur und steht auf einem Knopf.
  let tabt = false; // zuletzt mit der Tabulatortaste unterwegs
  addEventListener('pointerdown', () => (tabt = false), true);
  const schreibt = (e) => e.target.closest?.('input:not([type=radio],[type=checkbox],[type=range],[type=button],[type=submit]),textarea,select,[contenteditable]') ||
    (tabt && e.target.matches?.('button,summary,input,[role=tab]'));
  let leer = false;
  addEventListener('keydown', (e) => {
    if (!e.isTrusted) return;
    if (e.code === 'Space' && (an || !schreibt(e)) && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat) { leer = true; mensch('leer', e); }
      return;
    }
    if (an && !/^(F\d+|Escape)$/.test(e.key) && !e.ctrlKey && !e.altKey && !e.metaKey) e.preventDefault();
    if (e.key === 'Tab') tabt = A.direkt;
    mensch('key', e);
  }, true);
  addEventListener('keyup', (e) => {
    if (e.code === 'Space' && leer) { leer = false; e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  /* ───────────── Nichts führt aus der Ausstellung hinaus ───────────── */
  // Nur im Rahmen (App und Claude-Vorschau). Auf der Website selbst funktionieren alle Links normal.
  if (!A.direkt) addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]');
    if (a && (a.origin !== location.origin || a.target === '_blank' || a.hasAttribute('download')) && a.protocol !== 'blob:') e.preventDefault();
    // App: Der Prototyp zeigt den Beispiel-Scan, ohne Kamera oder Dateiauswahl zu öffnen
    if (!A.web && e.target.closest?.('label:has(input[type=file]),input[type=file]')) {
      e.preventDefault();
      document.querySelector('[data-demo]')?.click();
    }
  }, true);
  if (!A.direkt) addEventListener('submit', (e) => {
    if (e.target.dataset?.email) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  const bereit = () => melden({ ready: 1, cur: cur() });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', bereit) : bereit();
}
