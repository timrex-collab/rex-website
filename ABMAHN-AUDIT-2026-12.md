# Abmahn-Audit rex-bedachung.de – Dezember 2026

**Stand:** 09.12.2026 · **Geprüft:** `main` @ `67b7568` (Quellcode) und Live-Domain https://www.rex-bedachung.de (32 URLs: 30 aus `sitemap.xml` + `/impressum` + `/datenschutz`)
**Art:** Reine Prüfung und Dokumentation. Es wurde kein Code geändert, nichts deployt, kein Formular abgeschickt, niemand kontaktiert.

> **Keine Rechtsberatung.** Dieses Dokument ist eine technische und inhaltliche Bestandsaufnahme, die Tim einem Anwalt vorlegen kann.
>
> **Kennzeichnung der Aussagen:**
> - **[belegt]:** Normtext bzw. Live-Befund am 09.12.2026 selbst abgerufen.
> - **[Einschätzung]:** fachliche Bewertung ohne Gerichtsentscheidung.
> - **[Anwalt]:** sollte anwaltlich geprüft werden.
> - **[nicht verifiziert]:** Quelle konnte nicht im Primärtext geprüft werden.
>
> Rechtstexte (Impressum, Datenschutz) werden hier **nicht neu formuliert**. Formulierungsvorschläge sind als **ENTWURF** gekennzeichnet.

---

## 0. Kurzfazit

**Gesamturteil:** Technisch und datenschutzseitig ist die Seite deutlich besser aufgestellt als der Durchschnitt:
- kein Tracking, keine Cookies, keine Drittanbieter-Requests ohne Klick;
- Google Maps lädt nur nach Einwilligung per Zwei-Klick;
- ausführliche Hinweise zum Preisrechner;
- § 5b-Hinweis zu den Bewertungen auf der Startseite vorhanden.

**„Auf der sicheren Seite“ sind wir aber noch nicht.** Es gibt eine Handvoll typischer, leicht auffindbarer Abmahnmuster im Wettbewerbs- und Preisangabenrecht und im Impressum. Alle sind mit kleinen Text-Deploys behebbar.

| # | Bereich | Ampel | Kern |
|---|---|---|---|
| 1 | Impressum | 🟡/🔴 | Berufsrechtliche Regelungen (HwO) fehlen, Berufsbezeichnung unpräzise, TMG-Verweise veraltet |
| 2 | Streitbeilegung | 🔴 | Link auf die abgeschaffte EU-OS-Plattform (leitet live auf eine „Site relocation“-Seite um); VSBG-Satz unklar |
| 3 | Datenschutz / TDDDG | 🟢/🟡 | Live sauber (0 Drittanbieter-Requests, 0 Cookies). Lücken: Art. 21-Hinweis, Log-Speicherdauer, Bewerbungen, WhatsApp/E-Mail |
| 4 | Formulare / Preisrechner | 🟢/🟡 | Preisrechner vorbildlich; Kontaktformular ohne Datenschutzhinweis am Formular |
| 5 | Werbung / UWG / PAngV | 🔴 | Netto-Preis ohne Brutto, nicht erreichbarer „ab 1.000 €“-Preis, „mit Garantie“, gekürztes Bewertungszitat ohne § 5b-Hinweis auf /kontakt |
| 6 | Marken / Hersteller | 🟡/🔴 | „Roto Fachbetrieb“ ohne Beleg; VELUX-Logo im OG-Bild; Braas-Werbegrafiken öffentlich abrufbar |
| 7 | Urheber / Bildrechte / KI | 🔴 | Mindestens 3 Bilder mit sichtbarem Gemini-KI-Wasserzeichen, teils als „saniertes Flachdach in Bochum“ beschriftet; KI-VO Art. 50 gilt seit 02.08.2026 |
| 8 | Verlinkungen | 🟢/🟡 | Alle externen Links erreichbar, `rel="noopener noreferrer"`; nur der OS-Link ist tot (Weiterleitung) |
| 9 | Barrierefreiheit (BFSG) | 🟢 (vorbehaltlich) | Voraussichtlich nicht anwendbar (kein Online-Vertragsschluss; ggf. Kleinstunternehmen) – Mitarbeiterzahl offen |
| 10 | Sonstiges | 🟡 | „Versicherungsabwicklung inklusive“ (RDG); Sicherheits-Header fehlen; `llms.txt` mit „VELUX-Partner seit 1984“ |

**Befunde gesamt: 51 mit Priorität.**
- **P1: 9** – I-1, I-2, S-1, W-1, W-2, W-5, W-13, M-1, B-1
- **P2: 21**
- **P3: 21**
- Ohne Priorität (grün, offen oder nicht einschlägig): D-8, M-2, M-5, X-6, X-7

Die P1-Befunde sind in Abschnitt 13 zu **5 Aufgaben** gebündelt (P1-a bis P1-e).

---

## 1. Methodik

**Quellcode**
- `client/src` (Seiten, Komponenten, `lib/velux`), `client/public` (`llms*.txt`, `formulare.html`, `images/`), `client/index.html`, `netlify.toml`, `netlify/functions/mcp.mts`.

**Live-Crawl**
- Playwright/Chromium mit Desktop-Viewport auf allen 32 URLs.
- Erfasst wurden: jede Netzwerkanfrage, Cookies, localStorage/sessionStorage, Konsolenfehler, iframes, alle Links, Bilder, JSON-LD und Formulare.

**Preisrechner live**
- Aufruf per Deeplink (`#rechner=1&p=GGL.CK02.THERMO.1&f=…`) im Mobil-Viewport bis Schritt 3.
- **Kein Absenden.** 0 POST-Requests protokolliert.

**Externe Links**
- Mit `curl -L` auf Status und Weiterleitung geprüft.

**Bilder**
- Metadaten (XMP/EXIF) ausgelesen.
- Kontaktbogen aller 54 Motive gesichtet; Ausschnittvergrößerungen zur Wasserzeichenprüfung.

**Rechtsstand**
- Normtexte am 09.12.2026 abgerufen, Quellen in Abschnitt 14.
- EUR-Lex war aus der Umgebung nicht abrufbar (Bot-Schutz). EU-Normen sind deshalb, wo vermerkt, über Kommissions- oder BfDI-Seiten belegt oder als [nicht verifiziert] markiert.

