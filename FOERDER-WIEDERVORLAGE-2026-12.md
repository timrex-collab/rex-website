# Förder-Wiedervorlage 12/2026 – Prüfauftrag und Umsetzungsplan

Stand 17.11.2026 (Fassung 2: Teil 1 der Quellenprüfung durch Codex eingetragen, Test je Regelwerk),
vorbereitet von Claude. **Vorgehen F1–F4 von Tim am 17.11.2026 freigegeben.** Die Fristverlängerung selbst
folgt erst nach Abschluss von Teil 2 der Quellenprüfung, als eigener PR mit Merge durch Tim. Auftrag von Tim vom 17.11.2026: „Förder-Wiedervorlage
vorbereiten“.

## 1. Worum es geht

- In `client/src/lib/velux/funding.ts` steht für BEG EM und §35c `lastReviewedAt: 2026-09-06` und
  `validThrough: 2026-12-31`.
- `validThrough` ist eine **interne Prüffrist**. Sie bedeutet nicht, dass ein Förderprogramm endet.
- Ab dem 01.01.2027 gilt ohne Aktualisierung:
  - Rechner, PDF, Anfrage, WebMCP und MCP zeigen **keine Förderbeträge** mehr. Stattdessen erscheint
    der Hinweis, die Förderung persönlich zu klären. Die Kostenschätzung bleibt nutzbar.
  - `estimate:check` bricht ab. Dann ist die CI für jeden PR rot.
- Regel aus `CLAUDE.md`: Förder-Prüffristen werden nicht ohne Quellenprüfung verlängert.

## 2. Quellenlage dieser Sitzung

Aus der Claude-Umgebung sind am 17.11.2026 **nicht erreichbar**: gesetze-im-internet.de, bafa.de, kfw.de,
energiewechsel.de und bundesanzeiger.de. Der Proxy bzw. die DNS-Auflösung ist gesperrt.

Die Websuche lieferte nur Ratgeberseiten, keine amtlichen Texte. Darin fand sich kein Hinweis auf geänderte
Fenster-Fördersätze zum 01.01.2027. Der WPB-Bonus ab etwa Q1 2027 gilt nach diesen Seiten nicht für Fenster.
Die Energieberatungsrichtlinie (iSFP-Förderung) soll Ende 2026 auslaufen. **Das ist keine Quellenprüfung**,
sondern nur ein Hinweis, worauf die Prüfung achten muss.

**Die Primärquellenprüfung übernimmt deshalb Codex (oder Tim). Claude prüft gegen den Code und setzt um.**

### Teil 1 der Quellenprüfung (Codex, 17.11.2026; von Claude nicht selbst nachgeprüft)

| Punkt | Ergebnis | Amtliche Quelle (Abruf 17.11.2026) |
|---|---|---|
| B10 Richtliniendatum | Laut KfW-Merkblatt: Richtlinie vom **17.07.2026**, veröffentlicht am **21.07.2026**. Für „17.08.2026“ hat Codex keinen Beleg gefunden. **Widerspruch, siehe unten** | KfW-Merkblatt, Anlage S. 12 |
| B1–B3 | 15 %, Grenzen 30.000 / 60.000 €, 5 % Bonus nur auf den Anteil über 30.000 € (EFH): **bestätigt**, die Formel im Code ist damit belegt | BMWE-FAQ A.3.2 |
| B7 Fachplanung | 50 % von höchstens 5.000 € bei EFH/ZFH, max. 2.500 €: **bestätigt** | BMWE, Förderung für private Haushalte |
| B8 Ergänzungskredit | bis 120.000 € je WE, vorherige Zuschussbewilligung nötig: **bestätigt** | KfW 358/359 |
| WPB-Bonus 2027 | für Q1 2027 vorgesehen, **nicht für reine Fenstermaßnahmen** | BMWE-FAQ A.1.4 |
| B12 Energieberatung | EBW-Richtlinie 2023 endet am 31.12.2026; eine Anschlussregelung ist **noch nicht belegt**. Dass ein bestehender iSFP seine Wirkung behält, ist plausibel, aber nicht bestätigt | Bundesanzeiger, Nr. 9.1 |
| S1–S5 §35c | 7/7/6 %, max. 40.000 €, älter als 10 Jahre, Selbstnutzung, Nachweis und Zahlung; Dachflächenfenster Uw ≤ 1,0: **bestätigt** | §35c EStG, ESanMV Anlage 4 |
| S6 | Abschluss vor dem 01.01.2030, kein allgemeines Ende zum Jahreswechsel: **bestätigt** | §52 Abs. 35a EStG |

Einige Ministeriumsseiten waren für Codex nur über ihre indexierten amtlichen Inhalte erreichbar, direkte Abrufe
endeten mit HTTP 429.

**Widerspruch zu B10 (von Claude im Repo gefunden, vor jeder Textänderung zu klären):**
- Das Projekt hat bewusst von „17.07.2026“ auf „17.08.2026“ umgestellt. Das war Deploy R2, PR #82 vom
  25.09.2026, laut Deploy-Log: „Richtlinie BEG EM vom 17.08.2026 (BAnz AT 27.08.2026 B1, rückwirkend ab
  21.07.2026) statt Entwurfsstand 17.07.2026“.
- Live mit dieser Fundstelle: `client/src/pages/Foerderung.tsx` Z. 222 und Z. 837, `llms.txt` Z. 2/183/310,
  `llms-full.txt` Z. 3/201.
- **Zu prüfen ist BAnz AT 27.08.2026 B1.** Ist das eine Neufassung oder Änderung vom 17.08.2026, ist „17.08.2026“
  richtig, und das KfW-Merkblatt nennt nur die Erstfassung. Gibt es diese Fundstelle nicht, ist „17.08.2026“ an
  allen genannten Stellen falsch, dann ist es ein Fall für eine Korrektur.
- Bis das geklärt ist, wird **kein** Richtliniendatum geändert.

