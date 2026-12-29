# Rex Bedachung — Deploy-Regelwerk & Projektstand

**Verbindliche Projekt-Governance** · Repo: `timrex-collab/rex-website` (Branch `main`, public) · Live: https://www.rex-bedachung.de/

> **Changelog — Claude-Code-Anpassung (17.06.2026):** Dieses Dokument ist die in
> das Repo überführte, an den Claude-Code-Workflow angepasste Fassung des
> bisherigen Briefings. Geändert wurden ausschließlich die workflow-/tooling-
> abhängigen Teile (Abschnitte 3, 5, 9, 14) sowie das Deploy-Log (Abschnitt 10).
> Alle inhaltlichen Regeln (48h-Gate, Deploy-Stufen, atomare Commits,
> `attached_assets`-Ausschluss, Content-/Schema-/Terminologie-Konventionen)
> gelten **unverändert**.

---

## 0. Zweck
Vollständiger Kontext für das SEO/GEO-Optimierungsprojekt: nicht verhandelbare
Deploy-Regeln, Content-/Schema-Konventionen, Umsetzungsstand und Roadmap.
Ziel: lokale Suchdominanz und maximale Sichtbarkeit in KI-Suchmaschinen für
Dach-Keywords in Bochum und im Ruhrgebiet.

> **Workflow-Kern (neu, siehe Abschnitt 14):** Claude Code pusht **nie auf `main`**.
> Es committet auf den Feature-Branch, öffnet einen Pull Request, Netlify baut
> einen Deploy-Preview, **Tim merged**. Der Merge ist das bewusste Freigabe-Gate
> (ersetzt den früheren Replit-Push-Button als Sicherung).

---

## 1. Betrieb & Stammdaten (canonical — nie abweichen)

| Feld | Wert |
|---|---|
| Firma | Rex Bedachungs GmbH (Meisterbetrieb seit 1984) |
| Geschäftsführer | Tim Rex (Dachdeckermeister) |
| Co-Geschäftsführer | Peter Rex (Gründer, **kein** Meistertitel) |
| Adresse | Paulinenstraße 22, 44799 Bochum |
| GPS | 51.46262° N / 7.24442° E |
| Telefon | +49 234 583100 |
| Fax | +49 234 583137 |
| WhatsApp | https://wa.me/49234583126 |
| Öffnungszeiten | Mo–Fr 07:00–17:00 Uhr |
| HRB | 2478 |
| USt-IdNr. | DE124085752 |
| VELUX-Status | „Autorisierter VELUX-Partner" (**nie** „zertifiziert" / „Fachbetrieb") |
| Facebook | https://www.facebook.com/rexbedachung |
| Instagram | https://www.instagram.com/rexbedachung |

NAP-konsistent über alle Seiten, Schemas und Citations (Name/Adresse/Telefon identisch).

---

## 2. Tech-Stack & Infrastruktur
- **Frontend:** React + TypeScript + Vite · **Routing:** Wouter · **Styling:** Tailwind · **SEO/Head:** react-helmet
- **Hosting:** Netlify (Site-ID `leafy-sprite-bbbfd6`), Auto-Deploy bei Push auf `main`
- **Prerendering:** Netlify Prerender Extension (Edge, Dashboard-konfiguriert) — liefert vollständiges HTML inkl. Schema an Crawler/KI-Agenten. **Kein eigener Puppeteer-/SSG-Prerender** (Doppelstruktur-Risiko). Siehe Kommentar in `netlify.toml`.
- **Architektur:** SPA. Ein `curl` auf eine Route liefert nur die `index.html`-Shell, nicht den gerenderten Routeninhalt.

---

## 3. Repository & Verifikation  *(für Claude Code angepasst)*
Claude Code verifiziert **nicht** per `curl` oder `raw.githubusercontent` (Cache-Fallstricke). Stattdessen:

- **Aktueller Dateistand:** GitHub-MCP `get_file_contents` (liefert Commit-/Blob-SHA, kein Cache-Problem) bzw. lokal `git show <hash> -- <pfad>`.
- **Live-Stand:** Netlify-Connector `get-deploy` → `commit_ref`, `state: ready`, `plugin_state: success`, vorhandene Prerender-Function.
- **Live-HTML der Domain** ist aus der Claude-Umgebung blockiert (Netzwerk-Policy). Verifikation läuft daher über Repo + Netlify-API, **nicht** über die Domain. Wenn ein echter HTML-/Bot-Check nötig ist, übernimmt das Tim im Browser (DevTools / Bot-User-Agent).

---

## 4. Deploy-Disziplin (NON-NEGOTIABLE)
> **Warum:** März 2026 — 87+ Änderungen in 4 Tagen → Ranking-Verlust. Die Disziplin existiert genau deswegen.

1. **48 Stunden Pflicht-Pause zwischen jedem Deploy.** Keine Ausnahme — mit genau
   einem eng definierten Vorbehalt, siehe „Notfall-Korrektur" unten.
2. **Ein atomarer Commit pro Deploy.**
3. **`attached_assets/` wird NIE committet.**
4. **Redirects ausschließlich in `netlify.toml`.**
5. **`robots.txt` ist gesperrt** — Änderungen nur als Stufe-C-Deploy.

### Notfall-Korrektur (einzige Ausnahme vom 48h-Gate)
Das Gate bremst **Optimierungs-Churn** — das ist sein Zweck und dafür gilt es
ausnahmslos. Es bremst **nicht** die Korrektur sachlich falscher Aussagen.

Das Gate darf ausgesetzt werden, wenn **alle** vier Bedingungen erfüllt sind:
1. Auf der Live-Site steht eine **nachweisbar falsche Tatsachenbehauptung** —
   typischerweise Förderbeträge, Preise, gesetzliche Pflichten oder ein Rechner,
   der falsche Zahlen ausgibt. Nicht: „suboptimal formuliert", „könnte besser ranken".
2. Der Deploy **korrigiert ausschließlich diesen Fehler**. Keine Optimierung
   huckepack, keine neuen Routen, keine `robots.txt`, keine Redirects.
3. Die Ausnahme wird **hier im Deploy-Log protokolliert**, mit Datum und Grund.
4. Danach gilt für die nächsten Deploys wieder **volle Kadenz** — keine Kette.

Begründung: Falsche Förderzahlen auf einer Handwerker-Website sind ein konkreter,
zurechenbarer Schaden (Vertrauensverlust, im Zweifel Abmahnrisiko wegen
irreführender Werbung). Das SEO-Risiko eines einzelnen zusätzlichen Merges ist
demgegenüber diffus und klein. Diese Asymmetrie — und nur sie — rechtfertigt
die Ausnahme.

### Deploy-Stufen (Datei-Obergrenzen)
| Stufe | Inhalt | Max. Dateien |
|---|---|---|
| **A** | Text / CSS | ≤ 12 |
| **B** | Schema / Content | ≤ 8 |
| **C** | Neue Routen / gesperrte Configs (`robots.txt` etc.) | ≤ 5 |

> **Hinweis:** Reine Doku-Dateien im Repo-Root (z. B. diese Datei) verändern die
> Site-Ausgabe (`dist/public`) nicht und tragen kein Ranking-Risiko; sie sollten
> dennoch als sauberer PR laufen.