**Nicht geprüft**
- Inhalt der Social-Media-Profile (Login-Wall).
- Google-Unternehmensprofil.
- Netlify-Dashboard (Formulare, Log-Aufbewahrung, AV-Vertrag).
- Die fachliche Richtigkeit aller Förder- und Solarpflicht-Aussagen. Diese wurden im Förderaudit 09/2026 und in P-BEG (#133) geprüft und hier nur stichprobenartig abgeglichen.

---

## 2. Impressum (`client/src/pages/Impressum.tsx`, live `/impressum`)

**Ist-Zustand (vollständig vorhanden)**
- Firma mit Rechtsform, Anschrift, beide Geschäftsführer.
- Telefon und E-Mail.
- Amtsgericht Bochum, HRB 2478.
- USt-IdNr. DE124085752.
- Kammer „Handwerkskammer Dortmund“, „Verliehen in: Deutschland“.

**Erreichbarkeit [belegt]**
- Footer-Link „Impressum“ ist auf allen 32 Seiten vorhanden, also mit 1 Klick erreichbar.
- Im Mobil-Viewport sichtbar (Playwright, 390 px).

| ID | Befund | Fundstelle | Risiko | Rechtsgrundlage | Empfehlung |
|---|---|---|---|---|---|
| I-1 | Es fehlen die **Bezeichnung der berufsrechtlichen Regelungen und wie sie zugänglich sind** (Handwerksordnung, Link). | `Impressum.tsx:60-66` | **P1** – klassischer, automatisiert suchbarer Abmahngrund | § 5 Abs. 1 Nr. 5 lit. c DDG [belegt]; Dachdecker = zulassungspflichtiges Handwerk, HwO Anlage A Nr. 4 [belegt]. Ob § 5 Nr. 5 DDG (Verweis auf RL 89/48/EWG bzw. 92/51/EWG) Meisterhandwerke erfasst, ist nicht abschließend geklärt; die Praxis nimmt es überwiegend an [Einschätzung/Anwalt]. | Ergänzen: „Berufsrechtliche Regelungen: Handwerksordnung (HwO), abrufbar unter https://www.gesetze-im-internet.de/hwo/“ (**ENTWURF**) |
| I-2 | Als Berufsbezeichnung steht „**Dachdecker-Meisterbetrieb**“. Das ist eine Betriebsbeschreibung, keine gesetzliche Berufsbezeichnung. | `Impressum.tsx:62` | P1 (im selben Paket wie I-1) | § 5 Abs. 1 Nr. 5 lit. b DDG [belegt] | **ENTWURF:** „Gesetzliche Berufsbezeichnung: Dachdeckermeister (verliehen in der Bundesrepublik Deutschland) – Tim Rex“. Optional: „Eingetragen in die Handwerksrolle der Handwerkskammer Dortmund, Ardeystraße 93, 44139 Dortmund“ (Anschrift vor Übernahme prüfen) |
| I-3 | Die Überschrift nennt „§ 5 TMG“, die Meta-Description „§ 5 TMG“, der Haftungstext „§ 7 Abs. 1 TMG / §§ 8 bis 10 TMG“. Das TMG ist seit 14.05.2024 außer Kraft. | `Impressum.tsx:9, 20, 90-91` | P2 – inhaltlich irrelevant, wirkt aber veraltet und ist leicht auffindbar | Art. 37 Abs. 2 G v. 06.05.2024 (BGBl. 2024 I Nr. 149) [belegt]; Haftung heute Art. 4–8 DSA i. V. m. § 7 DDG [belegt] | „§ 5 DDG“; Haftungsabsätze aktualisieren oder streichen (siehe I-6) |
| I-4 | **Aufsichtsbehörde** (§ 5 Abs. 1 Nr. 3 DDG) nicht genannt. | – | P3 | Die Eintragung in die Handwerksrolle ist nach h. M. keine „behördliche Zulassung“ im Sinne von Nr. 3 [Einschätzung/Anwalt]. DL-InfoV § 2 Abs. 1 Nr. 4 verlangt die Behörde nur bei erlaubnispflichtigen Tätigkeiten [belegt]. | Mit dem Anwalt klären; die HWK-Anschrift zu nennen schadet nicht |
| I-5 | **§ 18 Abs. 2 MStV** (inhaltlich Verantwortlicher) fehlt. Die Seite hat umfangreiche Ratgeber-, Lexikon- und FAQ-Texte. | – | P3 | Pflicht nur bei „journalistisch-redaktionell gestalteten Angeboten“ [belegt]. Unternehmens-Ratgebertexte erfüllen das nach überwiegender Ansicht nicht [Einschätzung/Anwalt]. | Vorsorglich ist „Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV: Tim Rex, Anschrift wie oben“ unschädlich (**ENTWURF**) |
| I-6 | Die Abschnitte „Haftung für Inhalte“, „Haftung für Links“ und „Urheberrecht“ sind Mustertext. Rechtlich wirkungslos: Eine Haftung lässt sich so nicht ausschließen. Mit falschen Normen (TMG) sind sie eher schädlich. | `Impressum.tsx:86-118` | P3 | [Einschätzung] | Nüchtern: entweder streichen oder auf „Für Inhalte verlinkter Seiten sind deren Anbieter verantwortlich“ kürzen; keine Normzitate |
| I-7 | Optional nach DL-InfoV: Angaben zur **Berufshaftpflichtversicherung**, falls eine besteht (Versicherer, Anschrift, Geltungsbereich). Diese sind *vor Vertragsschluss* bereitzustellen; die Website ist ein zulässiger Weg. | – | P3 | § 2 Abs. 1 Nr. 11, Abs. 2 DL-InfoV [belegt] | Frage an Tim (F-6). Alternativ in Angebote/AGB aufnehmen |

**Aktualität:** Die Stammdaten stimmen mit DEPLOY-RULES §1 überein. Rechtsform und Vertretung sind konsistent mit `/ueber-uns`.

**Hinweis:** Das Innungsverzeichnis führt den Betrieb als „Rex Bedachung**en** GmbH“ (live geprüft). Das ist nicht abmahnrelevant, aber NAP-inkonsistent. Bei der Innung korrigieren lassen (P3).

---

## 3. Streitbeilegung

| ID | Befund | Fundstelle | Risiko | Rechtsgrundlage | Empfehlung |
|---|---|---|---|---|---|
| S-1 | Abschnitt „EU-Streitschlichtung“ mit Link `https://ec.europa.eu/consumers/odr/`. **Live leitet der Link auf `consumer-redress.ec.europa.eu/site-relocation_en` um** [belegt, curl 09.12.2026]. Die OS-Plattform ist abgeschaltet, die Linkpflicht aus Art. 14 ODR-VO ist entfallen. | `Impressum.tsx:68-77` | **P1** – veraltete Pflichtinformation mit totem Link; inzwischen ein häufiges Abmahn-/Abmahnwarnungsthema [Einschätzung] | VO (EU) 2024/3228 hebt VO (EU) 524/2013 mit Wirkung zum 20.07.2025 auf [nicht verifiziert am EUR-Lex-Primärtext; Weiterleitung live belegt] | Abschnitt ersatzlos streichen |
| S-2 | „Wir sind nicht bereit **oder** verpflichtet …“ ist unscharf. § 36 verlangt die Information, „inwieweit er bereit ist oder verpflichtet ist“. | `Impressum.tsx:79-84` | P2 | § 36 Abs. 1 Nr. 1 VSBG [belegt]. Ausnahme Abs. 3: wer am 31.12. des Vorjahres **≤ 10 Personen** beschäftigt hat, muss diese Information nicht geben [belegt]. | Abhängig von F-1 (Mitarbeiterzahl). > 10 Personen: eindeutig „Wir sind **weder bereit noch verpflichtet**, …“ (**ENTWURF**). ≤ 10: Hinweis kann bleiben (dann eindeutig formulieren) oder entfallen. **§ 37 VSBG** (Hinweis nach Entstehen einer Streitigkeit, Textform) gilt unabhängig davon [belegt]. Den Hinweis auf die Universalschlichtungsstelle nur aufnehmen, wenn eine Teilnahme gewollt ist. |

---

## 4. Datenschutz / DSGVO / TDDDG (`client/src/pages/Datenschutz.tsx`)

### 4.1 Live-Netzwerkanalyse [belegt, 09.12.2026]

- **0 Requests an fremde Hosts** auf allen 32 Seiten, nach `networkidle` und vollständigem Scrollen. Auch im Preisrechner bis Schritt 3.
- **0 Cookies.** localStorage leer, sessionStorage leer (Preisrechner-Deeplink).
- Schriften sind Systemschriften (`index.html`, `index.css`). Keine Google Fonts, kein CDN, kein Analytics, kein Video-Embed, kein ProvenExpert, kein reCAPTCHA. Kein iframe vor Klick.
- **Google Maps** (`/kontakt`) lädt erst nach Klick auf „Google Maps laden“; Widerruf ist möglich. Der Abschnitt `#google-maps` in der Datenschutzerklärung ist sauber (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG, DPF).
- **Ergebnis: Ein Cookie- oder Consent-Banner ist nicht erforderlich.** § 25 Abs. 1 TDDDG greift erst beim Zugriff auf das Endgerät, und den gibt es vor Klick nicht. sessionStorage wird nur für den Chunk-Reload-Schutz bzw. den Rechner-Status gesetzt; das ist nach § 25 Abs. 2 Nr. 2 TDDDG unbedingt erforderlich [Einschätzung].
- `sidebar.tsx` (shadcn) enthält Code für ein Cookie, wird aber nirgends gerendert. Live wurden keine Cookies gesetzt.

### 4.2 Abgleich der Datenschutzerklärung mit den eingesetzten Diensten

| Dienst / Verarbeitung | In DSE? | Bewertung |
|---|---|---|
| Netlify Hosting, Server-Logs | ja (Abschn. 3, 5) | Speicherdauer der Logs fehlt → D-2 |
| Netlify Forms (Kontakt, Preisrechner, Foto) | ja, ausführlich | gut |
| Netlify Functions / Blobs (ChatGPT-Plugin, `mcp.mts`) | ja (`#chatgpt-plugin`) | gut; Logs enthalten laut Code nur Toolname, Code und Dauer (`mcp.mts:392`) |
| WebMCP (Browser-Tools, `lib/webmcp.ts`) | indirekt („KI-Assistent“) | Tools verarbeiten keine Kontaktdaten; ein klarstellender Satz wäre sinnvoll → D-7 (P3) |
| Google Maps (Zwei-Klick) | ja | gut |
| Links zu Google, Facebook, Instagram | ja | **WhatsApp-Link (wa.me) nicht erwähnt** → D-4 |
| Kontakt per E-Mail / Telefon / WhatsApp | nein | → D-4 |
| Bewerbungen (`/karriere` → „Jetzt bewerben“ → `/kontakt`) | nein | → D-3 |
| Google-Bewertungszitate mit Vornamen | nein | P3, geringes Risiko (Art. 6 Abs. 1 lit. f) [Einschätzung] |
| Analytics / Tracking | „keine“ | stimmt mit dem Live-Befund überein |
| IndexNow | – | serverseitige GitHub-Action ohne Nutzerdaten; keine DSE-Angabe nötig [Einschätzung] |
| Netlify Prerender (Edge) | – | nur für Bots; keine zusätzliche Verarbeitung von Besucherdaten erkennbar [Einschätzung] |

**Drittlandtransfer:**
- **Netlify, Inc.** ist laut Netlify-DPA und Suchauszug der DPF-Teilnehmerliste aktiv DPF-zertifiziert; Rezertifizierung fällig **17.12.2026** [nicht direkt verifiziert, da die Liste per JavaScript lädt].
- Der Angemessenheitsbeschluss (EU) 2023/1795 gilt fort. Das EuG hat die Klage T-553/23 am 03.09.2025 abgewiesen; das Rechtsmittel C-703/25 P ist anhängig [nicht verifiziert am Primärtext].
- Die DSE-Formulierung (Art. 45 DSGVO plus ergänzend SCC) ist dafür robust.

**Abmahnfähigkeit:**
- Mitbewerber dürfen DSGVO-Verstöße nach UWG verfolgen. EuGH, Urt. v. 04.10.2024, C-21/23 *Lindenapotheke*; der BGH ist dem 2025 gefolgt (§ 3a, § 8 Abs. 3 Nr. 1 UWG) [belegt über die Curia-Pressemitteilung; BGH-Az. nicht im Primärtext geprüft].
- DSE-Lücken sind damit grundsätzlich abmahnbar. Praktisch ist das Risiko bei den hier verbleibenden Lücken gering [Einschätzung].

| ID | Befund | Risiko | Rechtsgrundlage | Empfehlung |
|---|---|---|---|---|
| D-1 | Das Widerspruchsrecht steht nur als Listenpunkt unter „Ihre Rechte“. Mehrere Verarbeitungen stützen sich auf Art. 6 Abs. 1 lit. f (Logs, Herkunftsangabe, Missbrauchsschutz). | P2 | Art. 21 Abs. 4 DSGVO: Hinweis „in einer verständlichen und von anderen Informationen getrennten Form“ [belegt, BfDI-Textausgabe] | Eigener, hervorgehobener Abschnitt „Widerspruchsrecht nach Art. 21 DSGVO“ |
| D-2 | Speicherdauer der Server-Logs fehlt. | P2 | Art. 13 Abs. 2 lit. a DSGVO | Netlify-Aufbewahrung ermitteln (F-8) und angeben |
| D-3 | Bewerberdaten: Die Karriere-Seite verweist für Bewerbungen auf das Kontaktformular; die DSE enthält keinen Abschnitt dazu. | P2 | Art. 13 DSGVO; Rechtsgrundlage Art. 6 Abs. 1 lit. b / Art. 88 DSGVO i. V. m. § 26 BDSG (§ 26 Abs. 1 S. 1 BDSG ist nach EuGH C-34/21 umstritten) [Anwalt] | Abschnitt „Bewerbungen“ mit Zweck, Speicherdauer (üblich: 6 Monate nach Absage) |
| D-4 | WhatsApp (`wa.me`-Link in Footer und Kontakt, „Sprachnachricht“) sowie E-Mail und Telefon fehlen in der DSE. | P2 | Art. 13 DSGVO | Kurzer Abschnitt „Kontakt per E-Mail, Telefon, WhatsApp“. WhatsApp-Betreiber nennen; wenn die WhatsApp-Business-App genutzt wird, intern den Adressbuchabgleich klären (F-9) |
| D-5 | Ein allgemeiner Hinweis auf den **Widerruf von Einwilligungen** (Art. 7 Abs. 3) steht nur im Maps-Abschnitt. | P3 | Art. 13 Abs. 2 lit. c | In „Ihre Rechte“ ergänzen |
| D-6 | Kein Stand-Datum, keine Anschrift der Aufsichtsbehörde. | P3 | – | „Stand: …“ ergänzen; LDI NRW mit Anschrift |
| D-7 | WebMCP nicht ausdrücklich beschrieben. | P3 | Transparenz | Ein Satz: Browser-Tools rechnen lokal, übermitteln keine Kontaktdaten; die aufrufende KI-Anwendung unterliegt den Bedingungen ihres Anbieters |
| D-8 | **Datenschutzbeauftragter:** keine Angabe. | offen | § 38 Abs. 1 BDSG: Pflicht ab i. d. R. **mindestens 20 Personen**, die ständig mit automatisierter Verarbeitung beschäftigt sind; Schwelle unverändert [belegt; eine Änderung 2026 ist nicht verifiziert] | F-1/F-2: Bei einem Dachdeckerbetrieb zählen meist nur Büro und Bauleitung. Wahrscheinlich keine Pflicht [Einschätzung] |
| D-9 | Typenschild-Foto ist bei Netlify per Link ohne Anmeldung abrufbar. | P3 | Art. 32 DSGVO | Transparent offengelegt (`Datenschutz.tsx`, `imageUpload.ts`). Fotos und Formularfelder im Netlify-Dashboard tatsächlich nach 3 Monaten löschen (F-8) |

---

## 5. Formulare, Anfrage, Preisrechner

**Kontaktformular** (`ContactForm.tsx`, live `/kontakt`)
- Pflichtfelder: Name, E-Mail, Nachricht; Telefon optional. Datensparsam.
- Honeypot vorhanden; Netlify Forms.

**Preisrechner** (`VeluxPreisrechner.tsx`, live geprüft bis vor dem Absenden)
- Pflicht: Name + E-Mail **oder** Telefon. Adresse, Anmerkung und Herkunft sind optional.
- Datenschutzhinweis direkt am Button mit Link (`export-gate.ts:26`).
- Foto-Upload mit EXIF/GPS-Entfernung und klarem Hinweis „nur Typenschild“.
- PDF wird lokal im Browser erzeugt.
- Ergebnis deutlich als „**Unverbindliche Kostenschätzung**“ gekennzeichnet, mit „Enthalten/angenommen“ und „Nicht enthalten“ (u. a. Gerüst, Anfahrt).
- Regelstand und Prüfdatum der Förderung angezeigt („geprüft am 01.12.2026“).
- **Vorbildlich.**

**ChatGPT-Plugin:** Senden nur nach ausdrücklicher Bestätigung (DSE `#chatgpt-plugin`).

**Kein Newsletter**, daher kein Double-Opt-in erforderlich.

| ID | Befund | Risiko | Rechtsgrundlage | Empfehlung |
|---|---|---|---|---|
| F-1a | Am Kontaktformular fehlt ein Hinweis und Link auf die Datenschutzhinweise. Der Footer-Link existiert. | P2 | Art. 13 Abs. 1 DSGVO („zum Zeitpunkt der Erhebung“) [Einschätzung: Footer-Link wird oft als ausreichend angesehen, ein Hinweis am Formular ist der sichere Weg] | Einzeiler wie im Preisrechner (**ENTWURF:** „Ihre Angaben verwenden wir zur Bearbeitung Ihrer Anfrage. Verarbeitung über Netlify; Details in den Datenschutzhinweisen.“) |
| F-1b | Preisrechner: Labels sind nicht per `htmlFor`/`id` mit den Eingaben verknüpft (Name, E-Mail, Telefon …). | P3 | Barrierefreiheit (siehe §11) | Bei der nächsten Rechner-Änderung mitziehen |

---

## 6. Werbung, UWG, PAngV

### 6.1 Preisangaben

Normen [belegt]:
- **§ 3 Abs. 1 PAngV:** Wer Verbrauchern gegenüber unter Angabe von Preisen wirbt, „hat die Gesamtpreise anzugeben“.
- **§ 2 Nr. 3 PAngV:** Gesamtpreis heißt „einschließlich der Umsatzsteuer“.
- **§ 1 Abs. 3 S. 2 PAngV:** Grundsätze der Preisklarheit und Preiswahrheit.
- **§ 5 Abs. 1, Abs. 2 Nr. 2 UWG:** Irreführung über den Preis.

| ID | Befund | Fundstelle | Risiko | Empfehlung |
|---|---|---|---|---|
| W-1 | „… beginnen die Kosten … **ab ca. 1.800 € netto**“. Nur netto, ohne Bruttopreis. Das steht im sichtbaren Text **und** in der FAQ, die auch ins FAQPage-Schema läuft. | `VeluxPreisrechnerBochum.tsx:11, 249` | **P1** – Netto-Werbung gegenüber Verbrauchern ist ein klassischer PAngV-Abmahngrund | Bruttowert nennen. Nach Katalog: GGU MK08 ENERGIE 1.038 € + EDW 180 € + Einbau 550 € = 1.768 € netto ≈ **2.104 € brutto**. „ab ca. 2.100 € inkl. 19 % MwSt.“ wäre die Bruttoumrechnung des bestehenden Werts, kein neuer Preis. Tim entscheidet. |
| W-2 | „Velux Dachfenster-Austausch **ab 1.000 € inkl. Lieferung und Einbau**“. Ohne „ca.“ und ohne MwSt-Angabe, auch in Meta-, OG- und Twitter-Description. **Mit dem eigenen Rechner nicht erreichbar:** Die günstigste mögliche Konfiguration (GGL CK02 THERMO, kleinstes Holzfenster, nicht förderrelevant) ergibt live **ab 1.112 € netto / ab 1.323 € brutto**, ohne Anfahrt und Gerüst [belegt, Live-Rechner 09.12.2026]. Dieselbe Staffel „ab ca. 1.000 / 1.500 / 1.800 €“ steht auch auf `/dachfenster-bochum`. | `VeluxAustausch.tsx:124, 195, 249, 255, 337`; `DachfensterBochum.tsx:66, 535` | **P1** – irreführender Lockpreis (§ 5 Abs. 2 Nr. 2 UWG) plus fehlender Gesamtpreis | Einstiegspreise mit der Rechnerlogik abgleichen und als Bruttowerte mit „ca.“ angeben. Falls es Austauschfälle unter dem Rechnerwert gibt (z. B. nur Flügeltausch), diese benennen (F-4). Hinweis: Das ist eine **Korrektur**, keine neue Preisangabe (DEPLOY-RULES §4 „Notfall-Korrektur“ prüfen). |
| W-3 | Preisspannen ohne MwSt-Angabe: Dachreparatur „ab ca. 150–300 €“, Rinnen „ab ca. 30–60 €/m inkl. Montage“, Rollläden „ab ca. 700 €“. | `/dachreparatur-bochum`, `/bauklempnerei-bochum`, `/dachrinne-bochum`, `/velux-dachfenster-rolllaeden-bochum` | P2 | Jeweils „inkl. 19 % MwSt.“ ergänzen, sofern die Werte brutto gemeint sind (F-4); sonst umrechnen |
| W-4 | Rechner: Einzelpreise netto („UVP“), Gesamt brutto hervorgehoben (`text-xl font-bold`), Hinweis „Einzelpreise netto, Bruttobeträge separat“. | `VeluxPreisrechner.tsx:534-558`, `content.ts:49` | P3 | Zulässig, solange der Bruttopreis hervorgehoben ist [Einschätzung]. Optional: Einzelpositionen zusätzlich brutto |

### 6.2 Garantie- und Leistungsversprechen

| ID | Befund | Fundstelle | Risiko | Rechtsgrundlage | Empfehlung |
|---|---|---|---|---|---|
| W-5 | Hero: „wir reparieren alle Dächer kurzfristig **und mit Garantie**“. Inhalt, Dauer und Bedingungen werden nirgends genannt. | `Dachreparatur.tsx:244` | **P1** | Ist nur die gesetzliche Mängelhaftung gemeint, droht Irreführung durch Werbung mit Selbstverständlichkeiten (UWG Anhang Nr. 10) bzw. § 5 UWG. Garantien gehören zu den Pflichtinformationen (DL-InfoV § 2 Abs. 1 Nr. 9) [belegt]. [Anwalt] | Entweder eine echte Garantie mit Bedingungen definieren oder streichen bzw. ersetzen („mit Gewährleistung nach BGB/VOB“ ist ebenfalls eine Selbstverständlichkeit – besser weglassen) |
| W-6 | „Tonziegel halten 60–100 Jahre … **Das garantieren wir als Meisterbetrieb.**“ | `/steildach-bochum` (FAQ) | P2 | § 5 UWG; sprachlich ein Garantieversprechen über Jahrzehnte [Einschätzung] | „Darauf achten wir …“ statt „garantieren“ |
| W-7 | „garantieren wir höchste Qualitätsstandards“, „garantiert perfekte Passgenauigkeit“, „garantieren fachgerechte Montage“ | `/ueber-uns`, `/bauklempnerei-bochum` | P3 | Reklamehafte Übertreibung, eher unkritisch [Einschätzung] | Bei Gelegenheit entschärfen |
| W-8 | „mit **bis zu 20 % Energieeinsparung**“ (Dachfenster), „Sparen Sie **bis zu 30 % Heizenergie**“ (Förderung) | `DachfensterBochum.tsx:44`, `Foerderung.tsx:56` | P2 | § 5 UWG; Wirkungsangaben brauchen eine Grundlage [Einschätzung] | Quelle nennen (z. B. dena/Hersteller) oder relativieren („kann … senken“) |
| W-9 | „Rex Bedachungs GmbH meldet sich **innerhalb eines Werktages**“; in `llms.txt` „Reaktion in 24–48h“ | `/velux-dachfenster-rolllaeden-bochum`, `llms.txt:128` | P3 | § 5 UWG, nur wenn nicht eingehalten | Mit Tim abgleichen (F-4) |

### 6.3 Status- und Qualifikationsangaben

| ID | Befund | Risiko | Rechtsgrundlage | Empfehlung |
|---|---|---|---|---|
| W-10 | „**Meisterbetrieb seit 1984**“ auf vielen Seiten und im ExpertenBlock. Laut DEPLOY-RULES ist Tim Dachdeckermeister, Peter Rex hat **keinen** Meistertitel. Ob seit 1984 durchgehend ein Meister bzw. Betriebsleiter (§ 7 HwO) im Betrieb war, ist im Repo nicht belegt. | P2 | § 5 Abs. 2 Nr. 3 UWG („Befähigung, Status, Zulassung“) [belegt]. Ein Begriffsschutz für „Meisterbetrieb“ ist nicht verifiziert. | F-3: Nachweis (Handwerksrollenauszug) vorhalten. Falls nicht durchgehend belegbar: „gegründet 1984 · Meisterbetrieb“ |
| W-11 | `llms.txt:137`: „**Autorisierter VELUX-Partner seit 1984**“ | P2 | § 5 Abs. 2 Nr. 3 UWG | Vermutlich Verwechslung mit „Meisterbetrieb seit 1984“. Streichen oder das Partnerdatum belegen (F-5) |
| W-12 | „Mitglied der Dachdecker-Innung Bochum“ und Innungslogo | P3 / 🟢 | – | Live belegt: Eintrag im Innungsverzeichnis vorhanden (Namensfehler dort, siehe §2) |

### 6.4 Bewertungen

**Startseite** (`Home.tsx:188-345`) 🟢
- „4,6 ★, 18 Google-Bewertungen, Stand 11/2026“, kein AggregateRating-Schema [belegt].
- Drei Zitate als „Auszüge“ mit Quellenangabe „Google-Bewertung“.
- Der § 5b-Abs.-3-Hinweis „Wir prüfen sie nicht selbst darauf, ob die Verfasser bei uns Kunde waren“ ist vorhanden.
- Link auf Google vorhanden.

| ID | Befund | Fundstelle | Risiko | Rechtsgrundlage | Empfehlung |
|---|---|---|---|---|---|
| W-13 | Auf **/kontakt** stehen dieselben drei Bewertungen („Das sagen unsere Kunden“), aber **ohne § 5b-Abs.-3-Hinweis** und **ohne Quellenangabe**. Das Zitat „Anke“ ist **gekürzt, ohne Auslassungszeichen**: Es fehlt der Satz „Soweit doch etwas nachzuarbeiten war, ist das umgehend erledigt worden.“ (auf der Startseite enthalten). | `Contact.tsx:181-216` | **P1** | § 5b Abs. 3 UWG [belegt]; Anhang Nr. 23c UWG („falsche Darstellung von Bewertungen“ – bezieht sich auf soziale Medien, die Wertung überträgt sich über § 5 UWG) [Einschätzung/Anwalt] | Wortgleich zur Google-Quelle zitieren (oder Auslassung „[…]“ kennzeichnen), Quelle „Google-Bewertung“ und denselben § 5b-Hinweis ergänzen – oder den Block auf /kontakt entfernen |
| W-14 | „4,6 ★ / 18 Bewertungen“ wird von Hand gepflegt. | `Home.tsx:190f.` | P3 | § 5 UWG bei Abweichung | Quartalsweise abgleichen; der Stand ist angegeben (gut) |

---

## 7. Marken- und Herstellerbezug

**Rechtsrahmen [Einschätzung]**
- Die Nennung fremder Marken zur Beschreibung der eigenen Leistung („Einbau von VELUX-Fenstern“) ist zulässig (Bestimmungshinweis).
- Logos und der Eindruck einer besonderen Geschäftsbeziehung brauchen eine Grundlage: § 5 Abs. 2 Nr. 3/4 UWG, Anhang Nr. 4 UWG „unwahre Angabe, … sei von einer … privaten Stelle bestätigt, gebilligt oder genehmigt worden“ [belegt].

| ID | Befund | Fundstelle | Risiko | Empfehlung |
|---|---|---|---|---|
| M-1 | „**VELUX & Roto Fachbetrieb**“, „**Roto-Spezialist**“, „Ihr VELUX & Roto Fachbetrieb in Bochum“. Ein Roto-Partnerstatus ist im Repo nicht dokumentiert. `llms.txt:300ff.` sagt sogar ausdrücklich: „ausschließlich als autorisierter VELUX-Partner zu bezeichnen. Abweichende Partnerbezeichnungen … nicht zutreffend.“ „X Fachbetrieb“ wird als Herstellerstatus gelesen. | `Home.tsx:67, 70`; `DachfensterBochum.tsx:329` u. a. | **P1** (wenn kein Roto-Status besteht) | F-5. Ohne Nachweis: „Wir bauen auch Roto-Dachfenster ein“ statt „Roto Fachbetrieb/-Spezialist“ |
| M-2 | „Autorisierter VELUX-Partner“ wird konsistent verwendet (DEPLOY-RULES). | sitewide | 🟢, sofern belegt | Partnerurkunde bzw. Bestätigung von VELUX vorhalten (F-5) |
| M-3 | **VELUX-Wortbildmarke (Logo)** im Social-Media-Bild `velux-dachfenster-preisrechner-bochum.webp` (og/twitter:image des Preisrechners), neben dem REX-Logo. | `VeluxPreisrechnerBochum.tsx:130, 137` | P2 | Nur zulässig im Rahmen der VELUX-Partner-Logo-Richtlinien (F-5). Sonst Bild ohne VELUX-Logo |
| M-4 | Original-**Braas-Werbegrafiken** (roter BRAAS-Banner, Produkttexte) liegen öffentlich unter `/images/BRAAS_PV_Premium_Turmalin.webp`, `braas-pv-premium-tegalit.webp`, `braas-pv-premium-turmalin.webp` (live HTTP 200), sind aber in keiner Seite eingebunden. | `client/public/images/` | P2 (Urheber-/Markenrecht) | Ungenutzte Dateien entfernen. Für die genutzten Braas-Produktbilder (`braas-pv-premium-*-photovoltaik-bochum.webp`) die Nutzungsrechte klären (F-7) |
| M-5 | Braas-PV-Premium-Texte: Produktnennung zur Leistungsbeschreibung. | `/dach-photovoltaik-bochum` u. a. | 🟢 | – |
| M-6 | „PARTNEREMPFEHLUNG“ auf `/dach-photovoltaik-bochum` | – | P3 | Prüfen, ob eine Vergütung oder Geschäftsbeziehung besteht; dann als Werbung kenntlich machen (§ 5a Abs. 4 UWG) [Einschätzung] |

---

## 8. Urheber- und Bildrechte, KI-Bilder

**Metadaten:** Fast alle Bilder sind ohne Urheber-Metadaten. Ausnahmen:
- Hero-JPG: Samsung-Kamera, 2007 → vermutlich eigenes Foto.
- `Tim_Rex_…webp`: dc:creator „Rex Bedachungs GmbH“.
- Logos.

**Schema:** Für `dachdecker-bochum-steildach-hero.webp` und `dach-hintergrund-rex-bedachung.webp` wird „© Rex Bedachungs GmbH“, `creator` = Rex erklärt (`OrganizationSchema.tsx:106ff.`, `Foerderung.tsx:320ff.`, S5c/#134).

**Schriften:** nur Systemschriften, keine Lizenzfrage.

| ID | Befund | Fundstelle | Risiko | Rechtsgrundlage | Empfehlung |
|---|---|---|---|---|---|
| B-1 | **Sichtbares Google-Gemini-Wasserzeichen** (✦ unten rechts) auf `dachreparatur-bochum-rex-bedachung.webp`, `dachreparatur-inspektion-steildach-bochum.webp` und `flachdach-sanierung-bochum-rex-bedachung.webp`. Die Flachdach-Grafik ist auf `/flachdach-bochum` als „**Saniertes Flachdach in Bochum mit neuer Abdichtung …**“ beschriftet und Hero- bzw. OG-Bild von Startseite, Leistungen, Flachdach und Dachreparatur. Weitere Motive wirken KI-generiert ohne sichtbares Zeichen: die VELUX-Innenraum-Serie geöffnet/halboffen/geschlossen, die Vorher/Bauphase/Nachher-Collagen `dachsanierung-bochum.png` und `dachsanierung-bochum-stiepel.png` [Einschätzung, visuell]. | `Home.tsx:16, 21`; `FlachdachBochum.tsx:31-35, 196, 271`; `Dachreparatur.tsx:25-29, 124, 211`; `Foerderung.tsx:400` | **P1** | **KI-VO Art. 50 Abs. 4** (Betreiberpflicht zur Offenlegung von Deepfakes) gilt **seit 02.08.2026**. Der AI-Omnibus hat das nicht verschoben. „Deepfake“ erfasst auch KI-Bilder, die real existierenden Objekten bzw. Orten ähneln und fälschlich echt wirken [belegt über die FAQ der EU-Kommission; dt. Wortlaut nicht verifiziert]. Daneben § 5 Abs. 1 UWG, wenn KI-Bilder als eigene Arbeiten bzw. Bochumer Projekte erscheinen [Einschätzung/Anwalt]. | (a) KI-Bilder durch eigene Baustellenfotos ersetzen **oder** (b) sichtbar kennzeichnen („KI-generierte Illustration“) und Alt-Texte neutral formulieren (kein „saniertes Flachdach in Bochum“). Keine KI-Bilder in Referenzen. Die `©`/`creator`-Angaben im Schema nur für echte eigene Fotos |
| B-2 | Personen auf Fotos: Handwerker auf Hubsteiger (Dachreparatur, KI), kniender Handwerker (`dachdecker-inspektion-dachwartung-bochum`), Porträt Tim Rex. | – | P2 | Echte Mitarbeiter: Einwilligung bzw. Rechtsgrundlage (KUG §§ 22 f., Art. 6 DSGVO) [Anwalt]; Tim selbst unkritisch | F-7: Für jedes Personenfoto Herkunft und Einwilligung dokumentieren |
| B-3 | Referenzbilder (`/referenzen`) mit Ortsangaben (Querenburg, Weitmar, Stiepel, Wiemelhausen) wirken wie echte Projektfotos. | `References.tsx` | P2 | § 5 UWG, falls nicht eigene Projekte | F-7: Bestätigen, dass alle Referenzen eigene Projekte sind und Rechte an den Fotos bestehen (Fotograf?) |
| B-4 | Herkunft der übrigen ca. 45 Motive ist nicht dokumentiert (eigene Fotos? Fotograf? Hersteller? Stock? KI?). | `client/public/images/` | P2 | Urheberrecht (§§ 15 ff., 97 UrhG) | Bildregister anlegen (Datei → Quelle → Lizenz → Personen → KI ja/nein) |

---

## 9. Verlinkungen [belegt, 09.12.2026]

| Ziel | Status | Bewertung |
|---|---|---|
| `ec.europa.eu/consumers/odr/` | 200 nach Weiterleitung auf `consumer-redress.ec.europa.eu/site-relocation_en` | **tot**, siehe S-1 |
| `dachdecker-innung-bochum.de/…/rex-bedachungen-gmbh` | 200, Eintrag „Rex Bedachungen GmbH, Paulinenstr…“ | ok (Namensfehler beim Verzeichnis) |
| `facebook.com/rexbedachung` | Login-Weiterleitung | erreichbar; Inhalt nicht prüfbar |
| `instagram.com/rexbedachung` | 429 / Login | erreichbar; Inhalt nicht prüfbar |
| `wa.me/49234583126` | 200 → `api.whatsapp.com` | ok |
| Google Maps (Place, Search), `policies.google.com` (2×) | 200 | ok |
| `velux.de`, `wikidata.org/wiki/Q138609267` (nur Schema/Code) | 200 | ok |

**Weitere Befunde**
- Alle externen `<a>` haben `target="_blank" rel="noopener noreferrer"`.
- Keine Tracking- oder Affiliate-Parameter.
- Keine Linkziele mit erkennbar rechtswidrigen Inhalten.

| ID | Befund | Risiko | Empfehlung |
|---|---|---|---|
| L-1 | Social-Media-Profile: Ob Facebook und Instagram ein Impressum bzw. einen Link auf `/impressum` haben, ist hier nicht prüfbar. Nach h. M. gilt § 5 DDG auch für geschäftsmäßige Social-Media-Präsenzen [Einschätzung/Anwalt]. | P2 | F-10: In beiden Profilen „Impressum: https://www.rex-bedachung.de/impressum“ hinterlegen (Facebook: Feld „Impressum“; Instagram: Bio/Link) |
| L-2 | Haftungsdisclaimer für Links: siehe I-6 | P3 | – |

---

## 10. Barrierefreiheit (BFSG)

**Rechtslage [belegt]**
- Das BFSG gilt für Dienstleistungen, „die für Verbraucher nach dem 28. Juni 2025 erbracht werden“, u. a. „Dienstleistungen im elektronischen Geschäftsverkehr“ (§ 1 Abs. 3 Nr. 5).
- Definition in § 2 Nr. 26: digitale Dienste, die „elektronisch und auf individuelle Anfrage eines Verbrauchers **im Hinblick auf den Abschluss eines Verbrauchervertrags** erbracht werden“.
- **Kleinstunternehmen** (§ 2 Nr. 17: < 10 Beschäftigte **und** Jahresumsatz oder Bilanzsumme ≤ 2 Mio. €), die Dienstleistungen erbringen, sind ausgenommen (§ 3 Abs. 3 S. 1).

**Einschätzung**
- Auf der Website wird **kein Vertrag geschlossen**. Kontaktformular und Preisrechner erzeugen eine Anfrage; das Angebot folgt nach Vor-Ort-Termin.
- Die BMAS-Leitlinien und die FAQ der Bundesfachstelle regeln reine Anfrageformulare **nicht ausdrücklich**. Maßstab ist, ob die Seite „auf den Abschluss eines Verbrauchervertrags abzielt“ [belegt; Einordnung nicht verifiziert].
- **Wahrscheinlich nicht anwendbar**, zusätzlich ggf. ausgenommen als Kleinstunternehmen (F-1) [Einschätzung/Anwalt].
- Ändert sich das Geschäftsmodell (Online-Buchung oder -Beauftragung), neu bewerten. Dann sind eine **Erklärung zur Barrierefreiheit** (§ 14 i. V. m. Anlage 3: Beschreibung, Erfüllung, Marktüberwachungsbehörde) und WCAG/EN 301 549 nötig.

| ID | Befund | Risiko | Empfehlung |
|---|---|---|---|
| A-1 | Freiwillige Verbesserungen: leere `alt`-Attribute bei den drei VELUX-Innenraumbildern (`/velux-dachfenster-austausch-bochum`), fehlende Label-Verknüpfung im Preisrechner (F-1b) | P3 | Bei den nächsten Content-Deploys mitziehen |

---

## 11. Sonstiges

| ID | Befund | Risiko | Rechtsgrundlage | Empfehlung |
|---|---|---|---|---|
| X-1 | „**Versicherungsabwicklung inklusive**“, „inklusive Versicherungsabwicklung“, „Wir helfen auch bei der Abwicklung mit Ihrer Versicherung“, `llms.txt`: „Versicherungsabwicklung … übernommen“ | P2 | § 5 Abs. 1 RDG: Rechtsdienstleistung nur als **Nebenleistung** erlaubt [belegt]. Schadensdokumentation und Kostenaufstellung für die Versicherung sind unkritisch. Verhandeln über die Deckung oder Durchsetzen von Ansprüchen ggü. dem Versicherer kann die Grenze überschreiten [Einschätzung/Anwalt; keine einschlägige BGH-Entscheidung verifiziert] | Formulierung auf „Schadensdokumentation und Kostenaufstellung für Ihre Versicherung“ begrenzen |
| X-2 | AGB / Widerruf: Kein Online-Vertragsschluss, daher keine Widerrufsbelehrung auf der Website nötig. **Fernabsatz** kann aber entstehen, wenn Angebot und Annahme ausschließlich per E-Mail/Telefon laufen (§ 312c BGB), ebenso bei Verträgen außerhalb von Geschäftsräumen (Vor-Ort-Termin beim Kunden, § 312b BGB). | P2 (außerhalb der Website) | §§ 312b, 312c, 312g, 356 BGB [Einschätzung/Anwalt] | Prüfen, ob Angebote an Verbraucher eine Widerrufsbelehrung samt Muster-Widerrufsformular enthalten (betrifft Angebots-/Vertragsunterlagen, nicht die Website) |
| X-3 | Sicherheits-Header: nur HSTS. Es fehlen Content-Security-Policy, X-Content-Type-Options, X-Frame-Options/frame-ancestors, Referrer-Policy, Permissions-Policy [belegt, `curl -I`]. HTTPS und Weiterleitungen http→https→www sind korrekt. | P3 | Art. 32 DSGVO (Stand der Technik) [Einschätzung] | Header-Block in `netlify.toml` (eigener Deploy; CSP vorher im Preview testen, WebMCP und Prerender beachten) |
| X-4 | `llms.txt`/`llms-full.txt` enthalten Werbeaussagen: „seit 1984“, VELUX-Partner, Förderung, Solarpflicht. Diese sind öffentlich abrufbar und damit Werbung im Sinne des UWG [Einschätzung]. | P2 | § 5 UWG | Bei jeder Korrektur (W-2, W-11, M-1, X-1) mitziehen |
| X-5 | Umweltaussagen: Seit **27.09.2026** gilt UWG Anhang Nr. 4a (allgemeine Umweltaussage ohne anerkannte hervorragende Umweltleistung) [belegt, BGBl. 2026 I Nr. 43]. Gefunden: „Nachhaltigkeit“ (Flachdach), „nachhaltige Qualität“ (Über uns), „CO₂-Fußabdruck reduzieren“ (Steildach), „ökologischer Mehrwert“ (Gründach). Meist konkret auf Dämmung oder Begrünung bezogen. | P3 | Anhang Nr. 4a/4b UWG | „Nachhaltigkeit“ und „nachhaltige Qualität“ ohne konkreten Bezug streichen; Gründach- und Dämmaussagen konkret halten |
| X-6 | Jugendschutz: nicht einschlägig. | – | – | – |
| X-7 | E-Mail-Adresse im Klartext (`mailto:`): Impressumspflicht; Spam-Schutz rechtlich nicht relevant. | – | – | – |
| X-8 | Karriere-Seite: „Vergütung nach Tarif“, „Unbefristete Arbeitsverträge“ | P3 | § 5 UWG; AGG unkritisch („m/w/d“) | Nur stehen lassen, wenn es zutrifft (F-4) |
| X-9 | Förderaussagen: konsistent mit Richtlinie BEG EM ab 21.07.2026 (15 %, iSFP-Bonus nur auf den Anteil über 30.000 €, max. 10.500 €) [belegt, energiewechsel.de]. GModG (BGBl. 2026 I Nr. 226, Umbenennung des GEG, seit 29.07.2026) korrekt benannt [belegt]. **Ankündigung ab Q1/2027:** zusätzlicher WPB-Bonus von 5 Prozentpunkten; Nr. 5.3 c auf 15 % [belegt]. | P3 | § 5 UWG | Mit der Förder-Wiedervorlage (`FOERDER-WIEDERVORLAGE-2026-12.md`) Anfang 2027 prüfen. Solarpflicht-Aussagen in diesem Audit **nicht** erneut verifiziert |

---

## 12. Offene Fragen an Tim

| Nr. | Frage | Relevant für |
|---|---|---|
| F-1 | Wie viele Personen beschäftigte die GmbH am **31.12.2025** (inkl. Azubis, Teilzeit, Minijob)? Jahresumsatz bzw. Bilanzsumme 2025 ≤ 2 Mio. €? | S-2 (§ 36 VSBG), §10 (BFSG), D-8 |
| F-2 | Wie viele Personen arbeiten **ständig** mit personenbezogenen Daten am Rechner (Büro, Bauleitung)? | D-8 (DSB, ab 20) |
| F-3 | Seit wann ist ununterbrochen ein Meister bzw. Betriebsleiter eingetragen? Liegt ein Auszug aus der Handwerksrolle vor? | W-10 |
| F-4 | Gibt es Dachfenster-Austausche zu ca. 1.000 € (welcher Leistungsumfang)? Sind die Spannen (Reparatur, Rinne, Rollladen) brutto oder netto? Wird „innerhalb eines Werktages“ eingehalten? Tarifbindung? | W-1 bis W-3, W-9, X-8 |
| F-5 | **Roto:** Gibt es einen Partner- oder Fachbetriebsstatus mit Nachweis? **VELUX:** Liegt die Partnerbestätigung vor, seit wann, und erlaubt sie die Logo-Nutzung (OG-Bild)? | M-1 bis M-3, W-11 |
| F-6 | Besteht eine Betriebs- bzw. Berufshaftpflichtversicherung (Versicherer, Geltungsbereich)? | I-7 |
| F-7 | **Bildrechte:** Welche Bilder sind eigene Fotos, welche vom Fotografen, welche Hersteller-, Stock- oder KI-Bilder? Liegen für abgebildete Mitarbeiter Einwilligungen vor? Sind alle Referenzen eigene Projekte? Gibt es eine Braas-Freigabe für die Produktbilder? | B-1 bis B-4, M-4 |
| F-8 | Netlify: Werden Formulareingaben und Fotos tatsächlich nach 3 Monaten gelöscht? Welche Log-Aufbewahrung gilt im Tarif? Ist der AV-Vertrag (DPA) abgeschlossen bzw. akzeptiert? | D-2, D-9 |
| F-9 | WhatsApp: normale App oder WhatsApp Business? Auf welchem Gerät (Adressbuchabgleich)? | D-4 |
| F-10 | Haben Facebook und Instagram einen Impressumsverweis? | L-1 |
| F-11 | Enthalten Angebote an Verbraucher eine Widerrufsbelehrung (bei Vertragsschluss außerhalb der Geschäftsräume oder per Fernkommunikation)? | X-2 |
| F-12 | Wurde das Zitat von „Anke“ bei Google genau so veröffentlicht (Startseiten-Fassung)? | W-13 |

---

## 13. Priorisierte Aufgabenliste

**Legende**
- **Stufe** nach DEPLOY-RULES §4: A = Text/CSS (≤ 12 Dateien), B = Schema/Content (≤ 8), C = neue Routen/gesperrte Configs (≤ 5).
- **lastmod:** Sichtbarer Text einer Sitemap-URL ändert sich → `client/public/sitemap.xml` mitziehen (zählt als Datei).
- `/impressum` und `/datenschutz` stehen **nicht** in der Sitemap, also kein lastmod.
- Ein Deploy pro 48 h. Die Bündelung ist ein Vorschlag; Tim entscheidet über Reihenfolge und Merge.

### P1 – konkretes Abmahnrisiko, zeitnah (nächste Deployfenster)

| Aufgabe | Befunde | Betroffene Dateien | Dateien / Stufe | lastmod | Anwalt |
|---|---|---|---|---|---|
| **P1-a Impressum-Paket:** OS-Abschnitt streichen, berufsrechtliche Regelungen (HwO + Link), gesetzliche Berufsbezeichnung, DDG statt TMG, Haftungsabsätze kürzen, VSBG-Satz eindeutig | I-1, I-2, I-3, I-6, S-1, S-2 | `client/src/pages/Impressum.tsx` | 1 / A | nein | **ja** (Wortlaut vor Livegang) |
| **P1-b Preisangaben-Korrektur:** Brutto statt netto auf der Preisrechnerseite; „ab 1.000 €“ an die Rechnerlogik angleichen, mit MwSt-Hinweis (inkl. Meta/OG/Schema-FAQ); `llms*.txt` mitziehen | W-1, W-2 | `VeluxPreisrechnerBochum.tsx`, `VeluxAustausch.tsx`, `DachfensterBochum.tsx`, `client/public/llms.txt`, `client/public/llms-full.txt` (falls betroffen), `sitemap.xml` | 5–6 / B (Schema-FAQ betroffen) | **ja** (3 URLs) | optional; vorher F-4 klären. Wertänderung nur als Korrektur (DEPLOY-RULES: keine neuen Preise) |
| **P1-c Bewertungen /kontakt + Garantie:** Zitat wortgleich bzw. mit „[…]“, Quelle, § 5b-Hinweis; „mit Garantie“ streichen oder definieren | W-13, W-5 | `Contact.tsx`, `Dachreparatur.tsx`, `sitemap.xml` | 3 / A | ja (/kontakt, /dachreparatur-bochum) | bei echter Garantie: ja |
| **P1-d Roto-Bezeichnung:** „Roto Fachbetrieb/-Spezialist“ durch „wir bauen auch Roto-Fenster ein“ ersetzen (falls F-5 = kein Status) | M-1 | `Home.tsx`, `DachfensterBochum.tsx`, `DachsanierungBochum.tsx` (prüfen), `sitemap.xml` | 3–4 / A (B, falls Schema-Descriptions betroffen) | ja | nein |
| **P1-e KI-Bilder:** Gemini-markierte Bilder ersetzen oder kennzeichnen, Alt-Texte neutral, keine ©-Angabe für KI-Bilder | B-1 | `Home.tsx`, `FlachdachBochum.tsx`, `Dachreparatur.tsx`, `Services.tsx`, `Foerderung.tsx` (Hintergrund), ggf. neue Bilddateien, `sitemap.xml` | 5–9 / B (wegen primaryImageOfPage/og:image) – ggf. aufteilen | ja | empfohlen (KI-VO Art. 50) |

> Zusammenlegungen sind möglich: P1-c + P1-d als ein Stufe-A-Deploy (≤ 12 Dateien). P1-a ist bewusst eigenständig, weil der Anwalt freigeben soll.
> **Notfall-Korrektur (DEPLOY-RULES §4):** P1-b (nachweisbar falsche bzw. nicht erreichbare Preisangabe) erfüllt Bedingung 1. Ob das Gate ausgesetzt wird, entscheidet Tim.

### P2 – zeitnah (innerhalb von ca. 4–6 Wochen)

| Aufgabe | Befunde | Betroffene Dateien | Dateien / Stufe | lastmod | Anwalt |
|---|---|---|---|---|---|
| P2-a Datenschutz-Ergänzungen: Art.-21-Kasten, Log-Speicherdauer, Bewerbungen, E-Mail/Telefon/WhatsApp, Widerruf, Stand, LDI-Anschrift, WebMCP-Satz | D-1 bis D-7 | `Datenschutz.tsx` | 1 / A | nein | **ja** |
| P2-b Datenschutzhinweis am Kontaktformular | F-1a | `ContactForm.tsx` (seitenweit genutzt) | 1 / A | nein (Formular-Komponente; DEPLOY-RULES 3a: nicht seitenbezogen) | nein |
| P2-c Preisspannen mit MwSt-Hinweis | W-3 | `Dachreparatur.tsx`, `BauklempnereiBochum.tsx`, `DachrinnenBochum.tsx`, `VeluxRolllaeden.tsx`, `sitemap.xml` | 5 / A (B, falls FAQ-Schema betroffen) | ja | nein |
| P2-d Werbeaussagen entschärfen: „garantieren wir“ (Lebensdauer), Einsparversprechen belegen oder relativieren, „Versicherungsabwicklung“ (RDG) | W-6, W-8, X-1 | `SteildachBochum.tsx`, `DachfensterBochum.tsx`, `Foerderung.tsx`, `Home.tsx`, `Dachreparatur.tsx`, `Services.tsx`, `DachwartungBochum.tsx`, `llms.txt`, `sitemap.xml` | 8–9 / A (B bei FAQ-Schema) | ja | RDG-Formulierung: ja |
| P2-e „Meisterbetrieb seit 1984“ / „VELUX-Partner seit 1984“ prüfen bzw. korrigieren | W-10, W-11, X-4 | `llms.txt`, `llms-full.txt`, ggf. `ExpertenBlock.tsx` + Seiten | 2–n / A | ggf. | nein |
| P2-f Herstellermaterial: VELUX-Logo im OG-Bild klären/ersetzen; ungenutzte Braas-Grafiken entfernen | M-3, M-4 | `VeluxPreisrechnerBochum.tsx` bzw. Bilddatei, 3 Dateien in `client/public/images/` (Löschung) | 2–4 / A | ja (Preisrechner, OG) | nein |
| P2-g Bildregister und Einwilligungen (organisatorisch, kein Deploy) | B-2, B-3, B-4 | – | 0 | – | bei Personenfotos: ja |
| P2-h Social-Media-Impressum hinterlegen (organisatorisch) | L-1 | – | 0 | – | nein |
| P2-i Widerrufsbelehrung in Angebotsunterlagen prüfen (organisatorisch) | X-2 | – | 0 | – | **ja** |

### P3 – Verbesserung

| Aufgabe | Befunde | Betroffene Dateien | Dateien / Stufe | lastmod | Anwalt |
|---|---|---|---|---|---|
| P3-a Sicherheits-Header | X-3 | `netlify.toml` | 1 / C (gesperrte Config, Preview-Test) | nein | nein |
| P3-b Impressum optional: § 18 MStV, HWK-Anschrift, Berufshaftpflicht | I-4, I-5, I-7 | `Impressum.tsx` (am besten mit P1-a) | 1 / A | nein | mit P1-a |
| P3-c Umweltaussagen (Anhang Nr. 4a UWG) entschärfen | X-5 | `FlachdachBochum.tsx`, `About.tsx`, `SteildachBochum.tsx` | 3 / A | ja | nein |
| P3-d Barrierefreiheit freiwillig: Alt-Texte VELUX-Serie, Labels im Preisrechner | A-1, F-1b | `VeluxAustausch.tsx`, `VeluxPreisrechner.tsx` | 2 / A | ja (Preisrechner: sichtbares Verhalten → prüfen) | nein |
| P3-e Reklamehafte „garantieren“-Formulierungen, „Partnerempfehlung“ kennzeichnen | W-7, M-6 | `About.tsx`, `BauklempnereiBochum.tsx`, `DachPhotovoltaikBochum.tsx` | 3 / A | ja | nein |
| P3-f Organisatorisch: Bewertungszahl quartalsweise abgleichen; Innungseintrag „Bedachungen“ korrigieren lassen; Netlify-DPF-Rezertifizierung nach 17.12.2026 prüfen; Förder-Wiedervorlage Q1/2027 (WPB-Bonus); Löschroutine bei Netlify Forms | W-14, §2, §4.2, X-9, D-9 | – | 0 | – | nein |

---

## 14. Quellen (Abruf 09.12.2026)

**Gesetze (gesetze-im-internet.de)**
- DDG: [§ 5](https://www.gesetze-im-internet.de/ddg/__5.html) · [§ 7](https://www.gesetze-im-internet.de/ddg/__7.html)
- VSBG: [§ 29](https://www.gesetze-im-internet.de/vsbg/__29.html) · [§ 36](https://www.gesetze-im-internet.de/vsbg/__36.html) · [§ 37](https://www.gesetze-im-internet.de/vsbg/__37.html)
- BFSG: [§ 1](https://www.gesetze-im-internet.de/bfsg/__1.html) · [§ 2](https://www.gesetze-im-internet.de/bfsg/__2.html) · [§ 3](https://www.gesetze-im-internet.de/bfsg/__3.html) · [§ 14](https://www.gesetze-im-internet.de/bfsg/__14.html) · [Anlage 3](https://www.gesetze-im-internet.de/bfsg/anlage_3.html)
- UWG: [§ 5](https://www.gesetze-im-internet.de/uwg_2004/__5.html) · [§ 5b](https://www.gesetze-im-internet.de/uwg_2004/__5b.html) · [Anhang zu § 3 Abs. 3](https://www.gesetze-im-internet.de/uwg_2004/anhang.html)
- PAngV: [§ 1](https://www.gesetze-im-internet.de/pangv_2022/__1.html) · [§ 2](https://www.gesetze-im-internet.de/pangv_2022/__2.html) · [§ 3](https://www.gesetze-im-internet.de/pangv_2022/__3.html)
- [TDDDG § 25](https://www.gesetze-im-internet.de/ttdsg/__25.html) · [BDSG § 38](https://www.gesetze-im-internet.de/bdsg_2018/__38.html)
- [HwO Anlage A](https://www.gesetze-im-internet.de/hwo/anlage_a.html) · [DL-InfoV § 2](https://www.gesetze-im-internet.de/dlinfov/__2.html) · [RDG § 5](https://www.gesetze-im-internet.de/rdg/__5.html)
- EStG: [§ 35c](https://www.gesetze-im-internet.de/estg/__35c.html) · [§ 52](https://www.gesetze-im-internet.de/estg/__52.html)

**Bundesgesetzblatt (recht.bund.de)**
- [BGBl. 2024 I Nr. 149 (DDG, Außerkrafttreten TMG, Umbenennung TDDDG)](https://www.recht.bund.de/bgbl/1/2024/149/regelungstext.pdf?__blob=publicationFile&v=1)
- [BGBl. 2026 I Nr. 43 (3. UWG-Änderung, EmpCo, ab 27.09.2026)](https://www.recht.bund.de/bgbl/1/2026/43/VO.html)
- [BGBl. 2026 I Nr. 226 (GModG)](https://www.recht.bund.de/bgbl/1/2026/226/VO.html)

**Landesrecht**
- [MStV § 18](https://www.revosax.sachsen.de/vorschrift/18790) (Landesrechtsportal Sachsen; der Staatsvertrag ist in allen Ländern gleichlautend)

**Behörden**
- [BMAS-Leitlinien BFSG](https://www.bundesfachstelle-barrierefreiheit.de/SharedDocs/Downloads/DE/Externe-Veroeffentlichungen/bmas-leitlinien-bfsg.pdf?__blob=publicationFile)
- [Bundesfachstelle, FAQ elektronischer Geschäftsverkehr](https://www.bundesfachstelle-barrierefreiheit.de/DE/Fachwissen/Produkte-und-Dienstleistungen/Barrierefreiheitsstaerkungsgesetz/FAQ-elektronischer-Geschaeftsverkehr/faq-elektronischer-Geschaeftsverkehr_node)
- [BfDI INFO 1 (DSGVO-Text, Art. 21 Abs. 4)](https://www.bfdi.bund.de/SharedDocs/Downloads/DE/Broschueren/INFO1.pdf?__blob=publicationFile)
- [BEG EM Richtlinie ab 21.07.2026](https://www.energiewechsel.de/KAENEF/Redaktion/DE/PDF-Anlagen/BEG/beg-richtlinien-juli-2026/20260720-beg-einzelmassnahmen.pdf?__blob=publicationFile)

**EU**
- [EU-Kommission, FAQ zu Art. 50 KI-VO](https://digital-strategy.ec.europa.eu/en/faqs/transparency-obligations-under-article-50-ai-act)
- [AI-Omnibus in Kraft](https://digital-strategy.ec.europa.eu/en/news/ai-omnibus-enters-force)
- [EuGH C-21/23 Lindenapotheke, Pressemitteilung](https://curia.europa.eu/jcms/upload/docs/application/pdf/2024-10/cp240159en.pdf)

**Nicht im Primärtext verifiziert** (EUR-Lex durch Bot-Schutz gesperrt bzw. Liste lädt per JavaScript)
- [VO (EU) 2024/3228](https://eur-lex.europa.eu/eli/reg/2024/3228)
- [VO (EU) 2026/1744 (AI-Omnibus)](https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng)
- [DPF-Eintrag Netlify](https://www.dataprivacyframework.gov/participant/6208)
- [Netlify DPA](https://www.netlify.com/pdf/netlify-dpa.pdf)

**Live-Belege:** Playwright-Crawl und `curl` am 09.12.2026 gegen https://www.rex-bedachung.de. Die Rohdaten wurden nicht committet (Scratchpad).