**Noch offen (Teil 2, Prüfzeitraum Dezember):**
- B10: BAnz AT 27.08.2026 B1, siehe oben
- B4–B6 und B9 an der aktuellen BEG-Originalrichtlinie samt technischen Anlagen und Zubehörregeln
- B11: Haushalt 2027 und mögliche Änderungen ab 2027
- B12: Anschlussregelung Energieberatung, Wirkung bestehender iSFP
- S7: Gesetzesänderungen an §35c seit September
- vor dem Dezember-Deploy erneut prüfen, ob neue Regelungen veröffentlicht wurden

## 3. Prüfliste (je Punkt: Primärquelle, Fundstelle, Abrufdatum, Ergebnis)

### BEG EM (BAFA-Zuschuss)

| Nr. | Was im Code steht | Fundort im Code | Zu prüfen in |
|---|---|---|---|
| B1 | Grundfördersatz Gebäudehülle **15 %** | `BEG.rate` | aktuelle Richtlinie BEG EM, Nr. 8.4 |
| B2 | Förderfähige Ausgaben 1. WE **30.000 €** ohne iSFP, **60.000 €** mit iSFP | `BEG.capWithoutIsfp/capWithIsfp` | Richtlinie Nr. 8.3, BMWE-FAQ |
| B3 | iSFP-Bonus **5 Prozentpunkte nur auf den Anteil über 30.000 €** | `evaluateBeg`, `FUNDING_NOTES.isfp` | BMWE-FAQ A.3.2 bzw. Richtlinie |
| B4 | Gebäude mindestens **5 Jahre** alt (Bauantrag/Bauanzeige) | `evaluateBeg` | Richtlinie, Fördervoraussetzungen |
| B5 | Dachflächenfenster **Uw ≤ 1,0 W/m²K** | `isEligibleGlazing`, `FUNDING_NOTES.thermo` | Technische Mindestanforderungen (TMA) |
| B6 | Antrag vor Vorhabenbeginn, Vertrag mit Förderbedingung, Energieeffizienz-Experte | Annahmen in `evaluateBeg` | Richtlinie, BAFA-Merkblatt |
| B7 | Fachplanung **50 %**, förderfähig bis **5.000 €** bei EFH/ZFH (max. 2.500 €) | `FUNDING_NOTES.fachplanung` | Richtlinie Nr. 8.4.7 / 8.3.1 b |
| B8 | KfW-Ergänzungskredit **358/359** bis **120.000 €** je WE nach BAFA-Zusage | `FUNDING_NOTES.kfw` | KfW-Programmseite |
| B9 | Innenrollos nicht förderfähig; Außenrollläden nur als Umfeldmaßnahme | `eligibleCosts` | BAFA-Infoblatt förderfähige Kosten |
| B10 | **Fassung der Richtlinie:** Rechner „Richtlinie ab 21.07.2026“ (`effectiveFrom`), `llms*.txt` „Richtlinie vom 17.08.2026“, `BEG-UPDATE-2026-07.md` „vom 17.07.2026“ | `RULES.beg`, `llms*.txt` | Bundesanzeiger: gültige Fassung, Datum, Änderungen seit September |
| B11 | **Haushalt 2027 / Förderstopp:** Gibt es Änderungen, Antragsstopp oder Kürzungen ab 01.01.2027? | – | BAFA-Aktuelles, BMWE, Bundestag |
| B12 | **Energieberatungsrichtlinie (iSFP-Förderung) endet 31.12.2026?** Ein bestehender iSFP bleibt nach unserem Verständnis für den Bonus nutzbar, das ist zu bestätigen. | `FUNDING_NOTES.isfp` | BAFA Energieberatung, Richtlinie BEG EM |

### §35c EStG (Steuerermäßigung)

| Nr. | Was im Code steht | Fundort im Code | Zu prüfen in |
|---|---|---|---|
| S1 | **7 % / 7 % / 6 %** über drei Jahre, höchstens **40.000 €** (Basis 200.000 €) | `TAX35C` | § 35c Abs. 1 EStG |
| S2 | Gebäude bei Durchführung **älter als 10 Jahre** | `evaluateTax35c` | § 35c Abs. 1 |
| S3 | nur **selbstgenutztes Wohneigentum** | `evaluateTax35c` | § 35c Abs. 1 |
| S4 | Dachflächenfenster **Uw ≤ 1,0** | `isEligibleGlazing` | ESanMV Anlage |
| S5 | Fachunternehmen mit Bescheinigung nach amtlichem Muster, Rechnung, unbare Zahlung, keine Doppelförderung | Annahmen, `FUNDING_NOTES.taxRequirements` | § 35c Abs. 1, 3, 4 |
| S6 | Anwendung für Maßnahmen, die **vor dem 01.01.2030 abgeschlossen** sind | – | § 52 Abs. 35a EStG (Codex 17.11.2026: bestätigt) |
| S7 | Änderungen durch ein Jahressteuergesetz 2026 oder ein anderes Gesetz seit September? | – | BGBl., gesetze-im-internet.de |

**Ergebnis je Punkt:** bestätigt, geändert (mit neuem Wert) oder unklar. Ein unklarer Punkt bei einem Betrag
oder Satz heißt: Die Frist wird nicht verlängert, der Punkt wird geklärt.

## 4. Umsetzung nach der Quellenprüfung

**Fall A: alles bestätigt.**

| Datei | Änderung |
|---|---|
| `client/src/lib/velux/funding.ts` | `lastReviewedAt` auf das Prüfdatum und `validThrough` auf das neue Datum (Vorschlag unten), beides für BEG und §35c. `rulesVersion` bleibt gleich, weil sich die Regeln nicht ändern. Damit bleibt auch die Rechenversion der MCP-Anfragen gleich. |
| `scripts/velux-estimate-check.ts` | Ablauftest liest die Frist aus `RULES` statt fester Daten. **Bereits vorbereitet** auf diesem Branch, siehe Abschnitt 6. |
| `DEPLOY-RULES.md` §10 | Deploy-Log |
| `client/public/llms.txt`, `llms-full.txt` (nach F3) | „Stand: September 2026“ → Prüfmonat, **nur für tatsächlich geprüfte Angaben**. Richtliniendatum nur ändern, wenn B10 ergibt, dass „17.08.2026“ falsch ist; dann auch `Foerderung.tsx` (Z. 222, 837) |