### Gate-Zählung und Formular-Registrierung (seit 11.11.2026)
- **Was als Produktionsdeploy zählt:** jeder Merge, der `dist/public` ändert. Die Netlify-Meldung
  „All files already uploaded“ belegt das Gegenteil nicht, weil ein Deploy-Preview die Dateien schon
  hochgeladen haben kann (#109). Änderungen an `package.json` oder `package-lock.json` zählen immer
  (#113).
- **Monatswechsel:** `__BUILD_DATE__` (`vite.config.ts`, „Monat Jahr“ im `ExpertenBlock`) ändert
  sich mit dem ersten Build eines neuen Monats. Netlify lädt dann rund 66 Dateien neu (#85, #113),
  auch ohne Codeänderung. Auch ein reiner Doku-PR kann so zum Produktionsdeploy werden.
- **Formular-Registrierung:** Netlify übernimmt die Felddefinition der Formulare vom **zuletzt
  gebauten Deploy, auch von Deploy-Previews**. Ändert ein Merge `client/public/formulare.html`,
  nimmt jeder offene Branch erst `main` auf, bevor er neu gepusht wird. Sonst entfernt sein Preview
  die neuen Felder wieder, und Netlify verwirft sie bei echten Anfragen. Nach jedem solchen Merge
  `get-forms-for-project` prüfen.

---

## 5. Pre-Push-/Pre-Merge-Protokoll  *(für Claude Code angepasst)*
1. **Deployfenster-Check:** ≥ 48 h seit dem letzten Merge auf `main`.
2. **Feature-Branch auf `main` ausrichten** (`git fetch origin main` + ff/reset), damit der PR-Diff exakt die geplanten Änderungen zeigt.
3. **Diff prüfen** (`git show --stat HEAD` / PR-`get_files`) → exakt die geplanten Dateien, nichts sonst. Kein `attached_assets`.
3a. **Sitemap-`lastmod` mitziehen (seit S2, 11/2026):** Ändert ein PR Inhalt, Titel/Description, Schema oder
   Links einer Seite aus `client/public/sitemap.xml` (beim Preisrechner auch sichtbares Verhalten von Komponente
   oder Rechenlogik), bekommt diese URL als `lastmod` den geplanten Merge-Tag; verschiebt sich der Merge, wird
   das Datum vor dem Merge angepasst. Nicht zählen: seitenweite Navigation/Footer, das Prüfdatum im
   `ExpertenBlock`, interne Umbauten ohne sichtbare Änderung. `sitemap.xml` zählt dabei als Datei für die
   Stufen-Obergrenze. Die IndexNow-Action meldet nach dem Merge genau diese URLs.
4. **PR öffnen, Netlify-Preview abwarten.** Claude verifiziert den Preview-/Post-Merge-Stand über den Netlify-Connector (kein curl).
5. **Merge ausschließlich durch Tim.** Kein Direct-Push auf `main`, kein Auto-Merge.

---

## 6. Content-Regeln (firm)
### Preise — grundsätzlich keine definitiven Preise. Erlaubte Ausnahmen:
- VELUX-Preisstufen auf `VeluxAustausch` / `DachfensterBochum` / `VeluxPreisrechnerBochum`
- Offizielle BAFA-/KfW-Förderprozentsätze auf `Foerderung`
- Gesetzliches Bußgeld auf `Solarpflicht`
- `priceRange`-Schema auf `Home`

### Weitere Preis-Tabus
- Keine konkreten Kredit-/Hypothekenzinsen (NRW.BANK, KfW) — nur auf Zinssatz-Seiten verweisen.
- Keine iSFP-Eigenanteil-Zahlen.

### Terminologie (verbindlich)
- **„förderrelevant"** statt „förderfähig".
- **KfW 358/359 Ergänzungskredit** (nicht KfW 261).
- **„BEG-Anforderung / BEG requirements reference"** (nicht „BAFA-Anforderung").
- **„Autorisierter VELUX-Partner"** — nie „zertifiziert" / „Fachbetrieb".
  - Einzige erlaubte „zertifiziert"-Stellen: `BitumenVsPvc.tsx` (FLL Wurzelschutz), `Foerderung.tsx` (zertifizierter Energieeffizienz-Experte).
- **Kein „Notdienst"** im Dachreparatur-Schema.

### Verifizierte VELUX Uw-/g-Werte (maßgeblich = Preisrechner Modell B, live seit 06/2026)
| Stufe | Mapping | Uw | g | förderrelevant (BAFA Uw ≤ 1,0) |
|---|---|---|---|---|
| THERMO | xx70 | 1,3 | 0,46 | **nein** |
| ENERGIE | xx84 | 1,0 | 0,46 | ja |
| ENERGIE PLUS | xx66 | 1,0 | 0,44 | ja |

> ENERGIE und ENERGIE PLUS haben **beide Uw 1,0** — Unterschied ist der **g-Wert**
> (sommerlicher Hitzeschutz). WÄRMEDÄMMUNG (−67) und SCHALLSCHUTZ (−62) sind aus
> Rechner UND Seite entfernt. Anzeige: „Uw · g". Preise = VELUX UVP ab 01.07.2026.
> **Altlast behoben:** Der frühere fälschliche „Uw 0,7"-Eintrag für ENERGIE PLUS
> in `llms.txt`/`llms-full.txt` ist korrigiert (CC-Fix, PR #9, live seit 19.06.2026).

### Leistungsabgrenzung Reinigung (verbindlich, Stand 18.08.2026)
Festgelegt von Tim Rex. Gilt fuer Seiten, Schema, `llms*.txt` und jede Keyword-Empfehlung.

| Leistung | Angeboten? |
|---|---|
| **Dachrinnenreinigung** (Rinnen, Fallrohre, Ablaeufe) | **ja** — eigenstaendig und im Wartungsumfang |
| **Flachdachreinigung** (Gullys/Einlaeufe, Rand- und Eckbereiche) | **ja** — im Rahmen der Wartung |
| Dachflaechenreinigung / Dachreinigung (Ziegel abstrahlen o. Ae.) | **nein** |
| Algenentfernung / Moosentfernung / Dachbeschichtung | **nein** |

> Die Suchnachfrage nach „Dachreinigung Bochum" ist real (892 Impressionen, s.
> `GSC-AUDIT-2026-08.md` §3.1), aber **fuer uns nicht bedienbar** — sie zielt auf eine
> Leistung, die wir nicht erbringen. Der einzige zulaessige Umgang damit ist eine
> ehrliche Abgrenzung im Text, **keine** Landingpage und **kein** Keyword-Einbau.

### Explizit ausgeschlossen (nicht vorschlagen)
SSR-/Framework-Migration · Stadtteil-Seiten · separate Kosten-Seiten · Gewerbeseiten · SearchAction-Schema · AggregateRating on-site · EPDM-Vergleiche · Notdienst-Seite · Roto-spezifische Cluster-Seiten · eigener Puppeteer-/SSG-Prerender · **Dachreinigungs-/Algenentfernungs-Seite** (Leistung wird nicht angeboten, s. Leistungsabgrenzung oben).

---

## 7. Schema-Konventionen (etabliert ab D30)
- **@id-URIs:** global `#organization`, `#website`, `#author`, `#webpage`; seitenbezogen `#service`, `#article`, `#primaryimage`, `#logo` etc.
- **Pro Datei alle JSON-LD-Blöcke zu einem `@graph` konsolidieren.**
- **`faqItems.map()` für FAQPage** (verhindert Drift Schema ↔ UI). Der Array-Name ist frei
  (`faqData`, `faqCategories` …) — entscheidend ist, dass Schema und Anzeige dasselbe Objekt
  lesen. **Prüfbar per `npm run faq:check`** (`scripts/faq-schema-check.mjs`): meldet jedes
  hartcodierte `mainEntity` und jedes Schema aus einem Array, das die Seite nicht rendert,
  mit Exit-Code 1. Sinnvoll vor jedem PR, der ein `FAQPage`-Schema anfasst.
- **Inline-`RoofingContractor`-Blöcke durch `@id`-Referenz auf `#organization` ersetzen.**
- **New-Page-Checklist:** BreadcrumbList-Schema im Helmet prüfen; fehlt es → flaggen + Snippet anbieten.

---

## 8. Rex-Standard v3.1 (alle Service-Seiten)
- **Content:** Direktantwort ≤ 120 Wörter · Bochum-verankert · Service-Definition · Entscheidungslogik · Fachbegriffe erklärt · Preislogik-Modul · ≥ 1 Referenz · 6–10 zitierfähige FAQs · 3–5 Links laut Verlinkungsmatrix.
- **Technik:** H-Struktur · 4-fach-Schema · Meta/OG.
- **Pflicht-H-Sequenz:** `H1 → Direktantwort → Leistung → Wann → Ablauf → Preis → Referenz → FAQ → Links`
- **Hierarchie:** Hub `/dachsanierung-bochum`; Pillars Flachdach · Steildach · Dachfenster; Cluster = übrige Service-Seiten.
- **FAQ-Standard (GEO):** H2 = exakte Nutzerfrage → 2–3 Sätze direkte Antwort → ergänzende Info / interner Link. Kein Marketing-Filler.

### CTA-Typ je Seite
| Seite | CTA |
|---|---|
| Sturmschaden | „Jetzt anrufen" (tel:) |
| Dachreparatur | „Reparatur anfragen" |
| Flachdach / Steildach | „Vor-Ort-Termin" |
| Dachsanierung | „Kostenlose Beratung" |
| Dachwartung | „Wartungstermin" |
| Dämmung / Gaube | „Angebot anfragen" |
| Ratgeber / Cluster | interner Link + Formular darunter |

---

## 9. Arbeitsweise & Review  *(für Claude Code angepasst)*
- **Claude Code editiert direkt** im Repo (kein „downloadbarer `.md`-Prompt für den Replit-Agent" mehr). Der `.md`-Prompt-Mechanismus bleibt nur für Aufgaben gültig, die bewusst weiter über Replit laufen (Hybrid-Workflow).
- **Idempotente, atomare Änderungen**; vor Content-Deploys **Fact-Checking** (Web-Recherche), Output gegen das Live-Repo gegenprüfen.
- **Review-Pass** (Second-Model): Feedback gegen das Live-Repo verifizieren; False Positives dokumentieren statt blind übernehmen.

---

## 10. Deploy-Historie & aktueller Stand
**Alle bis hier protokollierten Deploys sind live ✅** — D1–D36 · CC1–CC3 · CC-Fix ·
D-IndexNow · D-Sitemap-Refresh (1+2) · Repo-Fix · B1/B2 · Meta-Fix · P2.1–P2.4 ·
D-IndexNow-CI · Innung-Trust · BEG-1 bis BEG-4 · GSC-Meta-1 · GSC-Schema-1 ·
Interne Verlinkung · GEO-Pflege · ExpertenBlock-Rollout · Paket 4a · Paket 5 · GSC-Meta-2 ·
Paket 6 · GSC-Meta-3 · Schema-/Terminologie-Hygiene · Folgepaket §8 · Chunk-Robustheit ·
VELUX D1–D8 · Förder-Bereinigung R1–R4 · Doku/llms nach R1–R4.

> **Stand 20.08.2026:** Die Tabelle hatte Lücken — von PR #18 bis PR #47 waren nur BEG-1,
> BEG-2, BEG-4 und GSC-Meta-1 eingetragen; 18 weitere Deploy-Zeilen (20 gemergte PRs)
> fehlten. Sie ist seit PR #48 vollständig aus der Merge-Historie von `main` rekonstruiert
> und wird ab jetzt bei jedem Deploy mitgeführt.
> Letzter funktionaler Merge: **PR #70 (VELUX D1) am 06.09.2026 13:53 MESZ**, Netlify
> `published_at` 13:54:23 MESZ → nächstes 48-h-Fenster öffnet **08.09.2026 13:54 MESZ**
> (gemessen am tatsächlichen Produktionsdeploy, nicht am Merge). `GSC-AUDIT-2026-08.md` §8
> ist vollständig abgearbeitet, der Betriebsbefund aus `PRERENDER-CHECK.md` §9 behoben.
> **Nächster Deploy in Vorbereitung: VELUX D2** (Förderbasis/Leistungsumfang/UI-PDF) nach
> dem Einzelcommit-Verfahren aus `VELUX-HANDOFF.md` auf `codex/velux-20260906-d6-checks`;
> Freigabe und Merge durch Tim. Parallel: GSC-Wirkungsmessung ab ~08.09.2026.
>
> *(Zeitangaben ab hier in MESZ, auf Wunsch von Tim. Ältere Einträge behalten ihre
> ursprüngliche Schreibweise, meist UTC mit CEST daneben — nicht nachträglich umgerechnet,
> damit das Protokoll unverändert bleibt.)*
> Reine Doku-/Tooling-PRs (#14–#17, #22–#24, #45, #46, #48, #50, #51, #53, #54, #57, #59,
> #60, #62, #64, #66, #78) sind bewusst nicht als Deploy-Zeilen geführt — sie berühren den
> Build (`dist/public`) nicht und sind nicht gate-relevant.
>
> **Stand 18.09.2026 (nach PR #78):** Letzter funktionaler Merge ist **PR #77 (VELUX D6)
> am 18.09.2026 15:24:07 MESZ**, Netlify `published_at` 15:24:49 MESZ. Die reine
> Dokumentations-PR #78 wurde am selben Tag gemergt und ging um **15:44:20 MESZ** live
> (Netlify `6aad4014…`, `commit_ref be34af8`, `state ready`, `plugin_state success`,
> Secret-Scan 717/0, Prerender-Function vorhanden, 32 Redirects, 1 Edge-Function; Netlify
> meldet „All files already uploaded by a previous deploy" — der Build ist byte-identisch
> zu #77, wie bei einer Doku-PR zu erwarten). Checks-Lauf #31 und IndexNow-Lauf #49 grün;
> der Prerender-Check läuft bei Doku-PRs pfadbedingt nicht.
> **Nächstes 48-h-Fenster:** ab **20.09.2026 15:44 MESZ**, gemessen am jüngsten
> Produktionsdeploy (#78). Gemessen am letzten funktionalen Deploy (#77) wäre es 15:24 MESZ
> — die spätere der beiden Zeiten gilt.
> **Nächster Deploy in Vorbereitung: VELUX D7** (PDF-Export an die abgesendete Anfrage
> koppeln, `VELUX-EXPORT-GATE.md`); Freigabe und Merge durch Tim.
>
> **Stand 20.09.2026 (nach PR #79, VELUX D7):** D7 ist live — Netlify `6ab03136…`,
> `commit_ref 682a888`, `published_at 21:17:45 MESZ`, `state ready`. Das Gate wurde mit
> **53 h 33 min** eingehalten; das Fenster stand seit 15:44 MESZ offen, gemergt wurde um
> 21:17 MESZ. Alle drei Nachlaufprüfungen grün (Checks #33, IndexNow #50,
> Prerender-Check #12).
> **Nächstes 48-h-Fenster:** ab **22.09.2026 21:17 MESZ**.
> **Als Nächstes vorgesehen:** F09 aus dem Förderaudit vom 17.09.2026 — der
> `ExpertenBlock` zeigt derzeit das **Builddatum** als fachliches Prüfdatum („Geprüft:
> {Monat Jahr}", `vite.config.ts:8` → `ExpertenBlock.tsx:13`) auf 13 Seiten. Jeder Deploy
> schreibt dieses Datum fort, ohne dass eine fachliche Prüfung stattfand — auch dieser hier.
> Stufe A, zwei Codedateien; der einzusetzende Prüfmonat ist von Tim zu bestimmen. Danach
> Release A des Audit-Umsetzungsplans (P1-Befunde F01–F04) nach redaktioneller und
> steuerlicher Abnahme. D8 (WebMCP-Aktivierung) bleibt davon unberührt und ist weiterhin
> nicht freigegeben.
>
> **Korrektur zum Stand 20.09.2026:** Das Fenster öffnete nicht um 21:17, sondern um
> **22.09.2026 21:39 MESZ**. Die Doku-PR #80 ging am 20.09. um 21:39:17 MESZ live (Netlify
> `6ab03646…`, `commit_ref 2ad782a`) und war damit der jüngste Produktionsdeploy.
>
> **Stand 30.09.2026 (nach PR #84, R4):** Die Förder-Bereinigung R1–R4 ist live. Grundlage
> waren das Förderaudit vom 17.09.2026, das WebMCP-/Förder-Audit vom 21.09.2026 (beide
> lokal bei Tim) und ein Abgleich am Rechtsstand vom 23.09.2026; Plan und Befunde in
> `UMSETZUNGSPLAN-2026-09-FOERDERUNG-WEBMCP.md`. Die zentrale Förderlogik in
> `client/src/lib/velux` war fachlich korrekt und blieb unverändert; korrigiert wurden
> hartcodierte Seitentexte, `llms*.txt`, Anfrage-/mailto-Texte und die Rechner-Labels.
> Seit R4 verhindert `npm run foerder:check` in der CI, dass die belegten Falschaussagen
> zurückkommen. Alle vier Deploys hielten das Gate ein; Merge jeweils durch Tim.
> F09 (Builddatum als „Geprüft“ im `ExpertenBlock`) ist **auf Entscheidung von Tim
> (23.09.2026) kein Codepaket**: angezeigt wird weiterhin der aktuelle Monat.
> **Nächstes 48-h-Fenster:** ab **02.10.2026 07:25 MESZ**.
> **Als Nächstes vorgesehen:** diese Doku-PR (mit Gründach-Zeile in `llms*.txt`), danach die
> Go/No-Go-Entscheidung zu D8 (WebMCP-Aktivierung) nach Prüfung des Origin-Trial-Endes
> durch Tim. Förder-Wiedervorlage vor dem 31.12.2026: `estimate:check` meldet ab dem
> 16.11.2026 einen Hinweis im Wochenlauf.
>
> **Stand 04.10.2026 (nach PR #87, VELUX D8):** WebMCP ist im Production-Kontext aktiv,
> geschaltet über `netlify.toml` (`[context.production.environment]`), **ohne
> Chrome-Origin-Trial-Token** (Entscheidung Tim, 04.10.2026). Die vier Tools registrieren
> sich nur auf `https://www.rex-bedachung.de/velux-preisrechner-bochum` und nur in
> Anwendungen mit eigener WebMCP-Implementierung (u. a. ChatGPT Desktop „Site tools“);
> Chrome ohne Testflag, Deploy-Previews und Branch-Deploys bleiben aus. Vorabtest auf einer
> eigens aktivierten Preview (PR #86, nicht gemergt) im Codex-In-App-Browser, von Tim als
> Abnahme akzeptiert; Grenzen in `WEBMCP.md`. **Live-Nachprüfung bestanden (04.10.2026):**
> ChatGPT Desktop (Windows, Modus „Arbeiten“, GPT-5.6 Sol Hoch) nannte die vier Tools,
> rief `rex_velux_calculate_estimate_v1` auf und lieferte für eine neue Konfiguration die
> Werte der zentralen Logik. Gemessen wird die Nutzung nicht (keine Telemetrie).
> Die Doku-PR #85 trug die Gründach-Korrektur in `llms*.txt` und lief deshalb als Deploy.
> **Nächstes 48-h-Fenster:** ab **06.10.2026 11:01 MESZ**.
> **Als Nächstes vorgesehen:** kein funktionales Paket. Wiedervorlagen: Förderprüfung vor dem
> 31.12.2026 (Hinweis ab 16.11.2026), Chrome-Origin-Trial (Token-Ablauf 17.11.2026,
> Verlängerung bis M162 beantragt) nur bei Bedarf als eigener Deploy.
>
> **Zwei Post-Deploy-Schritte laufen seit 31.08.2026 automatisch:** IndexNow (seit 07/2026)
> und der Prerender-Check (Action `prerender-check.yml`, siehe unten). Nach diesem Deploy
> waren beide grün, ohne Handarbeit.
>
> **Stand 06.10.2026 (nach PR #90, PV-Förderaussage):** Auf `DachPhotovoltaikBochum` ist der
> pauschale Satz „das PV-Pflichtmaß der NRW-Solardachpflicht wird nicht zusätzlich bezuschusst“
> durch eine präzisierte Aussage ersetzt (Förderabsatz und FAQ, Schema zieht mit). Fachlich
> geprüft am 04.10.2026 an amtlichen Quellen; Fundstellen im PR. Netlify `6ac4c0bf…`,
> `commit_ref 3e92b3c`, `published_at 11:35:36 MESZ`.
> **Nächstes 48-h-Fenster:** ab **08.10.2026 11:36 MESZ**.
> **Als Nächstes vorgesehen:** PR #91 (Datenschutz Preisrechner: Hinweis, Pflichtfelder,
> Datenschutzerklärung), vorbereitet, Merge durch Tim. Vorher von Tim zu erledigen:
> DPF-Zertifizierung von Netlify prüfen, Netlify-Formulareinträge älter als drei Monate löschen.
>
> **Stand 08.10.2026 (nach PR #91, Datenschutz Preisrechner):** Hinweis am Anfragebutton nennt
> übermittelte Daten und Netlify; Pflichtfelder „E-Mail oder Telefon“; Datenschutzerklärung um
> Netlify/USA-Transfer, verantwortliche Stelle, Rechtsgrundlagen, Preisrechner-Abschnitt,
> Speicherdauer und Beschwerderecht ergänzt. Grundlage: KI-gestützte vorläufige Einschätzung vom
> 04.10.2026 (keine Rechtsberatung) und Entscheidungen Tim; die PDF-Kopplung bleibt wie live.
> Vor dem Merge erledigt: Netlify, Inc. im DPF-Verzeichnis **Active** (EU-U.S. DPF, Non-HR Data;
> nächste Rezertifizierung 17.12.2026, von Tim am 06.10.2026 geprüft); 32 Netlify-Formulareinträge
> vor dem 06.07.2026 gelöscht (kontakt 34 → 6, velux-preisrechner 11 → 7). Löschprüfung läuft
> quartalsweise als Erinnerung (1.1./1.4./1.7./1.10.), gelöscht wird nur nach Freigabe durch Tim.
> Netlify `6ac780be…`, `commit_ref 5c7114d`, `published_at 13:39:14 MESZ`.
> **Nächstes 48-h-Fenster:** ab **10.10.2026 13:40 MESZ**.
> **Als Nächstes vorgesehen:** kein funktionales Paket. Offen: Aufbewahrungsdauer der
> Netlify-Server-Logs (keine belastbare Angabe, nicht in der Erklärung). Wiedervorlagen wie oben,
> dazu DPF-Status von Netlify vor dem 17.12.2026.
>
> **Stand 10.10.2026 (nach PR #94, Spamschutz Formulare):** Die versteckten Netlify-
> Formulardefinitionen stehen nicht mehr in `index.html` (und damit nicht mehr in jeder
> SPA-Antwort, auch nicht für `/wp-login.php`), sondern in `client/public/formulare.html`
> (`noindex`, nirgends verlinkt, mit `bot-field`). Anlass: 7 von 11 Preisrechner-Einträgen waren
> leere Scanner-Absendungen mit Referrer `wp-login.php`. Formularerkennung vor dem Merge auf der
> Deploy-Preview und nach dem Deploy auf www geprüft (je ein Test über Preisrechner und
> Kontaktformular, alle Testeinträge gelöscht). Netlify `6aca8639…`, `commit_ref eb433b4`,
> `published_at 20:39:22 MESZ`. Wirkung wird bei der Löschprüfung am 01.01.2027 mitgeprüft.
> **Nächstes 48-h-Fenster:** ab **12.10.2026 20:40 MESZ**.
> **Als Nächstes vorgesehen:** kein funktionales Paket.
>
> **Stand 12.10.2026 (nach PR #97, Indach-PV und BEG):** PV-Seite: Produktkarten Braas
> Turmalin/Tegalit korrigiert (PV-Module anstelle der Ziegel/Dachsteine statt „Dachziegel mit
> integrierter PV-Technologie“), Förderblock und FAQ um den Sonderfall Indach-PV ergänzt
> (BEG EM als Teil der Gebäudehülle bei geförderter Dachdämmung, nur ohne EEG-Einspeisevergütung
> für diese Anlage); Förderseite: FAQ Neueindeckung und Linkkarte präzisiert. Grundlage:
> BEG-Infoblatt Version 11.0 Nr. 2/7/9.3, Richtlinie BEG EM vom 17.08.2026, Braas BMI 1596 und
> BMI 1160 (Recherche Codex 12.10.2026, Bewertung Claude). Netlify `6acc1614…`,
> `commit_ref dde516b`, `published_at 01:05:24 MESZ`.
> **⚠️ 48-h-Gate verletzt:** nur **28 h 26 min** nach dem Produktionsdeploy von #94
> (10.10.2026 20:39:22 MESZ). Ursache: Claude hat im PR „Frühester Merge: sofort“ angegeben,
> ohne die aktuelle Uhrzeit zu prüfen; das Fenster öffnete erst am 12.10.2026 20:40 MESZ.
> Tim hat sich auf diese Angabe verlassen. Keine Notfall-Korrektur im Sinne von §4 (keine
> falsche Zahl). Entscheidung: kein Rollback, weil ein Rollback ein weiterer Produktionsdeploy
> wäre. Gegenmaßnahme: Claude prüft vor jeder Merge-Angabe die Uhrzeit (`date`) und nennt das
> Fenster nur noch als festes Datum mit Uhrzeit.
> **Nächstes 48-h-Fenster:** ab **14.10.2026 01:06 MESZ** (volle Kadenz ab diesem Deploy).
> **Als Nächstes vorgesehen:** kein funktionales Paket. Neuere Fassung des BEG-Infoblatts wird
> mit der Wiedervorlage am 16.11.2026 geprüft.
>
> **Stand 15.10.2026 (nach PR #99, Datenschutz B1):** ProvenExpert-Rich-Snippet (`index.html`)
> und ProSeal-Widget (`Home.tsx`) entfernt; auf der Startseite steht nur noch der Link
> „Bewertungen auf ProvenExpert ansehen“, beim Seitenaufruf gehen keine Daten mehr an
> ProvenExpert. `/kontakt`: Hinweis vor „Google Maps laden“ nennt Zweck, Anbieter, Daten,
> USA-Übermittlung, Freiwilligkeit und Widerrufsweg; neuer Button „Karte deaktivieren /
> Einwilligung widerrufen“. Datenschutzerklärung §7 statt „keine externen Plugins“: Google Maps
> als 2-Klick-Lösung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG, Widerruf, Speicherdauer,
> DPF) und einfache Links zu anderen Anbietern. Grundlage: Paket B1 aus
> `UMSETZUNGSPLAN-2026-10-KI-ANFRAGEN.md` (Branch `claude/zealous-brown-c1mq00`, kommt mit D1
> nach `main`); Codex-Gegenlesung vom 12.10.2026 (keine Rechtsberatung), Korrekturen umgesetzt;
> Google LLC im DPF-Verzeichnis **Active** (amtliche Liste, geprüft 12.10.2026, nächste
> Rezertifizierung 13.09.2027). Netlify `6ad0a7ee…`, `commit_ref 95a088a`,
> `published_at 12:16:51 MESZ`.
> **Lösch-Routine seit 12.10.2026 monatlich** (am 1. jedes Monats, 07:52 Uhr): Einträge älter als
> zwei Monate zählen, Spam-Bereich prüfen, gelöscht wird nur nach Freigabe durch Tim. Erster
> Lauf 01.11.2026; die Wirkungsprüfung aus dem Stand 10.10.2026 rückt damit vom 01.01.2027 auf
> den 01.11.2026 vor.
> **Nächstes 48-h-Fenster:** ab **17.10.2026 12:17 MESZ**.
> **Als Nächstes vorgesehen:** B2 (überzählige `_redirects`-Dateien und verstecktes JSX-Formular
> entfernen, Stufe C). Offen: Herkunft der Kennzahl „4,48 ★ ProvenExpert Bewertung“ (Profil
> zeigte am 12.10.2026 5,00 bei einer Bewertung); Header am Desktop zwischen 1024 und 1600 px zu
> breit; H1 auf `/datenschutz` bei 390 px 19 px zu breit.
>
> **Stand 18.10.2026 (nach PR #100, Header am Desktop):** `Navigation.tsx`: horizontale
> Navigation erst ab `xl` (1280 px), alle zehn Punkte bleiben; zwischen 1024 und 1279 px stehen
> Logo, Schriftzug, Telefonnummer und „Angebot anfragen“ im Header, daneben der Menü-Button; ab
> 1280 px Logo-Bild statt Schriftzug (Entscheidung Tim, 12.10.2026). Behebt den horizontalen
> Überlauf am Desktop (vorher 469 px bei 1024, 213 px bei 1280, 53 px bei 1600 px Breite; der
> Button „Angebot anfragen“ war abgeschnitten) und das auf 0 px Breite gedrückte Logo. Vor dem
> Merge am 16.10.2026 zusätzlich zusammen mit B1 geprüft: zwischen 390 und 1920 px kein Überlauf,
> „Angebot anfragen“ ab 1024 px vollständig sichtbar. Netlify `6ad500aa…`, `commit_ref 768dabc`,
> `published_at 19:24:30 MESZ`.
> **Nächstes 48-h-Fenster:** ab **20.10.2026 19:25 MESZ**.
> **Als Nächstes vorgesehen:** S1 (PR #101, Layout-Shift auf Unterseiten, Stufe A) oder B2
> (Stufe C), Entscheidung Tim. Offen: Herkunft der Kennzahl „4,48 ★“; H1 auf `/datenschutz` bei
> 390 px 19 px zu breit.
>
> **Stand 20.10.2026 (nach PR #101, S1 Layout-Shift):** `App.tsx`: Suspense-Platzhalter
> `flex-1` → `min-h-screen`. Beim Direktaufruf einer lazy geladenen Unterseite stand der Footer
> vorher kurz unter der Navigation und sprang nach dem Laden nach unten (Lighthouse mobil, lokal:
> CLS 0,922 → 0 bis 0,022 auf vier Unterseiten; Startseite nicht betroffen). Dazu neu im Repo-Root
> `SEO-AUDIT-2026-10.md` und `SEO-UMSETZUNGSPLAN-2026-10.html` (Pakete S1–S8, nicht ausgeliefert).
> Netlify `6ad7cc1f…`, `commit_ref 396d9f9`, `published_at 22:17:05 MESZ`. Die Live-Wirkung
> zeigt PageSpeed Insights (Vergleich mit Tims Baseline vor dem Merge).
> **Nächstes 48-h-Fenster:** ab **22.10.2026 22:18 MESZ**.
> **Als Nächstes vorgesehen:** B2 (überzählige `_redirects`-Dateien und verstecktes JSX-Formular
> entfernen, Stufe C; PR trägt diesen Eintrag). Danach S2 (Sitemap-`lastmod`, nach Freigabe der
> Datumstabelle durch Tim) oder aus dem KI-Plan P1 (Bedingung V1, Netlify-Kontingent, noch offen)
> bzw. W1.
>
> **Stand 22.10.2026 (nach PR #104, B2 Aufräumen):** `client/public/_redirects` gelöscht (verdoppelte
> die `firma.`-Regel aus `netlify.toml`), dazu die nicht ausgelieferten `public/_redirects` (veraltet,
> widersprüchliche Ziele) und `netlify/public/_redirects` (leer). Redirects stehen damit wieder
> ausschließlich in `netlify.toml`; Netlify verarbeitet **31 statt 32 Regeln**. Verstecktes
> JSX-Formular `velux-preisrechner` aus `VeluxPreisrechnerBochum.tsx` entfernt (tauchte im
> vorgerenderten HTML als absendbares Formular auf); Formularerkennung weiter über
> `client/public/formulare.html`, beide Formulare nach dem Deploy erkannt. Netlify `6ada7aa4…`,
> `commit_ref 547565f`, `published_at 23:06:14 MESZ`. Der Checks-Lauf #92 brauchte 14 min, weil das
> Installieren des Testbrowsers auf dem GitHub-Rechner hing; alle Schritte grün.
> Offen: Test der Weiterleitung `firma.rex-bedachung.de/…` → www durch Tim.
> **Nächstes 48-h-Fenster:** ab **24.10.2026 23:07 MESZ**.
> **Als Nächstes vorgesehen:** W1 (WebMCP-Korrektur und Rechner-Link, Stufe B, in Vorbereitung).
> Offen bzw. wartend: S2 (Freigabe der Datumstabelle durch Tim), P1 (V1, Netlify-Kontingent),
> PR #105 (Sicherheitsupdates der Abhängigkeiten, andere Sitzung).
>
> *(Zeitangaben ab 25.10.2026 in MEZ; das Gate ist über die Zeitumstellung hinweg in UTC gerechnet.)*
> **Stand 26.10.2026 (nach PR #107, W1 WebMCP-Bestätigung und Rechner-Link):** Befund Fall 4 aus
> `WEBMCP.md` behoben. `rex_velux_resolve_existing_window_v1` liefert bei `confirmation_required`
> zusätzlich `userConfirmationRequired` und `agentInstruction` (Nutzer ausdrücklich fragen);
> `rex_velux_apply_configuration_v1` lehnt Größen aus einer unbestätigten Zuordnung ohne
> `existingWindowConfirmed=true` mit `CONFIRMATION_REQUIRED` ab, der Rechner bleibt dann unverändert.
> Neu ist der Rechner-Link im Fragment ohne Kontaktdaten (`client/src/lib/velux/deeplink.ts`,
> `#rechner=1&p=…[&f=…]`); `calculate` und `apply` liefern `calculatorUrl`, der Rechner liest den Link
> beim Laden, entfernt das Fragment aus der Adresszeile und zeigt einen Hinweis. Toolnamen bleiben
> `v1`. Netlify `6adf6899…`, `commit_ref 8b83e44`, `published_at 15:50:45 MEZ`. In den Checks-Läufen
> #95 und #97 hing „Testbrowser installieren“ erneut (12 min 15 s bzw. 11 min 16 s, wie schon #92).
> Ursache sind die apt-Systempakete von `--with-deps` (im Lauf #97 24,3 MB mit 37 kB/s vom
> Ubuntu-Mirror), nicht der Browser-Download (12 s). Korrektur in `checks.yml` im selben PR wie dieser
> Eintrag. Offen: Abnahme durch Tim (Fall 4 live wiederholen, die KI muss nachfragen; Rechner-Link auf
> Handy und PC); Doku zu Vertrag und Linkformat (`WEBMCP.md`, `llms.txt`, `llms-full.txt`) mit D1;
> Test der Weiterleitung `firma.rex-bedachung.de/…` → www durch Tim.
> **Nächstes 48-h-Fenster:** ab **28.10.2026 15:51 MEZ**.
> **Als Nächstes vorgesehen:** PR #105 (Sicherheitsupdates der Abhängigkeiten, andere Sitzung; vor dem
> Merge „Update branch“ und grüne Checks auf dem aktuellen `main`), danach D1.
> Offen bzw. wartend: S2 (Freigabe der Datumstabelle durch Tim), P1 (V1, Netlify-Kontingent).
>
> **Stand 28.10.2026 (nach PR #105, Sicherheitsupdates der Abhängigkeiten, andere Sitzung):**
> `package.json` und `package-lock.json`: `npm audit fix` ohne `--force`, `drizzle-orm` ^0.45.4,
> `sharp` und `tailwindcss-animate` nach `devDependencies`. `npm audit --omit=dev` 30 Meldungen
> (1 critical, 20 high) → 0; der Critical-Befund (`proxy-addr` über `express`) betraf den nicht
> ausgelieferten Express-Server. `dist/public` ändert sich laut PR nur durch neuen Rollup-Codegen,
> CSS-Präfixe und entfernte, ungenutzte Eigenschaften. Gemergt ohne „Update branch“ (Head `d628105`
> auf Basis `396d9f9`): Die Kombination mit W1 hat erst der Checks-Lauf #100 auf `main` geprüft,
> grün, dazu lokal `npm ci`, Typecheck, Build, `estimate:check`, `foerder:check` und `faq:check`.
> Netlify `6ae215d0…`, `commit_ref 54ac8f4`, `published_at 16:34:11 MEZ`; Formulare `kontakt` und
> `velux-preisrechner` weiter erkannt. Der CI-Fix aus #108 wirkt auf `main`: „Testbrowser
> installieren“ 11 s. Offen: Entscheidung Tim, ob der Express-Dev-Server entfernt wird (Vorschlag in
> #105, eigener PR); 15 Audit-Meldungen in Build- und Dev-Werkzeugen, nur per Major-Sprung lösbar.
> **Nächstes 48-h-Fenster:** ab **30.10.2026 16:35 MEZ**.
> **Als Nächstes vorgesehen:** D1 (Doku zu W1: `llms.txt`, `llms-full.txt`, `WEBMCP.md`, Plan-Datei;
> dieser Eintrag gehört zum D1-PR).
> Offen bzw. wartend: S2 (Freigabe der Datumstabelle durch Tim), P1 (V1, Netlify-Kontingent).
>
> **Stand 31.10.2026 (nach PR #109, D1 Doku zu W1):** `llms.txt` und `llms-full.txt` beschreiben den
> Rechner-Link (Format, Grenzen, Werte, keine Kontaktdaten, kein Versand) und die Tools `rex_velux_*`;
> der Preis-Satz ist in beiden Dateien gleich („in dieser Datei“ nicht ausgewiesen, eine unverbindliche
> Kostenschätzung zeigt der Rechner). `WEBMCP.md` mit Bestätigungspflicht, Kompatibilitätstabelle und
> Nachtest von Fall 4; `estimate:check` prüft die Beispiel-Links in `llms*.txt`; Plan-Datei
> `UMSETZUNGSPLAN-2026-10-KI-ANFRAGEN.md` jetzt auf `main`. Netlify `6ae5b2bb…`, `commit_ref 0fc6a03`,
> `published_at 10:20:35 MEZ`. **Hinweis zur Gate-Zählung:** Netlify meldete „All files already
> uploaded“, obwohl sich `llms*.txt` in `dist/public` geändert haben – der Deploy-Preview von #109 hatte
> die Dateien mit identischem Inhalt schon hochgeladen. Der Deploy zählt deshalb für das Gate.
> Maßgeblich ist, ob ein PR `dist/public` ändert; die Netlify-Meldung allein belegt das nicht.
> Offen: Live-Blick auf `https://www.rex-bedachung.de/llms.txt` durch Tim (Abschnitt „Rechner-Link“).
> **Nächstes 48-h-Fenster:** ab **02.11.2026 10:21 MEZ**.
> **Als Nächstes vorgesehen:** P1 nach V1 (Netlify-Kontingent, Tim) und P4a nach V3 (eigener
> MCP-Endpunkt ohne Authentifizierung in ChatGPT möglich?, Tim).
> Offen bzw. wartend: S2 (Freigabe der Datumstabelle durch Tim); H1-Überlauf auf `/datenschutz` bei
> 390 px (19 px, Befund aus B1).
>
> **Stand 11.11.2026 (nach PR #113 und #111, P1 Typenschild-Foto; P4a abgeschlossen):**
> - **#113 (Sicherheitsupdates, 02.11.2026):** `npm audit --omit=dev` wieder ohne Befund. Netlify lud
>   66 Dateien neu, obwohl der lokale Build mit `main` übereinstimmte. Ursache: erster Produktionsbuild
>   im November, `__BUILD_DATE__` wechselte von „Oktober 2026“ auf „November 2026“ (wie bei #85). Als
>   Produktionsdeploy gezählt; Regeln dazu in §4 „Gate-Zählung und Formular-Registrierung“.
> - **#111 (P1, 04.11.2026):** Typenschild-Foto und Herkunft der Konfiguration (Feld `quelle`) in der
>   Preisrechner-Anfrage. Gemergt per Merge-Commit statt „Squash and merge“; auf `main` liegen
>   deshalb die drei Einzelcommits (`ecfecae`, `7e3e87c`, `ad34fc8`), ausgeliefert in **einem**
>   Deploy. Formular `velux-preisrechner` danach mit `quelle` (Textfeld) und `typenschild` (Datei).
> - **Foto-Link nach dem Löschen (P1-Abnahme):** Der Link aus der Netlify-Benachrichtigung öffnet ohne
>   Anmeldung (CloudFront). Nach dem Löschen der TEST-Einsendung (vor 02.11.2026 18:22:54 MEZ) war das
>   Foto sofort und **nach rund 24 Stunden** (03.11.2026 18:25 MEZ, 1.500 × 2.000 px) weiter abrufbar.
>   Die 48-Stunden-Messung fiel aus (Aufruf zu früh). Wann der Link unbrauchbar wird, ist offen. Der
>   Datenschutztext sagt bereits, dass der Link nach dem Löschen noch eine Zeit lang erreichbar bleiben
>   kann und Netlify die Dauer bestimmt; von Tim als Restrisiko akzeptiert (PR #111).
> - **P4a (PR #112, ohne Merge geschlossen am 11.11.2026):** Eigener MCP-Endpunkt nur auf dem
>   Deploy-Preview. Go in ChatGPT Web, ChatGPT Classic (Windows) und iPhone-App für Kostenschätzung,
>   Typenschild-Rückfrage und Fotoübergabe (Dateiobjekt mit `download_url`). **Entscheidung Tim:
>   Variante A**, P4b ohne Fotoübertragung über ChatGPT. Ergebnistabelle in #112, Plan-Datei
>   fortgeschrieben.
> **Nächstes 48-h-Fenster:** seit **06.11.2026 18:27 MEZ** offen.
> **Als Nächstes vorgesehen:** P4b nach Variante A (zuerst Plan zur Freigabe; Stufe C, 2–3 Deploys).
> Offen bzw. wartend: S2 (Freigabe der Datumstabelle durch Tim); H1-Überlauf auf `/datenschutz` bei
> 390 px; Entscheidung zum Express-Dev-Server.
>
> **Stand 14.11.2026 (nach PR #115 und #116, P4b Server-Plugin live):**
> - **#115 (P4b Deploy 1, 11.11.2026):** lesender MCP-Endpunkt `www.rex-bedachung.de/mcp` mit drei
>   Tools, 64-KB-Grenze und Rate-Limit-Regel (60 pro 60 s je IP; in den Deploy-Daten als `rate_limit`,
>   `sliding_window` bestätigt). „All files already uploaded“, wegen Paketänderung trotzdem als
>   Produktionsdeploy gezählt. Erster Live-Test in Codex lief versehentlich über den alten
>   P4a-Connector; Abnahme am 13.11.2026 in ChatGPT Web über „Rex VELUX Live“, Tool-Aufrufe im
>   Netlify-Log 08:48–08:49 MEZ.
> - **#116 (P4b Deploy 2, 14.11.2026):** `prepare`/`submit`, Doppelversandschutz, Tageskontingent,
>   Datenschutzabschnitt „Anfragen über ChatGPT (Rex-Plugin)“. Codex-Gegenlesung mit drei Befunden
>   (Gateway-Fehler, Löschzusage, Hinweistext), umgesetzt in `f273b0a`. Preview-Test von Tim auf Web,
>   Classic und iPhone bestanden; Eintrag unter „Verified submissions“, Mail im Postfach (V6). Befund
>   „Typenschild laut KI“ behoben in `213a974`. Beide PRs per „Squash and merge“. Einzelheiten in
>   `MCP.md`.
> **Nächstes 48-h-Fenster:** ab **16.11.2026 00:05 MEZ**.
> **Als Nächstes vorgesehen:** P5 (Veröffentlichung) nach V8; offen: Satz „ab ca. 1.800 € netto“ auf
> `/velux-preisrechner-bochum` (Entscheidung Tim), `netlify.toml`-Regel für `/.well-known/…/mcp`.
> Offen bzw. wartend: S2; H1-Überlauf auf `/datenschutz` bei 390 px; Express-Dev-Server.
>
> **Stand 17.11.2026 (nach PR #118, Korrekturpaket MCP):**
> - **Entscheidung Tim (17.11.2026):** Hauptweg für Fensteranfragen ist der Website-Rechner (auch mit
>   vorausgefülltem Rechner-Link), ohne ChatGPT-Konto oder Plugin. Die ChatGPT-Veröffentlichung (P5) ist
>   zurückgestellt; MCP und Versandfunktion bleiben in Betrieb. Plan: `P5-PLAN-CHATGPT-VEROEFFENTLICHUNG.md`
>   auf Branch `claude/p5-plan` (Entwurf 4, von Tim freigegeben).
> - **#118:** Annotationen aller fünf MCP-Tools (nur in `mcp.mts`, `tools.ts`/WebMCP unverändert; `submit`
>   `destructiveHint: true`); `prepare` ohne Speicherzugriff, Aufräumen nur noch bei `submit` (Variante A,
>   ersetzt das Aufräumen bei `prepare` aus dem Codex-Review zu #116); Datenschutz: Anker `#chatgpt-plugin`,
>   Rückfluss der Plugin-Antworten an ChatGPT/OpenAI, tatsächlicher Löschzeitpunkt (beim nächsten
>   Sendeversuch; ohne weiteren Versuch keine zeitliche Grenze). Codex-Gegenlesung umgesetzt (`c2ff2c8`).
>   Preview-Test Tim in ChatGPT Web über `deploy-preview-118` bestanden (Netlify-Log 15:47–15:53 MEZ:
>   `calculate` OK, `prepare` OK, Ablehnen ohne `submit`, zweiter Durchlauf mit Versand, Eingang
>   „TEST – Preview“ 15:53:46 MEZ, Benachrichtigungs-Mail laut Tim angekommen, Eintrag danach von Claude
>   auf Tims Bitte gelöscht; Anker `/datenschutz#chatgpt-plugin` auf der Preview geprüft). Ein erster Testlauf ging versehentlich über Live- und alten
>   #116-Connector; erkannt über das Netlify-Log.
> - **Befunde ohne Änderung:** 400 beim ersten Aufruf jeder ChatGPT-Sitzung reproduzierbar (live, #116, #118),
>   Ursache ungeklärt, bisher kein beobachteter Ausfall. Einmal `TOO_LONG` bei `prepare`, ChatGPT kürzte
>   selbst. Rechner-Link aus dem Chat am PC auf der Live-Site geprüft (Hinweis, Schritt 3, 2.104 €).
> **Nächstes 48-h-Fenster:** ab **19.11.2026 15:59 MEZ** (48 h nach `published_at` von #118).
> **Als Nächstes vorgesehen:** Förder-Wiedervorlage vor dem 31.12.2026 (Prüfstand `validThrough`; ohne
> Aktualisierung keine Förderbeträge mehr und rote CI ab 01.01.2027) als eigenes Paket nach Quellenprüfung.
> Offen: Link-Test WhatsApp/Mail (Tim); Satz „ab ca. 1.800 € netto“ (Entscheidung Tim); `.well-known`-Regel
> (zurückgestellt); S2; H1-Überlauf `/datenschutz` bei 390 px; Express-Dev-Server.
>
> **Stand 20.11.2026 (nach PR #120, S2 Sitemap-Daten):**
> - **#120:** `lastmod` in `sitemap.xml` nach der freigegebenen Datumstabelle (E2, Tim 17.11.2026,
>   Startseite 15.10.2026), 29 von 30 Werten geändert, `/referenzen` bleibt 14.07.2026. IndexNow meldet
>   seit diesem Deploy nur URLs mit geändertem `lastmod` (§5 Schritt 3a, §10); erster Lauf #89:
>   29 URLs, HTTP 200. Netlify meldete „All files already uploaded“ (die Preview hatte `sitemap.xml`
>   schon hochgeladen); zählt als Produktionsdeploy, weil sich `dist/public` ändert.
> - **Entscheidungen Tim (17.11.2026):** E2 Datumstabelle freigegeben; E4 HowTo-Schema bleibt und kommt mit
>   S5 in den Graph; Satz „ab ca. 1.800 € netto“ auf `/velux-preisrechner-bochum` bleibt vorerst
>   unverändert; Förder-Wiedervorlage: Vorgehen F1–F4 freigegeben (Branch
>   `claude/foerder-wiedervorlage-2026-12`, Teil 2 der Quellenprüfung 01.–05.12.2026, Erinnerung 01.12.).
> - **Erledigt durch Tim (17.11.2026):** Rechner-Link per WhatsApp und Mail auf dem Handy geprüft;
>   Live-Connector in ChatGPT aktualisiert; Preview-Connectoren zu #116 und #118 gelöscht.
> - **Wikidata:** Item [Q138609267](https://www.wikidata.org/wiki/Q138609267) am 17.11.2026 von Tim
>   angelegt; `sameAs` und Nacharbeiten siehe `WIKIDATA.md` und PR #121.
> **Nächstes 48-h-Fenster:** ab **22.11.2026 17:43 MEZ** (48 h nach `published_at` von #120).
> **Als Nächstes vorgesehen:** S5a (PR #121: ein Schema-Graph auf fünf Seiten, Wikidata-`sameAs`,
> Stufe B, 8 Dateien). Danach S4, S5b, S3; am 01.12. ein Inhaltspaket (der erste Build im Dezember
> zählt ohnehin); Förder-Deploy spätestens 29.12.2026.
> Offen: B10 aus der Förderprüfung (Richtliniendatum 17.07. oder 17.08.2026 auf `/foerderung` und in
> `llms*.txt`, Klärung zuerst in Teil 2); Herkunft der Kennzahl „4,48 ★“ auf der Startseite;
> `.well-known`-Regel (zurückgestellt); H1-Überlauf `/datenschutz` bei 390 px; Express-Dev-Server.
>
> **Stand 22.11.2026 (nach PR #121, S5a Schema):**
> - **#121:** Fünf Seiten (Dachreparatur, Dachwartung, Bauklempnerei, Gründach, Sturmschaden) mit je einem
>   `@graph` nach §7 (WebPage, BreadcrumbList, Service, FAQPage, Article, bei Sturmschaden HowTo); doppelte
>   Service-Einträge zusammengeführt; `dateModified` aus der Datumstabelle E2; Gründach-Datum (März → 23.09.)
>   und Host (www) korrigiert; `sameAs` im Organisationsschema um Wikidata Q138609267 ergänzt. IndexNow #91:
>   5 URLs, HTTP 200. Vor dem Merge kam ein Doku-Commit einer anderen Sitzung auf den Branch (`WIKIDATA.md`,
>   Nacharbeiten am Item am 20.11. geprüft); der Code ist identisch mit dem geprüften Stand.
> - **#122 (Doku, 20.11.2026):** erster IndexNow-Lauf ohne Meldung (#90: „Keine geänderten Seiten — nichts
>   zu melden“). Das neue Verhalten aus S2 greift.
> - **Wikidata:** am Item offen nur noch die englische Beschreibung (kleinschreiben) und die Sichtkontrolle
>   der Fahnen-Symbole (`WIKIDATA.md` §4).
> **Nächstes 48-h-Fenster:** ab **24.11.2026 20:31 MEZ** (48 h nach `published_at` von #121).
> **Als Nächstes vorgesehen:** S4 (Vorschaubilder `/referenzen`, keine Entscheidung nötig) oder S5b
> (weitere Schema-Seiten, darunter `DachPhotovoltaikBochum`), danach S3; der erste Merge im Dezember wird ein
> Inhaltspaket; Förder-Deploy spätestens 29.12.2026.
> Offen: wie Stand 20.11.2026; dazu nach 1–2 Wochen Search Console „Verbesserungen“ für die fünf S5a-Seiten
> (Tim).
>
> **Stand 24.11.2026 (nach PR #124, S4 Vorschaubilder):**
> - **#124:** Sechs 800-px-Vorschaubilder (`-800w.webp`) für die größten Fotos auf `/referenzen`; Kacheln
>   und Lightbox-Miniaturen laden die Vorschau, die Lightbox weiter das Original. Lokal gemessen:
>   geladene Bilddaten 3.097 KB → 1.804 KB (−42 %). Die Originale tragen ein GPS-Geotag mit der
>   **Firmenadresse** (kein Kundenobjekt); es bleibt in den Vorschauen erhalten. Korrektur zum SEO-Plan:
>   Die WebP-Dateien sind nicht frei von Geotags. Kein neues `lastmod` (keine Inhalts-, Schema- oder
>   Linkänderung), IndexNow #93 deshalb „nichts zu melden“. Vorschau von Tim abgenommen.
> - Lighthouse lief nicht (Werkzeug aus der Claude-Umgebung nicht nachladbar); Live-Messung mit PageSpeed
>   Insights mobil für `/referenzen` durch Tim offen.
> **Nächstes 48-h-Fenster:** ab **26.11.2026 21:55 MEZ** (48 h nach `published_at` von #124).
> **Als Nächstes vorgesehen:** S5b (weitere Schema-Seiten, darunter `DachPhotovoltaikBochum`), danach S3; der
> erste Merge im Dezember wird ein Inhaltspaket; Förder-Deploy spätestens 29.12.2026.
> Offen: wie Stand 22.11.2026.
>
> **Stand 27.11.2026 (nach PR #126, S5b Schema):**
> - **#126:** Sieben Seiten (Dachrinne, Bitumen vs. PVC, Aufsparrendämmung, Dachgaube, Steildach-Förderung,
>   Steildach undicht, Dach & Photovoltaik) mit je einem `@graph` nach §7; Werte unverändert aus dem bisher
>   ausgelieferten Schema übernommen; `dateModified` aus E2. IndexNow #95: 7 URLs, HTTP 200.
>   **Merge nach Mitternacht (27.11., 07:21 MEZ):** `lastmod` der sieben URLs steht auf 26.11.2026, einen Tag
>   vor dem tatsächlichen Deploy. Kein eigener Deploy dafür; das nächste Paket, das `sitemap.xml` ohnehin
>   ändert, setzt die sieben Werte auf 27.11.2026.
> - **GSC-Befunde (26.11.2026, Screenshots Tim):**
>   - *Soft 404* `/dachreparatur-bochum` (Crawl 17.11., Tag der Deploys #118/#119): URL-Prüfung zeigt
>     „Seite ist indexiert“, Live-Test vom 26.11. bestanden, Überprüfung im Bericht am 26.11. gestartet.
>     Vermutete Ursache: beim Rendern durch Google nicht geladene Programmdateien (Ersatzanzeige der
>     `ChunkErrorBoundary`, vgl. `PRERENDER-CHECK.md` §9), **nicht belegt**. In der indexierten Version „5/19
>     Seitenressourcen nicht geladen“; die Liste liefert Tim nach. Bewertung: beobachten; ein Robustheitspaket
>     nur, wenn dort Programmdateien mit 404 stehen.
>   - *Durch „noindex“ ausgeschlossen:* `/index.html`, `/impressum.html`, `/notruf/`,
>     `/leistungen/daecher/flachdach/` (Altadressen ohne Weiterleitung → 404-Seite mit `noindex`). Geplant:
>     301 in `netlify.toml` (`/` bzw. `/impressum` bzw. Ziel offen, Entscheidung Tim bzw. `/flachdach-bochum`),
>     zusammen mit S8 als ein Stufe-C-Deploy nach dem Förder-Deploy. Keine Notdienst-Seite.
>   - *Durch robots.txt blockiert:* `/datenschutz`, `/impressum`, gewollt. *Alternative Seite mit richtigem
>     kanonischen Tag:* `/leistungen/` → `/leistungen`, korrekt.
>   - *Bild-Metadaten* `#primaryimage`: „Ungültiger Objekttyp für creator“ (optional; Verweis auf den
>     `RoofingContractor`) → Korrektur in `OrganizationSchema.tsx` mit S5c. `license`/`acquireLicensePage`
>     nicht relevant.
> - **Wikidata abgeschlossen:** englische Beschreibung korrigiert, keine Konsistenzhinweise mehr (Sichtkontrolle
>   Tim 25.11.); `WIKIDATA.md` mit den Commits der anderen Sitzung (Branch `claude/elegant-edison-hokkaq`).
> **Nächstes 48-h-Fenster:** ab **29.11.2026 07:23 MEZ** (48 h nach `published_at` von #126).
> **Als Nächstes vorgesehen:** S3 (Kontrast, H1 „ums“, `/datenschutz` bei 390 px, „4,48 ★“; Freigaben Tim
> offen), dabei die sieben `lastmod` auf 27.11.; erster Merge im Dezember ein Inhaltspaket (S6); Förder-Deploy
> spätestens 29.12.2026; danach Weiterleitungen + S8 (Stufe C); S5c/S5d.
> Offen: B10 aus der Förderprüfung; Herkunft „4,48 ★“; Ziel für `/notruf/`; Liste der Seitenressourcen
> (GSC); PageSpeed Insights `/referenzen`; Search Console „Verbesserungen“ für S5a/S5b; `.well-known`-Regel;
> Express-Dev-Server.
>
> **Stand 29.11.2026 (nach PR #128, S3a Kontrast und Startseite):**
> - **#128:** Zehn Buttons `bg-blue-400` → `bg-blue-700` (weiße Schrift 2,54 → 6,70 : 1) auf acht Seiten;
>   Gründach-Button auf `/flachdach-bochum` weiß mit `text-emerald-800` (1,92 → 7,68 : 1) und mit Umbruch.
>   Damit ist ein älterer Fehler behoben: Der Button war auf dem Handy 442 px breit, die Seite bei 390 px
>   100 px zu breit. Startseite: H1 „rund ums Dach“. Die Kennzahl „4,48 ★ ProvenExpert“ ist ersetzt durch
>   „4,6 ★ – 18 Google-Bewertungen, Stand 11/2026“ (Screenshot Tim, 28.11.2026), reiner Text, kein
>   `AggregateRating`. Im Bewertungsbereich stehen „Auszüge aus unseren Google-Bewertungen“ und der Hinweis
>   zu Herkunft und Prüfung (§ 5b Abs. 3 UWG); der ProvenExpert-Link ist entfernt. `/datenschutz`:
>   ProvenExpert gestrichen, H1 bei 390 px ohne Überlauf. `sitemap.xml`: `/` auf 29.11.2026 und die sieben
>   S5b-Seiten auf 27.11.2026 (Korrektur aus #126); IndexNow #97 hat 8 URLs gemeldet, HTTP 200.
> - **Prüfung:** Squash-Commit `35ad288` hat denselben Dateibaum wie der geprüfte Commit `163c51b`. Die
>   Sichtprüfung im Browser lief vor dem Merge auf dem lokalen Produktionsbuild. Die Claude-Umgebung erreicht
>   `*.netlify.app` und die Live-Domain nicht. Live geprüft hat der Prerender-Check #42: sechs Kern-URLs im
>   ersten Versuch bestanden.
> - **Codex-Gegenlesung** des Bewertungshinweises und der Streichung in der Datenschutzerklärung: Bestätigung
>   durch Tim offen.
> - **Pflege der Google-Zahl:** siehe §14 (vierteljährliche Erinnerung, erstmals 02.01.2027).
> - **Doku-PR vor dem 01.12. mergen:** Ab dem ersten Build im Dezember ändert `__BUILD_DATE__` die Dateien in
>   `dist/public`. Ein reiner Doku-Merge am 01.12. würde deshalb als Deploy zählen und das Fenster für das
>   Inhaltspaket um 48 h verschieben.
> **Nächstes 48-h-Fenster:** ab **Di 01.12.2026 10:24 MEZ** (48 h nach `published_at` von #128).
> **Als Nächstes vorgesehen:** erster Merge im Dezember ein Inhaltspaket, S6 (interne Links; Freigabe der
> Linkvorschläge E5 durch Tim); danach S3b (Kontrast im Preisrechner, nur Klassen, Logik unverändert);
> Förder-Deploy spätestens 29.12.2026; danach Weiterleitungen + S8 (Stufe C); S5c/S5d.
> Offen: B10 aus der Förderprüfung; Ziel für `/notruf/`; Liste der Seitenressourcen (GSC); Ergebnis der
> Soft-404-Überprüfung `/dachreparatur-bochum`; PageSpeed Insights `/referenzen`; Search Console
> „Verbesserungen“ für S5a/S5b; `.well-known`-Regel; Express-Dev-Server.
>
> **Stand 01.12.2026 (nach PR #130, S6 Interne Verlinkung):**
> - **#130:** 19 kontextuelle Links nach den von Tim am 01.12.2026 freigegebenen Vorschlägen (E5, einschließlich
>   A4 und R2). Gezählt sind die Quellseiten, die aus dem Seiteninhalt (ohne Menü und Footer) auf die Zielseite
>   verlinken, gemessen am lokalen Build vorher und nachher:
>   - VELUX-Austausch 4 → 8
>   - VELUX-Rollläden 3 → 5
>   - Steildach-Förderung 3 → 6
>   - Steildach undicht 4 → 7
>   - Bitumen oder PVC 4 → 8
>   - `/leistungen` 2 → 5
>
>   Quellseiten: Startseite, `/leistungen`, `/faq`, `/dachsanierung-bochum`, `/wann-lohnt-sich-dachsanierung`,
>   `/dachreparatur-bochum`. Kein vorhandener Link ist entfallen. Das JSON-LD der sechs Seiten ist vorher und
>   nachher identisch; `dateModified` bleibt auf Wunsch Tims unverändert (nur Verweise, keine inhaltliche
>   Überarbeitung). IndexNow #99 hat 6 URLs gemeldet, HTTP 200.
> - **FAQ-Fix (Befund vom 01.12.2026):** Auf `/faq` standen die 48 Antworten nur nach dem Aufklappen im HTML
>   (Radix `AccordionContent` ohne `forceMount`). Crawler und Prerender sahen nur die Fragen, obwohl 15 Antworten
>   im FAQ-Schema stehen. Jetzt stehen sie immer im HTML und sind zugeklappt per CSS ausgeblendet. Neues
>   optionales Feld `link`/`linkText` für einen Verweis unter der Antwort, nicht im Schema-Text. Die anderen
>   Seiten nutzen eigene Akkordeons mit Inhalt im HTML und waren nicht betroffen.
> - **Muster für spätere Pakete:** `ServiceCard` nimmt jetzt `ReactNode` für `description` und `benefits`.
>   JSX-Leerzeichen `{" "}` vor und nach Links prüfen; beim Erstellen fehlten sie zunächst auf zwei Seiten und
>   wurden vor dem Commit korrigiert (Textprüfung rund um jeden neuen Link).
> **Nächstes 48-h-Fenster:** ab **Do 03.12.2026 13:54 MEZ** (48 h nach `published_at` von #130).
> **Als Nächstes vorgesehen:** S3b (Kontrast im Preisrechner, nur Klassen, Logik unverändert); Förder-Deploy
> spätestens 29.12.2026 (nach B10 und Codex Teil 2); danach Weiterleitungen + S8 (Stufe C); S5c/S5d.
> Weitere schwach verlinkte Seiten (je 3 Quellseiten im Inhalt): Gründach, Sturmschaden, Entscheidungshilfe
> „Wann lohnt sich“, Preisrechner, Referenzen; `/lexikon` 1, `/faq` 2. Kandidat für ein späteres S6b.
> Offen: wie Stand 29.11.2026; dazu Bestätigung der Codex-Gegenlesung zu #128 (Tim).
>
> **Stand 04.12.2026 (nach PR #132, S3b Kontrast im Preisrechner):**
> - **#132:** Nur Farbklassen, dazu `aria-label` „Position entfernen“ am Entfernen-Knopf; Rechen-, Förder- und
>   Versandlogik unverändert. `VeluxPreisrechner`: inaktive Schritte `text-slate-600`, Hinweis- und
>   Zusatztexte `text-slate-500`, Preise in den Rollladen-/Rollo-Knöpfen `opacity-90`.
>   `VeluxPreisrechnerBochum`: THERMO-Kachel `bg-slate-50` statt `opacity-70`. Startseite: Überschrift
>   „Bewertungen auf Google“ statt „Was unsere Kunden sagen“ (Codex-Gegenlesung zu #128, 01.12.2026; damit
>   ist dieser offene Punkt erledigt). `sitemap.xml`: `/` auf 2026-12-03. IndexNow #101: 1 URL, HTTP 200.
> - **Live-Stichprobe (04.12.2026, Chromium, 1280 px):** Die Domain war aus der Claude-Umgebung diesmal
>   erreichbar. Startseite: H2 „Bewertungen auf Google“. Preisrechner alle drei Schritte durchgeklickt
>   (GGU MK08 ENERGIE, Förderfragen „Weiß ich nicht“, Ergebnis). Kleinster gemessener Kontrast der Klassen
>   `text-slate-500`/`-600`/`opacity-90` je Schritt: **4,55 : 1** (`text-slate-500` auf `bg-slate-50`);
>   auf Weiß 4,76 : 1, inaktive Schritte 6,92 : 1, Preise in Zubehörknöpfen ab 5,83 : 1.
> - **`lastmod` von `/`:** In der Sitemap steht 2026-12-03, live ist die Änderung seit 04.12.2026. Ein Tag
>   zu früh, nicht in der Zukunft; das IndexNow-Ping ging am 04.12. raus. Kein eigener Deploy nötig; beim
>   nächsten inhaltlichen Eingriff an der Startseite wird der Wert ohnehin neu gesetzt.
> **Nächstes 48-h-Fenster:** ab **So 06.12.2026 15:41 MEZ** (48 h nach `published_at` von #132,
> 15:40:29 MEZ) für **#133** (P-BEG, Förder-Prüffrist). Danach **#134** (S5c Schema) frühestens 48 h nach
> `published_at` von #133, danach das Folgepaket Schema (`creator` auf der Förder-Seite,
> `foundingYear` → `foundingDate`).
> Offen: wie Stand 01.12.2026 ohne die Codex-Gegenlesung zu #128.
>
> **Stand 06.12.2026 (nach PR #133, P-BEG Förder-Prüffrist):**
> - **#133:** `RULES.beg` in `client/src/lib/velux/funding.ts`: `lastReviewedAt` 2026-12-01, `validThrough`
>   2027-03-31, nach Primärquellenprüfung am 01.12.2026 (Förderrichtlinie BEG EM vom 17.08.2026,
>   BAnz AT 27.08.2026 B1; BAFA-Infoblatt 11.1; Befund in `FOERDER-WIEDERVORLAGE-2026-12.md`). `rulesVersion`,
>   `effectiveFrom`, Sätze und Beträge unverändert; `RULES.tax35c` unverändert (Frist bleibt 31.12.2026).
>   `estimate:check` warnt bei abgelaufener Frist nur noch (F5 a), `mcp-check` rechnet die Goldwerte dann am
>   letzten gültigen Tag (`scripts/velux-reference-date.ts`). `llms*.txt`: nur die Stand-Zeile der
>   Förderabschnitte. `sitemap.xml` unverändert, deshalb hat IndexNow #103 keine URL gemeldet (kein HTTP-Aufruf).
> - **Live-Stichprobe (06.12.2026, Chromium, 1280 px):** Preisrechner mit GGU MK08 ENERGIE, ohne Zubehör,
>   Gebäude „Älter als 10 Jahre“, alle Förderfragen „Ja“. Live und Vorher-Stand (Preview `6b12d2ab…` von #135,
>   gleicher Build wie #132) textgleich bis auf eine Zeile: „geprüft am 06.09.2026“ → „geprüft am 01.12.2026“.
>   Beträge in beiden: netto ab 1.768 €, brutto ab 2.104 €, BAFA-Zuschuss bis zu 316 € (15 %), §35c
>   147 / 147 / 126 €, gesamt bis zu 421 €. `/llms.txt` und `/llms-full.txt` live mit der neuen Stand-Zeile
>   „Dezember 2026 … am 01.12.2026 an den amtlichen Quellen geprüft“; der Abschnitt „VELUX und Dachfenster“
>   trägt weiter „Stand: September 2026“ (nicht Teil von #133).
> **Nächstes 48-h-Fenster:** ab **Di 08.12.2026 23:08 MEZ** (48 h nach `published_at` von #133,
> 23:07:37 MEZ) für **#134** (S5c Schema). Danach das Folgepaket Schema (`creator` auf der Förder-Seite,
> `foundingYear` → `foundingDate`).
> **Wiedervorlagen:**
> - **§35c-Paket** nach Verkündung des JStG 2026 im BGBl (Bundesrat voraussichtlich 18.12.2026): neue Werte
>   für ab 2027 begonnene Maßnahmen (3 × 5 %, höchstens 30.000 €). Bis das Paket live ist, zeigt der Rechner
>   ab 01.01.2027 **keinen §35c-Betrag**; der BAFA-Zuschuss bleibt sichtbar.
> - **BEG-EM-Prüffrist 31.03.2027:** rechtzeitig vorher erneut an den Primärquellen prüfen; ohne Verlängerung
>   zeigt der Rechner ab 01.04.2027 keinen BAFA-Betrag (CI warnt nur noch).
> Offen: wie Stand 04.12.2026.
>
> **Stand 08.12.2026 (nach PR #134, S5c Schema):**
> - **#134:** Je ein Seiten-`@graph` auf VELUX-Austausch, VELUX-Rollläden und „Wann lohnt sich“ (vorher 3–4
>   Einzelblöcke je Seite); `creator` des `#primaryimage` in `OrganizationSchema.tsx` als `Organization`
>   (Name, URL) statt Verweis auf den `RoofingContractor`. Netlify `published_at` **23:58:07 MEZ**, also noch am
>   08.12.2026: `lastmod` 2026-12-08 der drei Seiten stimmt, keine Korrektur nötig. IndexNow #105: 3 URLs, HTTP 200.
> - **Live-Stichprobe (08.12.2026, Chromium):** JSON-LD live und Preview `deploy-preview-134` auf allen drei
>   Seiten und `/` identisch. Je Seite ein Seiten-`@graph` (dazu die globalen Blöcke Organisation und Autor), alle
>   `@id` gesetzt, keine doppelten `@id`. `dateModified`: Austausch 2026-08-30, Rollläden 2026-09-01, „Wann
>   lohnt sich“ 2026-12-01 (WebPage und Article). `creator` im `#primaryimage` als `Organization` auf allen
>   vier geprüften Seiten. `#organization` unverändert (Diff betrifft nur `creator`). VELUX-Austausch: `Offer`
>   (1000 EUR, InStock) und `MonetaryAmount` im HowTo (1000 EUR) unverändert.
> - **Rich-Results-Test (Preview, mit Tim, 06.12.2026):** `creator` als `Organization` gültig. Nur optionale
>   Hinweise: `license`/`acquireLicensePage` fehlen; `datePublished`/`dateModified` ohne Uhrzeit und Zeitzone.
>   FAQ-Rich-Results zeigt Google laut Fachpresse seit Mai 2026 nicht mehr; das `FAQPage`-Schema bleibt als
>   Struktur für Crawler und KI-Systeme, ein Rich-Result ist dafür nicht mehr zu erwarten.
> **Nächstes 48-h-Fenster:** ab **Do 10.12.2026 23:59 MEZ** (48 h nach `published_at` von #134,
> 23:58:07 MEZ) für das **Folgepaket Schema** (`creator` auf der Förder-Seite, `foundingYear` →
> `foundingDate`; Prüfpunkt Datumsformat `datePublished`/`dateModified` aus dem Rich-Results-Hinweis).
> **Wiedervorlagen:**
> - **§35c-Paket** nach Verkündung des JStG 2026 im BGBl (Bundesrat voraussichtlich 18.12.2026); bis dahin
>   zeigt der Rechner ab 01.01.2027 keinen §35c-Betrag (siehe Stand 06.12.2026).
> - **BEG-EM-Prüffrist 31.03.2027:** rechtzeitig vorher erneut an den Primärquellen prüfen.
> Offen: wie Stand 04.12.2026.
>
> **Stand 11.12.2026 (nach PR #139, P1 Abmahn-Sofortpaket):**
> - **Grundlage:** Abmahn-Audit vom 09.12.2026 (`ABMAHN-AUDIT-2026-12.md`, mit diesem Doku-PR im Root). #139 setzt
>   **P1-a** (Impressum), **P1-c** (Bewertungen `/kontakt`, Garantie) und **P1-d** (Roto) um: Befunde I-1 bis I-6, S-1,
>   S-2, W-5, W-13, M-1. Impressum in Standardformulierung **ohne Anwaltsprüfung, auf Entscheidung von Tim**.
> - **#139:** Netlify `published_at` **11.12.2026 00:00:16 MEZ** (Merge 10.12.2026 23:59:34 MEZ). Die `lastmod` 2026-12-11
>   der vier Seiten passt damit zum tatsächlichen Livegang, keine Korrektur nötig. IndexNow #107: 4 URLs (`/`,
>   `/dachfenster-bochum`, `/dachreparatur-bochum`, `/kontakt`), HTTP 200. `/impressum` steht nicht in der Sitemap.
> - **Live-Stichprobe (11.12.2026, Chromium):** `/impressum`: kein `ec.europa.eu/consumers/odr`-Link und kein OS-Text,
>   „§ 5 DDG“, kein TMG; „Gesetzliche Berufsbezeichnung: Dachdeckermeister (verliehen in der Bundesrepublik Deutschland) –
>   Tim Rex“; HWK Dortmund mit Anschrift; HwO-Link `gesetze-im-internet.de/hwo/` erreichbar (HTTP 200); „Wir sind weder
>   bereit noch verpflichtet …“; § 18 Abs. 2 MStV vorhanden. `/kontakt`: Zitat „Anke“ wortgleich mit der Startseite,
>   Quelle „Google-Bewertung“, § 5b-Hinweis („Die Bewertungen stammen aus unserem Google-Unternehmensprofil. Wir prüfen
>   sie nicht selbst …“). `/dachreparatur-bochum`: kein „Garantie“ mehr im Seitentext. Volltext aller 30 Sitemap-URLs
>   sowie `llms.txt` und `llms-full.txt`: kein „Roto Fachbetrieb/Spezialist“, kein „TMG“. Roto steht nur noch als
>   Leistung („Wir bauen auch Roto-Dachfenster ein“, „VELUX und Roto Dachfenstern“ auf `/dachsanierung-bochum`).
> - **Offen aus dem Audit:** **P1-b** Preisangaben (W-1, W-2), **P1-e** KI-Bilder (B-1, Tim besorgt Ersatzfotos),
>   P2 und P3 laut Audit §13.
> **Nächstes 48-h-Fenster:** ab **So 13.12.2026 00:00:17 MEZ** (48 h nach `published_at` von #139).
> **Reihenfolge (Tim, 10.12.2026):**
> 1. **P1-b Preiskorrektur** (frühestens im Fenster oben).
> 2. **Folgepaket Schema** (inkl. VELUX-Schreibweise; `creator` Förder-Seite, `foundingYear` → `foundingDate`,
>    Datumsformat).
> 3. **P1-e KI-Bilder**, sobald die Ersatzfotos vorliegen.
> 4. **§35c-Paket** mit Vorrang, sobald das JStG 2026 verkündet ist (Bundesrat voraussichtlich 18.12.2026).
> 5. **Januar 2027:** #137 S5d-1, S5d-2, P2-Punkte des Audits.
> **Wiedervorlagen:**
> - **§35c-Paket** nach Verkündung des JStG 2026 im BGBl; bis dahin zeigt der Rechner ab 01.01.2027 keinen §35c-Betrag.
> - **BEG-EM-Prüffrist 31.03.2027:** rechtzeitig vorher erneut an den Primärquellen prüfen.
>
> **Stand 13.12.2026 (nach PR #140, P1-b Preiskorrektur):**
> - **#140:** Audit **W-1** und **W-2** umgesetzt (Korrektur bestehender Preisangaben, keine neue Preisangabe).
>   VELUX-Austausch „ab 1.323 € inkl. 19 % MwSt.“ statt „ab 1.000 €“ (Text, FAQ, Meta/OG/Twitter, `Offer` 1323 EUR mit
>   `PriceSpecification` `valueAddedTaxIncluded: true`, HowTo `estimatedCost` 1323); `/dachfenster-bochum` FAQ und Teaser
>   1.323 € inkl. MwSt.; Preisrechner-Seite „ab ca. 2.100 € (inkl. 19 % MwSt.)“ statt „ab ca. 1.800 € netto“.
>   Rechenweg aus `client/src/lib/velux`: GGL CK02 THERMO 1.112 € netto / 1.323 € brutto; GGU MK08 ENERGIE
>   1.768 € netto / 2.104 € brutto.
> - **Deploy:** Netlify `6b1e5ce5…`, `commit_ref 3ff538a`, `published_at` **13.12.2026 09:53:28 MEZ** (Merge 09:52:51 MEZ),
>   `state ready`, `plugin_state success`, Prerender-Function vorhanden. **Gate eingehalten: 57 h 53 min** nach #139
>   (`published_at` 11.12.2026 00:00:16 MEZ). `lastmod` 2026-12-13 der drei Seiten passt zum Livegang.
> - **Doku #141** (`3648b1d`, 34 s nach #140 gemergt) erzeugte einen eigenen Production-Deploy `6b1e5d06…`
>   (`published_at` 09:54:12 MEZ, „All files already uploaded“, kein geänderter Build-Inhalt). **Nicht gate-relevant**;
>   das Fenster zählt ab #140.
> - **CI:** Checks #181 und Prerender-Check #49 (sechs Kern-URLs, erster Versuch) auf `3ff538a` grün. Der Checks-Lauf #180 auf `3648b1d` wurde über die Concurrency-Gruppe
>   abgebrochen, weil der später eingereihte Lauf zu `3ff538a` ihn ersetzte (Unterschied der beiden Commits: nur
>   Root-Doku). IndexNow #109 (`3ff538a`): 3 URLs, HTTP 200; IndexNow #108 (`3648b1d`): 0 geänderte `lastmod`, kein Submit.
> - **Live-Stichprobe (13.12.2026, Chromium):** `/velux-dachfenster-austausch-bochum`: „ab 1.323 € inkl. 19 % MwSt.“ in
>   Einleitung, Preiskarte und FAQ, OG und Twitter mit 1.323 €; JSON-LD `price` 1323, `priceCurrency` EUR,
>   `valueAddedTaxIncluded` true, `estimatedCost` 1323, FAQPage-Antwort mit 1.323 €; kein „1.000 €“ in Text oder JSON-LD.
>   `/dachfenster-bochum`: FAQ (auch FAQPage) und Teaser mit 1.323 € inkl. MwSt., kein „1.000 €“. `/velux-preisrechner-bochum`:
>   „ab ca. 2.100 € (inkl. 19 % MwSt.)“ in Text und FAQPage, kein „1.800 €“ und kein „netto“ als Preisangabe (einzige
>   Fundstelle: Erklärtext „VELUX UVP 2026 netto“). Rechner live: GGL CK02 THERMO + EDW 2000 = 562 € Material, Einbau ab
>   550 €, **ab 1.112 € netto, 211 € MwSt., ab 1.323 € brutto**.
> - **Offen aus P1-b (Tim, Januar 2027):** Staffelwerte „ab ca. 1.500 € / 1.800 €“ auf VELUX-Austausch noch ohne
>   MwSt.-Angabe; Spannen Reparatur, Rinne und Rollladen (netto) auf brutto umstellen (Audit F-4).
> **Nächstes 48-h-Fenster:** ab **Di 15.12.2026 09:53:29 MEZ** (48 h nach `published_at` von #140).
> **Reihenfolge:**
> 1. **Folgepaket Schema** inkl. VELUX-Schreibweise (`creator` Förder-Seite, `foundingYear` → `foundingDate`,
>    Datumsformat), frühestens im Fenster oben.
> 2. **P1-e KI-Bilder**, sobald die Ersatzfotos von Tim vorliegen.
> 3. **§35c-Paket** mit Vorrang, sobald das JStG 2026 verkündet ist (Bundesrat voraussichtlich 18.12.2026).
> 4. **Januar 2027:** #137 S5d-1, S5d-2, Staffel-/Spannen-Paket (Rest P1-b), P2-Punkte des Audits.
> **Wiedervorlagen:**
> - **§35c-Paket** nach Verkündung des JStG 2026 im BGBl; bis dahin zeigt der Rechner ab 01.01.2027 keinen §35c-Betrag.
> - **BEG-EM-Prüffrist 31.03.2027:** rechtzeitig vorher erneut an den Primärquellen prüfen.
>
> **Stand 15.12.2026 (nach PR #143, Folgepaket Schema):**
> - **#143:** `creator` im `foerderung#primaryimage` als `Organization` (Name, URL, ohne `@id`) wie in #134;
>   `OrganizationSchema.tsx` `foundingYear` → `foundingDate` (Wert „1984“ unverändert); `dateModified` auf
>   VELUX-Austausch und VELUX-Rollläden im Format `YYYY-MM-DDT00:00:00+02:00` (Werte unverändert, Plan E-D2 aus #137);
>   Markenschreibweise „Velux“ → „VELUX“ auf VELUX-Austausch (37×), VELUX-Rollläden (21×) und `/foerderung` (2×,
>   WebPage-`description` und `og:description`). Dateinamen, URLs, Bildpfade und Code-Bezeichner unverändert.
>   `lastmod` 2026-12-15 nur für die beiden VELUX-Seiten (geänderter sichtbarer Text); `/foerderung` ohne neues
>   `lastmod` (nur Schema/OG; von Tim ohne diese Ergänzung gemergt).
> - **Deploy:** Netlify `6b210886…`, `commit_ref 5658f4e`, `published_at` **15.12.2026 10:32:43 MEZ** (Merge 10:29:40 MEZ),
>   `state ready`, `plugin_state success`, Prerender-Function vorhanden. **Gate eingehalten: 48 h 36 min** nach #140
>   (`published_at` 13.12.2026 09:53:28 MEZ). `lastmod` 2026-12-15 passt zum Livegang.
> - **Doku #142** (`dcf477c`) erzeugte am 13.12.2026 einen eigenen Production-Deploy `6b1e5f8b…` (`published_at`
>   10:04:42 MEZ, „All files already uploaded“, kein geänderter Build-Inhalt). **Nicht gate-relevant.**
> - **CI:** Checks #186 und Prerender-Check #50 auf `5658f4e` grün im ersten Versuch. IndexNow #111: 2 URLs
>   (`/velux-dachfenster-austausch-bochum`, `/velux-dachfenster-rolllaeden-bochum`), HTTP 200.
> - **Live-Stichprobe (15.12.2026, Chromium; `/`, beide VELUX-Seiten, `/foerderung`, `/kontakt`, `/dachfenster-bochum`):**
>   JSON-LD und sichtbarer Text live identisch mit der Preview `deploy-preview-143`; keine doppelten `@id`.
>   `/foerderung`: `creator` = `{"@type":"Organization","name":"Rex Bedachungs GmbH","url":"https://www.rex-bedachung.de"}`.
>   `#organization`: `foundingDate` 1984, kein `foundingYear`. `dateModified` Austausch `2026-08-30T00:00:00+02:00`,
>   Rollläden `2026-09-01T00:00:00+02:00`. Auf beiden VELUX-Seiten kein „Velux“ mehr im Seitentext.
> - **Offen „Velux“ → „VELUX“ (Januar 2027, mit #137 bzw. S5d):** `DachfensterBochum.tsx` (5 sichtbare Stellen, Datei
>   ist in #137), `References.tsx` (Referenztitel), `FAQ.tsx` (Kategoriename), `client/public/llms.txt` (4 Stellen).
>   #137 hat keine Dateiüberschneidung mit #143 und ist weiter konfliktfrei.
> **Nächstes 48-h-Fenster:** ab **Do 17.12.2026 10:32:44 MEZ** (48 h nach `published_at` von #143).
> **Reihenfolge:**
> 1. **P1-e KI-Bilder**, sobald die Ersatzfotos von Tim vorliegen.
> 2. **§35c-Paket** mit Vorrang, sobald das JStG 2026 verkündet ist (Bundesrat voraussichtlich 18.12.2026).
> 3. **Januar 2027:** #137 S5d-1, S5d-2, Staffel-/Spannen-Paket (Rest P1-b), VELUX-Schreibweise (Restliste oben),
>    P2-Punkte des Audits.
> **Wiedervorlagen:**
> - **§35c-Paket** nach Verkündung des JStG 2026 im BGBl; bis dahin zeigt der Rechner ab 01.01.2027 keinen §35c-Betrag.
> - **BEG-EM-Prüffrist 31.03.2027:** rechtzeitig vorher erneut an den Primärquellen prüfen.
>
> **Stand 17.12.2026 (nach PR #145, P2-c Preisspannen brutto und Rest P1-b):**
> - **#145:** Netto gemeinte Richtwerte (Entscheidung Tim, 10.12.2026) mit 19 % MwSt. auf brutto umgerechnet und
>   gekennzeichnet: Dachreparatur Rinne partiell 180–360 €, Flachdach Einzelstelle 240–600 €; Bauklempnerei (Liste,
>   FAQ, FAQPage) und Dachrinne Alu 35–70 €/m, Zink 60–105 €/m, Fallrohr 50–85 €/m; Dachfenster-Karte Rollladen
>   „SSL Solar inkl. Montage von innen ab ca. 890 € (inkl. 19 % MwSt.)“ (Rechner CK02: 627 € + 120 € Montage = 747 € netto).
>   Rest P1-b (Entscheidung Tim, 15.12.2026): Staffel „ab ca. 1.500 € / 1.800 €“ gestrichen (FAQ und FAQPage
>   `/dachfenster-bochum`, zwei Preiskarten VELUX-Austausch jetzt „Preis nach Aufmaß“). Keine neue Preisangabe.
> - **Commit-Titel veraltet:** Der Squash-Titel `b808ac9` nennt noch „geplant 19.12.2026, frühestens 48 h nach Livegang
>   der Dachanimation“. Tatsächlich ging #145 **vor** der Dachanimation (#150) am 17.12.2026 live. Maßgeblich ist dieses Log.
> - **Deploy:** Netlify `6b24597c…`, `commit_ref b808ac9`, `published_at` **17.12.2026 22:53:08 MEZ** (Merge 22:51:55 MEZ),
>   `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 800/0. **Gate eingehalten: 60 h 20 min**
>   nach #143 (`published_at` 15.12.2026 10:32:43 MEZ). #144 (Doku) und #149 (Tooling, Smoke-Tests) sind nicht gate-relevant.
> - **CI:** Checks #202 und Prerender-Check #52 auf `b808ac9` grün im ersten Versuch. IndexNow #114: 5 URLs
>   (`lastmod` geändert seit `399fefc`), HTTP 200.
> - **Live-Stichprobe (17.12.2026, Chromium):** alle fünf Seiten mit den Bruttowerten und „inkl. 19 % MwSt.“ im Text;
>   Bauklempnerei auch in FAQ und FAQPage; `/dachfenster-bochum` FAQ und FAQPage nur noch „ab 1.323 € inkl. 19 % MwSt.“;
>   VELUX-Austausch beide Karten „Preis nach Aufmaß“; Rollladen-Karte 890 €. Kein „1.500“/„1.800“ in Text oder JSON-LD,
>   kein „netto“ als Preisangabe. Prerender (Googlebot-UA) liefert die neuen Werte aus.
> - **Befund `lastmod` in der Zukunft:** `sitemap.xml` trägt für `/dachfenster-bochum`, `/dachreparatur-bochum`,
>   `/bauklempnerei-bochum`, `/velux-dachfenster-austausch-bochum` und `/dachrinne-bochum` **2026-12-19** (Folge des
>   Nachtrags „Sitemap … auf den 19.12.2026 verschieben“), live ist der Stand seit 17.12.2026. Bewertung: IndexNow überträgt
>   nur URLs, kein Datum; die fünf URLs wurden zum richtigen Zeitpunkt gemeldet. Google nutzt `lastmod` nur, solange es
>   nachweislich stimmt; ein Datum in der Zukunft untergräbt dieses Vertrauen in die Sitemap. Ab 19.12. liegt es nicht mehr
>   in der Zukunft, bleibt aber zwei Tage zu spät. Folge: gering, kein Notfall, kein eigener Deploy (vgl. S5b, #126).
> - **Pflichtpunkt für das nächste Produktionspaket, das `sitemap.xml` ohnehin ändert:** die fünf `lastmod` oben auf
>   **2026-12-17** (tatsächliches Livedatum) setzen, sofern die Seite im selben Paket nicht erneut geändert wird (dann dessen
>   Livedatum). Die Korrektur löst einen IndexNow-Submit dieser URLs aus; das ist unschädlich.
> **Nächstes 48-h-Fenster:** ab **Sa 19.12.2026 22:53:09 MEZ** (48 h nach `published_at` von #145).
> **Plan (Termine bei Tim, jeweils mit eigenem Gate ab tatsächlichem `published_at`):**
> 1. **So 20.12.2026 09:15:** #147 §35c-Texte, falls das JStG 2026 im BGBl verkündet ist; sonst #148 Datenschutz.
> 2. **Di 22.12.2026:** das jeweils andere Paket (#148 bzw. #147).
> 3. **Do 24.12.2026:** #146 §35c-Logik.
> 4. **Sa 26.12.2026:** #150 Dachanimation (nach §35c).
> 5. **Mo 28.12.2026:** Reserve. **Mi 30.12.2026:** letztes Fenster 2026.
> **Wiedervorlagen:**
> - **`lastmod`-Korrektur** der fünf #145-URLs auf 2026-12-17 im nächsten Paket mit `sitemap.xml` (siehe oben).
> - **§35c-Paket** (#147, #146) nach Verkündung des JStG 2026 im BGBl; bis dahin zeigt der Rechner ab 01.01.2027 keinen
>   §35c-Betrag.
> - **BEG-EM-Prüffrist 31.03.2027:** rechtzeitig vorher erneut an den Primärquellen prüfen.
> - **P1-e KI-Bilder**, sobald die Ersatzfotos von Tim vorliegen.
> - **Januar 2027:** #137 S5d-1, S5d-2, VELUX-Schreibweise (Restliste Stand 15.12.2026), übrige P2-Punkte des Audits.
>
> **Stand 20.12.2026 (nach PR #148, P2-a/b Datenschutz):**
> - **#148:** `Datenschutz.tsx` mit eigenem Abschnitt Widerspruchsrecht (Art. 21 Abs. 4 DSGVO), Speicherdauer der
>   Netlify-Zugriffsprotokolle laut Netlify-DPA (30 Tage, Archiv bis 13 Monate), Abschnitten „Kontakt per E-Mail, Telefon
>   und WhatsApp“ (WhatsApp Business, WhatsApp Ireland Limited) und „Bewerbungen“, WebMCP-Satz, Widerruf nach Art. 7
>   Abs. 3, LDI NRW mit Anschrift, „Stand: Dezember 2026“. `ContactForm.tsx`: Datenschutzhinweis mit Link auf
>   `/datenschutz` am Absende-Button. `sitemap.xml`: `lastmod` `/kontakt` 2026-12-20; Pflichtpunkt aus #145 erledigt für
>   `/dachreparatur-bochum`, `/bauklempnerei-bochum`, `/velux-dachfenster-austausch-bochum`, `/dachrinne-bochum`
>   (2026-12-19 → 2026-12-17). Stufe A, 3 Dateien. Audit D-1 bis D-7, F-1a.
> - **Deploy:** Merge durch Tim 20.12.2026 **14:12:56 MEZ** (Squash `ff1a09b`). Netlify `6b27d459…`, `commit_ref ff1a09b`,
>   `context production`, `published_at` **20.12.2026 14:13:32 MEZ** (13:13:32.636 UTC), `state ready`, `plugin_state
>   success`, Prerender-Function vorhanden, Secret-Scan 802/0, 66 neue Dateien, 31 Redirect-Regeln.
>   **Gate eingehalten: 63 h 20 min** nach #145 (`published_at` 17.12.2026 22:53:08 MEZ). #151 (Doku) nicht gate-relevant.
> - **CI auf `ff1a09b`:** Checks #209 grün, Prerender-Check #53 grün, IndexNow submit #116 grün (jeweils erster Versuch).
>   IndexNow: `--changed-since 82ede03`, 5 URLs mit geändertem `lastmod`, HTTP 200 – laut Sitemap-Diff `/kontakt`,
>   `/dachreparatur-bochum`, `/bauklempnerei-bochum`, `/velux-dachfenster-austausch-bochum`, `/dachrinne-bochum`.
>   `/datenschutz` steht nicht in der Sitemap und wird daher nicht gemeldet (wie bisher).
> - **Live-Stichprobe (20.12.2026 ca. 14:14 MEZ, Chromium, kein Formular abgesendet):** `/datenschutz` enthält Art.-21-Abschnitt,
>   „Bewerbungen“, WhatsApp Business/WhatsApp Ireland Limited, Netlify-Protokollspeicherdauer, LDI NRW mit Anschrift,
>   Art. 7 Abs. 3, WebMCP-Satz, „Stand: Dezember 2026“; Prerender (Googlebot-UA) liefert dieselben Abschnitte aus.
>   `/kontakt`: Hinweis „Ihre Angaben verwenden wir zur Bearbeitung Ihrer Anfrage … Datenschutzhinweise“ unter „Nachricht
>   senden“, Link auf `/datenschutz`. `/sitemap.xml`: `/kontakt` 2026-12-20; die vier korrigierten URLs 2026-12-17.
> - **Offen:** `/dachfenster-bochum` trägt weiterhin `lastmod` **2026-12-19** (live seit 17.12.); Korrektur mit #147
>   (§35c-Texte ändern die Seite; dann dessen Livedatum, sonst 2026-12-17).
> **Nächstes 48-h-Fenster:** ab **Di 22.12.2026 14:13:33 MEZ** (48 h nach `published_at` von #148).
> **Plan (Termine bei Tim, jeweils mit eigenem Gate ab tatsächlichem `published_at`):** #147 §35c-Texte frühestens
> Di 22.12.2026 ab 14:13:33 MEZ, sofern das JStG 2026 im BGBl verkündet ist; danach #146 §35c-Logik, #150 Dachanimation,
> jeweils ≥ 48 h nach dem tatsächlichen `published_at` des Vorgängers. Die Termine aus dem Plan vom 17.12. gelten nur
> noch als Richtung, da das Fenster jetzt erst nachmittags öffnet.
>
> **Stand 22.12.2026 (nach PR #150, Startseite 3D-Dachanimation):**
> - **#150:** Interaktiver Dachaufbau auf der Startseite (`Dachreise.tsx`, `dachreise.css`, `player.ts`, `Home.tsx`),
>   Scroll-Medien adaptiv je Gerät (`mini`/`telefon`/`breit`/`uhd`.mp4, Standbilder WebP), Bauder-Detailfenster,
>   sichtbarer Hinweis „KI-gestützte 3D-Visualisierung“ im Film und im Detailfenster (KI-VO Art. 50).
>   Medien als `media/dachreise.tar`, beim Build über `vite.config.ts` nach `dist/public/dach/` entpackt;
>   `client/public/dach/uhd.mp4` direkt. `sitemap.xml`: `/` 2026-12-22. Stufe B, 8 Dateien.
>   Reihenfolge abweichend vom Plan vom 20.12.: #150 vor dem §35c-Paket (#147, #146).
> - **Deploy:** Merge durch Tim 22.12.2026 **15:06:21 MEZ** (Squash `437b32c`). Netlify `6b2a83df…`, `commit_ref 437b32c`,
>   `context production`, `published_at` **22.12.2026 15:07:17 MEZ** (14:07:17.078 UTC), `state ready`, `plugin_state
>   success`, `deploy_time` 51 s, Prerender- und MCP-Function vorhanden, Secret-Scan 809/0, 66 neue Dateien
>   (1 Seite, 65 Assets), 31 Redirect-Regeln. **Gate eingehalten: 48 h 53 min** nach #148 (`published_at` 20.12.2026
>   14:13:32 MEZ). #152 (Doku) nicht gate-relevant.
> - **Größe `dist/public`** (lokaler `vite build`, Netlify-API nennt keine Gesamtgröße): vorher (`cb1f38e`) 32,5 MB /
>   164 Dateien, nachher (`437b32c`) **84,9 MB / 232 Dateien** (+52,4 MB, +68). Medien: `uhd.mp4` 26,8 MB (vorher 63,7 MB),
>   `breit.mp4` 9,8 MB, `telefon.mp4` 6,0 MB, `mini.mp4` 3,5 MB.
> - **CI auf `437b32c`:** Checks #215, Prerender-Check #54, IndexNow submit #118 grün (jeweils erster Versuch).
>   IndexNow: 1 URL, HTTP 200 – laut Sitemap-Diff `/`.
> - **Live-Stichprobe (22.12.2026 ab ca. 15:08 MEZ, Chromium/Playwright, kein Formular abgesendet):** Desktop 1440,
>   Desktop 1920 @2x, iPhone 13 hoch und quer, Pixel 7.
>   - Auf allen fünf Profilen keine Konsolenfehler, keine HTTP-Fehler. LCP ist überall das Hero-Bild
>     `dachdecker-bochum-steildach-hero.webp` (Lab-Werte ohne Drosselung 388–932 ms); in den ersten 2,5 s nach `load`
>     ohne Scrollen keine Anfrage an `/dach/`.
>   - Medienwahl: 1920 @2x → `uhd.mp4` + `aufbau-3840.webp`; Desktop 1440 @1x, iPhone 13 und Pixel 7 → `telefon.mp4` +
>     `aufbau-1680.webp`; jeweils `detail.webp`. Animation läuft beim Scrollen (9–10 verschiedene Canvas-Bilder in
>     11 Scrollschritten). Hinweis „KI-gestützte 3D-Visualisierung“ in allen Schritten sichtbar, mobil nur im letzten
>     Schritt (Abspann) ausgeblendet. Bauder-Detailfenster öffnet auf allen Profilen, KI-Hinweis darin sichtbar.
>   - iPhone 13 quer: Bühne endet bei 268 px, Anrufleiste beginnt bei 269 px – nichts verdeckt (hoch 588/591, Pixel 7
>     763/766).
>   - `/dach/mini|telefon|breit|uhd.mp4`: HTTP 200 mit `content-length` exakt 3.515.215 / 5.964.144 / 9.849.964 /
>     26.804.844 B (= Byte-Tabelle im Player), `accept-ranges: bytes`, Range-Anfrage HTTP 206.
>   - Prerender (Googlebot-UA): `x-prerendered: true`, Zeitstempel nach dem Deploy; Title „Dachdecker Bochum – Rex
>     Bedachungs GmbH“, H1 „Dachdecker Bochum – Ihr Partner rund ums Dach“, 2 JSON-LD-Blöcke, KI-Hinweis im HTML.
>   - `/sitemap.xml`: `/` 2026-12-22. `/kontakt` und `/dachfenster-bochum` unverändert erreichbar (HTTP 200,
>     Prerender mit Title/H1).
> - **Offen:** `/dachfenster-bochum` trägt weiterhin `lastmod` **2026-12-19** (live seit 17.12.); Korrektur mit #147.
> - **Folgepunkte Januar 2027 (Dachanimation):**
>   1. Verhalten bei Netzwechsel und langsamem Netz (Medienprofil) nachschärfen.
>   2. AV1-Varianten der Scroll-Videos prüfen (H.264 bleibt Rückfall).
>   3. Bildgenerator-Stern im Titelbild und in den Frames, zusammen mit dem Paket P1-e KI-Bilder.
>   4. Einzelbild-Rückfall lädt beim Zurückscrollen erneut nach.
> **Nächstes 48-h-Fenster:** ab **Do 24.12.2026 15:07:18 MEZ** (48 h nach `published_at` von #150; Heiligabend,
> Termin mit Tim abstimmen).
> **Plan:** #147 §35c-Texte, sofern das JStG 2026 im BGBl verkündet ist (mit `lastmod`-Korrektur `/dachfenster-bochum`);
> danach #146 §35c-Logik, jeweils ≥ 48 h nach dem tatsächlichen `published_at` des Vorgängers.
>
> **Stand 24.12.2026 (nach PR #147, §35c-Texte JStG 2026):**
> - **#147:** §35c-Texte nach dem verkündeten Wortlaut (JStG 2026, BGBl. 2026 I Nr. 408 vom 22.12.2026, geprüft am
>   23.12.2026): Maßnahmenbeginn ab 01.01.2027 15 % über drei Jahre (je 5 %, höchstens je 10.000 €, also bis 30.000 € je
>   Objekt, Bemessung bis 200.000 €), keine Ermäßigung bei Vorzustand gemäß Mindestanforderungen; bisherige Fassung (20 %,
>   7/7/6 %, 40.000 €) nur mit Bezug auf vor 2027 begonnene Maßnahmen, Übergangsfälle an den Steuerberater. Dateien:
>   `Foerderung.tsx`, `DachsanierungBochum.tsx`, `DachfensterBochum.tsx` (FAQ), `VeluxPreisrechnerBochum.tsx` (FAQ +
>   Fließtext), `llms.txt`, `llms-full.txt` (Stand-Zeile), `scripts/foerder-check.mjs` (Regel `35c-altwerte`),
>   `sitemap.xml` (vier `lastmod` 2026-12-24). Stufe B, 8 Dateien. Rechenlogik unverändert (folgt mit #146).
> - **Deploy:** Merge durch Tim 24.12.2026 **17:28:48 MEZ** (Squash `336bc18`). Netlify `6b2d4842…`, `commit_ref 336bc18`,
>   `context production`, `published_at` **24.12.2026 17:29:31 MEZ** (16:29:31.392 UTC), `state ready`, `plugin_state
>   success`, `deploy_time` 39 s, Prerender- und MCP-Function vorhanden, Secret-Scan 811/0, 66 neue Dateien
>   (1 Seite, 65 Assets), 31 Redirect-Regeln. **Gate eingehalten: 50 h 22 min** nach #150 (`published_at` 22.12.2026
>   15:07:17 MEZ). #153 (Doku) nicht gate-relevant.
> - **CI auf `336bc18`:** Checks #225, Prerender-Check #55 (erster Versuch), IndexNow submit #120 grün.
>   IndexNow: 4 URLs, HTTP 200 – laut Sitemap-Diff `/dachfenster-bochum`, `/foerderung`, `/dachsanierung-bochum`,
>   `/velux-preisrechner-bochum`.
> - **Live-Stichprobe (24.12.2026 ab ca. 17:31 MEZ, nur lesend, kein Formular, kein Rechner-PDF):**
>   - Vier Seiten im Browser (Chromium, Desktop 1440) ohne Konsolenfehler; Texte wie im Repo: „ab 2027“ auf allen vier,
>     „je 5 %“ auf `/foerderung`, `/dachsanierung-bochum`, `/velux-preisrechner-bochum`; „200.000 €“ und „7 %/7 %/6 %“
>     auf `/dachsanierung-bochum`; Steuerberater-Hinweis auf `/foerderung` (2×) und `/dachsanierung-bochum`
>     (auf `/dachfenster-bochum` und `/velux-preisrechner-bochum` laut Quelltext nicht vorgesehen); „Uw ≤ 1,0“ auf allen vier.
>     „je 10.000 €“ steht nur in `llms.txt`/`llms-full.txt`, nicht auf den Seiten.
>   - Prerender (Googlebot-UA): alle vier `x-prerendered: true`, `x-prerender-timestamp` nach dem Deploy
>     (16:29:42–16:31:14 UTC), Inhalte wie im Browser.
>   - `llms.txt` und `llms-full.txt`: Stand-Zeile mit „BGBl. 2026 I Nr. 408 vom 22.12.2026, am 23.12.2026 am verkündeten
>     Wortlaut geprüft“ und neue §35c-Zeile.
>   - `/sitemap.xml`: die vier Seiten `lastmod` 2026-12-24, jüngstes Datum insgesamt 2026-12-24, kein `lastmod` in der Zukunft.
>   - Startseite (Dachanimation): Desktop 1440 und iPhone 13 ohne Konsolen- und HTTP-Fehler, Canvas vorhanden,
>     KI-Hinweis sichtbar.
> - ✅ **Erledigt:** `lastmod` `/dachfenster-bochum` (seit 17.12. auf 2026-12-19) mit #147 auf 2026-12-24 korrigiert.
> - **⚠ #146 §35c-Logik muss vor dem 01.01.2027 live sein.** Auf `main` steht `tax35c.validThrough` 2026-12-31; ab dem
>   01.01.2027 zeigt der Rechner sonst keinen §35c-Betrag. Vor dem Merge: Branch auf `main` (mit `336bc18`) neu aufsetzen,
>   damit der PR-Diff nur die 5 eigenen Dateien zeigt (Baumvergleich zu `main` heute: 5 Dateien; die GitHub-Liste zeigt
>   wegen des Squash von #147 noch 12), und `lastmod` `/velux-preisrechner-bochum` auf den tatsächlichen Merge-Tag setzen
>   (auf dem Branch derzeit 2026-12-30).
> **Nächstes 48-h-Fenster:** ab **Sa 26.12.2026 17:29:32 MEZ** (48 h nach `published_at` von #147). Für #146 bleibt damit
> das Fenster 26.12. 17:29:32 MEZ bis spätestens 31.12.2026; Termin mit Tim abstimmen.
>
> **Stand 26.12.2026 (nach PR #146, §35c-Logik ab 01.01.2027):**
> - **#146:** neues Regelwerk `estg-35c-2027` zentral in `client/src/lib/velux/funding.ts` (JStG 2026, BGBl. 2026 I Nr. 408):
>   `effectiveFrom` 2027-01-01, `validThrough` 2027-03-31, `lastReviewedAt` 2026-12-23; `TAX35C` 3 × 5 %, je höchstens
>   10.000 €, Basis bis 200.000 € (höchstens 30.000 €). Vor dem 01.01.2027 kein §35c-Betrag, nur Steuerberater-Hinweis
>   (Entscheidungen Tim 17.12.2026, Nr. 1 und 5). Dateien: `funding.ts`, `scripts/velux-reference-date.ts`,
>   `scripts/velux-estimate-check.ts`, `scripts/mcp-check.ts`, `client/public/sitemap.xml` (`lastmod`
>   `/velux-preisrechner-bochum` 2026-12-26). Stufe C, 5 Dateien.
> - **Deploy:** Merge durch Tim 26.12.2026 **18:15:29 MEZ** (Squash `6dce919`). Netlify `6b2ff633…`, `commit_ref 6dce919`,
>   `context production`, `published_at` **26.12.2026 18:16:20 MEZ** (17:16:20.194 UTC), `state ready`, `plugin_state
>   success`, `deploy_time` 46 s, Prerender- und MCP-Function vorhanden, Secret-Scan 813/0, 66 neue Dateien
>   (1 Seite, 65 Assets), 31 Redirect-Regeln. **Gate eingehalten: 48 h 46 min** nach #147 (`published_at` 24.12.2026
>   17:29:31 MEZ). #156 (Doku) nicht gate-relevant.
> - **CI auf `6dce919`:** Checks #230, Prerender-Check #56 (erster Versuch), IndexNow submit #122 grün.
>   IndexNow: 1 URL, HTTP 200 – laut Sitemap-Diff (einzige geänderte Zeile) `/velux-preisrechner-bochum`.
> - **Live-Stichprobe (26.12.2026 ab ca. 18:20 MEZ, nur lesend, kein Formular, kein Rechner-PDF; Nicht-GET im Browser
>   abgebrochen):**
>   - `/velux-preisrechner-bochum` (Chromium, Desktop 1440) ohne Konsolen- und HTTP-Fehler. Fall 1× GGU MK08 ENERGIE,
>     Gebäude älter als 10 Jahre, Fenstertausch, Selbstnutzung, kein iSFP: Basis 2.104 € brutto, BEG **bis zu 316 €**.
>     §35c **heute ohne Betrag**, Hinweis „Für früher begonnene Maßnahmen, auch bei Abschluss ab 2027, bitte mit Ihrem
>     Steuerberater klären, welche Fassung gilt.“ Wie in der PR-Beschreibung.
>   - **Stichtagstest** (Browser-Uhr per Init-Script auf 01.01.2027 12:00 UTC, nur im Testbrowser): §35c **bis zu 316 €**,
>     „Jahr 1 (5 %) / Jahr 2 (5 %) / Jahr 3 (5 %)“ **105 / 105 / 105 €**, Annahmen mit „Beginn ab 2027 (früher:
>     Steuerberater)“, „Altfenster über Uw 1,0 (sonst kein §35c)“, „Höchstbetrag 30.000 € je Objekt“. BEG unverändert 316 €.
>   - WebMCP: `webmcp-smoke.mjs` mit `SHIM=1` gegen die Live-URL (Uhr 01.01.2027, kein nativer Browser-Nachweis) –
>     „Alle Prüfungen bestanden“: Goldwert 2.104 € / BEG 316 € / §35c 316 €, vier Tools nur auf der Rechner-Route,
>     kein Netzwerkverkehr durch Tools, Absendeversuch abgebrochen. Antwortgröße `calculate` (1 Position) 4.161 Zeichen.
>   - Prerender (Googlebot-UA): `x-prerendered: true`, `x-prerender-timestamp` 17:18:20 UTC (nach dem Deploy), Texte
>     „ab 2027“ und „je 5 %“ enthalten.
>   - `/sitemap.xml`: `/velux-preisrechner-bochum` `lastmod` 2026-12-26, jüngstes Datum insgesamt 2026-12-26, kein
>     `lastmod` in der Zukunft.
> - ✅ **§35c-Pakete vollständig live:** Texte (#147) und Logik (#146). Ab 01.01.2027 rechnet der Rechner §35c automatisch
>   nach der neuen Fassung; bis dahin bleibt die in Entscheidung 5 akzeptierte Lücke (kein §35c-Betrag, BEG unverändert).
> - **⚠ Ab 01.01.2027 ist jeder Build ein Produktionsdeploy:** `__BUILD_DATE__` wechselt mit dem ersten Januar-Build von
>   „Dezember 2026“ auf „Januar 2027“ (rund 66 Dateien, wie #85/#113), auch bei einem reinen Doku-Merge. Diese Doku-PR
>   ist der letzte nötige Merge im Dezember; danach im Dezember keine weiteren Doku-Merges. Der erste Januar-Merge
>   zählt für das 48-h-Gate.
> - ✅ **Erledigt (mit dieser Doku-PR):** Befund 9.3 in `FOERDER-WIEDERVORLAGE-2026-12.md` korrigiert (S7 und P-35c: Basis
>   rechnerisch 200.000 € statt 150.000 €, Fundstelle BGBl. 2026 I Nr. 408, Status „verkündet 22.12.2026, in Kraft 01.01.2027“).
> - **Offen:** Prüffrist §35c/BEG `validThrough` 2027-03-31 rechtzeitig vor Ablauf mit Quellenprüfung erneuern.
> - **Januar-Backlog 2027** (jeweils eigener Deploy, eigenes Gate, Termin bei Tim):
>   1. #137 S5d-1, danach S5d-2.
>   2. „Velux“ → „VELUX“ (Restliste Stand 15.12.2026).
>   3. Soft-404-Überprüfung `/dachreparatur-bochum`.
>   4. WebMCP-Antwortlänge (3 Positionen 4.943 von höchstens 5.000 Zeichen; Spielraum schaffen).
>   5. P2-/P3-Punkte aus `ABMAHN-AUDIT-2026-12.md`.
>   6. P1-e KI-Bilder, sobald die Ersatzfotos von Tim vorliegen.
>   7. Folgepunkte Dachanimation (Netzwechsel/Medienprofil, AV1, Bildgenerator-Stern mit P1-e, Einzelbild-Rückfall).
> **Nächstes 48-h-Fenster:** ab **Mo 28.12.2026 18:16:21 MEZ** (48 h nach `published_at` von #146). Inhaltlich ist im
> Dezember kein Deploy mehr vorgesehen; erstes Januar-Paket frühestens ab 01.01.2027, Termin mit Tim abstimmen.
>
> **Stand 29.12.2026 (nach PR #154, Dachfenster-Seite Scroll-Animation Einbau):**
> - **#154:** Scroll-Animation „Einbau“ im Header von `/dachfenster-bochum` (Fenster schließt sich, sieben beschriftete
>   Schichten: Eindeckung, Flügel, Rahmen, Eindeckrahmen, BDX 2000, BGX, Dachlattung), eigener Player und Medienordner
>   `/dach/fenster/` (Quer: `mini`/`telefon`/`breit`, Hochformat: `hoch`/`hochmini`), KI-Hinweis „KI-gestützte
>   3D-Visualisierung“. Dateien: `Fensterreise.tsx`, `fensterreise.css`, `fensterreise/player.ts`, `dachreise/player.ts`,
>   `DachfensterBochum.tsx`, `media/dachfenster.tar`, `vite.config.ts`, `client/public/sitemap.xml` (`lastmod`
>   `/dachfenster-bochum` 2026-12-29). Stufe B, 8 Dateien. In der Vorbereitung behoben: Prerender-Fehler durch die
>   seiteneigene CSS-Datei (Styles jetzt per `?inline` im Chunk), Anrufleiste im Handy-Querformat, Liste auf schmalen Handys.
> - **Deploy:** Merge durch Tim 29.12.2026 **11:20:11 MEZ** (Squash `952acca`). Netlify `6b33895d…`, `commit_ref 952acca`,
>   `context production`, `published_at` **29.12.2026 11:21:02 MEZ** (10:21:02.927 UTC), `state ready`, `plugin_state
>   success`, Deploy-Zeit 45 s, Secret-Scan 819/0, „66 new files uploaded“, 31 Redirect-Regeln, Prerender-Function vorhanden.
>   **Gate eingehalten: 65 h 4 min** nach `published_at` von #146 (26.12.2026 18:16:20 MEZ).
> - **CI auf `952acca`:** Checks #238 grün, Prerender-Check #57 grün, IndexNow #124 grün: 1 URL, HTTP 200 (einzige
>   `lastmod`-Änderung im Diff: `/dachfenster-bochum`).
> - **Live-Stichprobe 29.12.2026 ab 10:22 UTC** (Playwright/Chromium, nur Ansicht, kein Formular, keine Anfrage), `/dachfenster-bochum`:
>
>   | Gerät | LCP (Hero-Foto) | Medien vor Scroll | Stream | MB gesamt | Fehler |
>   |---|---|---|---|---|---|
>   | iPhone SE | 1,5 s | 0 | `hoch` | 3,8 | 0 |
>   | iPhone 13 hoch | 1,3 s | 0 | `hoch` | 3,8 | 0 |
>   | iPhone 13 quer | 1,3 s | 0 | `telefon` | 3,9 | 0 |
>   | Pixel 7 hoch | 1,3 s | 0 | `hoch` | 3,9 | 0 |
>   | Pixel 7 quer | 0,7 s | 0 | `breit` | 6,7 | 0 |
>   | Desktop 1440 | 1,4 s | 0 | `telefon` | 4,1 | 0 |
>   | Desktop 1920 @2x | 0,9 s | 0 | `breit` | 6,7 | 0 |
>
>   Auf allen Geräten: keine Konsolen- und HTTP-Fehler, LCP-Element `velux-dachfenster-einbau-bochum-fachbetrieb.webp`,
>   Animation läuft bis `rd-ended` (12–21 verschiedene Bilder beim Scrollen), KI-Hinweis sichtbar, alle 7 Listenpunkte
>   sichtbar, Anrufleiste (73 px, nur unter `md`) verdeckt im angehefteten Zustand nichts, erneutes Scrollen lädt keine
>   Medien nach. §35c-Texte und Link `/velux-preisrechner-bochum` vorhanden. Prerender (Googlebot-UA): `x-prerendered: true`,
>   `x-prerender-timestamp` 10:22:22 UTC (nach dem Deploy), Title „Dachfenster Bochum – Einbau & Austausch“, 1 H1,
>   3 JSON-LD-Blöcke (`WebPage`, `BreadcrumbList`, `Service`, `Article`, `FAQPage`; Organisation; Personen).
>   Startseite gegengeprüft (iPhone 13 hoch, Desktop 1440): 0 Medien vor Scroll, Animation läuft, keine Fehler, 6,6 bzw. 7,0 MB.
>   `/sitemap.xml`: `/dachfenster-bochum` `lastmod` 2026-12-29, jüngstes Datum insgesamt 2026-12-29, nichts in der Zukunft.
>   Nicht geprüft: Größe von `dist/public` auf Netlify (erwartet laut Vorbereitung rund 104,3 MB / 355 Dateien).
> - **Befund Rollladen-Route:** Die echte Route laut `App.tsx` ist `/velux-dachfenster-rolllaeden-bochum`. Prerender mit
>   Googlebot-UA zweimal gemessen: `x-prerendered: true`, 3 JSON-LD-Blöcke, 1 H1, Title „VELUX Rollladen nachrüsten – ohne
>   Gerüst | Bochum“. Die frühere Messung „0 JSON-LD“ passt zu `/velux-rolladen-bochum`: Diese URL gibt es nicht, sie liefert
>   HTTP 200 mit „Seite nicht gefunden“ und 0 JSON-LD (Soft-404, siehe Januar-Backlog). Kein Handlungsbedarf an der Seite selbst.
> - **Hinweise für #155 (Rollladen-Scroll-Animation):** Der Branch steht noch auf einem alten #154-Stand (Diff gegen `main`
>   zeigt 12 Dateien). Vor dem Merge: `main` einholen, CSS-Importe in `Rollladenreise.tsx` (und ggf. `Fensterreise.tsx`)
>   auf `?inline` umstellen wie in #154, danach Prerender mit Googlebot-UA auf `/velux-dachfenster-rolllaeden-bochum`
>   prüfen (`x-prerendered`, Title, 1 H1, JSON-LD). **Merge frühestens im Januar 2027**, eigenes Gate, Termin bei Tim.
> - **⚠ Diese Doku-PR muss bis 31.12.2026 gemergt sein.** Ab 01.01.2027 ändert jeder Build `__BUILD_DATE__` und zählt
>   als Produktionsdeploy (siehe Abschnitt 4). Danach im Dezember keine weiteren Merges.
> - **Januar-Backlog 2027** (ersetzt die Liste vom 26.12.; jeweils eigener Deploy, eigenes Gate, Termin bei Tim):
>   - **J1:** P2-d Werbeaussagen und „Versicherungsabwicklung“ aus `ABMAHN-AUDIT-2026-12.md`, einschließlich Dachwartung
>     und Lebensdauerangabe Dachrinne; Widerspruch „verbindliche“ / „unverbindliche Kostenschätzung“
>     (`VeluxPreisrechnerBochum.tsx:320`); „Autorisierter VELUX-Partner seit 1984“ auf `/dachfenster-bochum`
>     (Meta-Description, Service-Schema) prüfen: Ist die Partnerschaft seit 1984 belegt oder nur das Gründungsjahr?
>   - **J2:** Ausbau Dachwartung und Dachrinne, ohne Preise, mit internen Links.
>   - Danach: #155 Rollladen-Animation (Hinweise oben), #137 S5d-1 Datumsformat (danach S5d-2), „Velux“ → „VELUX“
>     (Restliste 15.12.2026), Soft-404 (`/dachreparatur-bochum`, nicht vorhandene URLs mit HTTP 200), WebMCP-Antwortlänge
>     (3 Positionen 4.943 von höchstens 5.000 Zeichen), P1-e KI-Bilder (sobald Ersatzfotos von Tim vorliegen), Folgepunkte
>     Animationen (Netzwechsel/Medienprofil, AV1, Bildgenerator-Stern mit P1-e, Einzelbild-Rückfall).
> **Nächstes 48-h-Fenster:** ab **Do 31.12.2026 11:21:03 MEZ** (48 h nach `published_at` von #154). Inhaltlich ist im
> Dezember kein Deploy mehr vorgesehen; erstes Januar-Paket frühestens ab 01.01.2027, Termin mit Tim abstimmen.

| Deploy | Inhalt | Status |
|---|---|---|
| D1–D33 | diverse SEO/GEO/Schema/Content-Schritte | ✅ live |
| D34 | `Foerderung.tsx` `@graph`-Konsolidierung | ✅ live |
| D35 | PageSpeed-Mobile (62 → 95); `richsnippet.js` deferred; `.cta-pulse` entfernt | ✅ live |
| **CC1** (PR #4) | statische Meta-Fallbacks `index.html` + Prerender-Doku `netlify.toml` | ✅ live |
| **CC2** (PR #5) | Bild-Sitemap `sitemap.xml` + ImageObject-Schema `OrganizationSchema.tsx` | ✅ live |
| **CC3** (PR #6) | `llms-full.txt` + Verweis aus `llms.txt` | ✅ live (Uw-/Terminologie-Altlast durch CC-Fix korrigiert) |
| **CC-Fix** (PR #9) | Korrektur `llms.txt` + `llms-full.txt`: ENERGIE PLUS **Uw 1,0** (statt 0,7) · „förderrelevant"/„BEG" statt „förderfähig"/„BAFA-förderfähig" · „Notdienst" entschärfen | ✅ live (gemergt 19.06.2026 ~20:37 UTC) |
| D36-Content | `Foerderung.tsx`: BEG-vs-GEG-Tabelle, Solardachpflicht-Alert, iSFP-Hebel, NRW-Kombi-Block, FAQ 11–13, Hub-Link | ✅ live (über Replit-Hybrid, Commits `0c56007` / `744d5a9`; nicht als nummerierter Deploy protokolliert) |
| **D36** (Claude Code) | `Foerderung.tsx` Article-Image-Schema-Fix (`ImageObject` `#primaryimage`, `@id`-Referenz in Article + WebPage) + Content-Audit (VELUX-Tier-Altlast bereinigt, Terminologie förderrelevant/BEG) · `DEPLOY-RULES.md`-Abgleich | ✅ live (PR #10, gemergt 22.06.2026 ~06:44 UTC) |
| **D-IndexNow** | IndexNow-Key-Datei `client/public/5bc5e3a3…f8a299.txt` + Submit-Skript `scripts/indexnow-submit.mjs` (`npm run indexnow:submit`): Bulk-POST der 30 indexierbaren Sitemap-URLs an `api.indexnow.org`. Manuell als permanenter Post-Deploy-Schritt (kein Build-Plugin, keine Env-Var). | ✅ live (PR #11, gemergt 26.06.2026 ~10:17 UTC; Submit HTTP 202) |
| **D-Sitemap-Refresh** | `client/public/sitemap.xml`: 29 `lastmod`-Werte auf die echten letzten Änderungsdaten (git-verifiziert, Route→Datei gegen `App.tsx` geprüft) gesetzt — bessere Recrawl-Priorität für Google/Bing, u. a. die 5 GSC-offenen Routen | ✅ live (PR #12, gemergt 29.06.2026 ~13:02 UTC; Submit HTTP 200) |
| **B1** | Schema-Hygiene: Inline-`provider`-NAP auf `@id`-Referenz `#organization` konsolidiert (`BauklempnereiBochum`, `Dachreparatur`, `DachrinnenBochum`, `DachwartungBochum`, `SturmschadenDach`) | ✅ live (PR #18, gemergt 01.07.2026) |
| **Meta-Fix** | `client/index.html`: doppelte Meta-Description- und Canonical-Tags entfernt · Meta-Descriptions für `Impressum` und `Datenschutz` ergänzt | ✅ live (PR #19 + #20, gemergt 01.07.2026) |
| **B2** | Schema-Hygiene Fortsetzung von B1 auf 5 weiteren Seiten (`DachPhotovoltaikBochum`, `GruendachBochum`, `Solarpflicht`, `VeluxAustausch`, `VeluxRolllaeden`) | ✅ live (PR #21, gemergt 04.07.2026) |
| **P2.2 + P2.3-a** | `References.tsx`: Galerie → strukturierte Case-Studies („Ausgewählte Projekte im Detail": Ausgangslage · Arbeiten · Material · Ergebnis, je 2 interne Links) · `FlachdachBochum.tsx`: zwei zitierfähige Definitions-FAQ. Deckt die „lokale Autorität"-Empfehlung regelkonform ohne Doorway-Seiten ab | ✅ live (PR #25, gemergt 14.07.2026) |
| **P2.3-b** | Je eine definitorische FAQ auf `SteildachBochum.tsx` und `SturmschadenDach.tsx` (Rex-Standard v3.1, zitierfähig) | ✅ live (PR #26, gemergt 16.07.2026) |
| **Schema-Hygiene FAQ-map** | `SturmschadenDach.tsx`: hartcodiertes 40-Zeilen-`FAQPage`-Schema durch `faqItems.map()` ersetzt — UI und JSON-LD können nicht mehr auseinanderlaufen | ✅ live (PR #27, gemergt 18.07.2026) |
| **D-IndexNow-CI** | `.github/workflows/indexnow.yml`: IndexNow-Submit als GitHub Action bei jedem Push/Merge auf `main` (+ `workflow_dispatch`); danach Action-Versionen auf `checkout@v5`/`setup-node@v5`, Node 22 gehoben. Manueller Submit entfällt, Merge-only-Disziplin bleibt | ✅ live (PR #29 18.07.2026, PR #30 20.07.2026) |
| **P2.1** | „Dachdeckerei Bochum" natürlich in `Home.tsx` und `Services.tsx` integriert (je 1 Stelle, kein Keyword-Stuffing) | ✅ live (PR #28, gemergt 20.07.2026) |
| **P2.4 Batch 1–3** | `areaServed` auf allen Service-/Ratgeber-Seiten auf ein einheitliches Modell gebracht: `City`-Objekte der Kern-6 (Bochum · Herne · Castrop-Rauxel · Witten · Hattingen · Gelsenkirchen) statt gemischter String-Arrays. 24 Stellen in 20 Dateien, bewusst in Batches ≤ 8 Dateien je Deploy | ✅ live (PR #31 23.07., PR #32 25.07., PR #33 28.07.2026) |
| **Innung-Trust** | Mitgliedschaft in der Dachdecker-Innung Bochum als Vertrauensanker sichtbar gemacht: Logo `logo-dachdecker-innung-bochum.png`, Chip in `ExpertenBlock`, Blöcke in `Footer`, `Home`, `About` sowie `memberOf` in `OrganizationSchema.tsx` | ✅ live (PR #34, gemergt 31.07.2026 09:07 CEST) |
| **BEG-1** | BEG-Reform 21.07.2026: iSFP-Deckelung (max. 12.000 → 10.500 € je WE), Rechenlogik im VELUX-Preisrechner korrigiert (15 % + 5 % nur oberhalb 30.000 €), WPB-Bonus ab Q1 2027 ergänzt, GEG → GModG auf `Foerderung`; 8 Dateien + Doku. Verifiziert am Primärtext der Richtlinie BEG EM vom 17.07.2026 | ✅ live (PR #35, gemergt 31.07.2026 16:09 CEST; Netlify `6a6cacad…`, `commit_ref cd95adb`, `state ready`) — **Gate-Ausnahme, siehe Notfall-Korrektur unten** |
| **BEG-2** | „bis zu 20 %"-Förderclaims auf 8 Money-Pages → „15 % Grundförderung"; „KfW 261" → „KfW-Ergänzungskredit 358/359"; „förderfähig" → „förderrelevant"; GEG → GModG in denselben Dateien | ✅ live (PR #36, gemergt 02.08.2026 20:35 CEST; Netlify `6a6f8ddc…`, `commit_ref 1da90ed`, `state ready`) |
| **Repo-Fix** | leere 0-Byte-Datei `name="contact"` (Windows-ungültiger Pfad — `"` verboten; blockierte `git clone`/checkout auf Windows) entfernt; vom Build nicht referenziert, keine Production-Auswirkung | ✅ live (PR #13, gemergt 29.06.2026; reines Housekeeping) |
| **BEG-4** | Nachzügler der BEG-Reform vom 21.07.2026, die BEG-1/BEG-2 nicht erfasst hatten: `FAQ.tsx` „Maximale Förderung: 12.000 €" → 10.500 € (Text **und** FAQPage-Schema), iSFP-30.000-€-Schwelle ergänzt; „Bis zu 20 % BAFA-Förderung" → „15 % BAFA-Grundförderung" in `DachsanierungBochum.tsx` (og/twitter/3× Schema) und `BitumenVsPvc.tsx` (Preisfaktor, FAQ, FAQPage-Schema, Fördermodul); „förderfähig" → „förderrelevant" in denselben Sätzen | ✅ live (PR #44, Commit 1, gemergt 11.08.2026 10:18 CEST) — **keine Gate-Ausnahme beansprucht, siehe Hinweis unten** |
| **GSC-Meta-1** | Meta-Offensive I aus dem GSC-Repo-Abgleich: `<title>` und `<meta name="description">` auf den 10 impressionsstärksten Seiten neu gefasst (`Solarpflicht`, `Dachreparatur`, `DachrinnenBochum`, `DachfensterBochum`, `DachgaubeBochum`, `Foerderung`, `DachwartungBochum`, `FlachdachBochum`, `DachsanierungBochum`, `GruendachBochum`). Alle Titles ≤ 60, alle Descriptions ≤ 155 Zeichen. Betrifft ~28.000 der 37.000 Impressionen. Behebt nebenbei „förderfähig" → „förderrelevant" in zwei Descriptions | ✅ live (PR #44, Commit 2, gemergt 11.08.2026 10:18 CEST) — Stufe A, 10 Dateien |
| **BEG-3** | GModG statt GEG in 8 weiteren Dateien; Gesetzespflicht (GModG) und Förderanforderung (BEG) sprachlich sauber getrennt | ✅ live (PR #37, gemergt 04.08.2026 23:39 CEST) |
| **D-Sitemap-Refresh-2** | `client/public/sitemap.xml`: 30 `lastmod`-Werte erneut auf die git-verifizierten echten Änderungsdaten gesetzt | ✅ live (PR #38, gemergt 07.08.2026 16:14 CEST) |
| **Interne Verlinkung** | Vier Lücken im Linkgraph geschlossen (`About`, `Dachreparatur`, `DachsanierungBochum`, `GruendachBochum`, `SteildachBochum`); Autorenname im `ExpertenBlock` verlinkt jetzt auf `/ueber-uns` | ✅ live (PR #39, gemergt 10.08.2026 14:41 CEST) |
| **GEO-Pflege** | `llms.txt` + `llms-full.txt` nachgezogen (Innungsmitgliedschaft, Handwerksrolle HWK Dortmund, ZVDH-Regelwerk, englischer Entity-Klärungsblock, Abschnitt „Referenzprojekte", Stand → 08/2026) · fehlendes `AuthorSchema` ergänzt und ein hängender `#author`-Verweis auf `WannLohntSichDachsanierung` behoben | ✅ live (PR #43, gemergt 12.08.2026 09:12 CEST) |
| **GSC-Schema-1** | `Solarpflicht.tsx`: `FAQPage`-Schema aus den vorhandenen Abschnitten ergänzt und das JSON-LD der Seite zu einem `@graph` konsolidiert. Betrifft die impressionsstärkste Seite der Property (11.583 Impr. = 31 % aller Impressionen, vorher ohne FAQ-Schema) | ✅ live (PR #47, gemergt 16.08.2026 09:58 CEST) |
| **ExpertenBlock-Rollout** | `ExpertenBlock` von 5 auf 13 Serviceseiten ausgerollt, je mit seitenspezifisch passenden `normen` — damit erscheinen Autorenbezug (E-E-A-T) und Innungs-Chip auf allen relevanten Money-Pages statt nur auf fünf | ✅ live (PR #40, gemergt 18.08.2026 12:11 CEST; Netlify `6a842fba…`, `commit_ref aecb53c`, `state ready`, `plugin_state success`) |
| **Paket 4a** | Flachdachreinigung im Wartungsumfang benannt: Gullys/Einläufe sowie Rand- und Eckbereiche auf `DachwartungBochum` und `FlachdachBochum`, dazu die ehrliche Abgrenzungs-FAQ „Bieten Sie Dachreinigung oder Algenentfernung an?" → nein. Ersetzt das gestrichene Paket 4 (`/dachreinigung-bochum`). Nebenbei: hartcodiertes `FAQPage`-Schema auf `DachwartungBochum` auf `faqItems.map()` umgestellt (es war bereits gedriftet) und die fehlende Linkkarte Flachdach → Dachwartung ergänzt | ✅ live (PR #49, gemergt 20.08.2026 10:35 CEST; Netlify `6a86bc65…`, `commit_ref efe40ce`, `state ready`, `plugin_state success`) — **Gate-Unterschreitung, siehe Hinweis unten** |
| **Paket 5** | Kannibalisierung bei „dachrinnenreinigung bochum" entflochten: exakter Begriff auf `DachwartungBochum` von 7× auf 2× reduziert (Kosten-Karte, Service-Schema, og/twitter, Hero-Subline umformuliert — die Leistung bleibt benannt), auf `DachrinnenBochum` von 1× auf 11× über acht verschiedene Elemente aufgebaut, dazu Definitions-FAQ „Was gehört zu einer Dachrinnenreinigung?". `DachwartungBochum` hatte **null** interne Serviceverlinkungen — neue Section „Verwandte Leistungen" ergänzt. `FAQPage` auf `DachrinnenBochum` auf `faqItems.map()` umgestellt (nur 5 von 6 Fragen standen im Schema) | ✅ live (PR #52, gemergt 22.08.2026 10:53 CEST; Gate eingehalten: 48 h 17 min nach #49) |
| **GSC-Meta-2** | Meta-Offensive II: `<title>` und `<meta name="description"` auf den 10 Seiten neu gefasst, die auf Seite 1 ranken und trotzdem kaum Klicks holen (`SturmschadenDach`, `VeluxPreisrechnerBochum`, `AufsparrendaemmungBochum`, `Careers`, `SteildachFoerderungBochum`, `WannLohntSichDachsanierung`, `SteildachUndichtBochum`, `Services`, `SteildachBochum`, `BauklempnereiBochum`). Vier Titles waren bis 80 Zeichen lang, drei Descriptions bis 186 — sie wurden im Snippet abgeschnitten. Nebenbei eine Falschaussage korrigiert: `/karriere` warb mit „Dachdecker, **Klempner** und Auszubildende", es gibt aber nur zwei offene Stellen und keinen Klempner. Soll-Title `/steildach-bochum` im `PRERENDER-CHECK` §4 und §7 nachgezogen | ✅ live (PR #55, gemergt 24.08.2026 16:33 CEST; Gate eingehalten: 53 h 39 min nach #52) |
| **Paket 6** | Interne Verlinkung der zehn unterverlinkten Money-Pages: kontextuelle Linkkarten aus zehn Quellseiten (`SturmschadenDach`, `Dachreparatur`, `SteildachBochum`, `DachsanierungBochum`, `DachwartungBochum`, `DachPhotovoltaikBochum`, `Foerderung`, `DachfensterBochum`, `VeluxAustausch`, `VeluxRolllaeden`), drei davon mit neuer Link-Section. Danach hat **keine** Money-Page mehr unter drei eingehende kontextuelle Links; die impressionsstärksten Nachzügler `/dachrinne-bochum` (2.571 Impr.) und `/dachgaube-bochum` (1.773 Impr.) gehen von 2 auf 5. Null neue Dubletten; Grid-Spalten auf `DachsanierungBochum` und `DachPhotovoltaikBochum` an die neue Kartenzahl angepasst. Letztes offenes Paket aus `GSC-AUDIT-2026-08.md` §6 | ✅ live (PR #58, gemergt 26.08.2026 14:46 UTC / 16:46 CEST; Stufe A, 10 Dateien; Gate eingehalten: 48 h 13 min nach #55; Netlify `6a8efc52…`, `commit_ref b461b18`, `state ready`, `plugin_state success`, Secret-Scan 669/0; IndexNow-Run #28 HTTP 200, 30 URLs) |
| **GSC-Meta-3** | Abschluss der Meta-Offensive: `<title>` und `<meta name="description">` auf den letzten fünf Seiten mit Überlängen neu gefasst (`BitumenVsPvc` T70/D173 → T46/D148, `DachLexikon` T67/D145 → T47/D151, `DachPhotovoltaikBochum` T74/D171 → T48/D144, `VeluxRolllaeden` T66/D165 → T49/D149). Dazu `VeluxAustausch` ohne Überlänge, aber mit 22 von 55 Titelzeichen für den Firmennamen — neu gefasst und die Schreibweise auf **VELUX** vereinheitlicht (zwei Seiten schrieben „Velux“). **Danach liegt keine Seite im Repo mehr über 60/155.** | ✅ live (PR #56, gemergt 28.08.2026 14:49 UTC / 16:49 CEST; Stufe A, 5 Dateien; Gate eingehalten: 48 h 2 min nach #58; Netlify `6a919fdb…`, `commit_ref db0dbdf`, `state ready`, `plugin_state success`, Secret-Scan 671/0; IndexNow-Run #30 HTTP 200, 30 URLs) — **Merge durch Claude, siehe Hinweis unten** |
| **Schema-/Terminologie-Hygiene** | Umsetzung von `GSC-AUDIT-2026-08.md` §8. **FAQPage (§7):** Das Audit nannte `FAQ.tsx` als letzte Seite mit hartcodiertem Schema — nachgemessen waren es **acht**. Dieses Paket nimmt die drei mit harten Verstößen (Schema-Frage steht nicht auf der Seite): `FAQ.tsx` (14 Einträge, 0 wortgleich, 1 Frage nicht vorhanden) erhält ein `schema`-Flag im `faqCategories`-Array, aus dem das Schema erzeugt wird; `DachsanierungBochum` (8 Einträge, 3 Fragen nicht vorhanden) und `VeluxAustausch` (3 Einträge, 2 nicht vorhanden, danach 7) beziehen `mainEntity` aus `faqItems` — wie `SturmschadenDach`, `DachwartungBochum`, `DachrinnenBochum`. **Terminologie (§6):** „förderfähig“ → „förderrelevant“ an den vier Stellen, die eine Leistung betreffen (`GruendachBochum`, `VeluxPreisrechnerBochum` 2×, `WannLohntSichDachsanierung`); der amtliche Richtlinienbegriff für die Kostenbasis bleibt | ✅ live (PR #61, gemergt 30.08.2026 14:51 UTC / 16:51 CEST; Stufe B, 6 Dateien; Gate eingehalten: 48 h 2 min nach #56; Netlify `6a944355…`, `commit_ref 60550bf`, `state ready`, `plugin_state success`, Secret-Scan 673/0; IndexNow-Run #32 HTTP 200, 30 URLs) — **Merge durch Claude, siehe Hinweis unten** |
| **Folgepaket §8** | Abschluss von `GSC-AUDIT-2026-08.md` §8. **FAQPage (§7):** Die fünf verbliebenen Seiten mit weichen Verstößen (Fragen stimmen, Antworten paraphrasiert) beziehen `mainEntity` jetzt aus dem gerenderten Array — `BauklempnereiBochum` 5/5, `Dachreparatur` 5/5, `DachPhotovoltaikBochum` 6/6, `BitumenVsPvc` 3 von 6 sichtbaren (danach alle 6), `VeluxRolllaeden` 5/5 mit 4 bereits wortgleichen. **Danach führt keine Seite im Repo mehr ein hartcodiertes `FAQPage`-Schema: 23 Seiten, alle generiert.** Nebenwirkung auf `BauklempnereiBochum`: Ein nur im Schema stehender Satz („Kupfer hält am längsten mit bis zu 30 Jahren") entfällt — er widersprach der eigenen Seite. **Terminologie (§6):** die fünfte, in der Audit-Liste fehlende Stelle — `DachsanierungBochum` „automatisch förderfähig" → „förderrelevant". **Tooling:** `npm run faq:check` macht die §7-Konvention maschinell prüfbar | ✅ live (PR #63, gemergt 01.09.2026 15:02 UTC / 17:02 CEST; Stufe B, 6 Dateien; Gate eingehalten: **48 h 11 min** nach #61; Netlify `6a96e8f5…`, `commit_ref b5e6656`, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 679/0; IndexNow-Run #36 grün; **Prerender-Check-Action Lauf #3 grün** — erster automatischer Lauf gegen einen echten Deploy) — **Merge durch Claude, siehe Hinweis unten** |
| **Chunk-Robustheit** | Behebt den Befund aus `PRERENDER-CHECK.md` §9: Bricht der Transport eines einzigen JS-Chunks ab, blieb die ganze Seite leer — weißer Bildschirm, kein Hinweis, kein zweiter Versuch. Ursache ist nicht im Repo (Dateien liefern HTTP 200), aber Vites `__vitePreload` lehnt den Routen-Import ab, sobald **eine** Abhängigkeit fehlt. **1/2** `client/src/lib/chunkRecovery.ts` hängt sich an Vites `vite:preloadError` und lädt die Seite einmal neu; Zeitstempel in `sessionStorage` (60 s) gegen Schleifen. **2/2** `ChunkErrorBoundary` um den Routenbereich zeigt bei dauerhaftem Ausfall Erklärung, „Seite neu laden" und die Telefonnummer statt einer leeren Fläche. Betrifft auch echte Besucher mit instabiler Mobilverbindung, nicht nur Crawler. Zwei gebaute Ansätze wurden nach Messung verworfen (Retry im `lazy()`-Import — wirkungslos wegen der Module-Map des Browsers; `manualChunks` — machte den Entry-Chunk zum Single Point of Failure), siehe PR-Text | ✅ live (PR #65, gemergt 03.09.2026 17:39 MESZ; Stufe B, 4 Dateien; Gate eingehalten: **48 h 37 min** nach #63; Netlify `6a99949d…`, `commit_ref 47cf218`, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 685/0; IndexNow-Lauf #39 grün; Prerender-Check-Lauf #5 grün; Checks-Lauf #6 grün) |
| **VELUX D1** | Erstes von sechs Paketen der VELUX-Überarbeitung (Quellreihe `codex/velux-20260906-d1…d6`, Verfahren und Manifest in `VELUX-HANDOFF.md` auf dem D6-Branch). Preistabellen, Katalog-Metadaten (Preisgültigkeit 01.07.2026, Katalogrevision 03.09.2026, SHA-256 des Herstellerkatalogs) und der Berechnungskern wandern aus `VeluxPreisrechner.tsx` nach `client/src/lib/velux/catalog.ts` + `estimate.ts`; die Komponente importiert nur noch. Formeln wörtlich übernommen, **keine sichtbare Zahl ändert sich**; bekannte Altcode-Schwächen (§35c auf THERMO, Alters-Gate) als `LEGACY-QUIRK` markiert und D2 vorbehalten. Neu: `npm run estimate:check` (5 Goldwerte, 207 Fensterpreise, Katalog-Invarianten, Determinismus) als CI-Schritt in `checks.yml`; `scripts/**/*.ts` im Typecheck. Release-Weg: frischer Branch von `main`, genau ein Cherry-Pick des Quellcommits `5dab9ea`, Baum identisch | ✅ live (PR #70, gemergt 06.09.2026 13:53 MESZ; Stufe B, 7 Dateien; Gate eingehalten: **53 h 48 min** nach dem letzten Produktionsdeploy (#69, Doku) bzw. **68 h 14 min** nach dem letzten funktionalen Merge #65; Netlify `6a9d5451…`, `commit_ref b4ef9b2`, `published_at 13:54:23 MESZ`, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 689/0; IndexNow-Lauf #41 grün; Checks-Lauf #14 grün; Prerender-Check-Lauf #6 grün) — **Merge durch Tim**; WebMCP nicht aktiviert; **nächste Freigabe (D2) frühestens 08.09.2026 13:54 MESZ** |
| **VELUX D2** | Zweites von sechs Paketen der VELUX-Überarbeitung. Innenrollos (DKL/DSL) samt Montage zählen nicht mehr zur Förderbasis; förderrelevant sind nur Positionen mit Uw ≤ 1,0. BEG-Staffel mit iSFP-Bonus erst oberhalb 30.000 €; §35c nur bei Gebäude > 10 Jahre und Selbstnutzung, 7/7/6 % mit Jahreskappung. Vier Förderfragen mit Antwort „unbekannt“; fehlende Antworten werden als Annahmen ausgewiesen. Beide Förderwege erscheinen gleichrangig und nicht kombinierbar, ohne Empfehlung. Leistungsumfang, Bruttoanzeige und Texte stimmen zwischen UI und PDF überein; PDF ohne Kontaktpflicht, Eingaben im Druckfenster als Text maskiert. Demontage enthält Entsorgung; SML-Steuerung, Gerüst, Innenausbau, Elektro und Luftdichtheit sind als Ausschlüsse benannt. Regel-Prüffrist 31.12.2026: danach keine ungeprüften Förderbeträge, die Kostenschätzung bleibt nutzbar. Neue Module `client/src/lib/velux/content.ts` und `funding.ts`; `estimate:check` deckt jetzt 9 Goldwerte und 9 Förder-Grenzfälle samt Regel-Metadaten ab. Die als `LEGACY-QUIRK` markierten Altcode-Schwächen aus D1 sind damit behoben. Release-Weg: frischer Branch von `main`, genau ein Cherry-Pick des Quellcommits `41ebd1d`, Baum identisch | ✅ live (PR #72, gemergt 09.09.2026 18:13:59 MESZ; Stufe B, 8 Dateien; Gate eingehalten: **50 h 40 min** nach dem letzten Produktionsdeploy (#71, Doku) bzw. **76 h 20 min** nach dem letzten funktionalen Merge #70; Netlify `6aa185c9…`, `commit_ref 67df98e`, `published_at 18:14:39 MESZ`, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 693/0; IndexNow-Lauf #43 grün; Checks-Lauf #18 grün; Prerender-Check-Lauf #7 grün) — **Merge durch Tim**; WebMCP nicht aktiviert |
| **VELUX D3** | Drittes von sechs Paketen der VELUX-Überarbeitung. Der Typenschild-Resolver arbeitet gegen den Herstellerkatalog statt gegen den früheren Größen-Seed. `047` und `Y47` gehen ins manuelle Austauschprogramm und werden **nie** auf MK08 gemappt; unbelegte Zahlencodes wie `106` werden nicht erzeugt. Alt-Codes (`M08` 2000–2013, `308` 1991–2000), Bildquellen, OCR-Varianten und alternative Lesarten führen zu einer Rückfrage statt zu einem Ergebnis. Rollläden, Eindeckrahmen und Fremdhersteller → `unsupported_product`; Sondergrößen und nicht kalkulierbare Kombinationen → `manual_review`. Produktionscodes werden nie zurückgegeben. Neu: `client/src/lib/velux/resolve.ts`, `legacyCatalog.ts` und `VELUX-TYPENSCHILD.md`; `estimate:check` deckt zusätzlich 54 Größencodes / 39 Typen sowie 24 Resolverfälle mit 578 Fuzz-Kombinationen ab. Keine Foto-Uploadfunktion, keine Datenübertragung, keine sichtbare Preisänderung. Release-Weg: frischer Branch von `main`, genau ein Cherry-Pick des Quellcommits `34cc0e2`, Baum identisch | ✅ live (PR #73, gemergt 11.09.2026 21:49:03 MESZ; Stufe B, 5 Dateien; Gate eingehalten: **51 h 34 min** nach dem letzten Produktionsdeploy (#72, D2); Netlify `6aa45b30…`, `commit_ref a9db577`, `published_at 21:49:41 MESZ`, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 698/0; IndexNow-Lauf #44 grün; Checks-Lauf #20 grün; Prerender-Check-Lauf #8 grün) — **Merge durch Tim**; WebMCP nicht aktiviert; **nächste Freigabe (D4) frühestens 48 h nach dem Produktionsdeploy dieser Nachdokumentation** |
| **VELUX D4** | Viertes von sechs Paketen der VELUX-Überarbeitung. Der WebMCP-Adapter `client/src/lib/webmcp.ts` kommt ins Repo, **ohne aktiviert zu werden**: er prüft Flag und Origin, registriert asynchron und bindet die Abmeldung an ein Abort-Signal; der alte Navigator-Fallback entfällt, Fehler und Events enthalten keine Nutzdaten. `client/.env.example` dokumentiert die drei Build-Zeit-Variablen `VITE_WEBMCP_ENABLED` (nur exakt `true` aktiviert), `VITE_WEBMCP_ORIGINS` (Allowlist, leer = aus) und `VITE_WEBMCP_OT_TOKEN` (öffentliches Origin-Trial-Token, kein Secret) — **keine davon wurde gesetzt**. Neu als devDependencies exakt gepinnt: `playwright 1.62.1`, `webmcp-types 0.1.5`; `bufferutil` bleibt optionalDependency, das Lockfile enthält die im Hand-off §4 beschriebene Ergänzung, an der der erste Linux-Lauf scheiterte. Noch **kein Tool registriert** — das macht D5. Nachgemessen vor dem Merge: die Zeichenkette `webmcp` kommt in keinem der 65 gebauten JS-Assets vor (Gegenprobe `velux`: 14 Treffer), der Adapter wird also von nichts importiert. Release-Weg: frischer Branch von `main`, genau ein Cherry-Pick des Quellcommits `6b43ee6`, Baum identisch | ✅ live (PR #75, gemergt 14.09.2026 07:24:07 MESZ; Stufe B, 7 Dateien; Gate eingehalten: **57 h 24 min** nach dem letzten Produktionsdeploy (#74, Doku) bzw. **57 h 34 min** nach dem letzten funktionalen Deploy (#73, D3); Netlify `6aa784f9…`, `commit_ref e426f12`, `published_at 07:24:53 MESZ`, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 704/0; IndexNow-Lauf #46 grün; Checks-Lauf #24 grün; Prerender-Check-Lauf #9 grün) — **Merge durch Tim**; WebMCP nicht aktiviert |
| **VELUX D5** | Fünftes von sechs Paketen der VELUX-Überarbeitung. Vier Tools werden verdrahtet — `rex_velux_get_options_v1`, `rex_velux_resolve_existing_window_v1`, `rex_velux_calculate_estimate_v1`, `rex_velux_apply_configuration_v1` — alle gegen dieselbe Fachlogik wie der manuelle Rechner (`estimate.ts`, `funding.ts`, `resolve.ts`); **kein zweiter Rechenweg**. `validate.ts` prüft jede Eingabe strikt, `bridge.ts` hält die Verbindung zur UI, `apply` übernimmt erst nach bestätigtem UI-Commit und liefert bei einem zweiten Aufruf ohne `replaceExisting` `DRAFT_EXISTS` statt stillschweigend zu überschreiben. Der Eingriff in `VeluxPreisrechner.tsx` bleibt klein (+20/−2): vier `useWebMCPTool`-Aufrufe, die Bridge, ein `aria-live`-Bereich und ein Anker auf dem Ergebnisblock. **Kein Tool versendet eine Anfrage.** `estimate:check` deckt zusätzlich Validator-Fälle mit 720 Fuzz-Eingaben sowie WebMCP-Presenter, Fingerprint, Antwortgrößen und Tool-Metadaten ab. Vor dem Merge zusätzlich gefahren: `webmcp-smoke.mjs` im Shim gegen einen lokalen Preview-Build — 16 Prüfungen bestanden, darunter Goldwert 2.104 € brutto, `DRAFT_EXISTS` und **0 Netzwerk-Requests** durch Tools. Gegenprobe im Standardbuild: drei Sperren in Reihe (Flag, Origin-Allowlist, lokaler Ausschalter), ohne gesetzte Variable greift die erste mit `reason:"flag"`. Release-Weg: frischer Branch von `main`, genau ein Cherry-Pick des Quellcommits `2148fef`, Baum identisch | ✅ live (PR #76, gemergt 16.09.2026 09:22:45 MESZ; Stufe B, 8 Dateien; Gate eingehalten: **49 h 57 min** nach dem letzten Produktionsdeploy (#75, D4); Netlify `6aaa43c6…`, `commit_ref b31b092`, `published_at 09:23:20 MESZ`, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 711/0; IndexNow-Lauf #47 grün; Checks-Lauf #26 grün; Prerender-Check-Lauf #10 grün) — **Merge durch Tim**; WebMCP nicht aktiviert |
| **VELUX D6** | Letztes der sechs Codex-Pakete. `checks.yml` bekommt eine Browserstrecke (+47 Zeilen): Testbrowser installieren, `vite preview` starten, dann fünf Prüfungen — UI/mobile/Druck ohne Versand, WebMCP im Aus-Zustand samt Token-Gegenprobe, ein Testbuild mit aktivem Flag, der Tool-Vertrag im Shim und die Gegenprobe, dass eine **fremde Origin trotz aktivem Flag nicht registriert**. Screenshots und Druck-PDF werden als Artefakt hochgeladen (14 Tage). Ein `schedule`-Trigger (montags 07:15 UTC) lässt die Checks auch ohne Codeänderung laufen, damit eine abgelaufene Förderprüfung auffällt — Prüffrist 31.12.2026. Einzige inhaltliche Codeänderung: eine Zeile in `buildPdfHtml`, der Förderabschnitt beginnt im Druck auf eigener Seite (`break-before:page`). Dazu kommen `VELUX-HANDOFF.md`, `VELUX-HANDOFF-MANIFEST.json`, `VELUX-REVIEW-2026-09-06.md` und `CLAUDE.md` ins Repo; das Verfahren ist damit nicht mehr nur auf dem Quellbranch nachlesbar. Der Head wurde wie vom Hand-off verlangt **frisch über den Remote-Ref aufgelöst** (`dcfff57`) und gegen Elterncommit (`2148fef` = D5-Quelle), Commitzahl (1) und Dateiliste (8) geprüft. Die neue Strecke lief vor dem Merge lokal vollständig durch und anschließend auf GitHub: alle acht neuen Schritte grün, Laufzeit 90 s statt 35 s. Release-Weg: frischer Branch von `main`, genau ein Cherry-Pick, Baum identisch | ✅ live (PR #77, gemergt 18.09.2026 15:24:07 MESZ; Stufe B, 8 Dateien; Gate eingehalten: **54 h 0 min** nach dem letzten Produktionsdeploy (#76, D5); Netlify `6aad3b79…`, `commit_ref 1188307`, `published_at 15:24:49 MESZ`, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 717/0; IndexNow-Lauf #48 grün; Checks-Lauf #28 grün; Prerender-Check-Lauf #11 grün) — **Merge durch Tim**; WebMCP nicht aktiviert. **Damit ist die Codex-Reihe D1–D6 vollständig übernommen.** Als nächstes funktionales Paket folgt D7 (Export-Gate, `VELUX-EXPORT-GATE.md`), danach D8 (WebMCP-Aktivierung) |
| **VELUX D7** | Erstes Paket nach der Codex-Reihe, Zuschnitt aus `VELUX-EXPORT-GATE.md` (Entscheidung Tim, 09.09.2026). Die PDF-Zusammenfassung ist an eine **bestätigt versendete Anfrage** gekoppelt: freigeschaltet wird gegen `res.ok` des Netlify-Forms-POST, nicht gegen ausgefüllte Felder. Der Button „Nur PDF erstellen" entfällt; an seiner Stelle steht der gesperrte Zustand mit Begründung, nach Freischaltung „PDF erneut öffnen" (beliebig oft). Das Druckfenster wird weiterhin **im Nutzerklick** geöffnet — zunächst mit neutralem Wartescreen, damit der Popup-Blocker nicht greift — und erst nach bestätigtem Versand durch das PDF ersetzt; scheitert der Versand, schließt sich das Fenster wieder und es gibt **kein** PDF. Die Freischaltung gilt nur für die abgesendete Konfiguration (Signatur über Positionen und Förderangaben); wird danach etwas geändert, ist das Gate wieder zu. Strg+P auf der Ergebnisseite zeigt keine Zahlen mehr, sondern einen Hinweis auf den regulären Weg. Unter den CTAs steht ein Datenschutzhinweis mit Link auf `/datenschutz`. Ersatzweg bei Ausfall: der mailto-Fallback wird nicht nur angesprungen, sondern steht zusätzlich sichtbar in der Fehlermeldung — der bisher tote `buildMailto()` ersetzt dabei den zweiten, parallel gepflegten Mailtext im `catch`-Zweig. Neues Modul `client/src/lib/velux/export-gate.ts` (Gate-Zustand, Wartescreen, Texte; **keine Preis- oder Förderlogik**). Die Signatur ist normalisiert: nur preisbestimmende Felder und nach Schlüssel sortierte Förderantworten, keine internen Laufnummern — `estimate:check` prüft das direkt. Der D6-Browsertest wurde nicht umbenannt, sondern strukturell umgebaut: Der Route-Handler beantwortet den Versand lokal (200/500 je Fall) statt jeden Nicht-GET abzubrechen, die Schlussprüfung `posts === 0` weicht `posts === 2`, und sieben Fälle laufen getrennt — kein Export vor Versand, entwerteter Direktdruck, Fehlversand ohne PDF mit erreichbarem mailto, bestätigter Versand mit vollständigem PDF, erneutes Öffnen ohne weiteren POST, geänderte Konfiguration schließt das Gate, blockiertes Popup fällt auf „PDF erneut öffnen" zurück. Die alten Prüfungen (HTML-Escaping der Kundeneingabe, UI/PDF-Parität, A4-Rendering) bleiben erhalten, nur hinter dem bestätigten Versand. Bewusstes Verhalten, dokumentiert: Die Freischaltung lebt im Zustand von `Step3` und endet beim Rücksprung in den Wizard — „beliebig oft öffnen" gilt innerhalb der Ergebnisansicht. **Grenze, bewusst so dokumentiert:** Das PDF entsteht weiter im Browser; wer die Entwicklerwerkzeuge bedient, umgeht das Gate. Ziel ist nicht Geheimhaltung, sondern dass der bequeme Ein-Klick-Export an einen Lead gebunden ist. Serverseitige PDF-Erzeugung bleibt eigenes, größeres Paket | ✅ live (PR #79, gemergt 20.09.2026 21:17:08 MESZ; Stufe B, 8 Dateien; Gate eingehalten: **53 h 33 min** nach dem letzten Produktionsdeploy (#78, Doku); Netlify `6ab03136…`, `commit_ref 682a888`, `published_at 21:17:45 MESZ`, `state ready`, `plugin_state success`, Buildzeit 33 s, Prerender-Function vorhanden, Secret-Scan 720/0; IndexNow-Lauf #50 grün; Checks-Lauf #33 grün; Prerender-Check-Lauf #12 grün) — **Merge durch Claude, von Tim ausdrücklich beauftragt** (siehe §5.5-Vermerk unten); WebMCP nicht aktiviert. Vor dem Merge lokal vollständig gefahren: `npm run check`, `npm run build`, `faq:check` (23 Seiten, 0 beanstandet) samt Selbsttest, `estimate:check` (Goldwert 2.104 € brutto unverändert, Signaturregel grün), die neue UI-Strecke (7 Fälle grün), WebMCP im Aus-Zustand, WebMCP-Vertrag im Shim-Testbuild und die Gegenprobe fremde Origin; auf GitHub liefen dieselben 17 Schritte grün. **Weiterhin offen, nicht durch diesen Deploy erledigt:** die rechtliche Einordnung aus `VELUX-EXPORT-GATE.md` §3.5 („keine Vorab-Checkbox nötig") ist eine Bewertung, keine technische Feststellung, und gehört bestätigt |
| **R1 Förderung** | Falschaussagen auf acht Seiten korrigiert: `/solarpflicht` stellte BEG-Zuschuss und §35c als kombinierbar dar (FAQ samt FAQPage-Schema und Textblock); Förderseite, Dachsanierung und Steildach-Förderung nannten „Antrag stellen und genehmigen lassen, erst dann Vertrag“ — richtig ist ein Vertrag mit Förderbedingung **vor** dem Antrag, Ausführung nach der Zusage (Ablauftabelle der Förderseite neu geordnet, HowTo-Schema angepasst). Preisrechner-Seite beschrieb den Rechner falsch („prüft die bessere Option“). §35c neutral statt Empfehlung (Entscheidung Tim), „älter als 10 Jahre“ statt „mindestens/ab“, Höchstbeträge für die erste Wohneinheit, BEG ab 5 Jahren statt „unabhängig vom Baujahr“, kein Tilgungszuschuss beim Ergänzungskredit, Neueindeckung „kann“ statt „vollständig“ gefördert, iSFP-Bonus nur über 30.000 €, BEG EM über BAFA statt KfW/Hausbank | ✅ live (PR #81, gemergt 23.09.2026 16:49:03 MESZ; Stufe B, 8 Dateien; Gate eingehalten: **67 h 10 min** nach dem letzten Produktionsdeploy (#80, Doku); Netlify `6ab3e6e1…`, `commit_ref d90925a`, `published_at 16:49:47 MESZ`, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 721/0; IndexNow-Lauf #52 grün; Checks-Lauf #38 grün; Prerender-Check-Lauf #13 grün) — **Merge durch Tim**; WebMCP nicht aktiviert |
| **R2 Förderung** | Richtlinie BEG EM vom **17.08.2026** (BAnz AT 27.08.2026 B1, rückwirkend ab 21.07.2026) statt Entwurfsstand 17.07.2026; Stand September 2026 auf Förderseite und in `llms*.txt`; `llms*.txt` mit erster Wohneinheit und neutralem, vollständigem §35c; FAQ mit erster Wohneinheit und Vertrag mit Förderbedingung; WPB-Bonus ab 2027 nur für Dämmung, nicht für Fenster; Fallstudie 7.600 € als Antrag nach alter Richtlinie gekennzeichnet (Altfall, Bestätigung Tim); Steildach-Fallstudie ohne „Zuschuss gesichert“; GModG statt GEG auf zwei Seiten | ✅ live (PR #82, gemergt 25.09.2026 23:13:37 MESZ; Stufe B, 8 Dateien; Gate eingehalten: **54 h 24 min** nach R1; Netlify `6ab6e402…`, `commit_ref 5d874b2`, `published_at 23:14:15 MESZ`, `state ready`, `plugin_state success`, Secret-Scan 723/0; IndexNow-Lauf #53 grün; Checks-Lauf #40 grün; Prerender-Check-Lauf #14 grün) — **Merge durch Tim** |
| **R3 Förderung** | Rechnercode, Förderregeln unverändert (Goldwert 2.104 € brutto): Anfrage (Netlify-Formular) trägt beide Alternativen, lesbare Förder-Check-Antworten, Annahmen und Regelstand statt Rohcodes; mailto-Ersatzweg behauptet keinen PDF-Anhang mehr; „Höchstgrenze erste Wohneinheit/Jahr“ und §35c-Labels aus `TAX35C` statt hartcodiert; Förder-Check-Hinweise zentral in `content.ts` (gemeinsam mit dem WebMCP-Schema); WebMCP-Geltungsbereich „erste Wohneinheit; §35c nur bei Selbstnutzung“ (`scope: first_dwelling_unit`); `estimate:check` meldet ab 45 Tagen vor `validThrough` einen GitHub-Hinweis; UI-Smoke prüft Anfrage- und mailto-Text | ✅ live (PR #83, gemergt 27.09.2026 23:49:34 MESZ; Stufe B, 6 Dateien; Gate eingehalten: **48 h 35 min** nach R2; Netlify `6ab98f6f…`, `commit_ref 9f15133`, `published_at 23:50:10 MESZ`, `state ready`, `plugin_state success`, Secret-Scan 723/0; IndexNow-Lauf #54 grün; Checks-Lauf #42 grün; Prerender-Check-Lauf #15 grün) — **Merge durch Tim**; WebMCP nicht aktiviert |
| **R4 Förderung** | Neuer CI-Schritt `npm run foerder:check` samt Selbsttest: zwölf Regeln gegen die belegten Falschformulierungen, geprüft über Seiten, Komponenten und `llms*.txt`. Der erste Lauf fand fünf weitere Stellen (Höchstbeträge „je Wohneinheit“ auf vier Seiten, „doppelt förderbar“ und KfW 270 auf der Photovoltaik-Seite, KfW 297/298 als Neubauprogramm auf der Flachdach-Seite), hier korrigiert. `npm run dev:web` (Vite direkt, läuft unter Windows) und `npm run preview` ergänzt | ✅ live (PR #84, gemergt 30.09.2026 07:25:10 MESZ; Stufe B, 8 Dateien; Gate eingehalten: **55 h 35 min** nach R3; Netlify `6abc9d3d…`, `commit_ref 3681374`, `published_at 07:25:50 MESZ`, `state ready`, `plugin_state success`, Secret-Scan 726/0; IndexNow-Lauf #55 grün; Checks-Lauf #45 grün, erstmals mit Förder-Check; Prerender-Check-Lauf #16 grün) — **Merge durch Tim** |
| **Doku/llms nach R1–R4** | Deploy-Log und Plandokument zu R1–R4, README (`dev:web`); in `llms.txt`/`llms-full.txt` das Gründach nicht mehr pauschal „KfW-gefördert“, sondern BEG EM (BAFA) im Rahmen einer energetischen Sanierung; neue `foerder:check`-Regel `gruendach-kfw` (13 Regeln). Wegen der `llms*.txt` als Deploy geführt | ✅ live (PR #85, gemergt 02.10.2026 10:58:33 MESZ; Stufe A, 6 Dateien; Gate eingehalten: **51 h 33 min** nach R4; Netlify `6abf723b…`, `commit_ref d1629ea`, `published_at 10:59:10 MESZ`, `state ready`, `plugin_state success`, Secret-Scan 728/0; IndexNow-Lauf #56 grün; Checks-Lauf #47 grün; Prerender-Check-Lauf #18 grün) — **Merge durch Tim**. Netlify lud 66 Dateien neu, weil das Builddatum im `ExpertenBlock` in den Oktober wechselte |
| **VELUX D8** | WebMCP-Aktivierung ohne Codeänderung: `netlify.toml` setzt nur im Production-Kontext `VITE_WEBMCP_ENABLED="true"` und `VITE_WEBMCP_ORIGINS="https://www.rex-bedachung.de"`. Kein Chrome-Origin-Trial-Token (Entscheidung Tim). Vorabtest der zehn Agentenfälle auf einer eigens aktivierten Deploy-Preview (PR #86, geschlossen) im Codex-In-App-Browser 26.930.31730: alle vier Tools registriert, Goldwerte identisch (2.104 € / 316 € / 421 €), Fälle 1–3 und 5–10 bestanden, Fall 4 (echtes Foto) offen; von Tim als Abnahme akzeptiert. Lokal geprüft: Tools nur auf `www…/velux-preisrechner-bochum`, nicht auf der Apex-Domain, fremden Previews oder anderen Seiten; kein Origin-Trial-Meta-Tag | ✅ live (PR #87, gemergt 04.10.2026 11:00:43 MESZ; Stufe C, 2 Dateien; Gate eingehalten: **48 h 2 min** nach #85; Netlify `6ac215bc…`, `commit_ref bf608e0`, `published_at 11:01:23 MESZ`, `state ready`, `plugin_state success`, Secret-Scan 729/0; IndexNow-Lauf #57 grün; Checks-Lauf #50 grün; Prerender-Check-Lauf #19 grün) — **Merge durch Tim**. Netlify lud 66 Dateien neu, der Production-Build unterscheidet sich vom Preview-Build durch das Flag. **Live-Nachprüfung am 04.10.2026 bestanden:** ChatGPT Desktop für Windows, Modus „Arbeiten“, GPT-5.6 Sol (Hoch), Seite im eingebauten Browser; die KI nannte alle vier `rex_velux_*`-Tools, rief `rex_velux_calculate_estimate_v1` auf und lieferte für die vorher unbekannte Konfiguration 2 × GGL SK06 ENERGIE PLUS mit SSL exakt die Werte der zentralen Logik (6.743 € brutto, BEG bis 1.011 €, §35c bis 1.349 € = 472/472/405 €), mit Hinweis „nicht kombinierbar“; die Rechner-Oberfläche blieb unverändert (Tool ist lesend). Ein erster Durchlauf mit GPT-6 Astra (Hoch) lieferte die Goldwerte von Fall 1, hatte die Erwartungswerte aber im Prompt und zählt deshalb nur als Indiz |
| **PV-Förderaussage** | `DachPhotovoltaikBochum`: Förderabsatz und FAQ „Kann ich Dachsanierung und PV-Förderung kombinieren?“ präzisiert. Die NRW-Solardachpflicht schließt EEG-Vergütung und KfW 270 nicht grundsätzlich aus; Zuschüsse hängen vom jeweiligen Programm ab; in der NRW-Modernisierungsförderung ist nur der PV-Anteil oberhalb des gesetzlichen Mindestmaßes förderrelevant (FRL Nr. 4.4.5.1). Geprüft 04.10.2026 an Förderrichtlinie Öffentliches Wohnen NRW, progres.nrw Nr. 4.4, BauO NRW / SAN-VO, KfW-270-Merkblatt, BEG-Infoblatt 11.0 und Solares Bonn Nr. 3.3.2. Keine Notfall-Korrektur (Aussage zu pauschal, keine falsche Zahl) | ✅ live (PR #90, gemergt 06.10.2026 11:34:53 MESZ; Stufe A, 2 Dateien; Gate eingehalten: **48 h 34 min** nach dem letzten Produktionsdeploy (#87; das Doku-Deploy #89 lud keine neuen Dateien); Netlify `6ac4c0bf…`, `commit_ref 3e92b3c`, `published_at 11:35:36 MESZ`, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 731/0; IndexNow-Lauf #60 grün; Checks-Lauf #58 grün; Prerender-Check-Lauf #20 grün) — **Merge durch Tim** |
| **Datenschutz Preisrechner** | Umsetzung der Datenschutz-Prüfung vom 04.10.2026 (KI-gestützt, keine Rechtsberatung). `export-gate.ts`: Hinweis am Anfragebutton nennt Kontaktdaten, Konfiguration, Kostenschätzung, Förderantworten und Netlify als Hosting- und Formulardienstleister („Keine Weitergabe an Dritte“ entfällt). `VeluxPreisrechner.tsx`: „E-Mail“ ohne Stern, Mindestangabe „E-Mail oder Telefon“, Adresse optional. `Datenschutz.tsx`: Netlify/Netlify Forms, AVV, USA-Transfer (DPF, ergänzend SCC), verantwortliche Stelle (behebt toten Verweis), Rechtsgrundlagen Logs/Kontaktformular, Abschnitte Preisrechner und Speicherdauer (Netlify 3 Monate, Postfach ohne Auftrag 12 Monate), Beschwerderecht LDI NRW. `velux-ui-smoke.mjs` an neuen Hinweistext angepasst. PDF-Kopplung bewusst unverändert (Entscheidung Tim) | ✅ live (PR #91, gemergt 08.10.2026 13:38:36 MESZ; Stufe B, 5 Dateien; Gate eingehalten: **50 h 3 min** nach #90 (#92 Doku ohne neue Dateien); Netlify `6ac780be…`, `commit_ref 5c7114d`, `published_at 13:39:14 MESZ`, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 734/0; IndexNow-Lauf #62 grün; Checks-Lauf #61 grün; Prerender-Check-Lauf #21 grün) — **Merge durch Tim** |
| **Spamschutz Formulare** | `client/index.html`: versteckte Formulardefinitionen `kontakt` und `velux-preisrechner` entfernt. `client/public/formulare.html` (neu, `noindex`, nirgends verlinkt): dieselben Definitionen mit identischen Feldern plus `bot-field`, von Netlify beim Deploy erkannt. Ursache: WordPress-Scanner riefen `/wp-login.php` auf, erhielten die SPA-`index.html` mit Status 200 und schickten das versteckte Formular leer ab (7 von 11 Preisrechner-Einträgen). React-Formulare unverändert. Vorsorglich Stufe C (neue öffentlich erreichbare Datei) | ✅ live (PR #94, gemergt 10.10.2026 20:38:47 MESZ; Stufe C, 2 Dateien; Gate eingehalten: **55 h** nach #91 (#93 Doku ohne neue Dateien); Netlify `6aca8639…`, `commit_ref eb433b4`, `published_at 20:39:22 MESZ`, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 737/0; IndexNow-Lauf #64 grün; Checks-Lauf #65 grün; Prerender-Check-Lauf #22 grün; Formulartests Preview 08.10. und www 12.10. bestanden, Testeinträge gelöscht) — **Merge durch Tim** |
| **Indach-PV und BEG** | `DachPhotovoltaikBochum`: Produktkarten Turmalin/Tegalit korrigiert (Braas PV Premium = PV-Module anstelle der Ziegel/Dachsteine; „Keramikoptik“ und unbelegtes „Bewährt für großflächige Satteldächer“ entfernt); Förderblock um „Sonderfall Indach-PV“ und FAQ um die Ausnahme ergänzt (BEG EM förderrelevant als Teil der Gebäudehülle bei geförderter Dachdämmung, nur ohne EEG-Einspeisevergütung für diese Anlage). `Foerderung`: FAQ Neueindeckung um Indach-PV ergänzt, Linkkarte „Dach & Photovoltaik“ präzisiert. Quellen: BEG-Infoblatt Version 11.0 (Nr. 2, 7, 9.3), Richtlinie BEG EM vom 17.08.2026 (Nr. 8.6, TMA 1.1), Braas BMI 1596 und BMI 1160 | ✅ live (PR #97, gemergt 12.10.2026 01:04:51 MESZ; Stufe A, 2 Dateien; **⚠️ Gate verletzt: 28 h 26 min nach #94** — falsche Fensterangabe von Claude im PR, kein Rollback, siehe Stand 12.10.2026; Netlify `6acc1614…`, `commit_ref dde516b`, `published_at 01:05:24 MESZ`, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 739/0; IndexNow-Lauf #67 grün; Checks-Lauf #71 grün; Prerender-Check-Lauf #23 grün) — **Merge durch Tim** |
| **Datenschutz B1** | `client/index.html`: ProvenExpert-Rich-Snippet (`pe-richsnippets`, `richsnippet.js`) entfernt; es lieferte nur „wrong plan(1003)“, übertrug aber die Besucher-IP. `Home.tsx`: ProSeal-Widget (`proseal-v2.js`, `googleStars`) entfernt, stattdessen reiner Link „Bewertungen auf ProvenExpert ansehen“; Kennzahl „4,48 ★“ bleibt als Text. `Contact.tsx`: Einwilligungshinweis vor „Google Maps laden“ mit Links auf §7 und Googles Datenschutzerklärung; Button „Karte deaktivieren / Einwilligung widerrufen“ (Formulareingaben bleiben erhalten). `Datenschutz.tsx` §7: Google Maps als 2-Klick-Lösung (Zweck, Freiwilligkeit, Daten, Art. 6 Abs. 1 lit. a DSGVO und § 25 Abs. 1 TDDDG, Widerruf, Speicherdauer, DPF), Links zu anderen Anbietern, Anker `#google-maps`. Codex-Gegenlesung 12.10.2026 (keine Rechtsberatung) umgesetzt; Google LLC im DPF-Verzeichnis Active | ✅ live (PR #99, gemergt 15.10.2026 12:16:12 MESZ; Stufe B, 4 Dateien; Gate eingehalten: **83 h 11 min** nach #97 (#98 Doku ohne neue Dateien); Netlify `6ad0a7ee…`, `commit_ref 95a088a`, `published_at 12:16:51 MESZ`, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 741/0; IndexNow-Lauf #69 grün; Checks-Lauf #79 grün; Prerender-Check-Lauf #24 grün; lokaler Browsertest: ohne Klick 0 Requests an fremde Hosts) — **Merge durch Tim** |
| **Header Desktop** | `Navigation.tsx` (nur Tailwind-Klassen): horizontale Navigation ab `xl` statt `lg`, Innenabstand der Punkte `px-4` → `px-2`; zwischen 1024 und 1279 px Telefonnummer und „Angebot anfragen“ sichtbar plus Menü-Button, im Menü dort keine doppelten Buttons; ab 1280 px Logo-Bild statt Schriftzug; `shrink-0` an Logo und Button-Block. Behebt den horizontalen Überlauf (469/213/133/53 px bei 1024/1280/1440/1600 px) und das auf 0 px gedrückte Logo. Unter 1024 px unverändert | ✅ live (PR #100, gemergt 18.10.2026 19:23:53 MESZ; Stufe A, 1 Datei; Gate eingehalten: **79 h 7 min** nach #99 (#102 Doku ohne neue Dateien); Netlify `6ad500aa…`, `commit_ref 768dabc`, `published_at 19:24:30 MESZ`, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 743/0; IndexNow-Lauf #71 grün; Checks-Lauf #85 grün; Prerender-Check-Lauf #25 grün; vor dem Merge mit B1 kombiniert geprüft: kein Überlauf 390–1920 px) — **Merge durch Tim** |
| **S1 Layout-Shift** | `App.tsx`: Suspense-Platzhalter `<div className="flex-1" />` → `<div className="min-h-screen" />` mit Kommentar. Ursache: Beim Direktaufruf lazy geladener Unterseiten war der Platzhalter leer, der Footer sprang nach dem Laden des Routen-Chunks um rund 11.000 px nach unten. Lab-Messung Lighthouse 12.8.2 mobil (lokal): CLS 0,922 → 0 bis 0,022 auf `/flachdach-bochum`, `/dachreparatur-bochum`, `/referenzen`, `/velux-preisrechner-bochum`; Startseite unverändert. Neu im Repo-Root: `SEO-AUDIT-2026-10.md`, `SEO-UMSETZUNGSPLAN-2026-10.html` | ✅ live (PR #101, gemergt 20.10.2026 22:16:29 MESZ; Stufe A, 1 Code-Datei plus 2 Doku-Dateien im Repo-Root; Gate eingehalten: **50 h 52 min** nach #100 (#103 Doku ohne neue Dateien); Netlify `6ad7cc1f…`, `commit_ref 396d9f9`, `published_at 22:17:05 MESZ`, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 747/0; IndexNow-Lauf #73 grün; Checks-Lauf #89 grün; Prerender-Check-Lauf #26 grün) — **Merge durch Tim** |
| **B2 Aufräumen** | Redirects nur noch in `netlify.toml`: `client/public/_redirects` (ausgeliefert, verdoppelte die `firma.`-Regel), `public/_redirects` (veraltet, nicht ausgeliefert) und `netlify/public/_redirects` (leer) gelöscht. `VeluxPreisrechnerBochum.tsx`: verstecktes Formular `velux-preisrechner` entfernt; maßgeblich für die Formularerkennung ist seit #94 `client/public/formulare.html`. Dazu im selben Commit der Deploy-Log zu #101 | ✅ live (PR #104, gemergt 22.10.2026 23:05:38 MESZ; Stufe C, 5 Dateien inkl. Root-Doku; Gate eingehalten: **48 h 49 min** nach #101; Netlify `6ada7aa4…`, `commit_ref 547565f`, `published_at 23:06:14 MESZ`, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 745/0, **31 redirect rules** (vorher 32); Formulare `kontakt` und `velux-preisrechner` erkannt; IndexNow-Lauf #74 grün; Checks-Lauf #92 grün; Prerender-Check-Lauf #27 grün) — **Merge durch Tim** |
| **W1 WebMCP/Rechner-Link** | WebMCP-Bestätigungspflicht (Befund Fall 4 aus `WEBMCP.md`): `resolve` liefert bei `confirmation_required` `userConfirmationRequired` und `agentInstruction`; `apply` hat das Feld `existingWindowConfirmed` und lehnt Größen aus einer unbestätigten Zuordnung ohne Bestätigung mit `CONFIRMATION_REQUIRED` ab (gemerkt werden nur Größencodes, für die Lebensdauer der Seite). Rechner-Link im Fragment ohne Kontaktdaten (`client/src/lib/velux/deeplink.ts`, Version 1, höchstens 10 Positionen und 1.000 Zeichen, dieselben Validatoren wie WebMCP; ungültiger Link oder andere Version → leerer Rechner mit Hinweis); `calculate` und `apply` liefern `calculatorUrl`. Texte zentral in `content.ts`, Fehlercode in `validate.ts`; keine eigene Preis- oder Förderlogik. Tests in `estimate:check`, `webmcp-smoke` und `velux-ui-smoke` | ✅ live (PR #107, gemergt 26.10.2026 15:49:59 MEZ; Stufe B, 8 Dateien; eigener WebMCP-Deploy, Freigabe durch Tims Merge; Gate eingehalten: **89 h 44 min** nach #104 (#106 Doku ohne neue Dateien); Netlify `6adf6899…`, `commit_ref 8b83e44`, `published_at 15:50:45 MEZ`, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 748/0, 31 redirect rules; IndexNow-Lauf #76 grün; Checks-Lauf #97 grün; Prerender-Check-Lauf #28 grün) — **Merge durch Tim** |
| **Abhängigkeiten** | `npm audit fix` ohne `--force` (nur Lockfile; u. a. `express` 4.22.3 mit `proxy-addr` 2.0.8, `vite` 5.4.21, `rollup` 4.64.12, `postcss` 8.5.31, `browserslist` 4.29.4), `drizzle-orm` ^0.39.1 → ^0.45.4, `sharp` und `tailwindcss-animate` nach `devDependencies`. `npm audit --omit=dev`: 30 → 0 Meldungen; gesamt 39 → 15 (nur Build- und Dev-Werkzeuge, nur per Major-Sprung lösbar). `dist/public`: gleiche Dateiliste, Abweichungen nur durch Rollup-Codegen, CSS-Präfixe und entfernte, ungenutzte Eigenschaften (Details in #105). Erstellt in einer anderen Sitzung | ✅ live (PR #105, gemergt 28.10.2026 16:33:34 MEZ; Stufe C (vorsorglich), 2 Dateien; Gate eingehalten: **48 h 43 min** nach #107 (#108 Doku und CI ohne neue Dateien); ohne „Update branch“ gemergt, Kombination mit W1 durch Checks-Lauf #100 und lokal geprüft; Netlify `6ae215d0…`, `commit_ref 54ac8f4`, `published_at 16:34:11 MEZ`, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 750/0, 31 redirect rules; Formulare erkannt; IndexNow-Lauf #78 grün; Checks-Lauf #100 grün; Prerender-Check-Lauf #30 grün) — **Merge durch Tim** |
| **D1 Doku zu W1** | `llms.txt`/`llms-full.txt`: Rechner-Link (Format, Grenzen, Werte; keine Kontaktdaten, kein Versand, unverbindliche Schätzung im Browser), Hinweis auf `rex_velux_*` und `calculatorUrl`, Preis-Satz angeglichen. `WEBMCP.md`: Bestätigungspflicht und Rechner-Link, Kompatibilitätstabelle, Nachtest Fall 4 (26.10.2026, bestanden). `estimate:check` prüft die Beispiel-Links in `llms*.txt`. Deploy-Log zu #105, Plan-Datei nach `main` | ✅ live (PR #109, gemergt 31.10.2026 10:19:54 MEZ; Stufe A, 6 Dateien; Gate eingehalten: **65 h 46 min** nach #105; Netlify `6ae5b2bb…`, `commit_ref 0fc6a03`, `published_at 10:20:35 MEZ`, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 752/0, 31 redirect rules, „All files already uploaded“ trotz geänderter `llms*.txt` (vom Deploy-Preview hochgeladen, siehe Stand 31.10.2026); IndexNow-Lauf #79 grün; Checks-Lauf #102 grün; Prerender-Check-Lauf #31 grün) — **Merge durch Tim** |
| **Abhängigkeiten (Sicherheit)** | `body-parser` 2.4.0 / 1.20.9, `multer` 2.5.0, `zod` ^4.6.7, `drizzle-zod` ^0.8.3, `zod-validation-error` entfernt; `npm audit --omit=dev`: 4 hohe Meldungen → 0 | ✅ live (PR #113, gemergt 02.11.2026 18:23:03 MEZ; 2 Dateien; Gate eingehalten: **56 h 3 min** nach #109; Netlify `6ae8c6fa…`, `commit_ref 6229990`, `published_at 18:23:42 MEZ`, `state ready`, `plugin_state success`, Secret-Scan 754/0, **66 neue Dateien** (Monatswechsel `__BUILD_DATE__`); IndexNow-Lauf #81 grün; Checks-Lauf #110 grün) — **Merge durch Tim** |
| **P1 Typenschild-Foto** | Optionales Foto des Typenschilds (im Browser gedreht, auf 2.000 px verkleinert, neu als JPEG ohne EXIF/GPS, ≤ 5 MB), Versand als Multipart mit 45 s Zeitlimit, Herkunftsfeld `quelle` (Aufmerksam geworden / im Rechner eingegeben, per KI oder per Rechner-Link übernommen, unverändert/geändert), Datenschutztext (Codex gegengelesen), Tests in `velux-ui-smoke` und `webmcp-smoke` | ✅ live (PR #111, gemergt 04.11.2026 18:25:17 MEZ als Merge-Commit; Stufe B, 8 Dateien; Gate eingehalten: **48 h 1 min** nach #113; Netlify `6aeb6a80…`, `commit_ref c0417de`, `published_at 18:26:12 MEZ`, `state ready`, `plugin_state success`, Secret-Scan 756/0, 66 neue Dateien, 31 redirect rules; Formular `velux-preisrechner` mit `quelle` und `typenschild`; IndexNow-Lauf #82, Checks-Lauf #112 und Prerender-Check-Lauf #34 grün, rund 15 min in der GitHub-Warteschlange) — **Merge durch Tim** |
| **P4b Deploy 1** | `netlify/functions/mcp.mts`: lesender MCP-Endpunkt `/mcp` (Optionen, Typenschild-Zuordnung, Kostenschätzung mit `calculatorUrl`), nur Live-Domain und Previews, 64-KB-Grenze, Rate-Limit 60/60 s je IP; `scripts/mcp-check.ts` (18 Prüfungen) und CI-Schritt; SDK 1.32.1 und `@netlify/blobs` 11.1.7 | ✅ live (PR #115, gemergt 11.11.2026 21:32:45 MEZ per Squash; Stufe C, 5 Dateien; Gate eingehalten: rund 7 Tage nach #111; Netlify `6af4d0f0…`, `commit_ref 18f0c38`, `published_at 21:33:31 MEZ`, `state ready`, `plugin_state success`, Secret-Scan 760/0, „All files already uploaded“ (Paketänderung, daher Produktionsdeploy), Rate-Limit-Regel aktiv; CI auf dem PR grün) — **Merge durch Tim** |
| **P4b Deploy 2** | `prepare`/`submit` mit Bindung an die bestätigte Zusammenfassung (SHA-256), atomarer Reservierung und Zuständen, Tageskontingent 50 über atomare Plätze, Versand an Netlify Forms; `client/src/lib/velux/inquiry.ts` (neu, `konfiguration` aus dem Rechner verschoben); Datenschutzabschnitt „Anfragen über ChatGPT (Rex-Plugin)“; `mcp-check` 51 Prüfungen | ✅ live (PR #116, gemergt 14.11.2026 00:03:56 MEZ per Squash; Stufe C, 5 Dateien; Gate eingehalten: **50 h 31 min** nach Deploy 1; Netlify `6af7975e…`, `commit_ref 0ae9271`, `published_at 00:04:39 MEZ`, `state ready`, `plugin_state success`, Secret-Scan 762/0, 66 neue Dateien, Rate-Limit-Regel aktiv, Formularfelder unverändert; Codex-Gegenlesung umgesetzt; Preview-Test Tim bestanden; CI auf dem PR grün) — **Merge durch Tim** |
| **Korrekturpaket MCP** | `netlify/functions/mcp.mts`: Annotationen `readOnlyHint`/`destructiveHint`/`openWorldHint` für alle fünf Tools, `submit` destruktiv; `prepare` ohne Speicherzugriff, Aufräumen nur bei `submit`. `scripts/mcp-check.ts`: 59 Prüfungen. `Datenschutz.tsx`: Anker `#chatgpt-plugin`, Rückfluss an ChatGPT/OpenAI, Löschzeitpunkt. `MCP.md` | ✅ live (PR #118, gemergt 17.11.2026 per Squash, `59cf4f2`; Stufe C, 4 Dateien; Gate eingehalten: **87 h 53 min** nach #116 bzw. 87 h 33 min nach #117; Netlify `6afc6b1c…`, `commit_ref 59cf4f2`, `published_at 15:58:17 MEZ`, `state ready`, `plugin_state success`, Secret-Scan 765/0, 66 neue Dateien, 31 Redirect-Regeln, Rate-Limit-Regel aktiv (60/60, `sliding_window`), Formularfelder unverändert; Checks-Lauf #127, Prerender-Check #37 und IndexNow #87 grün; Codex-Gegenlesung umgesetzt; Preview-Test Tim bestanden, TEST-Eintrag gelöscht; `tools/list` live noch durch Tim per „Tools aktualisieren“ zu bestätigen) — **Merge durch Tim** |
| **S2 Sitemap-Daten** | `client/public/sitemap.xml`: `lastmod` je URL auf den Tag der letzten inhaltlichen Änderung (Datumstabelle E2 aus `SEO-UMSETZUNGSPLAN-2026-10`, Startseite 15.10.2026), 29 von 30 Werten geändert. `scripts/indexnow-submit.mjs` mit `--changed-since <git-ref>`; `indexnow.yml` übergibt `github.event.before` (Checkout mit voller Historie): gemeldet werden nur URLs mit geändertem `lastmod`, `workflow_dispatch` und `npm run indexnow:submit` melden alle. Neu: §5 Schritt 3a | ✅ live (PR #120, gemergt 20.11.2026 17:41:57 MEZ per Squash, `13edc49`; Stufe B, 4 Dateien; Gate eingehalten: **73 h 43 min** nach #118; Netlify `6b007858…`, `commit_ref 13edc49`, `published_at 17:42:45 MEZ`, `state ready`, `plugin_state success`, Secret-Scan 767/0, 31 Redirect-Regeln, „All files already uploaded“ (von der Preview); IndexNow #89: 29 URLs, HTTP 200; Checks-Lauf #132 grün; Prerender-Check #38 grün) — **Merge durch Tim** |
| **S5a Schema** | Fünf Seiten (`Dachreparatur`, `DachwartungBochum`, `BauklempnereiBochum`, `GruendachBochum`, `SturmschadenDach`): alle JSON-LD-Blöcke zu einem `@graph` mit `#webpage`, `#breadcrumb`, `#service`, `#faq`, `#article` (Sturmschaden zusätzlich `#howto`, E4); doppelte Services zusammengeführt, `provider` nur als Verweis; `dateModified` aus E2 in WebPage und Article, `datePublished` nur wo belegt (Gründach); Gründach `dateModified` 01.03. → 23.09. und Host www. `OrganizationSchema.tsx`: `sameAs` + Wikidata Q138609267. `sitemap.xml`: fünf `lastmod` auf 22.11.2026. `WIKIDATA.md`: QID und Nacharbeiten. Sichtbarer Inhalt unverändert (Vorher/Nachher-Vergleich der gerenderten JSON-LD) | ✅ live (PR #121, gemergt 22.11.2026 20:29:25 MEZ per Squash, `9e787f3`; Stufe B, 8 Dateien; Gate eingehalten: **50 h 46 min** nach #120 (#122 war reine Doku); Netlify `6b034297…`, `commit_ref 9e787f3`, `published_at 20:30:12 MEZ`, `state ready`, `plugin_state success`, Secret-Scan 769/0, 66 neue Dateien, 31 Redirect-Regeln; IndexNow #91: 5 URLs, HTTP 200; Checks-Lauf #137 grün; Prerender-Check #39 grün) — **Merge durch Tim** |
| **S4 Vorschaubilder** | Sechs neue WebP-Vorschaubilder (800 px, Qualität 80, Geotag der Firmenadresse wie im Original) für `gruendach-extensiv-sedum-…`, `fensterbank-zinkblech-…`, `velux-dachfenster-doppelanlage-…`, `dacheindeckung-tonziegel-velux-…`, `velux-dachfenster-3er-…`, `tondach-dachziegel-bochum-typ4` (zusammen 1.744 KB → 304 KB). `References.tsx`: Feld `thumb`, Kachel und Lightbox-Miniaturen laden `thumb ?? src`, Lightbox das Original. Originale unverändert (auch auf anderen Seiten und in `llms.txt`). Kein `lastmod` | ✅ live (PR #124, gemergt 24.11.2026 21:53:47 MEZ per Squash, `01abdee`; Stufe B, 7 Dateien; Gate eingehalten: **49 h 23 min** nach #121 (#123 war reine Doku); Netlify `6b05f95d…`, `commit_ref 01abdee`, `published_at 21:54:36 MEZ`, `state ready`, `plugin_state success`, Secret-Scan 777/0, 66 neue Dateien, 31 Redirect-Regeln; IndexNow #93: nichts zu melden; Checks-Lauf #142 grün; Prerender-Check #40 grün) — **Merge durch Tim** |
| **S5b Schema** | Sieben Seiten (`DachrinnenBochum`, `BitumenVsPvc`, `AufsparrendaemmungBochum`, `DachgaubeBochum`, `SteildachFoerderungBochum`, `SteildachUndichtBochum`, `DachPhotovoltaikBochum`): je ein `@graph` mit `#webpage`, `#breadcrumb`, `#service`, `#faq`, `#article` (PV zusätzlich `#howto`, E4); Werte per Skript aus dem bisher ausgelieferten Schema übernommen, `provider` nur als Verweis; `dateModified` aus E2 in WebPage und Article, `datePublished` wo vorhanden (17.03.2026). `sitemap.xml`: sieben `lastmod` auf 26.11.2026 (Merge erst 27.11., Korrektur mit dem nächsten Sitemap-Paket). Sichtbarer Inhalt unverändert (Vorher/Nachher-Vergleich der gerenderten JSON-LD) | ✅ live (PR #126, gemergt 27.11.2026 07:21:56 MEZ per Squash, `1810309`; Stufe B, 8 Dateien; Gate eingehalten: **57 h 27 min** nach #124 (#125 war reine Doku); Netlify `6b092187…`, `commit_ref 1810309`, `published_at 07:22:37 MEZ`, `state ready`, `plugin_state success`, Secret-Scan 779/0, 66 neue Dateien, 31 Redirect-Regeln; IndexNow #95: 7 URLs, HTTP 200; Checks-Lauf #146 grün; Prerender-Check #41 grün) — **Merge durch Tim** |
| **S3a Kontrast und Startseite** | Zehn Buttons `bg-blue-400` → `bg-blue-700` (6,70 : 1) auf acht Seiten; Gründach-Button auf `/flachdach-bochum` weiß mit `text-emerald-800` (7,68 : 1), mit Umbruch (behebt 100 px seitlichen Überlauf bei 390 px). `Home.tsx`: H1 „rund ums Dach“; Kennzahl „4,6 ★ – 18 Google-Bewertungen, Stand 11/2026“ statt „4,48 ★ ProvenExpert“ (kein `AggregateRating`); Bewertungsbereich „Auszüge aus unseren Google-Bewertungen“ mit Hinweis nach § 5b Abs. 3 UWG; ProvenExpert-Link entfernt. `Datenschutz.tsx`: ProvenExpert gestrichen, H1 bei 390 px ohne Überlauf. `sitemap.xml`: `/` auf 29.11.2026, die sieben S5b-Seiten auf 27.11.2026 | ✅ live (PR #128, gemergt 29.11.2026 10:22:58 MEZ per Squash, `35ad288`, Dateibaum identisch mit dem geprüften `163c51b`; Stufe A, 11 Dateien; Gate eingehalten: **51 h 0 min** nach #126 (#127 war reine Doku); Netlify `6b0beef5…`, `commit_ref 35ad288`, `published_at 10:23:38 MEZ`, `state ready`, `plugin_state success`, Secret-Scan 781/0, 66 neue Dateien, 31 Redirect-Regeln; IndexNow #97: 8 URLs, HTTP 200; Checks-Lauf #150 grün; Prerender-Check #42 grün, sechs Kern-URLs im ersten Versuch) — **Merge durch Tim** |
| **S6 Interne Verlinkung** | 19 kontextuelle Links nach Freigabe E5 (Tim, 01.12.2026). Quellseiten im Inhalt: VELUX-Austausch 4 → 8, VELUX-Rollläden 3 → 5, Steildach-Förderung 3 → 6, Steildach undicht 4 → 7, Bitumen oder PVC 4 → 8, `/leistungen` 2 → 5. `FAQ.tsx`: Antworten mit `forceMount` immer im HTML (vorher für Crawler unsichtbar), Verweise unter vier Antworten, Link auf `/leistungen`. `DachsanierungBochum`, `WannLohntSichDachsanierung`, `Dachreparatur`: Verweise in Karten, Einleitungen, FAQ. `ServiceCard` mit `ReactNode`; Startseite und `/leistungen`: Austausch und Rollläden in der Dachfenster-Karte. `sitemap.xml`: sechs `lastmod` auf 01.12.2026; `dateModified` unverändert | ✅ live (PR #130, gemergt 01.12.2026 13:52:32 MEZ per Squash, `fe8af04`, `client/` identisch mit dem geprüften `7e0a395`; Stufe A, 8 Dateien; Gate eingehalten: **51 h 28 min** nach #128 (#129 war reine Doku); Netlify `6b0ec313…`, `commit_ref fe8af04`, `published_at 13:53:19 MEZ`, `state ready`, `plugin_state success`, Secret-Scan 783/0, 66 neue Dateien, 31 Redirect-Regeln; IndexNow #99: 6 URLs, HTTP 200; Checks-Lauf #155 grün; Prerender-Check #43 grün im ersten Versuch) — **Merge durch Tim** |
| **S3b Kontrast im Preisrechner** | Nur Farbklassen (plus `aria-label` am Entfernen-Knopf), Logik unverändert. `VeluxPreisrechner`: inaktive Schritte `text-slate-400` → `600` (2,34 → 6,9 : 1), Hinweistexte, „(optional)“, Uw-Werte, Material/Einbau, Pflichtfeld-, Foto- und Datenschutzhinweis `text-slate-400` → `500` (2,56 → 4,76 : 1), Regelstand → `600`, Preise in Rollladen-/Rollo-Knöpfen `opacity-70` → `90`. `VeluxPreisrechnerBochum`: THERMO-Kachel `bg-slate-50` statt `opacity-70`, Quellenhinweis `text-slate-500`. `Home.tsx`: Überschrift „Bewertungen auf Google“. `sitemap.xml`: `/` auf 2026-12-03 | ✅ live (PR #132, gemergt 04.12.2026 15:39:50 MEZ per Squash, `218630a`; Stufe A, 4 Dateien; Gate eingehalten: **73 h 46 min** nach #130 (#131 war reine Doku); Netlify `6b12d0b8…`, `commit_ref 218630a`, `published_at 15:40:29 MEZ`, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 785/0, 66 neue Dateien, 31 Redirect-Regeln; IndexNow #101: 1 URL, HTTP 200; Checks-Lauf #162 grün; Prerender-Check #45 grün im ersten Versuch; Live-Stichprobe Kontrast min. 4,55 : 1) — **Merge durch Tim** |
| **P-BEG Förder-Prüffrist** | `funding.ts`: `RULES.beg.lastReviewedAt` 2026-12-01, `validThrough` 2026-12-31 → 2027-03-31 nach Primärquellenprüfung (Richtlinie BEG EM 17.08.2026, BAnz AT 27.08.2026 B1; BAFA-Infoblatt 11.1); `RULES.tax35c` unverändert (31.12.2026, JStG 2026). `estimate:check`: abgelaufene Frist warnt nur (F5 a); `mcp-check` + neu `velux-reference-date.ts`: Goldwerte am letzten gültigen Tag. `llms*.txt`: Stand-Zeile Förderabschnitt. `FOERDER-WIEDERVORLAGE-2026-12.md` (Root-Doku, mitgezählt). Sichtbar nur „geprüft am 01.12.2026“; kein Preis, kein Förderbetrag geändert | ✅ live (PR #133, gemergt 06.12.2026 23:06:53 MEZ per Squash, `afe4521`; Stufe B, 7 Dateien; Gate eingehalten: **55 h 27 min** nach #132 (#135 war reine Doku); Netlify `6b15dc7f…`, `commit_ref afe4521`, `published_at 23:07:37 MEZ`, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 789/0, 66 neue Dateien, 31 Redirect-Regeln; IndexNow #103: 0 URLs (Sitemap unverändert); Checks-Lauf #166 grün; Prerender-Check #46 grün im ersten Versuch; Live-Stichprobe: Beträge unverändert) — **Merge durch Tim** |
| **S5c Schema** | Je ein Seiten-`@graph` auf `VeluxAustausch` (WebPage, BreadcrumbList, Service, FAQPage, HowTo), `VeluxRolllaeden` (WebPage, BreadcrumbList, Service, FAQPage) und `WannLohntSichDachsanierung` (WebPage, BreadcrumbList, FAQPage, Article); Werte unverändert übernommen, `Offer`/`MonetaryAmount` auf VELUX-Austausch unverändert, `provider` nur als Verweis auf `#organization`. `dateModified` 2026-08-30 / 2026-09-01 / 2026-12-01. `OrganizationSchema.tsx`: `creator` des `#primaryimage` als `Organization` (GSC-Befund „Ungültiger Objekttyp für creator“), Organisationsknoten unverändert. `sitemap.xml`: `lastmod` der drei Seiten 2026-12-08. Sichtbarer Inhalt unverändert | ✅ live (PR #134, gemergt 08.12.2026 23:57:26 MEZ per Squash, `7e25a56`; Stufe B, 5 Dateien; Gate eingehalten: **48 h 50 min** nach #133 (#136 war reine Doku); Netlify `6b188b58…`, `commit_ref 7e25a56`, `published_at 23:58:07 MEZ`, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 791/0, 66 neue Dateien, 31 Redirect-Regeln; IndexNow #105: 3 URLs, HTTP 200; Checks-Lauf #172 grün; Prerender-Check #47 grün im ersten Versuch; Live-Stichprobe: JSON-LD live = Preview) — **Merge durch Tim** |
| **P1 Abmahn-Sofortpaket** | Umsetzung P1-a/c/d aus `ABMAHN-AUDIT-2026-12.md`. `Impressum.tsx`: OS-Abschnitt/Link gestrichen (S-1), § 5 DDG statt TMG (I-3), gesetzliche Berufsbezeichnung Dachdeckermeister – Tim Rex (I-2), HWK Dortmund mit Anschrift (I-4), HwO mit Link (I-1), VSBG „weder bereit noch verpflichtet“ (S-2), § 18 Abs. 2 MStV (I-5), Haftungs-/Urheberrechtstext ohne Normzitate gekürzt (I-6); Standardformulierung ohne Anwaltsprüfung (Entscheidung Tim). `Contact.tsx`: Anke-Zitat wortgleich zur Startseite, Quelle, § 5b-Hinweis (W-13). `Dachreparatur.tsx`: „und mit Garantie“ gestrichen (W-5). `Home.tsx`, `DachfensterBochum.tsx`: kein Roto-Fachbetriebs-/Spezialistenstatus (M-1). `sitemap.xml`: `lastmod` 2026-12-11 für `/`, `/kontakt`, `/dachreparatur-bochum`, `/dachfenster-bochum` | ✅ live (PR #139, gemergt 10.12.2026 23:59:34 MEZ per Squash, `fe0972a`; Stufe A, 6 Dateien; Gate eingehalten: **48 h 2 min** nach #134 (#138 war reine Doku); Netlify `6b1b2ed8…`, `commit_ref fe0972a`, `published_at` 11.12.2026 **00:00:16 MEZ**, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 793/0, 66 neue Dateien, 31 Redirect-Regeln; IndexNow #107: 4 URLs, HTTP 200; Checks-Lauf #177 grün; Prerender-Check #48 grün im ersten Versuch; Live-Stichprobe bestanden) — **Merge durch Tim** |
| **P1-b Preiskorrektur** | Umsetzung W-1/W-2 aus `ABMAHN-AUDIT-2026-12.md`, Korrektur bestehender Preisangaben (keine neue Preisangabe). `VeluxAustausch.tsx`: „ab 1.000 €“ → „ab 1.323 € inkl. 19 % MwSt.“ in Einleitung, Preiskarte Standard, FAQ (inkl. FAQPage), Schema-`description`, OG/Twitter; `Offer.price` 1323 mit `PriceSpecification` `valueAddedTaxIncluded`, HowTo `estimatedCost` 1323. `DachfensterBochum.tsx`: FAQ und Teaser 1.323 € inkl. MwSt. `VeluxPreisrechnerBochum.tsx`: „ab ca. 1.800 € netto“ → „ab ca. 2.100 € (inkl. 19 % MwSt.)“ (Text + FAQ). Werte aus `client/src/lib/velux` (GGL CK02 THERMO 1.112/1.323 €, GGU MK08 ENERGIE 1.768/2.104 €). `sitemap.xml`: `lastmod` 2026-12-13 für die drei URLs. Offen (Januar 2027): Staffel „ab ca. 1.500/1.800 €“ ohne MwSt.-Angabe, Spannen Reparatur/Rinne/Rollladen netto → brutto | ✅ live (PR #140, gemergt 13.12.2026 09:52:51 MEZ per Squash, `3ff538a`; Stufe B, 4 Dateien; Gate eingehalten: **57 h 53 min** nach #139; Netlify `6b1e5ce5…`, `commit_ref 3ff538a`, `published_at` 13.12.2026 **09:53:28 MEZ**, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 794/0, 66 neue Dateien, 31 Redirect-Regeln; IndexNow #109: 3 URLs, HTTP 200; Checks-Lauf #181 grün; Prerender-Check #49 grün im ersten Versuch; Live-Stichprobe bestanden, Rechner GGL CK02 THERMO = 1.323 € brutto. Doku #141 (`3648b1d`) danach als eigener Deploy `6b1e5d06…`, 09:54:12 MEZ, ohne geänderten Build-Inhalt, nicht gate-relevant) — **Merge durch Tim** |
| **Folgepaket Schema** | `Foerderung.tsx`: `creator` im `#primaryimage` als `Organization` (Name, URL) wie #134. `OrganizationSchema.tsx`: `foundingYear` → `foundingDate` (1984). `VeluxAustausch.tsx`, `VeluxRolllaeden.tsx`: `dateModified` als `YYYY-MM-DDT00:00:00+02:00` (Werte unverändert); Markenschreibweise „Velux“ → „VELUX“ (Text, FAQ/FAQPage, HowTo, Breadcrumb, Service, OG/Twitter), außerdem 2× auf `/foerderung` (Schema-`description`, `og:description`). `sitemap.xml`: `lastmod` 2026-12-15 für die beiden VELUX-Seiten | ✅ live (PR #143, gemergt 15.12.2026 10:29:40 MEZ per Squash, `5658f4e`; Stufe B, 5 Dateien; Gate eingehalten: **48 h 36 min** nach #140 (#141, #142 waren reine Doku); Netlify `6b210886…`, `commit_ref 5658f4e`, `published_at` 15.12.2026 **10:32:43 MEZ**, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 797/0, 66 neue Dateien, 31 Redirect-Regeln; IndexNow #111: 2 URLs, HTTP 200; Checks-Lauf #186 grün; Prerender-Check #50 grün im ersten Versuch; Live-Stichprobe: JSON-LD live = Preview) — **Merge durch Tim** |
| **P2-c Preisspannen brutto und Rest P1-b** | Netto-Richtwerte mit 19 % MwSt. auf brutto, gekennzeichnet „inkl. 19 % MwSt.“: `Dachreparatur.tsx` (Rinne partiell 180–360 €, Flachdach Einzelstelle 240–600 €), `BauklempnereiBochum.tsx` (Liste, FAQ/FAQPage: Alu 35–70 €/m, Zink 60–105 €/m, Fallrohr 50–85 €/m), `DachrinnenBochum.tsx` (Alu/Zink wie oben), `DachfensterBochum.tsx` (Rollladen-Karte ab ca. 890 € inkl. MwSt.; FAQ/FAQPage ohne Staffel 1.500/1.800 €), `VeluxAustausch.tsx` (zwei Preiskarten „Preis nach Aufmaß“). `sitemap.xml`: `lastmod` der fünf Seiten **2026-12-19** statt Livedatum 17.12. (Korrektur im nächsten Paket mit `sitemap.xml`) | ✅ live (PR #145, gemergt 17.12.2026 22:51:55 MEZ per Squash, `b808ac9`; Commit-Titel „geplant 19.12., nach Dachanimation“ veraltet; Stufe B, 6 Dateien; Gate eingehalten: **60 h 20 min** nach #143 (#144 Doku, #149 Tooling); Netlify `6b24597c…`, `commit_ref b808ac9`, `published_at` 17.12.2026 **22:53:08 MEZ**, `state ready`, `plugin_state success`, Prerender-Function vorhanden, Secret-Scan 800/0, 66 neue Dateien, 31 Redirect-Regeln; IndexNow #114: 5 URLs, HTTP 200; Checks-Lauf #202 grün; Prerender-Check #52 grün im ersten Versuch; Live-Stichprobe: Bruttowerte in Text/FAQ/FAQPage, keine Staffel mehr) — **Merge durch Tim** |
| **P2-a/b Datenschutz** | `Datenschutz.tsx`: Art.-21-Abschnitt, Netlify-Protokolle (Speicherdauer laut DPA), WhatsApp Business, Bewerbungen, WebMCP-Satz, Art. 7 Abs. 3, LDI NRW, Stand Dezember 2026. `ContactForm.tsx`: Datenschutzhinweis am Absende-Button. `sitemap.xml`: `/kontakt` 2026-12-20; vier #145-URLs auf 2026-12-17 korrigiert (`/dachfenster-bochum` offen, mit #147) | ✅ live (PR #148, gemergt 20.12.2026 14:12:56 MEZ per Squash, `ff1a09b`; Stufe A, 3 Dateien; Gate eingehalten: **63 h 20 min** nach #145; Netlify `6b27d459…`, `commit_ref ff1a09b`, `published_at` 20.12.2026 **14:13:32 MEZ**, `state ready`, `plugin_state success`, Secret-Scan 802/0; IndexNow #116: 5 URLs, HTTP 200; Checks #209 und Prerender-Check #53 grün; Live-Stichprobe ok) — **Merge durch Tim** |
| **Startseite 3D-Dachanimation** | `Dachreise.tsx`, `dachreise.css`, `player.ts`, `Home.tsx`: interaktiver Dachaufbau mit adaptiven Scroll-Medien, Bauder-Detailfenster, KI-Hinweis „KI-gestützte 3D-Visualisierung“ (KI-VO Art. 50). `media/dachreise.tar` + `client/public/dach/uhd.mp4` (26,8 MB), Entpacken in `vite.config.ts`. `sitemap.xml`: `/` 2026-12-22 | ✅ live (PR #150, gemergt 22.12.2026 15:06:21 MEZ per Squash, `437b32c`; Stufe B, 8 Dateien; Gate eingehalten: **48 h 53 min** nach #148; Netlify `6b2a83df…`, `commit_ref 437b32c`, `published_at` 22.12.2026 **15:07:17 MEZ**, `state ready`, `plugin_state success`, Secret-Scan 809/0; `dist/public` 32,5 → 84,9 MB, 164 → 232 Dateien; IndexNow #118: 1 URL (`/`), HTTP 200; Checks #215 und Prerender-Check #54 grün; Live-Stichprobe auf fünf Geräteprofilen ok) — **Merge durch Tim** |
| **§35c-Texte JStG 2026** | `Foerderung.tsx`, `DachsanierungBochum.tsx`, `DachfensterBochum.tsx`, `VeluxPreisrechnerBochum.tsx`, `llms.txt`, `llms-full.txt`: §35c für Maßnahmenbeginn ab 2027 (15 %, je 5 %, max. 30.000 €; BGBl. 2026 I Nr. 408), bisherige Fassung nur für vor 2027 begonnene Maßnahmen, Übergangsfälle an den Steuerberater. `foerder-check.mjs`: Regel `35c-altwerte`. `sitemap.xml`: vier Seiten 2026-12-24 | ✅ live (PR #147, gemergt 24.12.2026 17:28:48 MEZ per Squash, `336bc18`; Stufe B, 8 Dateien; Gate eingehalten: **50 h 22 min** nach #150; Netlify `6b2d4842…`, `commit_ref 336bc18`, `published_at` 24.12.2026 **17:29:31 MEZ**, `state ready`, `plugin_state success`, Secret-Scan 811/0; IndexNow #120: 4 URLs, HTTP 200; Checks #225 und Prerender-Check #55 grün; Live-Stichprobe ok) — **Merge durch Tim** |
| **§35c-Logik JStG 2026** | `client/src/lib/velux/funding.ts`: Regelwerk `estg-35c-2027` (ab 01.01.2027, 3 × 5 %, je höchstens 10.000 €, Basis bis 200.000 €, max. 30.000 €), vorher kein §35c-Betrag mit Steuerberater-Hinweis. `velux-reference-date.ts`, `velux-estimate-check.ts`, `mcp-check.ts`: Goldwerte 316 € (105/105/105), Grenzwerte 30.000 €. `sitemap.xml`: `/velux-preisrechner-bochum` 2026-12-26 | ✅ live (PR #146, gemergt 26.12.2026 18:15:29 MEZ per Squash, `6dce919`; Stufe C, 5 Dateien; Gate eingehalten: **48 h 46 min** nach #147; Netlify `6b2ff633…`, `commit_ref 6dce919`, `published_at` 26.12.2026 **18:16:20 MEZ**, `state ready`, `plugin_state success`, Secret-Scan 813/0; IndexNow #122: 1 URL, HTTP 200; Checks #230 und Prerender-Check #56 grün; Live-Stichprobe ok, Stichtagstest 01.01.2027 §35c 316 €) — **Merge durch Tim** |
| **Dachfenster-Animation Einbau** | `Fensterreise.tsx`, `fensterreise.css` (per `?inline`), `fensterreise/player.ts`, `dachreise/player.ts`, `DachfensterBochum.tsx`: Scroll-Animation „Einbau“ mit sieben beschrifteten Schichten (VELUX BGX, BDX 2000), eigener Medienordner `/dach/fenster/` mit Hochformat fürs Handy, KI-Hinweis. `media/dachfenster.tar`, Entpacken in `vite.config.ts`. `sitemap.xml`: `/dachfenster-bochum` 2026-12-29 | ✅ live (PR #154, gemergt 29.12.2026 11:20:11 MEZ per Squash, `952acca`; Stufe B, 8 Dateien; Gate eingehalten: **65 h 4 min** nach #146; Netlify `6b33895d…`, `commit_ref 952acca`, `published_at` 29.12.2026 **11:21:02 MEZ**, `state ready`, `plugin_state success`, Deploy-Zeit 45 s, Secret-Scan 819/0; IndexNow #124: 1 URL, HTTP 200; Checks #238 und Prerender-Check #57 grün; Live-Stichprobe auf 7 Geräten ok) — **Merge durch Tim** |

> **👤 Abweichung von §5.5 (28. und 30.08.2026) — PR #56 und #61 von Claude gemergt:**
> Abschnitt 5, Punkt 5 lautet „Merge ausschließlich durch Tim. Kein Direct-Push auf `main`,
> kein Auto-Merge." Für diesen einen Merge hat Tim die Regel **ausdrücklich ausgesetzt** und
> Claude beauftragt, das Fenster selbst abzuwarten und zu mergen. Grund: rein terminlich —
> das Fenster öffnete an einem Freitagnachmittag, und der PR lag seit dem 24.08. fertig und
> geprüft vor.
> **Was dabei unangetastet blieb:** Das 48-h-Gate selbst. Der Merge lief 48 h 2 min nach #58,
> also im regulären Fenster; es wurde **keine** Gate-Ausnahme nach Abschnitt 4 beansprucht.
> Ebenso unangetastet: kein Direct-Push auf `main` — der Weg lief wie immer über den PR.
> **Vorprüfung vor dem Merge** (16 min vor Fensteröffnung, protokolliert): `main` unverändert
> seit dem Doku-Merge #59, PR-Head `81b027b` unverändert, `mergeable_state: clean`,
> Test-Merge lokal sauber, Netlify-Preview-Checks grün. Zusätzlich wurde die Kernaussage des
> PRs auf dem gemergten Baum nachgemessen statt übernommen: über alle 35 Titles und 34
> Descriptions im Repo liegt **keine** über 60 bzw. 155 Zeichen.
> **Wiederholung am 30.08.2026 für PR #61** (Schema-/Terminologie-Hygiene): Tim hat die
> Aussetzung auf Nachfrage ausdrücklich auch für diesen PR erteilt. Ablauf identisch —
> Vorprüfung 14 min vor Fensteröffnung (main unverändert seit #60, Head `dc812bb`,
> `mergeable_state: clean`, Test-Merge sauber, Netlify-Preview grün), Merge um 14:51 UTC,
> **48 h 2 min** nach #56, also im regulären Fenster und ohne Gate-Ausnahme nach Abschnitt 4.
> **Wiederholung am 01.09.2026 für PR #63** (Folgepaket §8): Tim hat die Aussetzung am
> Vortag ausdrücklich erteilt, zusammen mit dem Auftrag, das Fenster selbst abzuwarten.
> Umgesetzt als terminierte Selbstweckung um 15:00 UTC — **kein** GitHub-Auto-Merge, der
> hätte schon am Vorabend gemergt und das Gate um rund 20 Stunden unterschritten.
> Vorprüfung vor dem Merge (protokolliert): Gate nachgerechnet und die drei Merges seit #61
> (#62, #64, #66) einzeln daraufhin geprüft, dass sie `client/` nicht anfassen und den Anker
> nicht verschieben; Branch auf `main`-Spitze, Netlify-Preview grün, `npm run check`,
> `npm run build` und `npm run faq:check` auf dem exakten Head nachgefahren. Merge um
> 15:02 UTC, **48 h 11 min** nach #61, also im regulären Fenster und ohne Gate-Ausnahme nach
> Abschnitt 4.
> **Ebenfalls am 01.09.2026 erteilt: #67 und #68.** Beide sind **keine Deploys** — #68 ist
> diese Nachdokumentation, #67 die CI-Checks-Action. Sie verändern `dist/public` nicht und
> sind nicht gate-relevant; die Aussetzung betrifft hier also nur den Merge-Vorgang selbst,
> nicht das 48-h-Gate. Der Vollständigkeit halber vermerkt, weil §5.5 nicht zwischen Deploy-
> und Doku-PRs unterscheidet.
> **Bewährungsprobe bestanden — PR #65 hat Tim selbst gemergt (03.09.2026 17:39 MESZ),**
> **ebenso die gesamte VELUX-Reihe: #70 (D1), #72 (D2), #73 (D3), #75 (D4), #76 (D5)**
> **und #77 (D6, 18.09.2026 15:24:07 MESZ) — dazu die Doku-PRs #71 und #74.**
> Für #72 und #73 wurde keine Aussetzung erteilt und auch keine gebraucht: Claude hat den
> PR vorbereitet, das Fenster belegt und den Draft-Status aufgehoben, gemergt hat Tim.
> Die Aussetzung war für #65 ausdrücklich **nicht** erteilt, und so ist es auch gelaufen: Der
> letzte funktionale Deploy lag wieder beim Menschen. Das ist der Beleg, dass die Regel nicht
> stillschweigend erodiert.
> **Ebenfalls erteilt: #69** — diese Nachdokumentation, kein Deploy, nicht gate-relevant.
> **Wiederholung am 20.09.2026 für PR #79 (VELUX D7):** Tim hat am 18.09.2026 ausdrücklich
> beauftragt, den Merge selbst zu übernehmen. Auch hier **kein** GitHub-Auto-Merge — die
> Checks waren seit dem 18.09. grün, ein Auto-Merge hätte sofort gemergt und das Gate um rund
> 49 Stunden unterschritten. Stattdessen zwei terminierte Selbstweckungen: 13:20 UTC zur
> Vorprüfung, 13:50 UTC zur Fensteröffnung. Protokollierte Vorprüfung 24 min vor dem Fenster:
> Gate über die Netlify-API neu berechnet statt aus der Dokumentation übernommen (jüngster
> Produktionsdeploy weiterhin #78, `published_at 18.09. 13:44:20 UTC`), `main` unverändert
> auf `be34af8`, PR `mergeable_state: clean`, Head `59f0d7b` unverändert, alle vier
> Check-Runs grün, Preview-Deploy `ready`. Eine Besonderheit gegenüber #63: Der geplante
> Merge-Auftrag wurde vom Auto-Mode-Klassifikator der Session abgelehnt („Merge Without
> Review"), unabhängig von Tims Aussetzung. Deshalb wurde die Freigabe zur Fensteröffnung
> erneut eingeholt und erst danach gemergt — um 21:17:08 MESZ, **53 h 33 min** nach #78, im
> regulären Fenster und ohne Gate-Ausnahme nach Abschnitt 4. Zwischen Freigabefrage und
> Antwort lagen rund fünfeinhalb Stunden; der Abstand fiel dadurch größer aus als die bei
> der Anfrage genannten 48 h 7 min.
> **Reichweite:** Die Aussetzung gilt jeweils **pro PR** und wurde bisher für #56, #61, #63,
> #67, #68, #69 und #79 erteilt — **fünf davon Doku- oder Tooling-PRs, zwei echte Deploys**
> (#63 und #79). Sie ist keine Dauerregel; für jeden weiteren Deploy gilt §5.5 unverändert,
> Merge durch Tim, solange Tim nicht erneut ausdrücklich etwas anderes sagt.

> **⏱ Gate-Unterschreitung (20.08.2026) — Deploy Paket 4a, PR #49:** Nachgemessen betrug
> der Abstand zum letzten funktionalen Merge **46 h 24 min** statt der geforderten 48 h —
> PR #40 lief am 18.08. um 10:11 UTC, PR #49 am 20.08. um 08:36 UTC. Das Fenster hätte erst
> um 10:11 UTC geöffnet, die Unterschreitung beträgt **1 h 35 min**.
> **Keine Gate-Ausnahme beansprucht** — die Bedingungen aus Abschnitt 4 lagen nicht vor,
> es war schlicht zu früh. **Auswirkung:** keine. Der Deploy ist sauber durchgelaufen
> (`state ready`, `plugin_state success`, Secret-Scan 662 Dateien / 0 Treffer), und da
> zwischen #40 und #49 nur die reinen Doku-PRs #48 und #50 lagen, ist die Wirkungsmessung
> von #40 nicht gestört: die zwei Tage GSC-Beobachtung für den ExpertenBlock-Rollout sind
> vollständig. **Auflage:** Der nächste funktionale Merge frühestens **22.08.2026
> ~08:36 UTC**, gerechnet ab #49 — nicht ab dem theoretischen Sollzeitpunkt. Hier
> protokolliert, weil das Deploy-Log nur dann etwas wert ist, wenn auch die Abweichungen
> darin stehen.

> **ℹ Hinweis zum 48h-Gate (11.08.2026) — PR #44 kombiniert BEG-4 und GSC-Meta-1:**
> Die Faktenkorrektur BEG-4 hätte für sich genommen alle vier Bedingungen der
> Notfall-Korrektur (Abschnitt 4) erfüllt: Auf der Live-Site standen seit dem
> 21.07.2026 zwei nachweisbar falsche Förderaussagen. `FAQ.tsx` nannte „Maximale
> Förderung: 12.000 € pro Wohneinheit" — seit der Richtlinie BEG EM vom 17.07.2026
> sind es 10.500 € (15 % × 60.000 + 5 % × 30.000, belegt in `BEG-UPDATE-2026-07.md`).
> Zusätzlich versprachen `DachsanierungBochum.tsx` und `BitumenVsPvc.tsx` weiterhin
> „bis zu 20 % BAFA-Förderung"; durch die iSFP-Deckelung ist dieser Satz seither
> unter **keinen** Umständen mehr erreichbar (effektiv maximal 17,5 % bei 60.000 €
> förderrelevanten Kosten). BEG-1 (PR #35) und BEG-2 (PR #36) hatten diese Stellen
> übersehen — `FAQ.tsx` war in der Dateiliste von BEG-1 gar nicht enthalten.
>
> **Auf Wunsch von Tim reist die Meta-Offensive GSC-Meta-1 im selben PR mit.** Damit
> ist Bedingung 2 („Der Deploy korrigiert ausschließlich diesen Fehler, keine
> Optimierung huckepack") nicht mehr erfüllt, und es wird **ausdrücklich keine
> Gate-Ausnahme beansprucht**. Der PR läuft stattdessen im **regulären Fenster**:
> letzter Merge war PR #39 am 10.08. 14:41 CEST, Merge daher frühestens
> **12.08.2026 ~14:41 CEST**. Der Preis dieser Bündelung ist, dass die falschen
> Förderzahlen rund einen Tag länger live stehen als nötig; der Gegenwert ist ein
> Merge statt zwei. Bewusst so entschieden.
>
> **Trennschärfe bleibt im Commit-Log erhalten:** BEG-4 und GSC-Meta-1 sind zwei
> getrennte atomare Commits. Ein späteres Rollback einzelner Teile ist per
> `git revert <sha>` weiterhin möglich.
> **Fundkontext:** GSC-Repo-Abgleich vom 11.08.2026, dokumentiert in
> `GSC-AUDIT-2026-08.md`.

> **⚠ Gate-Ausnahme (31.07.2026) — Deploy BEG-1, Notfall-Korrektur:** Das 48h-Gate
> wurde bewusst ausgesetzt. Letzter Merge war PR #34 (Innung-Trust) am 31.07. 09:07
> CEST, das reguläre Fenster hätte erst am 02.08. ~09:07 geöffnet.
> **Grund:** Die BEG-Richtlinie vom 17.07.2026 (gültig seit 21.07.2026) deckelt den
> iSFP-Bonus. Auf der Live-Site stand seither ein Zuschussversprechen von 12.000 €
> (korrekt: 10.500 €), und der VELUX-Preisrechner rechnete bei aktiviertem iSFP
> pauschal 20 % statt 15 % — bei Projekten unter 30.000 € ein um bis zu ein Drittel
> zu hoher Zuschuss, der auch ins Kunden-PDF lief.
> Alle vier Bedingungen der Notfall-Korrektur (Abschnitt 4) waren erfüllt: falsche
> Tatsachenbehauptung, reiner Korrektur-Deploy (8 Dateien, Stufe B, keine neuen
> Routen/Redirects/`robots.txt`), Protokollierung hier, volle Kadenz danach.
> **Auflage — eingehalten:** BEG-2 und BEG-3 laufen strikt im 48h-Rhythmus.
> BEG-1 wurde 31.07. 16:09 gemergt, BEG-2 am 02.08. 20:35 (Abstand 52 h),
> **BEG-3 frühestens 04.08. 20:35**. Beides ist reine Formulierungs- und
> Benennungsarbeit ohne falsche Zahlen und rechtfertigt **keine** weitere Ausnahme.
> **Beobachtung:** Innung-Trust und BEG-1 liegen ~5 h auseinander; ein GSC-Effekt
> ist in dieser Woche nicht sauber einem der beiden zuzuordnen. Bewusst in Kauf
> genommen.

> **Cadence-Hinweis (29.06.2026):** Das 48h-Gate gilt strikt. Letzte funktionale
> Merges: D-IndexNow 26.06. ~10:17 UTC, D-Sitemap-Refresh 29.06. ~13:02 UTC
> (Repo-Fix 29.06. = reines Housekeeping, nicht gate-relevant). Nächstes
> funktionales Fenster frühestens ~01.07. ~13:02 UTC. Wirkung in GSC/Bing beobachten.

> **Post-Deploy-Schritt (Prerender-Check) — automatisiert seit 31.08.2026:** Die GitHub
> Action `.github/workflows/prerender-check.yml` prüft nach jedem Merge auf `main` (reine
> Doku-Merges ausgenommen) und zusätzlich am 1. jedes Monats, ob die sechs Kern-URLs aus
> `PRERENDER-CHECK.md` §1 einem Googlebot-User-Agent gerendertes HTML liefern. Sie wartet auf
> den Netlify-Deploy und versucht es bis zu dreimal, bevor sie rot wird. Damit läuft die
> Routine aus §1 ohne Handarbeit; der manuelle Lauf (`npm run prerender:check`) bleibt als
> Fallback. **Wird die Action rot, gilt die Eskalation nach `PRERENDER-CHECK.md` §5** — und
> die ist seit dem Befund vom 31.08.2026 dringlich: Fällt der Prerender aus, sieht Google
> keine schwächere Seite, sondern eine leere (`PRERENDER-CHECK.md` §9).

> **Post-Deploy-Schritt (IndexNow) — automatisiert seit 07/2026:** Die GitHub
> Action `.github/workflows/indexnow.yml` läuft bei jedem Push/Merge auf `main`
> und meldet via `scripts/indexnow-submit.mjs --changed-since <Stand vor dem Push>`
> **nur die Sitemap-URLs, deren `lastmod` sich geändert hat** (seit S2, 11/2026;
> vorher bei jedem Push alle 30 URLs, auch bei Doku-PRs). Ohne geänderte Seite
> sendet die Action nichts und bleibt grün. Ist der alte Stand nicht lesbar,
> meldet sie alle URLs. Voraussetzung ist Schritt 3a in §5. Der Merge bleibt der
> **einzige Auslöser** — die Merge-only-Disziplin bleibt gewahrt. Kein Secret
> nötig (Key ist öffentlich), kein npm-Install nötig (nur Node-Boardmittel und
> `git`). Manueller Fallback mit allen URLs: „Run workflow" in der Actions-UI
> (`workflow_dispatch`) oder lokal `npm run indexnow:submit`.

### Separat live: VELUX Preisrechner Modell B (06/2026 ✅) — siehe Uw-/g-Tabelle Abschnitt 6.

---

## 11. GEO / Off-Site-Arbeit (in Arbeit)
- **Bing Webmaster Tools:** CNAME verifiziert. Sitemap `…/sitemap.xml` eingereicht (26.06.2026, Status **Success**, 30 URLs erkannt, erster Crawl 27.06.). Hinweis: veralteter `firma.rex-bedachung.de/sitemap.xml`-Eintrag (301→www, redundant — zählt dieselben 30 URLs doppelt) kann im Bing-Dashboard entfernt werden.
- **IndexNow:** Key-Datei + Submit-Skript `scripts/indexnow-submit.mjs` (D-IndexNow). **Automatisiert seit 07/2026** über die GitHub Action `.github/workflows/indexnow.yml` (Trigger: Push/Merge auf `main`; `workflow_dispatch` für manuellen Lauf). Seit S2 (11/2026) meldet die Action nur URLs mit geändertem `lastmod`, wie von Bing empfohlen. Lokaler Fallback (alle URLs): `npm run indexnow:submit`.
- ✅ **robots.txt** (gesperrt, Stufe C): keine offenen Punkte. `Disallow: /impressum` ist live seit 27.05.2026 (Commit `ead75b0`); die KI-Crawler-Allow-Liste ist bereits breit (GPTBot, ClaudeBot, Claude-Web, Google-Extended, PerplexityBot, anthropic-ai, OAI-SearchBot). Eine Erweiterung um neuere 2026er-Agents (ChatGPT-User, Applebot-Extended, Meta-ExternalAgent, CCBot …) wäre reines Signaling — `User-agent: *` setzt bereits `Allow: /` — und ist bewusst zurückgestellt.

---

## 12. Offene Housekeeping-Punkte
- ✅ **`netlify.toml`:** verwaister `[[edge_functions]]`-og-inject-Eintrag — erledigt; nicht mehr in der Datei vorhanden (verifiziert 29.06.2026).
- ✅ **`index.html`:** `<link rel="preload">` Hero-Image — verifiziert, **kein Altlast** (29.06.2026): `dachdecker-bochum-steildach-hero.webp` ist das aktuelle Homepage-LCP-Bild (`Home.tsx` `heroImage`; og:/twitter:/primaryImage identisch). Korrektes LCP-Preload mit `fetchpriority="high"` — bleibt unverändert.
- **`About.tsx`:** Peter-Rex-Foto (Platzhalter) — wartet auf Asset (externe Abhängigkeit, kein Code-Task).
- ✅ **CC-Fix** (Uw/Terminologie) erledigt (PR #9, 19.06.2026), siehe Abschnitt 10.

---

## 13. Roadmap
- ✅ CC-Fix → ✅ D36 → ✅ D-IndexNow → ✅ D-Sitemap-Refresh → ✅ Repo-Fix → ✅ Schema-Hygiene B1+B2 (`provider`-`@id`-Konsolidierung, 10 Service-Seiten, live 01.–03.07.2026).
- ✅ **Off-Site-Grundlagen dokumentiert** (getrackte Repo-Dokus; externe Umsetzung durch Tim):
  - NAP-Audit + Citation-Zielliste → `CITATIONS.md` (On-Site-NAP verifiziert konsistent, 29.06.2026).
  - Google Business Profile → `GBP-CHECKLIST.md`.
  - Backlinks (VELUX-Händlerverzeichnis · HWK Dortmund/ZVDH · Innung Bochum · lokale Partner · Presse) → `BACKLINKS.md`.
  - Wikidata-Entity → `WIKIDATA.md` (nach QID-Vergabe: `sameAs`-Nachtrag in `OrganizationSchema.tsx` als eigener Stufe-B-Deploy).
- 🔄 „Dachreport Bochum" (zitierfähiger Datencontent als Link-/GEO-Magnet) → Konzept in `DACHREPORT-KONZEPT.md`.
- ⬜ KI-Sichtbarkeits-Monitoring (ChatGPT, Perplexity, Gemini, Claude) — bewusst zurückgestellt.
- ⬜ YouTube als GEO-Kanal.
- ✅ GSC-Indexierung der 5 Routen (`/dachreparatur-bochum`, `/dachwartung-bochum`, `/dachgaube-bochum`, `/bauklempnerei-bochum`, `/velux-preisrechner-bochum`): in GSC bearbeitet (Indexierung 29.06.2026 angefordert, unterstützt durch frisches `lastmod` aus D-Sitemap-Refresh).
- ✅ **Schutz-/Tippfehlerdomain `rex-bedachungen.de`** (mit „en") — erledigt 17.06.2026. Sauberer http-**301-Redirect** auf `https://www.rex-bedachung.de/` via `.htaccess` (DomainFactory-cPanel, DocumentRoot `/root_old/htm_rex-bedachungen.de`, **separate Infra von Netlify**). Alte 2011er-Inhalte gelöscht; nur `.htaccess` + `.user.ini` verbleiben; `/.well-known/` vom Redirect ausgenommen. **Kein SSL-Zert** (bewusst, AutoSSL im DF-Tarif nicht verfügbar), **„Force HTTPS" bleibt AUS** — sonst Zert-Warnung statt Redirect. Caveat: `https://`-Direkteingabe zeigt in HTTPS-First-Browsern eine Zert-Warnung statt des Redirects (akzeptiert, ~0 Traffic). Registrierung beider Domains bis **Mitte 2027** mit Auto-Verlängerung — **kein Handlungsbedarf**.

---

## 14. Tools & Workflow für Claude Code
| Tool | Zweck / Status |
|---|---|
| GitHub MCP (`timrex-collab/rex-website`) | Lesen/Schreiben via Claude-GitHub-App (Schreibrecht erteilt 17.06.2026) |
| Netlify-Connector (`leafy-sprite-bbbfd6`) | Deploy-/Build-Status, Prerender-Verifikation |
| Replit Agent | Code-Ausführung (Hybrid); kann nicht pushen |
| Google Search Console | URL-Prefix `https://www.rex-bedachung.de/` |
| Bing Webmaster Tools | CNAME verifiziert; Sitemap eingereicht (Success, 30 URLs, 26.06.2026) |
| Rich Results Test | Schema-Verifikation |
| ProvenExpert | Review-Widget und Rich Snippet seit B1 entfernt (PR #99, 15.10.2026); Profil-Link, Kennzahl „4,48 ★“ und Erwähnung in der Datenschutzerklärung seit S3a entfernt (PR #128, 29.11.2026). Die Website verweist nicht mehr auf ProvenExpert; das Profil besteht weiter (12.10.2026: 5,00 bei 1 Bewertung) |
| Google-Bewertung (Startseite) | Kennzahl „4,6 ★ – 18 Google-Bewertungen, Stand 11/2026“ seit PR #128, Quelle Google-Unternehmensprofil (Screenshot Tim, 28.11.2026). Von Hand gepflegt, reiner Text, **kein `AggregateRating`**. Vierteljährliche Erinnerung (geplante Aufgabe in der Claude-Master-Sitzung, 2.1./2.4./2.7./2.10., 10:23 MEZ, erstmals 02.01.2027): Tim schickt einen Screenshot, bei Abweichung ein kleiner Text-PR mit neuem `lastmod` für `/` |
| IndexNow | Key-Datei + Submit-Skript; **automatisiert** via GitHub Action `.github/workflows/indexnow.yml` (Push auf `main`, nur URLs mit geändertem `lastmod`), Fallback mit allen URLs `npm run indexnow:submit` |
| `rex-bedachungen.de` | 301-Redirect via `.htaccess` (separate Infra) |

### Sicherungs-Mechanismus (löst die frühere „Replit kann nicht pushen"-Bremse ab)
- Claude Code committet auf Feature-Branch `claude/stoic-knuth-7a72qd`, öffnet **PR**, Netlify baut **Preview**. **Tim merged.**
- **Kein Direct-Push auf `main`, kein Auto-Merge.** Der Merge durch Tim ist das 48h-/Freigabe-Gate.
- 48h-Gate, Stufen-Obergrenzen, atomare Commits, `attached_assets`-Ausschluss gelten unverändert.
- Hybrid: strukturelle/Schema-/Datei-Änderungen über Claude Code; visuelles/Layout-Probing über Replit. Nicht gleichzeitig auf derselben Datei arbeiten (Merge-Konflikte).

---

## Kernprinzip
Langsam, atomar, verifiziert: ein Deploy pro 48 h, eine saubere Commit-Diff, jede
Änderung gegen das Live-Repo geprüft, Merge nur durch Tim — die Disziplin
existiert, weil 87 Änderungen in 4 Tagen einmal das Ranking gekostet haben.
