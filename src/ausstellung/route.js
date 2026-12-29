// Ausstellungsmodus, Teil 2 von 3: die Route.
// Hier steht, wohin die Hand geht, was sie antippt und welche Schilder erscheinen. Zum Ändern reicht diese Datei.
//
// Ein Schritt:
//   on     auf welcher Seite er gilt (so geht es dort weiter, wo jemand aufgehört hat)
//   tap    was angetippt wird           load   öffnet eine neue Seite
//   scan   so viele Inhalte ansehen     till   höchstens bis zu dieser Stelle
//   offer  grünes Schild: Einladung zum Selbermachen
//   say    weißes Schild nach dem Tippen, bei = woran es steht
//   hold   danach so lange stehen bleiben (ms)
//   mit    dieses Bild soll beim Tippen mit zu sehen sein
//   fast   nur kurz                     nav    öffnet eine Ansicht in der App
//
// Schilder zu Inhalten (notes): on = Seite, q = woran es steht, t = Text. Bewusst wenige.

/* ───────────── Website ───────────── */
// Links funktionieren in der gebauten Website (/produkt/) und in der Vorschau (produkt.html)
const ziel = (x) => `:is([href$="/${x}/"],[href="${x}.html"])`;
const leiste = (on, x) => ({ on, tap: `.area-nav a${ziel(x)}`, load: 1 });
const menue = (on, x) => ({ on, tap: `.site-nav a${ziel(x)}`, load: 1 });
const wahl = (name, wert) => `.o-picker__option:has(input[name=${name}][value=${wert}])`;
const reiterBild = '.o-tabpanel:not([hidden]) .o-tabpanel__media';

const website = {
  notes: [
    { on: 'produkt', beim: '.xv__figure', t: 'Beim Scrollen geht das Set auf' },
    { on: 'produkt', q: '.display-block', t: 'Auch ohne Handy lesbar' },
    { on: 'anwendung', q: '.symbols__large', t: 'Das Schloss zeigt, ob das Set gesperrt ist' },
  ],
  leave: ['[data-cart-close]', '.site-header__logo'],
  steps: [
    { on: 'start', scan: 9, till: '#tab-reisen' },
    { on: 'start', tap: '#tab-reisen', mit: reiterBild, offer: 'Wohin nimmst du es mit?', hold: 2300 },
    { on: 'start', tap: '#tab-buero', mit: reiterBild, hold: 1900 },
    { on: 'start', scan: 12 },

    leiste('start', 'produkt'),
    { on: 'produkt', scan: 9, till: '.xv__item' },
    { on: 'produkt', tap: '.xv__item[data-part="3"]', hold: 1900 },
    { on: 'produkt', scan: 14 },

    leiste('produkt', 'app'),
    { on: 'app', scan: 9 },

    leiste('app', 'ueber-uns'),
    { on: 'ueber-uns', scan: 9 },

    menue('ueber-uns', 'shop'),
    { on: 'shop', tap: wahl('farbe', 'dunkel'), offer: 'Stell dein Set zusammen', hold: 2300 },
    { on: 'shop', tap: wahl('farbe', 'hell'), hold: 900 },
    { on: 'shop', tap: wahl('befestigung', 'schlaufe'), hold: 2000 },
    { on: 'shop', tap: wahl('befestigung', 'karabiner'), fast: 1 },
    { on: 'shop', tap: wahl('deckel', 'fluessig'), fast: 1, hold: 500 },
    { on: 'shop', tap: '[data-config-add]', hold: 700 },
    { on: 'shop', scan: 9 },
    { on: 'shop', tap: '[data-cart-open]', hold: 1500 },
    { on: 'shop', tap: 'dialog [aria-label$="eins mehr"]', hold: 700 },
    { on: 'shop', tap: 'dialog [data-cart-close]', fast: 1 },

    leiste('shop', 'kasse'),
    { on: 'kasse', tap: wahl('zahlung', 'karte') + ',.o-picker__option:has([value=karte])' },
    { on: 'kasse', scan: 5 },

    menue('kasse', 'anwendung'),
    { on: 'anwendung', scan: 12 },

    leiste('anwendung', 'medikamente'),
    { on: 'medikamente', scan: 8 },

    leiste('medikamente', 'apotheken'),
    { on: 'apotheken', scan: 8 },

    leiste('apotheken', 'hilfe'),
    { on: 'hilfe', tap: 'details:nth-of-type(1) summary', offer: 'Klapp eine Frage auf', hold: 2300 },
    { on: 'hilfe', tap: 'details:nth-of-type(3) summary', hold: 1900 },
    { on: 'hilfe', scan: 4 },
    { on: 'hilfe', tap: `main a${ziel('kontakt')}`, load: 1 },
    { on: 'kontakt', scan: 4 },

    { on: 'kontakt', tap: '.emergency-link', load: 1 },
    { on: 'notfall', scan: 8 },

    leiste('notfall', 'anaphylaxie'),
    { on: 'anaphylaxie', scan: 8 },
    { on: 'anaphylaxie', tap: '.site-header__logo', load: 1, end: 1 },
  ],
};