- Umfang: 3 Dateien, mit `llms*.txt` 5. Stufe B, weil es um Förderinhalt geht.
- Sichtbar ändert sich im Rechner nur „geprüft am …“. Beträge ändern sich nicht.

**Fall B: Werte haben sich geändert.**
- Eigenes Paket: Werte in `funding.ts`/`content.ts`, Goldwerte in `estimate:check` und `mcp-check`, betroffene
  Seiten (`foerder:check`). `rulesVersion` und `effectiveFrom` werden neu gesetzt.
- Läuft eine geänderte Regel schon live, greift gegebenenfalls die Notfall-Korrektur nach DEPLOY-RULES §4.
- Umfang und Stufe nach Befund. Bis dahin darf keine Frist verlängert werden.

## 5. Termine und Fenster

- Nächstes 48-h-Fenster: ab 19.11.2026 15:59 MEZ. Vor jeder Aussage `date` und Netlify prüfen.
- **Vorschlag Prüfzeitraum: 01.–05.12.2026.** Bis dahin sollte der Haushalt 2027 beschlossen sein, und es bleibt
  Puffer für Gegenlesung, Preview und 48-h-Gate vor Weihnachten.
- Ein Merge im Dezember ist wegen `__BUILD_DATE__` immer ein Produktionsdeploy.
- **Spätestens bis 29.12.2026 live.** Sonst gilt am 01.01.2027 der Zustand aus Abschnitt 1.
- Später zusätzlich: Die Wochen-CI meldet die Fälligkeit 45 Tage vor `validThrough` (`REVIEW_WARN_DAYS`).

## 6. Bereits vorbereitet (Branch `claude/foerder-wiedervorlage-2026-12`, kein PR)

- `scripts/velux-estimate-check.ts`:
  - **Bisher:** Der Ablauftest hatte `2026-12-31`/`2027-01-01` fest eingetragen. Jede Verlängerung von
    `validThrough` hätte die CI rot gemacht.
  - **Jetzt:** Der Test prüft **jedes Regelwerk an seiner eigenen Frist**: am letzten gültigen Tag mit Betrag,
    am Folgetag ohne Betrag (Hinweis von Codex, 17.11.2026). So fällt auch der Zwischenfall auf, in dem BEG und
    §35c unterschiedliche Fristen haben.
  - Lokal geprüft am 17.11.2026: `estimate:check` grün mit dem aktuellen Stand und ebenso mit probehalber
    BEG `2027-03-31` / §35c `2027-06-30`; die Probe wurde zurückgenommen. `tsc` grün.
- Keine Änderung an `funding.ts`. Prüffristen werden erst nach der Quellenprüfung verschoben.

## 7. Entscheidungen für Tim

**F1–F4 von Tim am 17.11.2026 freigegeben**, jeweils wie empfohlen.

| Nr. | Frage | Empfehlung |
|---|---|---|
| F1 | Wer macht die Primärquellenprüfung? | Claude und Codex: Codex, mit Fundstelle und Abrufdatum je Punkt (Teil 1 liegt vor); Claude gleicht mit dem Code ab |
| F2 | Neue Prüffrist `validThrough` | Claude und Codex: **31.03.2027**, erst nach abgeschlossener Prüfung eintragen; `lastReviewedAt` = tatsächliches Prüfdatum |
| F3 | `llms*.txt` im selben Paket aktualisieren | Claude und Codex: ja; Prüfstand nur für tatsächlich geprüfte Inhalte. Richtliniendatum erst nach Klärung von B10 (Claude) |
| F4 | Prüfzeitraum | Claude und Codex: Teil 2 am 01.–05.12.2026, vor dem Deploy erneut auf neue Regelungen prüfen; 29.12.2026 als späteste Grenze, möglichst früher |

## 8. Befund 01.12.2026 (Teil 2 der Quellenprüfung, Claude)

**Kurzfassung:** Die Prüffristen lassen sich heute **nicht** verlängern. Es fehlt eine selbst gelesene
Primärquelle, B10 ist weiter offen, und bei §35c steht eine Gesetzesänderung zum 01.01.2027 im Raum (S7).
Am Code ist heute keine Änderung nötig. Ein Fristpaket ist vorbereitet, siehe 8.4.

### 8.1 Rahmen und Quellenlage

