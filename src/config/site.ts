// Zentrale Angaben der Website.
// Hier änderst du Produktname, Firmenname, Navigation und Kontakt an einer Stelle.

export const PRODUCT_NAME = '[Produktname]';
export const COMPANY_NAME = '[Firmenname]';

// Kurzbeschreibung für Suchmaschinen-Vorschau und Link-Vorschau (Seite ist trotzdem noindex).
export const SITE_DESCRIPTION =
  'Ein tragbares Notfallset für Menschen mit Anaphylaxierisiko: Adrenalin und Begleitmedikamente in einer isolierten Hülle, mit Display und App.';

// Pflichthinweis im Footer jeder Seite. Nicht entfernen, solange das Projekt ein Konzept ist.
export const DISCLAIMER =
  'Studentisches Konzeptprojekt. Kein zugelassenes Medizinprodukt, nicht für echte Notfälle.';

// Empfänger des Kontaktformulars.
export const CONTACT_EMAIL = 'simon.groenwoldt@hfg-gmuend.de';

export type NavItem = { label: string; href: string };

// Die vier Bereiche der Website. Jeder Bereich hat eine eigene Farbwelt (src/styles/kit.css → data-area)
// und eine eigene Leiste mit seinen Seiten unter dem Header.
// Eine Seite gehört zu dem Bereich, in dessen "pages" ihr Pfad steht. Sonst gilt "entdecken".
export type AreaId = 'entdecken' | 'shop' | 'anwendung' | 'notfall';

export type Area = {
  id: AreaId;
  /** Name in der Hauptnavigation */
  label: string;
  /** Erste Seite des Bereichs */
  href: string;
  /** Ein Satz, wofür der Bereich da ist (Startseite, Wegweiser) */
  text: string;
  pages: NavItem[];
  /** Weitere Pfade, die zum Bereich gehören, aber nicht in der Leiste stehen */
  alsoPaths?: string[];
};

export const AREAS: Area[] = [
  {
    id: 'entdecken',
    label: 'Entdecken',
    href: '/',
    text: 'Was das Set kann, wie es aufgebaut ist und wer dahintersteht.',
    pages: [
      { label: 'Start', href: '/' },
      { label: 'Produkt', href: '/produkt/' },
      { label: 'App', href: '/app/' },
      { label: 'Über uns', href: '/ueber-uns/' },
    ],
    alsoPaths: ['/kontakt/', '/impressum/', '/datenschutz/'],
  },
  {
    id: 'shop',
    label: 'Shop',
    href: '/shop/',
    text: 'Set zusammenstellen, Zubehör und Ersatzteile, Trainer zum Üben.',
    pages: [
      { label: 'Set zusammenstellen', href: '/shop/' },
      { label: 'Zubehör und Ersatzteile', href: '/shop/#zubehoer' },
      { label: 'Trainer', href: '/shop/#trainer' },
      { label: 'Warenkorb und Kasse', href: '/kasse/' },
    ],
  },
  {
    id: 'anwendung',
    label: 'Anwendung & Medikamente',
    href: '/anwendung/',
    text: 'So wendest du das Set an, welche Medikamente passen und wie du es pflegst.',
    pages: [
      { label: 'Anwendung', href: '/anwendung/' },
      { label: 'Medikamente', href: '/medikamente/' },
      { label: 'Reinigung und Pflege', href: '/anwendung/#pflege' },
      { label: 'Für Apotheken', href: '/apotheken/' },
      { label: 'Hilfe & FAQ', href: '/hilfe/' },
    ],
  },
  {
    id: 'notfall',
    label: 'Notfall',
    href: '/notfall/',
    text: 'Was bei einer schweren Reaktion zu tun ist. Auch für Helfende.',
    pages: [
      { label: 'Verhalten im Notfall', href: '/notfall/' },
      { label: 'Du hast ein Set gefunden?', href: '/notfall/#helfende' },
      { label: 'Was ist Anaphylaxie?', href: '/anaphylaxie/' },
    ],
  },
];

// Notfall-Link: steht im Header jeder Seite, auch mobil außerhalb des Menüs.
export const EMERGENCY_LINK: NavItem = { label: 'Im Notfall', href: '/notfall/' };

// Footer-Spalten: die vier Bereiche plus Kontakt.
export const FOOTER_NAV: { title: string; items: NavItem[] }[] = [
  ...AREAS.map((area) => ({ title: area.label, items: area.pages })),
  {
    title: 'Kontakt',
    items: [
      { label: 'Presse', href: '/kontakt/#presse' },
      { label: 'Feedback', href: '/kontakt/#feedback' },
      { label: 'Produkt live erleben', href: '/kontakt/#live-erleben' },
    ],
  },
];

export const LEGAL_NAV: NavItem[] = [
  { label: 'Impressum', href: '/impressum/' },
  { label: 'Datenschutz', href: '/datenschutz/' },
];

// Shop: Klickdummy. Der Warenkorb liegt nur im Browser (localStorage), es wird nichts bestellt.
// Für echte Bestellungen braucht es einen externen Shop-Dienst (eigene Entscheidung).
export const SHOP = {
  enabled: true,
  cart: { label: 'Warenkorb', href: '/kasse/' },
};

// Dev-Werkzeug oben links (Varianten, Farben, Schriften, Größen ausprobieren).
// Vor dem finalen Livegang auf false setzen.
export const DEV_TOOL = true;

// Look-Varianten zum Vergleichen. Umschalten im Dev-Werkzeug. Gestaltung: src/styles/variants.css
export const VARIANTS = [
  { id: 'v1', label: 'V1 · Oura × Mastercard', text: 'Oura-Bausteine, Farbe und Text wie Mastercard' },
  { id: 'v2', label: 'V2 · Oura × Wise', text: 'Oura-Bausteine, Wise: kräftige Titel, ein heller Akzent' },
  { id: 'v3', label: 'V3 · Oura × Starbucks', text: 'Oura-Bausteine, Farbrollen und Formen wie Starbucks' },
  { id: 'v4', label: 'V4 · Mastercard pur', text: 'Mastercard-Formensprache, Abfolge wie Oura' },
  { id: 'v5', label: 'V5 · Oura pur', text: 'Nur Oura als Vorbild: Papier, dünne große Titel, eine Aktionsfarbe' },
] as const;

export type VariantId = (typeof VARIANTS)[number]['id'];

// Variante, die gilt, solange niemand umgeschaltet hat (und ohne JavaScript).
export const DEFAULT_VARIANT: VariantId = 'v5';

// Bereich einer Seite aus ihrem Pfad (ohne Unterordner), z. B. '/medikamente/' → 'anwendung'.
export function areaForPath(path: string): AreaId {
  const clean = path.endsWith('/') ? path : path + '/';
  for (const area of AREAS) {
    const paths = [...area.pages.map((p) => p.href.split('#')[0]), ...(area.alsoPaths ?? [])];
    if (paths.some((p) => p !== '/' && clean === p)) return area.id;
  }
  return 'entdecken';
}

export function areaById(id: AreaId): Area {
  return AREAS.find((a) => a.id === id) ?? AREAS[0];
}
