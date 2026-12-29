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

**Fünf Look-Varianten (Prototypen).** Alle nutzen dieselben Inhalte, dieselben sechs Farben plus Schwarz und Weiß und nur die Schrift Urbanist. Sie unterscheiden sich darin, wie Farbe, Schriftgewicht, Formen und Flächen eingesetzt werden:

| Variante | Idee |
| --- | --- |
| V1 · Oura × Mastercard | Oura-Aufbau, ruhig: schwarze Schrift, mittleres Gewicht, dunkelgrüne Buttons, zentrierter Hero |
| V2 · Oura × Wise | Oura-Aufbau, laut: sehr fette Überschriften, Buttons in Hellblau 3 mit dunkelgrüner Schrift, Konfigurator-Widget im Hero |
| V3 · Oura × Starbucks | Oura-Aufbau mit Starbucks-Farbrhythmus: grüne H1, Pill-Buttons, die beim Drücken kleiner werden, Karten mit weichem Schatten, runder Warenkorb-Button unten rechts |
| V4 · Mastercard pur | Mastercard-Formensprache mit Oura-Reihenfolge: schwebende Pill-Navigation, Kreisbilder mit Pfeil-Satelliten, Orbit-Linien, große Wasserzeichen-Wörter |
| **V5 · Oura pur (Standard)** | Nur Oura als Vorbild: Hellblau 1 als „Papier“ statt Creme, sehr große dünne Titel (Urbanist 300), eine Aktionsfarbe (Grün), Dunkelgrün als „Tinte“ für dunkle Bänder, ein festes Raster: Titel links, Inhalt ab der Seitenmitte. Haarlinie = zum Lesen, Fläche = zum Anklicken, unterstrichen = hier bist du. Die Regeln stehen oben in `src/styles/oura.css` |

Umschalten: im Dev-Werkzeug oben links unter „Look-Variante“ oder über die Adresse, z. B. `…/Anaphylaxie-Bachelor-Website/?v=v3`. Die Wahl bleibt im Browser gespeichert. Ohne Wahl gilt V5 (`DEFAULT_VARIANT` in `src/config/site.ts`). In V5 sind alle Seiten nach denselben Regeln gestaltet. In V1 bis V4 sind es Start, Produkt, Shop, Kasse, Anwendung, Medikamente und Notfall, die übrigen Seiten übernehmen Farben und Schrift.

**Vier Bereiche.** Die Navigation teilt die Website in vier Bereiche mit eigener Farbwelt und eigener Unternavigation unter dem Header:

| Bereich | Farbe | Seiten |
| --- | --- | --- |
| Entdecken | Hellblau | Start, Produkt, App, Über uns |
| Shop | Weiß, neutral | Set zusammenstellen, Zubehör und Ersatzteile, Trainer, Warenkorb und Kasse |
| Anwendung & Medikamente | Grün | Anwendung, Medikamente, Reinigung und Pflege, Für Apotheken, Hilfe & FAQ |
| Notfall | Rot | Verhalten im Notfall, Du hast ein Set gefunden?, Was ist Anaphylaxie? |

Welche Seite zu welchem Bereich gehört, steht in `src/config/site.ts` bei `AREAS`. Rot gibt es nur im Notfall-Bereich. Dort ist auch jede Animation abgeschaltet.

Fertige Seiten bauen und testen, so wie sie später online sind:

```bash
npm run build
npm run preview
```

## 3. Texte ändern

| Was | Datei |
| --- | --- |
| Produktname, Firmenname, Bereiche und Navigation, Footer-Links, Look-Varianten, Kontakt-E-Mail, Disclaimer | `src/config/site.ts` |
| Startseite | `src/pages/index.astro` |
| Produkt | `src/pages/produkt.astro` |
| Shop (Set zusammenstellen, Zubehör, Trainer), Preise | `src/pages/shop.astro` |
| Warenkorb und Kasse | `src/pages/kasse.astro` |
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

**Farben, Schrift, Abstände, Radien:** `src/styles/tokens.css`. Ein Wert dort ändert die ganze Website. Bitte die Kontrastregeln oben in der Datei beachten. Wie jede Look-Variante die Farben einsetzt, steht in `src/styles/variants.css`.

**Ausprobieren ohne Code: das Dev-Werkzeug.** Oben links am Rand sitzt ein kleiner schwarzer Reiter „DEV“. Er öffnet ein Fenster, in dem du:

- zwischen den fünf Look-Varianten wechselst,
- jede Farbe einzeln änderst (Farbfeld, Farbton-Regler, Hex-Feld, in Chrome und Edge auch mit Pipette),
- sofort siehst, ob die wichtigsten Farbpaare noch genug Kontrast haben (WCAG AA),
- Schriftart für Fließtext und Überschriften wechselst (Urbanist bleibt Standard),
- Grundgröße, Größe, Strichstärke, Laufweite und Zeilenhöhe der Überschriften mit Reglern änderst,
- mit „Fertige Ansicht“ eckige Klammern und Platzhalter-Hinweise ausblendest, zum Beispiel für eine Präsentation. Das KI-Label bleibt sichtbar.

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

Vorbereitet ist schon: Git ist im Projektordner eingerichtet (Branch `main`), `.gitignore` hält `node_modules`, `dist` und private Dateien heraus, und der Workflow für GitHub Pages liegt bereit. Das Repository ist mit GitHub verbunden. Jeder Push auf `main` veröffentlicht die Website automatisch, die Schritte 1 bis 3 sind nur bei einem neuen Repository nötig.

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
│  ├─ ausstellung/                Ausstellungsmodus (siehe Abschnitt 9)
│  ├─ assets/                     Bilder: renders, zubehoer, fotos, app (werden beim Bauen optimiert)
│  ├─ components/                 Bausteine: Header, Footer, Icons, Bilder, Tabellen …
│  ├─ config/site.ts              Zentrale Angaben (Name, Navigation, E-Mail)
│  ├─ layouts/BaseLayout.astro    Gerüst jeder Seite (Kopf, Header, Footer, noindex)
│  ├─ lib/url.ts                  Baut Links passend zum Unterordner
│  ├─ lib/devtool-key.ts          Speicherplatz des Dev-Werkzeugs im Browser
│  ├─ pages/                      Eine Datei = eine Seite
│  └─ styles/                     tokens.css (Design-Werte), base.css (Grundstile),
│                                 kit.css (gemeinsame Bausteine), variants.css (Look-Varianten V1 bis V4),
│                                 oura.css (V5 · Oura pur)
├─ astro.config.mjs               Astro-Einstellungen
├─ INHALTE-PRUEFEN.md             Was inhaltlich geprüft werden muss (nur lokal, nicht im Repo)
└─ package.json                   Abhängigkeiten und Befehle
```

**Bausteine in `src/components/`:**

- `Header.astro`, `Footer.astro`: Kopf und Fuß jeder Seite. Der rote „Im Notfall“-Button sitzt im Header und ist immer sichtbar, auch mobil. Daneben sitzt der Warenkorb.
- `AreaNav.astro`: Unternavigation des Bereichs direkt unter dem Header.
- `CartDrawer.astro`: Warenkorb-Klickdummy (seitliches Fenster, Hinweis „liegt im Warenkorb“).
- `SectionNav.astro`: Sprungnavigation innerhalb einer langen Seite (V1 bis V4). In V5 steht dafür `PageToc.astro` im Seitenkopf.
- `NextSteps.astro`: zwei Links zu passenden Seiten am Ende jeder Unterseite.
- `HeroSet.astro`: das liegende Set auf der Startseite (V5). Es öffnet sich einmal beim Laden.
- `Icon.astro`: Linien-Icons. Ein neues Icon trägst du dort in die Liste ein.
- `Render.astro`: Produktbild mit KI-Label.
- `ImagePlaceholder.astro`: graue Fläche oder vorläufiges Bild mit dem Hinweis „Platzhalterbild“.
- `ExplodedView.astro`: Explosionsansicht auf der Produktseite („So funktioniert es“). Beim Scrollen gehen die vier Teile nacheinander auseinander. Mit der Maus über einem Teil oder einem Listeneintrag hebt sich dieses Teil hervor. Der Knopf „Alle Teile zeigen“ zieht alles auseinander.
- `TempDiagram.astro`: Schema der Isolierung (Produktseite, Temperaturisolierung).
- `DevTool.astro`: das Dev-Werkzeug oben links.
- `Ph.astro`: `[PLATZHALTER: …]` im Text.
- `PageIntro.astro`, `Planned.astro`, `FactTable.astro`, `Notice.astro`: Seitenkopf, Sprungnavigation, geplanter Abschnitt, Datentabelle, Hinweiskasten.

**Animationen:** Startseite (Hero, Linien und Nummern bei den Vorteilen, Haken im Vergleich, Bilder öffnen sich beim Hineinscrollen, App-Bild bewegt sich leicht mit), Produktseite (Explosionsansicht, Temperatur-Schema, Bilder). Alles hält sich an die Einstellung „Bewegung reduzieren“ des Betriebssystems: Dann steht alles still und ist sofort sichtbar. Die Notfallseite hat bewusst keine Animationen. Elemente mit `data-reveal="wipe"` öffnen sich beim Hineinscrollen.

## 7. Shop und Kasse (Klickdummy)

Der Shop ist ein Klickdummy. Er sieht aus wie ein echter Shop, bestellt aber nichts:

- **Shop** (`/shop/`): Set zusammenstellen (Mittelteil, Tabletten oder Tropfen, Farbe, Befestigung), Zubehör und Ersatzteile, Trainer. Alle Preise sind Beispielwerte in eckigen Klammern.
- **Warenkorb:** Knöpfe „In den Warenkorb“ legen Artikel in einen Warenkorb, der nur im Browser gespeichert wird. Er öffnet sich über das Taschen-Symbol im Header.
- **Kasse** (`/kasse/`): vier Schritte (Gast oder Kundenkonto, Adresse, Versand, Zahlungsart). Es gibt keine Felder für Karten- oder Kontodaten und keine Passwörter. Nach „Bestellen“ leert sich der Warenkorb und eine Beispiel-Bestellnummer erscheint. Eingaben werden nicht gespeichert oder gesendet.

Ausschalten: in `src/config/site.ts` bei `SHOP` `enabled: false` setzen. Für echte Bestellungen braucht es einen externen Shop-Dienst. Das ist eine eigene Entscheidung, auch wegen Datenschutz.

**Verschoben:** Trainer und Zubehör stehen jetzt im Shop, „Reinigung und Pflege“ auf der Anwendungsseite (`/anwendung/#pflege`).

