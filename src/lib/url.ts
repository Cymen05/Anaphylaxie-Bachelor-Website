// Baut interne Links so, dass sie auch unter dem Unterordner auf GitHub Pages funktionieren,
// z. B. url('/produkt/') -> '/Anaphylaxie-Bachelor-Website/produkt/'.
// Externe Links, mailto:, tel: und reine Sprungmarken (#...) bleiben unverändert.
export function url(path: string = '/'): string {
  if (/^([a-z][a-z0-9+.-]*:|#)/i.test(path)) return path;

  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const [pathPart, hash] = path.split('#');
  let clean = '/' + pathPart.replace(/^\/+/, '');

  // Seiten enden mit "/", Dateien (z. B. .pdf, .svg) nicht.
  if (!clean.endsWith('/') && !/\.[a-z0-9]+$/i.test(clean)) clean += '/';

  return base + clean + (hash ? '#' + hash : '');
}

// Prüft, ob ein Navigationspunkt zur aktuellen Seite gehört.
export function isCurrent(href: string, currentPath: string): boolean {
  const target = url(href);
  const current = currentPath.endsWith('/') ? currentPath : currentPath + '/';
  if (href === '/') return current === target;
  return current.startsWith(target);
}

// Pfad ohne den Unterordner, z. B. '/Anaphylaxie-Bachelor-Website/shop/' -> '/shop/'.
export function stripBase(pathname: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const rest = base && pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
  return rest.startsWith('/') ? rest : '/' + rest;
}
