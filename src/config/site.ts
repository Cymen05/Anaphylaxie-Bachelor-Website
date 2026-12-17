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

// Hauptnavigation (Header). Reihenfolge = Reihenfolge auf der Seite.
export const MAIN_NAV: NavItem[] = [
  { label: 'Start', href: '/' },
  { label: 'Produkt', href: '/produkt/' },
  { label: 'Anwendung', href: '/anwendung/' },
  { label: 'Medikamente', href: '/medikamente/' },
  { label: 'App', href: '/app/' },
  { label: 'Über uns', href: '/ueber-uns/' },
];

// Notfall-Link: steht im Header jeder Seite, auch mobil außerhalb des Menüs.
export const EMERGENCY_LINK: NavItem = { label: 'Im Notfall', href: '/notfall/' };

// Footer-Spalten.
export const FOOTER_NAV: { title: string; items: NavItem[] }[] = [
  {
    title: 'Wissen',
    items: [
      { label: 'Was ist Anaphylaxie?', href: '/anaphylaxie/' },
      { label: 'Verhalten im Notfall', href: '/notfall/' },
      { label: 'Für Apotheken', href: '/apotheken/' },
      { label: 'Hilfe & FAQ', href: '/hilfe/' },
    ],
  },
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

// Reservierter Platz rechts im Header für Shop und Kundenkonto.
// Noch nicht gebaut: Warenkorb, Checkout, Kundenkonto, Konfigurator.
// Sobald es sie gibt: enabled auf true setzen und Links eintragen.
export const SHOP = {
  enabled: false,
  cart: { label: 'Warenkorb', href: '/warenkorb/' },
  account: { label: 'Kundenkonto', href: '/konto/' },
};

// Dev-Werkzeug oben links (Farben, Schriften, Größen ausprobieren).
// Vor dem finalen Livegang auf false setzen.
export const DEV_TOOL = true;