## 8. Kontaktformular

Das Formular verschickt nichts selbst. Es öffnet das E-Mail-Programm der Besucherin oder des Besuchers mit einer fertigen Nachricht an die Adresse aus `src/config/site.ts`. Für echtes Absenden ohne Mailprogramm bräuchte es einen externen Formular-Dienst. Auch das ist eine eigene Entscheidung, auch wegen Datenschutz.

## 9. Ausstellungsmodus

Die Website führt sich selbst vor: Nach einer Pause geht eine Hand durch die Menüs, bis jemand übernimmt. Das läuft direkt auf jeder normalen Seite. Eingebunden ist es in `src/layouts/BaseLayout.astro` mit `<Ausstellung art="website" />`. Zum Ausschalten diese Zeile entfernen.

Die App zum Ausprobieren liegt unter `/notfallset-app/` und führt sich genauso vor. Diese Seite ist nicht verlinkt.

**Bedienung:**

- Start nach 1:30 Minuten ohne Eingabe oder sofort mit der **Leertaste**.
- Stopp mit Mausbewegung, Tippen, Scrollen oder einer Taste. Danach geht es genau dort weiter, wo die letzte Person aufgehört hat.
- In Textfeldern schreibt die Leertaste ganz normal. Wer mit der Tabulatortaste auf einem Knopf steht, löst mit ihr den Knopf aus.
- Zum Testen kürzer warten: `?pause=10` an die Adresse hängen (Sekunden). Das gilt, bis der Tab geschlossen wird.
- Für die Ausstellung den Browser in den Vollbildmodus schalten (F11) und den Ruhezustand des Geräts ausschalten.
- Am Ende einer Runde wird der Warenkorb geleert. Beim Start leert die Hand Textfelder, damit niemand sieht, was andere geschrieben haben.

**Dateien in `src/ausstellung/`:**

- `route.js`: wohin die Hand geht, alle Schilder und Texte. Für kleine Änderungen reicht diese Datei.
- `regie.js`: Hand, Tempo, Start und Stopp. Die Wartezeit steht oben bei `PAUSE`.
- `helfer.js`: misst auf der Seite, wo Inhalte und Header liegen, und löst die Klicks aus.
- `buehne.css`: Aussehen von Hand, Streifen und Schildern.

Die App liegt als Kopie in `public/ausstellung/notfallset-app.html`. Wenn sich die App ändert, muss diese Kopie ersetzt werden. Die Route sucht Knöpfe und Menüpunkte auf den Seiten. Fehlt einer, lässt sie ihn aus und geht weiter. Der Ordner `src/pages/ausstellung/` leitet nur alte Adressen um und kann gelöscht werden.
