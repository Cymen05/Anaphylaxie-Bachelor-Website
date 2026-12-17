// @ts-check
import { defineConfig } from 'astro/config';

// Adresse und Unterordner der Website.
// Auf GitHub setzt der Workflow beides automatisch (.github/workflows/deploy.yml).
// Lokal gilt der Standard: http://localhost:4321/Anaphylaxie-Bachelor-Website/
const site = process.env.SITE_URL || 'https://example.github.io';
const basePath = process.env.BASE_PATH ?? '/Anaphylaxie-Bachelor-Website';

export default defineConfig({
  site,
  base: basePath === '' ? '/' : basePath,
  trailingSlash: 'always',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
  // 'class': Klassen, die an Komponenten übergeben werden, bekommen die Stile der Seite mit.
  scopedStyleStrategy: 'class',
});