- Branch mit `origin/main` (Stand #131) zusammengeführt, ohne Konflikt (`e954e35`). Gegenüber main
  unterscheidet er sich weiter nur in dieser Datei und in `scripts/velux-estimate-check.ts`.
- **Keine amtliche Seite selbst gelesen.** Aus dieser Umgebung waren am 01.12.2026 nicht erreichbar:
  - `bundesanzeiger.de` und `bafa.de`: `getaddrinfo ENOTFOUND`
  - `bundesanzeiger.de` und `energiewechsel.de` per curl: Proxy, `CONNECT 403`
  - `kfw.de`, `gesetze-im-internet.de` und `dserver.bundestag.de` wurden danach nicht mehr versucht.
- Alle Angaben unten beruhen deshalb auf **Suchtreffern mit amtlicher URL** (Snippet, Abruf 01.12.2026).
  Nach der Regel in Abschnitt 3 sind sie Hinweise, **keine Quellenprüfung**. Ein „bestätigt“ heißt hier:
  Der Snippet stimmt mit dem Code überein.

### 8.2 Ergebnis je Punkt

| Nr. | Ergebnis | Grundlage (Snippet, amtliche URL, 01.12.2026) |
|---|---|---|
| B1 | bestätigt (Snippet) | BMWE-FAQ BEG: „15 % Grundförderung plus ggf. 5 % Bonus für … iSFP“ – https://www.energiewechsel.de/KAENEF/Redaktion/DE/FAQ/FAQ-Uebersicht/BEG/faq-bundesfoerderung-fuer-effiziente-gebaeude.html |
| B2 | bestätigt (Snippet), 30.000 € / 60.000 € 1. WE | BEG-FAQ vom 14.08.2026, Nr. 2.3 – https://www.energiewechsel.de/KAENEF/Redaktion/DE/FAQ/FAQ-Uebersicht/BEG/Downloads/beg-faq-260814.pdf |
| B3 | bestätigt (Snippet): Bonus erst ab 30.000 €, nur auf den Anteil darüber (Beispiel 30.500 € → 500 €) | ebenda |
| B4 | bestätigt (Snippet): Bauantrag/Bauanzeige bei Antragstellung mind. 5 Jahre zurück | Richtlinientext nur als Kopie der Ingenieurkammer gesehen, **keine Primärquelle**; Nummer nicht gesehen |
| B5 | bestätigt (Snippet): Dachflächenfenster Uw ≤ 1,0 (Wohngebäude) | TMA in https://www.energiewechsel.de/KAENEF/Redaktion/DE/PDF-Anlagen/BEG/beg-richtlinien-juli-2026/20260720-beg-einzelmassnahmen.pdf |
| B6 | bestätigt (Snippet): Vertrag mit aufschiebender/auflösender Bedingung (FAQ 1.12), Energieeffizienz-Experte bei Gebäudehülle zwingend. „Vor Vorhabenbeginn“ nur auf einer IHK-Seite gefunden | BEG-FAQ 14.08.2026 (s. B2) |
| B7 | bestätigt (Snippet): 50 %, bis 5.000 € bei EFH/ZFH (Nr. 5.5); kein wörtliches Zitat | energiewechsel-Richtlinie (s. B5) |
| B8 | bestätigt (Snippet): bis 120.000 € je WE; KfW-Merkblatt Stand 09/2026 | https://www.kfw.de/PDF/Download-Center/F%C3%B6rderprogramme-(Inlandsf%C3%B6rderung)/PDF-Dokumente/6000005135_M_358_359.pdf |
| B9 | **inhaltlich bestätigt, Begriff veraltet.** Laut BAFA-Infoblatt förderfähige Kosten, **Version 11.1 (11/2026)**: Innenliegender Sonnenschutz ist nicht förderfähig. Außenliegender Sonnenschutz nach DIN 4108-2 Tab. 7 Z. 3.1–3.3 ist förderfähig; beim Einbau an getauschten Fenstern entfällt der Nachweis zum sommerlichen Wärmeschutz. Der Rechner rechnet Außenrollläden ein und Innenrollos nicht, das passt. Den Begriff „Umfeldmaßnahme“ (in `funding.ts`: Annahmen und Kommentar) kennt die Fassung 11.1 laut Snippet nicht mehr. Hinweis: Im Repo wird bisher Version 11.0 zitiert (DEPLOY-RULES). | https://www.bafa.de/SharedDocs/Downloads/DE/Energie/beg_infoblatt_foerderfaehige_kosten_neu.pdf |
| B10 | **unklar, aber eingegrenzt.** Laut Snippets gibt es beide Fassungen: die Richtlinie „vom 17. Juli 2026“ (energiewechsel-PDF vom 20.07.2026, gültig ab 21.07.2026) **und** die Fundstelle **BAnz AT 27.08.2026 B1** mit „Vom 17. August 2026“, die die Fassung vom 21.12.2023 ersetzt. Ein KfW-Snippet nennt „vom 17. August 2026, veröffentlicht am 27. August 2026“, andere KfW-Seiten nennen 17.07.2026. Am wahrscheinlichsten ist die amtliche Bekanntmachung vom 17.08.2026 einer vorab veröffentlichten Fassung vom 17.07.2026. Ob sie inhaltlich abweicht, ist **nicht geprüft**. Zusätzlich gibt es einen Treffer „BAnz AT 02.09.2026 B1“ (BMWE-Förderrichtlinie) **ohne erkennbaren Inhalt**, ebenfalls zu prüfen. **Folge:** Die Angabe „17.08.2026 (BAnz AT 27.08.2026 B1)“ auf der Website ist nach jetzigem Stand nicht widerlegt. Keine Änderung. Der Code-Kommentar in `funding.ts` Z. 10 („Richtlinie BEG EM 17.07.2026“) ist nur intern. | https://www.bundesanzeiger.de/pub/publication/jLXvW09kHTQoDINAdoC/content/jLXvW09kHTQoDINAdoC/BAnz%20AT%2027.08.2026%20B1.pdf ; https://bundesanzeiger.de/pub/publication/2DkSD6LOeBNhWFZgnoU/content/2DkSD6LOeBNhWFZgnoU/BAnz%20AT%2002.09.2026%20B1.pdf |
| B11 | **keine amtliche Meldung** über einen Antragsstopp oder Kürzungen bei BEG EM für EFH ab 01.01.2027 gefunden. Amtlich ist nur der WPB-Bonus für Dämmung ab voraussichtlich Q1 2027 angekündigt, nicht für Fenster. Laut BMWE-FAQ vom 04.11.2026 sinken die Höchstgrenzen schrittweise nur bei Mehrfamilienhäusern. Haushaltszahlen nur aus Ratgebern | https://www.bafa.de/DE/Energie/Effiziente_Gebaeude/Sanierung_Wohngebaeude/Gebaeudehuelle/gebaeudehuelle.html ; BMWE-FAQ (s. B1) |
| B12 | EBW-Richtlinie endet am **31.12.2026**: bestätigt (Snippet). Anschlussregelung: **nicht gefunden**. Gültigkeit bestehender iSFP (15 Jahre): nur bei Ratgebern, **unklar**. `FUNDING_NOTES.isfp` sagt dazu nichts. Die Seitentexte zur EBW-Förderung (50 %, 650/850 €, z. B. `Foerderung.tsx` Z. 103/554) werden ab 01.01.2027 aber womöglich falsch | EBW-Richtlinie BAnz AT 21.06.2023 B1: „… endet zum 31. Dezember 2026“ |
| S1–S5 | geltendes Recht laut Snippet unverändert: über 10 Jahre, Höchstbetrag 40.000 € (7/7/6 % nicht wörtlich gesehen) | https://www.gesetze-im-internet.de/estg/__35c.html |
| S6 | bestätigt (Snippet): Abschluss vor dem 01.01.2030 | https://www.gesetze-im-internet.de/estg/__52.html |
| S7 | **geändert in Aussicht, noch nicht verkündet.** Der Bundestag hat das **Jahressteuergesetz 2026** am 12.11.2026 beschlossen (Beschlussempfehlung Drs. 21/9139 vom 11.11.2026). Bundesrat voraussichtlich am **18.12.2026**. Laut **Presse**: §35c ab 2027 nur noch 3 × 5 % = 15 %, höchstens 30.000 €, kein Bonus mehr, wenn der Vorzustand die Mindestanforderungen schon erfüllt. **Den Wortlaut und die Übergangsregel** (für welche Maßnahmen das gilt) **nicht gelesen.** | https://dserver.bundestag.de/btd/21/091/2109139.pdf (nicht abgerufen) |

### 8.3 Folgen für F2 (neue Prüffrist)

- **BEG (`RULES.beg`):**
  - Nichts deutet auf geänderte Werte hin.
  - Eine Verlängerung auf 31.03.2027 ist fachlich naheliegend. Sie ist aber erst zulässig, wenn **B10 und
    die BEG-Werte an der Primärquelle gelesen** sind, also im BAnz-PDF oder auf energiewechsel.de.
- **§35c (`RULES.tax35c`):**
  - **Nicht verlängern.** Wird das JStG 2026 wie berichtet verkündet, sind 20 % und 40.000 € für neue
    Maßnahmen ab 2027 falsch.
  - Der vorhandene Ablaufschutz greift dann ab 01.01.2027 richtig: Der Rechner zeigt keinen §35c-Betrag
    mehr, BEG bleibt sichtbar.
  - **Nebenwirkung:** Ab 01.01.2027 bricht `estimate:check` ab (`velux-estimate-check.ts` Z. 283,
    „validThrough abgelaufen“). Die CI wäre dann für jeden PR rot, bis das Fall-B-Paket live ist.
    Dafür ist eine Entscheidung von Tim nötig (F5).
- **B12 / EBW:** Klärung vor Jahresende, unabhängig vom Rechner. Betroffen sind Seitentexte zur geförderten
  iSFP-Erstellung, nicht `lib/velux`.

### 8.4 Vorschläge für Code-Pakete (nicht umgesetzt)

| Paket | Inhalt | Dateien | Stufe |
|---|---|---|---|
| **P-BEG** (Fall A nur für BEG) nach Primärlesung | `funding.ts`: `RULES.beg.lastReviewedAt` auf das Prüfdatum, `validThrough` 2027-03-31; Kommentar Z. 10 auf die belegte Fassung. `velux-estimate-check.ts` (schon auf dem Branch). `DEPLOY-RULES.md` §10. `llms.txt`/`llms-full.txt`: Stand nur für geprüfte Angaben | 3, mit `llms*.txt` 5 | B |
| **P-35c** (Fall B) nach Verkündung des JStG 2026 im BGBl | Neue Werte in `funding.ts` (`TAX35C`, `RULES.tax35c` mit neuer `rulesVersion`, `effectiveFrom`), Hinweistexte in `content.ts`, Goldwerte in `estimate:check`/`mcp-check`, §35c-Seitentexte (u. a. `VeluxPreisrechnerBochum.tsx`, `DachfensterBochum.tsx`, `llms*.txt`) und Muster in `foerder:check`. Regel für Altfälle (vor 2027 begonnen) laut Übergangsvorschrift | voraussichtlich 8–10, also über der Grenze von Stufe B. Aufteilen in Logik (Stufe C, ≤ 5) und Texte (Stufe B, ≤ 8) | C + B |
| **P-EBW** nach Klärung der Anschlussregelung | Texte zur iSFP-Erstellung (50 %, 650/850 €) auf `/foerderung` und gegebenenfalls `WannLohntSichDachsanierung` | 1–3 | A/B |
| optional | Begriff „Umfeldmaßnahme“ in `funding.ts` (Annahmen, Kommentar) an Infoblatt 11.1 anpassen; kein Betrag ändert sich | 1–2 | B (Förderinhalt) |

### 8.5 Tests 01.12.2026 (Stand `e954e35`)

- `npm run estimate:check`: bestanden, zwei erwartete Warnungen „Förderprüfung fällig … in 30 Tagen“ (BEG, §35c)
- `npm run foerder:check`: 99 Dateien, 0 Verstöße
- `npm run check` (`tsc`): ohne Fehler
- `npx tsx scripts/mcp-check.ts`: bestanden

### 8.6 Offene Fragen an Tim

- **F5 (§35c ab 01.01.2027):** Was soll gelten, bis P-35c live ist?
  - a) Frist bleibt 31.12.2026, der Rechner unterdrückt §35c ab Neujahr, und `estimate:check` wird so
    angepasst, dass ein abgelaufenes Regelwerk nur warnt statt abzubrechen (1 Datei, Stufe B).
  - b) Kurzfristige Verlängerung auf z. B. 31.01.2027 mit dem alten Wert. **Nicht empfohlen**, weil sie ohne
    Quelle wäre.
  - **Empfehlung Claude: a)**