/* ───────────── App ───────────── */
const zurueckKnopf = '[data-back]';
const zeile = (x) => `.row[data-go=${x}]`;
const zurueck = (on) => ({ on, tap: zurueckKnopf, nav: 1, fast: 1 });
const weiter = (mehr) => ({ on: 'anw', tap: '[data-n="1"]', nav: 1, ...mehr });
// Ansicht aus einer Liste öffnen, ansehen, zurück
const kurz = (von, x) => [{ on: von, tap: zeile(x), nav: 1, fast: 1 }, { on: x, scan: 5 }, zurueck(x)];

const app = {
  notes: [
    { on: 'pass', q: '*', t: 'Das sehen Helfende zuerst' },
    { on: 'form', q: '*', t: 'Der Scan füllt alles aus' },
    { on: 'nfc', q: '*', t: 'Handy kurz ans Set halten' },
  ],
  leave: ['#ov [data-x]:not(.r)', '#ov [data-end]', zurueckKnopf, '[data-quit]', '[data-home]'],
  steps: [
    { on: 'home', tap: '.slot[data-go=med-epi]', nav: 1, offer: 'Tipp auf ein Medikament' },
    { on: 'med-epi', scan: 3 },
    { on: 'med-epi', tap: '[data-sw=r-epi]' },
    { on: 'med-epi', tap: '[data-sw=r-epi]', fast: 1 },
    { on: 'med-epi', tap: zeile('note-epi'), nav: 1 },
    zurueck('note-epi'),
    zurueck('med-epi'),

    { on: 'home', tap: '.dot[data-go=profil]', nav: 1 },
    { on: 'profil', tap: zeile('pass'), nav: 1 },
    { on: 'pass', tap: '[data-l=en]', hold: 1200 },
    { on: 'pass', scan: 4 },
    { on: 'pass', tap: '[data-l=de]', fast: 1 },
    zurueck('pass'),
    ...kurz('profil', 'kontakte'),
    ...kurz('profil', 'arzt'),
    { on: 'profil', tap: zeile('reminder'), nav: 1, fast: 1 },
    { on: 'reminder', tap: '[data-sw=trip]' },
    { on: 'reminder', tap: '[data-sw=trip]', fast: 1 },
    zurueck('reminder'),
    ...kurz('profil', 'sprache'),
    zurueck('profil'),

    { on: 'home', tap: zeile('medis'), nav: 1 },
    { on: 'medis', tap: zeile('ablauf'), nav: 1, fast: 1 },
    { on: 'ablauf', tap: '[data-wo="6"]', hold: 700 },
    { on: 'ablauf', tap: '[data-wo="4"]', fast: 1 },
    zurueck('ablauf'),
    { on: 'medis', tap: '[data-go=add]', nav: 1 },
    { on: 'add', type: '#sq', text: 'Ceti' },
    { on: 'add', tap: '[data-demo]', nav: 1 },
    { on: 'form', tap: '#mf>.btn', nav: 1 },
    { on: 'medis', scan: 2 },
    zurueck('medis'),

    { on: 'home', tap: '.warn[data-go=geraet],.row[data-go=geraet]', nav: 1 },
    { on: 'geraet', tap: zeile('aufbau'), nav: 1 },
    { on: 'aufbau', drag: '#xr', to: [0, 100, 64], offer: 'Zieh das Set auseinander' },
    { on: 'aufbau', scan: 5 },
    zurueck('aufbau'),
    ...kurz('geraet', 'icons'),
    { on: 'geraet', tap: '.btn[data-go=nfc]', nav: 1 },
    { on: 'nfc', tap: '[data-sync]', until: 'fertig' },
    { on: 'fertig', tap: '[data-home]', nav: 1 },

    { on: 'home', tap: zeile('wissen'), nav: 1 },
    { on: 'wissen', tap: zeile('anw'), nav: 1 },
    weiter(), weiter({ fast: 1 }), weiter({ fast: 1 }), weiter({ fast: 1 }),
    { on: 'anw', tap: '[data-done]', nav: 1, fast: 1 },
    ...kurz('wissen', 'video'),
    ...kurz('wissen', 'ana'),
    ...kurz('wissen', 'verhalten'),
    ...kurz('wissen', 'reise'),
    ...kurz('wissen', 'comm'),
    zurueck('wissen'),

    { on: 'home', tap: '.tabs [data-go=notfall]', nav: 1, offer: 'Notfall ausprobieren' },
    { on: 'notfall', tap: '[data-l=en]', say: 'Damit auch andere helfen können' },
    { on: 'notfall', tap: '[data-l=es]', fast: 1 },
    { on: 'notfall', tap: '[data-l=de]', fast: 1 },
    { on: 'notfall', tap: '[data-use]', nav: 1 },
    weiter({ fast: 1 }), weiter({ fast: 1 }), weiter({ fast: 1 }), weiter({ fast: 1 }),
    { on: 'anw', tap: '[data-given]', nav: 1 },
    { on: 'ruf', tap: zurueckKnopf, nav: 1 },
    { on: 'notfall', scan: 2 },
    { on: 'notfall', tap: '[data-quit]' },
    { on: 'notfall', tap: '#ov [data-end]', nav: 1 },

    { on: 'home', tap: '.tabs [data-go=shop]', nav: 1 },
    { on: 'shop', tap: '.card[data-go=lizenz]', nav: 1 },
    { on: 'lizenz', tap: '[data-var=ohne]', offer: 'Mit oder ohne Karabiner?', hold: 1200 },
    { on: 'lizenz', tap: '[data-var=mit]', fast: 1 },
    { on: 'lizenz', scan: 5 },
    zurueck('lizenz'),
    { on: 'shop', tap: zeile('rezept'), nav: 1 },
    { on: 'rezept', tap: '[data-rz=w]', hold: 700 },
    { on: 'rezept', tap: '[data-hpille=B]', fast: 1 },
    { on: 'rezept', tap: '[data-hpille=A]', fast: 1 },
    { on: 'rezept', tap: '[data-rz="3"]', fast: 1 },
    { on: 'rezept', scan: 5 },
    zurueck('rezept'),
    ...kurz('shop', 'wechsel'),
    { on: 'shop', tap: zeile('apo'), nav: 1, fast: 1 },
    { on: 'apo', tap: '.row[data-sh]', hold: 900 },
    { on: 'apo', tap: '#ov [data-x]' },
    zurueck('apo'),
    ...kurz('shop', 'neu'),
    { on: 'shop', tap: '.tabs [data-go=home]', nav: 1, end: 1 },
  ],
};

export const ROUTE = { website, app };
