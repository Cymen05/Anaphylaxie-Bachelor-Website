# Anaphylaxie-Bachelor-Website

Website für das Notfallset **[Produktname]**. Gebaut mit [Astro](https://astro.build): Es entstehen einfache HTML-Seiten, ohne Datenbank, ohne Tracking, ohne externe Dienste. Die Schrift (Urbanist) liegt im Projekt selbst.

> **Stand: Phase 2 (Gerüst).** Start- und Produktseite sind ausgearbeitet, alle anderen Seiten haben Titel, Einleitung und geplante Abschnitte. Alles, was noch fehlt, steht als `[PLATZHALTER: …]` auf der Seite. Beispielwerte stehen in `[eckigen Klammern]`. Was inhaltlich geprüft werden muss, steht in `INHALTE-PRUEFEN.md`. Die Datei liegt nur lokal im Projektordner und ist nicht im Repository, weil sie interne Notizen und Namen enthält.

---

## 1. Einmal einrichten

1. **Node.js installieren.** Die aktuelle LTS-Version von [nodejs.org](https://nodejs.org) herunterladen und installieren. Astro braucht **mindestens Node 22.23.4**. Ältere Versionen (z. B. 22.21) starten nicht.
   Prüfen im Terminal: `node --version`
2. **Terminal im Projektordner öffnen.** In VS Code: *Terminal → Neues Terminal*. Der Ordner ist „Coding Website“.
3. **Abhängigkeiten installieren:**
   ```bash
   npm install
   ```
   Das legt den Ordner `node_modules` an. Er wird nicht mit hochgeladen.
4. Optional: Astro schickt beim Arbeiten anonyme Nutzungsdaten an die Astro-Entwickler. Abschalten mit:
   ```bash
   npx astro telemetry disable
   ```

## 2. Lokal ansehen

```bash
npm run dev
```

Dann im Browser öffnen: <http://localhost:4321/Anaphylaxie-Bachelor-Website/>

Änderungen an Dateien erscheinen sofort im Browser. Beenden mit `Strg + C` im Terminal.

Fertige Seiten bauen und testen, so wie sie später online sind:

```bash
npm run build
npm run preview
```

## 3. Texte ändern

| Was | Datei |
| --- | --- |
| Produktname, Firmenname, Navigation, Footer-Links, Kontakt-E-Mail, Disclaimer | `src/config/site.ts` |
| Startseite | `src/pages/index.astro` |
| Produkt | `src/pages/produkt.astro` |
| Anwendung | `src/pages/anwendung.astro` |
| Verhalten im Notfall | `src/pages/notfall.astro` |
| Medikamente | `src/pages/medikamente.astro` |
| App | `src/pages/app.astro` |
| Über uns | `src/pages/ueber-uns.astro` |
| Was ist Anaphylaxie? | `src/pages/anaphylaxie.astro` |
| Für Apotheken | `src/pages/apotheken.astro` |
| Hilfe & FAQ | `src/pages/hilfe.astro` |
| Kontakt | `src/pages/kontakt.astro` |
| Impressum, Datenschutz | `src/pages/impressum.astro`, `src/pages/datenschutz.astro` |

Jede `.astro`-Datei hat oben (zwischen den `---`) Listen mit Texten, z. B. die technischen Daten. Darunter steht der sichtbare Seitenaufbau. Text zwischen den Tags kannst du direkt ändern.

**Produktname ändern:** nur in `src/config/site.ts` bei `PRODUCT_NAME`. Er wird überall automatisch eingesetzt.

**Platzhalter finden:** In VS Code mit `Strg + Umschalt + F` nach `PLATZHALTER` suchen. Im Code steht ein Platzhalter als `<Ph>was fehlt</Ph>` oder in einer `todo`-Liste.

**Farben, Schrift, Abstände, Radien:** `src/styles/tokens.css`. Ein Wert dort ändert die ganze Website. Bitte die Kontrastregeln oben in der Datei beachten.

**Ausprobieren ohne Code: das Dev-Werkzeug.** Oben links am Rand sitzt ein kleiner schwarzer Reiter „DEV“. Er öffnet ein Fenster, in dem du:

- jede Farbe einzeln änderst (Farbfeld, Farbton-Regler, Hex-Feld, in Chrome und Edge auch mit Pipette),
- sofort siehst, ob die wichtigsten Farbpaare noch genug Kontrast haben (WCAG AA),
- Schriftart für Fließtext und Überschriften wechselst (Urbanist bleibt Standard),
- Grundgröße, Größe, Strichstärke, Laufweite und Zeilenhöhe der Überschriften mit Reglern änderst.

Die Werte bleiben nur in deinem Browser gespeichert. Andere sehen sie nicht. Mit **„CSS kopieren“** holst du deine Werte und fügst sie in `src/styles/tokens.css` ein. Erst dann gelten sie für alle. **„Alles zurücksetzen“** stellt den Ausgangszustand wieder her.

Ausschalten vor dem finalen Livegang: in `src/config/site.ts` `DEV_TOOL = false` setzen.

## 4. Bilder austauschen

Die Bilder liegen in `src/assets/`:

- `renders/`: KI-Renderings (Vizcom), mit dem Label „AI GENERATED“. Dateien mit `-breit` im Namen haben einen seitlich verlängerten Hintergrund (für Startseite, Video und Trainer).
- `zubehoer/`: Ausschnitte aus den Renderings für „Zubehör und Ersatzteile“.
- `fotos/`: vorläufige Fotos (Stockfotos, ein KI-Bild, ein eigenes Prozessfoto).
- `app/`: euer App-Screen „Mehr“.

Woher jedes Bild kommt und unter welcher Lizenz es steht, steht im Impressum (Bildnachweise) und in der lokalen `INHALTE-PRUEFEN.md` (Abschnitt 6).

**Durch ein Blender-Rendering ersetzen:** Neue Datei unter demselben Namen speichern. Dann in der Seite beim Bild `aiGenerated={false}` ergänzen, damit das Label verschwindet:

```astro
<Render src={setDunkel} alt="…" aiGenerated={false} />
```

**Platzhalterbilder:** `<ImagePlaceholder … />` zeigt entweder eine graue Fläche mit dem gewünschten Motiv oder, mit `src`, ein vorläufiges Bild. Auf dem vorläufigen Bild steht klein „Platzhalterbild“. KI-Bilder bekommen zusätzlich `aiGenerated` und damit das EU-Label.

**Das finale Bild einsetzen:**

1. Bild in `src/assets/` legen, z. B. `src/assets/fotos/sport.jpg`.
2. Oben in der Seite importieren: `import sportFoto from '../assets/fotos/sport.jpg';`
3. Den Platzhalter ersetzen durch:
   `<Render src={sportFoto} alt="Beschreibung des Bildes" ratio="21 / 9" aiGenerated={false} />`
   Dann verschwindet auch der Hinweis „Platzhalterbild“.

Jedes Bild braucht einen Alternativtext (`alt`), der beschreibt, was zu sehen ist. Astro verkleinert die Bilder beim Bauen automatisch und wandelt sie in WebP um.

## 5. Veröffentlichen auf GitHub Pages

**Erst veröffentlichen, wenn ihr alle zugestimmt habt.**

Gut zu wissen vorher:

- Mit einem kostenlosen GitHub-Konto muss das Repository **öffentlich** sein, damit GitHub Pages funktioniert. Dann kann jede Person den Code sehen, auch diese README. Private Notizen gehören deshalb nicht ins Repository: `INHALTE-PRUEFEN.md` steht in `.gitignore` und wird nicht hochgeladen.
- `noindex` sorgt nur dafür, dass Suchmaschinen die Seiten nicht aufnehmen sollen. Die Seite ist kein Passwortschutz: Wer den Link hat, kann sie öffnen.

Vorbereitet ist schon: Git ist im Projektordner eingerichtet (Branch `main`), `.gitignore` hält `node_modules`, `dist` und private Dateien heraus, und der Workflow für GitHub Pages liegt bereit. Es gibt noch keine Verbindung zu GitHub und nichts ist hochgeladen.

Vor dem Hochladen einmal prüfen, ob alles baut:

```bash
npm run build
```

Schritte:

1. Auf github.com ein neues Repository anlegen, Name: **Anaphylaxie-Bachelor-Website**, **öffentlich**. Ohne README, ohne .gitignore, ohne Lizenz (sonst gibt es Konflikte).
2. Im Projektordner im Terminal (falls noch kein Commit da ist, zuerst `git add .` und `git commit -m "Erste Version der Website"`):
   ```bash
   git remote add origin https://github.com/DEIN-NAME/Anaphylaxie-Bachelor-Website.git
   git push -u origin main
   ```
3. Auf GitHub im Repository: **Settings → Pages → Build and deployment → Source: „GitHub Actions“** wählen.
4. Im Reiter **Actions** läuft jetzt „Website veröffentlichen“. Wenn er grün ist, ist die Seite online unter:
   `https://DEIN-NAME.github.io/Anaphylaxie-Bachelor-Website/`

Danach reicht für jede Änderung:

```bash
git add .
git commit -m "Was du geändert hast"
git push
```

Der Workflow steht in `.github/workflows/deploy.yml`. Er setzt Adresse und Unterordner automatisch, deshalb funktionieren alle Links und Bilder auch unter `/Anaphylaxie-Bachelor-Website/`.

## 6. Aufbau des Projekts

```
Coding Website/
├─ .github/workflows/deploy.yml   Veröffentlichung auf GitHub Pages
├─ public/                        Dateien, die unverändert online gehen (Favicon, KI-Label)
├─ src/
│  ├─ assets/                     Bilder: renders, zubehoer, fotos, app (werden beim Bauen optimiert)
│  ├─ components/                 Bausteine: Header, Footer, Icons, Bilder, Tabellen …
│  ├─ config/site.ts              Zentrale Angaben (Name, Navigation, E-Mail)
│  ├─ layouts/BaseLayout.astro    Gerüst jeder Seite (Kopf, Header, Footer, noindex)
│  ├─ lib/url.ts                  Baut Links passend zum Unterordner
│  ├─ lib/devtool-key.ts          Speicherplatz des Dev-Werkzeugs im Browser
│  ├─ pages/                      Eine Datei = eine Seite
│  └─ styles/                     tokens.css (Design-Werte), base.css (Grundstile)
├─ astro.config.mjs               Astro-Einstellungen
├─ INHALTE-PRUEFEN.md             Was inhaltlich geprüft werden muss (nur lokal, nicht im Repo)
└─ package.json                   Abhängigkeiten und Befehle
```

**Bausteine in `src/components/`:**

- `Header.astro`, `Footer.astro`: Kopf und Fuß jeder Seite. Der rote „Im Notfall“-Button sitzt im Header und ist immer sichtbar, auch mobil.
- `Icon.astro`: Linien-Icons. Ein neues Icon trägst du dort in die Liste ein.
- `Render.astro`: Produktbild mit KI-Label.
- `ImagePlaceholder.astro`: graue Fläche oder vorläufiges Bild mit dem Hinweis „Platzhalterbild“.
- `ExplodedView.astro`: Explosionsansicht auf der Produktseite („So funktioniert es“). Beim Scrollen gehen die vier Teile nacheinander auseinander. Mit der Maus über einem Teil oder einem Listeneintrag hebt sich dieses Teil hervor. Der Knopf „Alle Teile zeigen“ zieht alles auseinander.
- `TempDiagram.astro`: Schema der Isolierung (Produktseite, Temperaturisolierung).
- `DevTool.astro`: das Dev-Werkzeug oben links.
- `Ph.astro`: `[PLATZHALTER: …]` im Text.
- `PageIntro.astro`, `SectionNav.astro`, `Planned.astro`, `FactTable.astro`, `Notice.astro`: Seitenkopf, Sprungnavigation, geplanter Abschnitt, Datentabelle, Hinweiskasten.

**Animationen:** Startseite (Hero, Linien und Nummern bei den Vorteilen, Haken im Vergleich, Bilder öffnen sich beim Hineinscrollen, App-Bild bewegt sich leicht mit), Produktseite (Explosionsansicht, Temperatur-Schema, Bilder). Alles hält sich an die Einstellung „Bewegung reduzieren“ des Betriebssystems: Dann steht alles still und ist sofort sichtbar. Die Notfallseite hat bewusst keine Animationen. Elemente mit `data-reveal="wipe"` öffnen sich beim Hineinscrollen.

## 7. Später: Shop, Kundenkonto, Konfigurator

Sind noch nicht gebaut. Vorgesehen sind:

- **Shop und Kundenkonto:** rechts im Header, vor dem Notfall-Button. Einschalten in `src/config/site.ts` bei `SHOP` (`enabled: true`).
- **Konfigurator:** auf der Produktseite im Abschnitt „Modelle“. Die Stelle ist im Code markiert.

Für echte Bestellungen braucht es einen externen Shop-Dienst. Das ist eine eigene Entscheidung.

## 8. Kontaktformular

Das Formular verschickt nichts selbst. Es öffnet das E-Mail-Programm der Besucherin oder des Besuchers mit einer fertigen Nachricht an die Adresse aus `src/config/site.ts`. Für echtes Absenden ohne Mailprogramm bräuchte es einen externen Formular-Dienst. Auch das ist eine eigene Entscheidung, auch wegen Datenschutz.