- **Quellenzugang:** Für die Primärlesung müssen die Hosts `www.bundesanzeiger.de`, `bundesanzeiger.de`,
  `www.bafa.de`, `www.energiewechsel.de`, `www.kfw.de`, `www.gesetze-im-internet.de`,
  `dserver.bundestag.de` und `www.recht.bund.de` in den Netzwerkeinstellungen der Umgebung freigegeben
  werden. Alternativ liest Tim oder Codex mit: BAnz AT 27.08.2026 B1, BAnz AT 02.09.2026 B1, Drs. 21/9139
  und nach dem 18.12. das BGBl.
- **Termin:**
  - Bundesrat am 18.12.2026 abwarten.
  - P-BEG kann nach der Primärlesung unabhängig davon vor dem 29.12. live gehen.
  - P-35c folgt erst nach Verkündung.

### 8.7 F5 a) umgesetzt (Entscheidung Tim, 01.12.2026)

- **Was gilt jetzt:** Eine abgelaufene Prüffrist macht `estimate:check` nicht mehr rot. Stattdessen kommt
  die Warnung `::warning title=Förderprüfung überfällig`.
- **Was im Betrieb gleich bleibt:** `evaluateFunding` unterdrückt den Betrag weiterhin selbst, im Rechner,
  im PDF, in der Anfrage und in WebMCP. `lib/velux` ist **unverändert**.
- **Was beim Umbau aufgefallen ist:**
  - Die Goldwerte in `estimate:check` und `mcp-check` rechnen mit dem heutigen Datum.
  - Nach Ablauf wären sie deshalb trotzdem rot geworden.
  - Neu ist `scripts/velux-reference-date.ts`: Nach Ablauf stellt es nur in den Prüfskripten die Uhr auf den
    letzten gültigen Tag, also das früheste `validThrough`. Das meldet es mit
    `::warning title=Prüf-Stichtag`.
  - Den Ablauf selbst prüft `estimate:check` weiter je Regelwerk: am letzten gültigen Tag mit Betrag, am
    Folgetag ohne.
- **Probe am 01.12.2026, danach zurückgenommen:**
  - §35c auf 2026-11-30 gesetzt, ebenso beide Regelwerke auf 2026-11-15.
  - `estimate:check` und `mcp-check` liefen grün durch, nur mit Warnungen.
  - Ohne Probe ebenfalls grün; `tsc` grün.
- **Umfang:** 3 Dateien Tooling (`scripts/velux-estimate-check.ts`, `scripts/mcp-check.ts`,
  `scripts/velux-reference-date.ts`). Kein Einfluss auf `dist/public`.
- **Einordnung:** Das Paket ist kein eigener Produktionsdeploy. Es soll mit P-BEG zusammen gehen oder vor dem
  01.01.2027 als Tooling-PR gemergt werden. Die Entscheidung liegt bei Tim.

## 9. Primärlesung 01.12.2026 (nach Freigabe des Quellenzugangs durch Tim)

Dieser Abschnitt **ersetzt die Snippet-Bewertungen aus 8.2**, soweit hier eine Primärquelle genannt ist.

### 9.1 Erreichbarkeit

- **Erreichbar:** `bundesanzeiger.de`, `bafa.de`, `energiewechsel.de`, `kfw.de`, `dserver.bundestag.de`.
- **`gesetze-im-internet.de`:** nur über HTTP/1.1 und nur zeitweise. § 35c wurde gelesen, bei § 52 brach
  die Verbindung dreimal ab (Proxy: „tunnel closed mid exchange“).
- **`recht.bund.de`:** wechselhaft erreichbar, für diese Prüfung nicht benötigt.

### 9.2 Gelesene Primärquellen (Abruf jeweils 01.12.2026)

| Kürzel | Quelle |
|---|---|
| **RL** | BMWE, Förderrichtlinie BEG EM „Vom 17. August 2026“, **BAnz AT 27.08.2026 B1**, 34 S. – https://www.bundesanzeiger.de/pub/publication/jLXvW09kHTQoDINAdoC/content/jLXvW09kHTQoDINAdoC/BAnz%20AT%2027.08.2026%20B1.pdf |
| **WG** | BAnz AT 02.09.2026 B1: Förderrichtlinie **BEG WG** (Wohngebäude), ebenfalls vom 17.08.2026. Für den Rechner nicht einschlägig |
| **IB** | BAFA/KfW, Infoblatt förderfähige Maßnahmen und Leistungen – Sanieren, **Version 11.1, in Kraft seit 01.11.2026** (11.0 seit 16.09.2026) – https://www.bafa.de/SharedDocs/Downloads/DE/Energie/beg_infoblatt_foerderfaehige_kosten_neu.pdf |
| **KfW** | Merkblatt 358/359, Stand 09/2026 – https://www.kfw.de/PDF/Download-Center/F%C3%B6rderprogramme-(Inlandsf%C3%B6rderung)/PDF-Dokumente/6000005135_M_358_359.pdf |
| **BAFA** | Seite Gebäudehülle – https://www.bafa.de/DE/Energie/Effiziente_Gebaeude/Sanierung_Wohngebaeude/Gebaeudehuelle/gebaeudehuelle.html |
| **EBW** | Richtlinie Energieberatung für Wohngebäude, BAnz AT 21.06.2023 B1 |
| **Drs** | BT-Drs. 21/9139 vom 11.11.2026, Beschlussempfehlung Finanzausschuss zum JStG 2026, **Vorabfassung** – https://dserver.bundestag.de/btd/21/091/2109139.pdf |
| **EStG** | § 35c EStG, geltende Fassung – https://www.gesetze-im-internet.de/estg/__35c.html |

### 9.3 Ergebnis je Punkt

| Nr. | Ergebnis | Fundstelle |
|---|---|---|
| **B10** | **Geklärt.** Die Website ist **richtig**. Die amtliche Richtlinie trägt das Datum **17.08.2026**, wurde am 27.08.2026 im BAnz veröffentlicht, gilt **mit Wirkung vom 21.07.2026** und endet am **31.12.2030**. Sie ersetzt die Fassung vom 21.12.2023. Das KfW-Merkblatt 358/359 (Stand 09/2026) nennt ebenfalls „vom 17. August 2026, veröffentlicht am 27. August 2026“. „17.07.2026“ ist die vorab veröffentlichte Fassung; das Bundestags-Dokument Drs. 21/9139 zitiert sie noch so. **Keine Änderung** an `Foerderung.tsx` oder `llms*.txt`. Einzige Abweichung: der interne Kommentar in `funding.ts` Z. 10 („Richtlinie BEG EM 17.07.2026“) | RL S. 1 und Nr. 10; KfW Z. 24 |
| B1 | bestätigt: Gebäudehülle 15 % | RL Nr. 8.4.1 (Tabelle) |
| B2 | bestätigt: 30.000 € für die 1. WE, mit iSFP-Bonus 60.000 € | RL Nr. 8.3.1 a |
| B3 | bestätigt: +5 Prozentpunkte nur auf die Ausgaben über der Höchstgrenze ohne iSFP; Mindestinvestition 30.000 € brutto | RL Nr. 8.4.2 |
| B4 | bestätigt: Bauantrag/Bauanzeige bei Antragstellung mindestens fünf Jahre zurück | RL Nr. 3 a |
| B5 | bestätigt: Dachflächenfenster U ≤ 1,0 (Wohngebäude) | RL Anlage TMA, Tabelle Fenster |
| B6 | bestätigt: Antrag vor Vorhabenbeginn; Liefer- oder Leistungsvertrag mit auflösender oder aufschiebender Bedingung; Energieeffizienz-Experte Pflicht bei Nr. 5.1 (Gebäudehülle) und beim iSFP-Bonus | RL Nr. 9.2.1 und 9.3 |
| B7 | bestätigt: Fördersatz 50 %; förderfähig höchstens 5.000 € bei EFH/ZFH | RL Nr. 8.4.7, 8.3.1 b |
| B8 | bestätigt: bis 120.000 € je WE | KfW Merkblatt |
| **B9** | **inhaltlich bestätigt, Begriff im Code ungenau.** Rollläden und andere außenliegende Sonnenschutzvorrichtungen sind eine **förderfähige Leistung der Einzelmaßnahme Fenster** (IB Nr. 2.4). Beim Fenstertausch entfällt der Nachweis zum sommerlichen Wärmeschutz. Innenliegende Rollos, Jalousien und Plissees sind **nicht förderfähig** (IB Nr. 9.1). Der Rechner rechnet richtig. Nur die Formulierung „Außenrollläden nur als Umfeldmaßnahme“ in `funding.ts` (Annahmen und Kommentar) stimmt nicht: Umfeldmaßnahmen meint in IB Nr. 8 die Baunebenkosten | IB Nr. 2.4, 2.5, 8, 9.1 |
| B11 | **kein Antragsstopp, keine Kürzung** für die Gebäudehülle von EFH auf der BAFA-Seite. Angekündigt ist der WPB-Bonus „ab voraussichtlich Q1 2027“ **nur für Dämmmaßnahmen** (Nr. 5.1 a), nicht für Fenster (5.1 b); das deckt sich mit der Website. Haushalt 2027 nicht amtlich gelesen | BAFA; RL Nr. 8.4.3 |
| **B12** | EBW-Richtlinie endet am **31.12.2026**: bestätigt. Eine Anschlussregelung wurde nicht gefunden. **Ein bestehender iSFP bleibt nutzbar:** Der Bonus gilt für Maßnahmen, die „innerhalb eines Zeitraums von maximal 15 Jahren nach Erstellung des iSFP“ umgesetzt werden. Voraussetzung ist ein im Programm EBW **geförderter** iSFP. `FUNDING_NOTES.isfp` ist damit unberührt. **Offen bleibt** nur, ob die iSFP-Erstellung ab 2027 noch gefördert wird; das betrifft Seitentexte (50 %, 650/850 €) | EBW Schlussbestimmung; RL Nr. 8.4.2 |
| S1–S5 | **geltendes Recht bestätigt:** 7 % (max. 14.000 €), 7 % (max. 14.000 €), 6 % (max. 12.000 €); Gebäude älter als zehn Jahre (Beginn der Herstellung); zu eigenen Wohnzwecken | EStG § 35c Abs. 1 |
| S4 neu | ESanMV Anlage 4 n. F. (Drs.): Dachflächenfenster **weiter 1,0** | Drs., Art. ESanMV, Anlage 4 Nr. 4.5 |
| S6 | nicht erneut gelesen: § 52 war nicht abrufbar | – |
| **S7** | **Verkündet am 22.12.2026 (JStG 2026 vom 21.12.2026, BGBl. 2026 I Nr. 408), in Kraft ab 01.01.2027.** Nach dem Finanzausschuss (Drs. 21/9139), Wortlaut im BGBl unverändert gilt in § 35c Abs. 1 n. F.: im Abschlussjahr und den zwei Folgejahren **je 5 %, höchstens je 10.000 €**, also 15 % und höchstens 30.000 €. Berücksichtigt werden rechnerisch Aufwendungen bis **200.000 €** (10.000 € / 5 %; die Grenze steht nicht ausdrücklich im Gesetz). *Korrektur 26.12.2026: hier stand zuvor 150.000 €; eine solche Grenze enthält der verkündete Text nicht (Art. 4 Nr. 3 a) aa), § 35c Abs. 1 Satz 1 n. F.: „um je 5 Prozent der Aufwendungen, höchstens jedoch um je 10 000 Euro für das begünstigte Objekt“).* Neu ist auch: keine Ermäßigung, wenn der Vorzustand die Mindestanforderungen schon erfüllte (Abs. 3 Satz 2 n. F.). Inkrafttreten am **01.01.2027**. Die ESanMV n. F. gilt für **Maßnahmen, die nach dem 31.12.2026 begonnen** wurden. Eine ausdrückliche Anwendungsregel für § 35c selbst habe ich in der Drucksache nicht gefunden. Bundesrat, Verkündung und Abgleich mit dem verkündeten Wortlaut sind erledigt (Abgleich 23.12.2026, umgesetzt mit #147 und #146) | Drs. S. 102 f., Begründung S. 143 f., Art. 35 Abs. 5; **BGBl. 2026 I Nr. 408**, Art. 4 Nr. 3 |

### 9.4 Folgen und angepasste Paketvorschläge (nicht umgesetzt)

- **F2, BEG:** Jetzt **belegt verlängerbar**. Alle Rechenwerte und Voraussetzungen des Rechners stimmen mit der
  Richtlinie vom 17.08.2026 überein.
  - **P-BEG**, Stufe B, Umsetzung nur nach Freigabe durch Tim:
    - `funding.ts`: `RULES.beg.lastReviewedAt` → `2026-12-01`, `validThrough` → `2027-03-31` (F2);
      `rulesVersion` und `effectiveFrom` bleiben.
    - Kommentar Z. 10 → „Richtlinie BEG EM vom 17.08.2026 (BAnz AT 27.08.2026 B1), Infoblatt 11.1“.
    - Optional: „Umfeldmaßnahme“ → „förderfähige Leistung der Einzelmaßnahme Fenster (Infoblatt 11.1
      Nr. 2.4)“. Das ändert einen sichtbaren Annahmetext, aber keinen Betrag.
    - Dazu `DEPLOY-RULES.md` §10.
    - Optional `llms*.txt`: „Stand: September 2026“ → „Stand: Dezember 2026 (geprüft)“, nur bei den
      BEG-Angaben.
  - **Umfang:** zusammen mit den drei F5-a-Skripten 5 Dateien, mit `llms*.txt` 7.
- **F2, §35c:** **Nicht verlängern.** Mit dem JStG 2026 sind 20 % und 40.000 € für ab 2027 begonnene
  Maßnahmen voraussichtlich falsch. Nach F5 a) unterdrückt der Rechner den Betrag ab 01.01.2027; die CI
  bleibt grün. **P-35c** erst nach Verkündung im BGBl:
  - neue `TAX35C`-Werte (Sätze 0,05/0,05/0,05, Jahreshöchstbeträge 10.000 €, Basis rechnerisch 200.000 € aus 5 %/10.000 €, nicht ausdrücklich im Gesetz; korrigiert 26.12.2026, zuvor 150.000 €)
  - `rulesVersion` und `effectiveFrom` 2027-01-01
  - Texte zum neuen Ausschlussgrund „Vorzustand erfüllt bereits die Mindestanforderungen“
  - Goldwerte (421 € in `mcp-check` und `estimate:check`)
  - Seitentexte, `llms*.txt` und Muster in `foerder:check`
  - Stufe und Dateizahl wie in 8.4
- **P-EBW:** unverändert offen, bis die Anschlussregelung zur Energieberatung feststeht.
- **Mehrere Seitentexte zu §35c** nennen 20 % und 40.000 € ohne Datum. Sie werden mit der Verkündung des
  JStG 2026 für Neufälle ab 2027 falsch und gehören in P-35c. Zu prüfen ist das mit `foerder:check`.
  Betroffen sind unter anderem `VeluxPreisrechnerBochum.tsx` Z. 279 und `DachfensterBochum.tsx`.

## 10. Umsetzung P-BEG mit F5-a-Skripten (Freigabe Tim 01.12.2026)

| Datei | Änderung |
|---|---|
| `client/src/lib/velux/funding.ts` | `RULES.beg`: `lastReviewedAt` 2026-12-01, `validThrough` 2027-03-31. `rulesVersion` und `effectiveFrom` bleiben, damit auch die Rechenversion der MCP-Anfragen gleich bleibt. Kopfkommentar mit belegter Fassung (17.08.2026, BAnz AT 27.08.2026 B1, Infoblatt 11.1). **`RULES.tax35c` unverändert** (Frist 2026-12-31, siehe 9.4) |
| `scripts/velux-estimate-check.ts` | Ablauftest je Regelwerk; Ablauf warnt statt abzubrechen (F5 a); Goldwerte am Prüf-Stichtag |
| `scripts/mcp-check.ts` | Goldwerte am Prüf-Stichtag |
| `scripts/velux-reference-date.ts` | neu, Prüf-Stichtag für die Skripte |
| `client/public/llms.txt`, `llms-full.txt` | nur die Stand-Zeile der Förderabschnitte: „Stand: Dezember 2026 (BEG EM und §35c in der geltenden Fassung am 01.12.2026 an den amtlichen Quellen geprüft)“. Kopfzeilen und Schlusshinweise („Stand September 2026“) gelten für die ganze Datei und bleiben |
| `FOERDER-WIEDERVORLAGE-2026-12.md` | diese Datei (Root-Doku, vorsorglich mitgezählt) |

- **Umfang:** 7 Dateien, **Stufe B** (Förderinhalt). Nicht enthalten:
  - der Begriff „Umfeldmaßnahme“ (sichtbarer Annahmetext, eigene Entscheidung)
  - der Deploy-Log in `DEPLOY-RULES.md` (folgt als Doku-PR nach dem Merge)
- **Sichtbare Wirkung:** Im Rechner steht beim BAFA-Zuschuss „geprüft am 01.12.2026“. Kein Betrag ändert sich.
  Ab 01.01.2027 entfällt nur der §35c-Betrag.
- **Prüfungen am 01.12.2026:** `estimate:check`, `mcp-check`, `foerder:check` (99/0), `faq:check`, `tsc` und
  `vite build` sind grün. Im Build steht `2027-03-31`, die Stand-Zeile ist in `dist/public/llms*.txt`.
- **Gate:** Jüngster Produktionsdeploy ist #131 (Doku), Netlify `6b0ec4ab…`, `published_at` 01.12.2026
  13:59:55 MEZ. Merge also **frühestens Do 03.12.2026 13:59 MEZ**. Im Deploy-Log steht 13:54, gemessen an
  #130; maßgeblich ist der spätere Wert.
- **Spätestens bis 29.12.2026 live**, sonst entfallen ab 01.01.2027 auch die BEG-Beträge.
