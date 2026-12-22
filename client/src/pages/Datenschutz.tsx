import { useEffect } from "react";
import { Helmet } from "react-helmet";
import OrganizationSchema from "@/components/OrganizationSchema";

export default function Datenschutz() {
  // Direktsprung auf einen Abschnitt, z. B. /datenschutz#google-maps aus dem Kartenhinweis auf
  // /kontakt. ScrollToTop setzt beim Seitenwechsel nach oben, deshalb erst nach dem Rendern springen.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      <Helmet>
        <title>Datenschutzerklärung - Rex Bedachungs GmbH</title>
        <meta name="description" content="Datenschutzerklärung der Rex Bedachungs GmbH aus Bochum – Informationen zur Verarbeitung personenbezogener Daten und zu Ihren Rechten gemäß DSGVO." />
        <meta name="robots" content="noindex, nofollow" />
        <link rel="canonical" href="https://www.rex-bedachung.de/datenschutz" />
        <meta property="og:site_name" content="Rex Bedachungs GmbH" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Datenschutzerklärung - Rex Bedachungs GmbH" />
        <meta name="twitter:description" content="Datenschutzerklärung der Rex Bedachungs GmbH, Bochum." />
        <meta name="twitter:image" content="https://www.rex-bedachung.de/images/dach-hintergrund-rex-bedachung.webp" />
      </Helmet>
      <OrganizationSchema />

      <div className="py-16 md:py-20 lg:py-24 bg-background">
        <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-12 break-words hyphens-auto">Datenschutzerklärung</h1>

          <div className="prose prose-lg max-w-none space-y-8">
            <section>
              <h2 className="text-2xl font-semibold mb-4">1. Datenschutz auf einen Blick</h2>
              <h3 className="text-xl font-semibold mb-3">Allgemeine Hinweise</h3>
              <p>
                Die folgenden Hinweise geben einen einfachen Überblick darüber, was mit Ihren 
                personenbezogenen Daten passiert, wenn Sie diese Website besuchen. Personenbezogene 
                Daten sind alle Daten, mit denen Sie persönlich identifiziert werden können.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">2. Datenerfassung auf dieser Website</h2>
              <h3 className="text-xl font-semibold mb-3">Wer ist verantwortlich für die Datenerfassung auf dieser Website?</h3>
              <p>
                Die Datenverarbeitung auf dieser Website erfolgt durch den Websitebetreiber. Dessen 
                Kontaktdaten können Sie dem Abschnitt „Hinweis zur Verantwortlichen Stelle" in dieser 
                Datenschutzerklärung entnehmen.
              </p>

              <h3 className="text-xl font-semibold mb-3 mt-6">Wie erfassen wir Ihre Daten?</h3>
              <p>
                Ihre Daten werden zum einen dadurch erhoben, dass Sie uns diese mitteilen. Hierbei 
                kann es sich z. B. um Daten handeln, die Sie in ein Kontaktformular eingeben.
              </p>
              <p>
                Andere Daten werden automatisch oder nach Ihrer Einwilligung beim Besuch der Website 
                durch unsere IT-Systeme erfasst. Das sind vor allem technische Daten (z. B. 
                Internetbrowser, Betriebssystem oder Uhrzeit des Seitenaufrufs).
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">3. Hosting</h2>
              <p>
                Diese Website wird bei Netlify, Inc., USA, gehostet. Die personenbezogenen Daten, 
                die auf dieser Website erfasst werden, werden auf den Servern von Netlify gespeichert. 
                Hierbei kann es sich v. a. um IP-Adressen, Kontaktanfragen, Meta- und 
                Kommunikationsdaten, Kontaktdaten, Namen und Websitezugriffe handeln. Über den 
                Dienst Netlify Forms nimmt Netlify auch die Eingaben aus unseren Formularen 
                entgegen und speichert sie.
              </p>
              <p>
                Netlify verarbeitet diese Daten in unserem Auftrag auf Grundlage eines Vertrags zur 
                Auftragsverarbeitung nach Art. 28 DSGVO. Dabei werden Daten in die USA übermittelt. 
                Die Übermittlung stützt sich auf den Angemessenheitsbeschluss der Europäischen 
                Kommission zum EU-US Data Privacy Framework (Art. 45 DSGVO); ergänzend sieht der 
                Vertrag mit Netlify Standardvertragsklauseln der Europäischen Kommission vor 
                (Art. 46 Abs. 2 lit. c DSGVO).
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">4. Allgemeine Hinweise und Pflicht­informationen</h2>
              <h3 className="text-xl font-semibold mb-3">Datenschutz</h3>
              <p>
                Die Betreiber dieser Seiten nehmen den Schutz Ihrer persönlichen Daten sehr ernst. 
                Wir behandeln Ihre personenbezogenen Daten vertraulich und entsprechend den 
                gesetzlichen Datenschutzvorschriften sowie dieser Datenschutzerklärung.
              </p>
              <h3 className="text-xl font-semibold mb-3 mt-6">Hinweis zur verantwortlichen Stelle</h3>
              <p>
                Verantwortlich für die Datenverarbeitung auf dieser Website ist:<br />
                Rex Bedachungs GmbH<br />
                Paulinenstraße 22<br />
                44799 Bochum<br />
                Telefon: 0234 / 58 31 00<br />
                E-Mail: info@rex-bedachung.de
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">5. Datenerfassung auf dieser Website</h2>
              <h3 id="server-logs" className="text-xl font-semibold mb-3 scroll-mt-28">Server-Log-Dateien</h3>
              <p>
                Der Provider der Seiten erhebt und speichert automatisch Informationen in so 
                genannten Server-Log-Dateien, die Ihr Browser automatisch an uns übermittelt. 
                Dies sind:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Browsertyp und Browserversion</li>
                <li>Verwendetes Betriebssystem</li>
                <li>Referrer URL</li>
                <li>Hostname des zugreifenden Rechners</li>
                <li>Uhrzeit der Serveranfrage</li>
                <li>IP-Adresse</li>
              </ul>
              <p className="mt-4">
                Eine Zusammenführung dieser Daten mit anderen Datenquellen wird nicht vorgenommen. 
                Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO; unser berechtigtes Interesse liegt 
                im sicheren und fehlerfreien Betrieb der Website.
              </p>
              <p>
                Wie lange die Server-Log-Dateien gespeichert werden, richtet sich nach den Vorgaben
                unseres Hosters Netlify. Laut dem Auftragsverarbeitungsvertrag von Netlify (Stand:
                4. Dezember 2026) werden die Zugriffsprotokolle derzeit 30 Tage lang direkt
                vorgehalten und anschließend bis zu 13 Monate archiviert.
              </p>

              <h3 className="text-xl font-semibold mb-3 mt-6">Kontaktformular</h3>
              <p>
                Wenn Sie uns per Kontaktformular Anfragen zukommen lassen, verarbeiten wir Ihre 
                Angaben aus dem Formular inklusive der angegebenen Kontaktdaten zur Bearbeitung der 
                Anfrage und für Anschlussfragen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, 
                soweit Ihre Anfrage auf einen Vertrag oder vorvertragliche Maßnahmen zielt, im 
                Übrigen Art. 6 Abs. 1 lit. f DSGVO (Beantwortung Ihrer Anfrage). Die Eingaben werden 
                über Netlify Forms verarbeitet (siehe Abschnitt 3) und uns per E-Mail zugestellt. 
                Darüber hinaus geben wir Ihre Daten nicht ohne Ihre Einwilligung weiter.
              </p>

              <h3 id="kontakt-email-telefon-whatsapp" className="text-xl font-semibold mb-3 mt-6 scroll-mt-28">
                Kontakt per E-Mail, Telefon und WhatsApp
              </h3>
              <p>
                Wenn Sie uns per E-Mail, Telefon oder WhatsApp kontaktieren, verarbeiten wir Ihre
                Anfrage einschließlich der dabei mitgeteilten Daten (etwa Name, Telefonnummer,
                E-Mail-Adresse und Inhalt Ihrer Nachricht) zur Bearbeitung Ihres Anliegens und für
                Anschlussfragen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, soweit Ihre Anfrage
                auf einen Vertrag oder vorvertragliche Maßnahmen zielt, im Übrigen Art. 6 Abs. 1
                lit. f DSGVO; unser berechtigtes Interesse liegt in der Beantwortung Ihrer Anfrage.
                Die Daten verbleiben bei uns, bis der Zweck der Speicherung entfällt; gesetzliche
                Aufbewahrungspflichten bleiben unberührt.
              </p>
              <p>
                Für die Kommunikation per WhatsApp nutzen wir WhatsApp Business. Anbieter ist für
                Nutzer in Europa die WhatsApp Ireland Limited, Merrion Road, Dublin 4, D04 X2K5,
                Irland. Der WhatsApp-Link auf unserer Website überträgt beim Seitenaufruf keine Daten;
                erst wenn Sie ihn anklicken, öffnet sich WhatsApp. Schreiben Sie uns dort, verarbeitet
                auch WhatsApp Ihre Daten, etwa Ihre Telefonnummer und Angaben zur Nutzung des Dienstes.
                Dabei können Daten an Unternehmen der Meta-Gruppe, auch in den USA, übermittelt
                werden. Nach eigenen Angaben stützt WhatsApp solche Übermittlungen unter anderem auf
                den Angemessenheitsbeschluss zum EU-US Data Privacy Framework und auf
                Standardvertragsklauseln der Europäischen Kommission. Einzelheiten finden Sie in der{" "}
                <a
                  href="https://www.whatsapp.com/legal/privacy-policy-eea?lang=de"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  Datenschutzrichtlinie von WhatsApp
                </a>
                .
              </p>
              <p>
                Die Kontaktaufnahme per WhatsApp ist freiwillig. Sie erreichen uns ebenso per
                Telefon, E-Mail oder Kontaktformular. Bitte senden Sie uns über WhatsApp keine
                sensiblen Daten, etwa Gesundheits- oder Bankdaten.
              </p>

              <h3 id="bewerbungen" className="text-xl font-semibold mb-3 mt-6 scroll-mt-28">Bewerbungen</h3>
              <p>
                Sie können sich über unser Kontaktformular oder per E-Mail bei uns bewerben. Wir
                verarbeiten Ihre Bewerbungsdaten (etwa Kontaktdaten, Angaben zu Qualifikation und
                Werdegang sowie mitgesendete Unterlagen), um über die Begründung eines
                Beschäftigungsverhältnisses zu entscheiden. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b
                DSGVO in Verbindung mit § 26 BDSG bzw. Art. 88 DSGVO.
              </p>
              <p>
                Kommt ein Beschäftigungsverhältnis zustande, übernehmen wir die erforderlichen Daten
                in die Personalakte. Andernfalls löschen wir Ihre Bewerbungsdaten spätestens sechs
                Monate nach Abschluss des Bewerbungsverfahrens, sofern Sie nicht in eine längere
                Speicherung eingewilligt haben. Bis dahin bewahren wir sie auf, um uns gegen mögliche
                Ansprüche aus dem Bewerbungsverfahren verteidigen zu können (Art. 6 Abs. 1 lit. f
                DSGVO). Bewerbungen über das Kontaktformular werden über Netlify Forms verarbeitet
                (siehe Abschnitt 3); dort gilt zusätzlich die Löschfrist aus „Speicherdauer von
                Anfragen“.
              </p>

              <h3 className="text-xl font-semibold mb-3 mt-6">VELUX-Preisrechner und Angebotsanfragen</h3>
              <p>
                Wenn Sie über unseren VELUX-Preisrechner ein Angebot anfragen, verarbeiten wir Ihren 
                Namen, Ihre E-Mail-Adresse und/oder Telefonnummer sowie freiwillig mitgeteilte 
                Adressdaten und Anmerkungen. Zusätzlich werden Ihre Fensterkonfiguration, die 
                berechnete Kostenschätzung und Ihre Antworten zu den Fördervoraussetzungen 
                übermittelt. Diese Angaben verwenden wir zur Bearbeitung Ihrer Anfrage, zur 
                Rückmeldung, zur Angebotserstellung und zur Berücksichtigung möglicher Förderwege. 
                Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, soweit die Verarbeitung für diese 
                vorvertraglichen Maßnahmen erforderlich ist.
              </p>
              <p>
                Für die Angebotsanfrage benötigen wir Ihren Namen und mindestens eine 
                Kontaktmöglichkeit (E-Mail oder Telefon). Adresse und Anmerkung sind freiwillig. Die 
                Eingaben werden über Netlify Forms verarbeitet (siehe Abschnitt 3). Die 
                PDF-Kostenschätzung erstellt Ihr Browser lokal; die PDF-Datei selbst wird nicht an
                uns übertragen.
              </p>
              <p>
                Freiwillig können Sie ein Foto des Typenschilds Ihres vorhandenen Fensters
                mitsenden. Es dient ausschließlich dazu, das vorhandene Fenster zu bestimmen. Bitte
                fotografieren Sie nur das Typenschild – keine Personen, Hausnummern oder Innenräume.
                Ihr Browser verkleinert das Foto vor dem Senden; dabei werden eingebettete
                Metadaten wie Standort- und Kameradaten (EXIF/GPS) entfernt. Das Foto wird mit Ihrer
                Anfrage über Netlify Forms übermittelt und dort gespeichert (siehe Abschnitt 3).
                Abrufbar ist es über einen Datei-Link, den wir in unserem Netlify-Konto und in der
                E-Mail-Benachrichtigung über Ihre Anfrage erhalten. Wir veröffentlichen diesen Link
                nicht; wer ihn kennt, kann das Foto jedoch ohne Anmeldung öffnen. Wir löschen das
                Foto zusammen mit Ihrer Anfrage (siehe „Speicherdauer von Anfragen“). Nach dem
                Löschen kann der Datei-Link technisch bedingt noch eine Zeit lang erreichbar bleiben;
                wie lange, bestimmt Netlify. Bitte senden Sie deshalb nur ein Foto des Typenschilds.
                Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO.
              </p>
              <p>
                Mit der Anfrage übermitteln wir außerdem, ob Sie die Konfiguration selbst eingegeben
                oder über einen KI-Assistenten bzw. einen Rechner-Link übernommen und danach
                verändert haben, sowie – falls angegeben – wie Sie auf uns aufmerksam geworden sind.
                Diese Angaben nutzen wir, um zu erkennen, über welche Wege uns Anfragen erreichen.
                Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO; unser berechtigtes Interesse liegt
                darin, unsere Anfragewege zu verbessern.
              </p>
              <p>
                Der Preisrechner stellt KI-Anwendungen in Ihrem Browser außerdem Werkzeuge zur
                Verfügung (WebMCP). Diese Werkzeuge rechnen lokal in Ihrem Browser, übermitteln keine
                Kontaktdaten an uns und senden keine Anfrage ab; die aufrufende KI-Anwendung
                unterliegt den Bedingungen und Datenschutzhinweisen ihres Anbieters.
              </p>

              <h3 id="chatgpt-plugin" className="text-xl font-semibold mb-3 mt-6 scroll-mt-28">Anfragen über ChatGPT (Rex-Plugin)</h3>
              <p>
                Sie können eine Kostenschätzung und eine Angebotsanfrage auch über unser Plugin in
                ChatGPT erstellen. ChatGPT wird von OpenAI betrieben; was OpenAI mit Ihrem Gespräch
                macht, richtet sich nach den Bedingungen und der Datenschutzerklärung von OpenAI.
                Wir erhalten nicht das ganze Gespräch, sondern nur die Angaben, die ChatGPT an unser
                Plugin übergibt: Fensterangaben, Antworten zu den Fördervoraussetzungen und – sobald
                Sie eine Anfrage vorbereiten lassen – Ihren Namen, Ihre E-Mail-Adresse und/oder
                Telefonnummer, freiwillige Adressdaten, Ihre Nachricht sowie die Angabe, ob die
                Zuordnung Ihres vorhandenen Fensters bestätigt oder nur vermutet ist. Die von ChatGPT
                an unser Plugin übermittelten Angaben verarbeiten wir bereits bei Netlify, wenn wir die
                Zusammenfassung Ihrer Anfrage erstellen. Unser Plugin speichert die Anfrageinhalte bei
                diesem Vorbereitungsschritt nicht. Die Antworten unseres Plugins werden an ChatGPT
                zurückgegeben und damit auch bei OpenAI verarbeitet. Dazu gehören die Kostenschätzung
                und, wenn Sie eine Anfrage vorbereiten lassen, die Zusammenfassung einschließlich Ihrer
                Kontaktdaten. ChatGPT zeigt Ihnen diese Zusammenfassung vor dem Absenden. Erst wenn Sie dem Absenden ausdrücklich
                zustimmen, geht die Anfrage wie eine Anfrage aus dem Preisrechner in das
                Netlify-Formular und per Benachrichtigung an uns. Ein Foto aus dem Chat wird über
                diesen Weg nicht an uns übertragen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO.
              </p>
              <p>
                Zum Schutz vor Missbrauch begrenzt Netlify die Zahl der Aufrufe je Absender-IP-Adresse.
                Außerdem legen wir beim Absenden einen kurzen Versandvermerk bei Netlify ab (eine
                zufällige Kennung, der Versandstatus und ein Zeitstempel, ohne Ihre Angaben), damit
                eine Anfrage nicht doppelt gesendet wird, sowie einen Zähler für die Zahl der Anfragen
                pro Tag. Versandvermerke, die älter als 24 Stunden sind, und Zähler von Vortagen
                löschen wir automatisch beim nächsten Versuch, über das Plugin eine Anfrage abzusenden.
                Gibt es keinen weiteren Versuch, bleiben sie bis dahin gespeichert; sie enthalten
                keine Angaben aus Ihrer Anfrage. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO; unser
                berechtigtes Interesse liegt im Schutz vor Missbrauch und Doppelanfragen. Unsere
                Anwendungsprotokolle enthalten keine Eingaben aus dem Plugin.
              </p>

              <h3 className="text-xl font-semibold mb-3 mt-6">Speicherdauer von Anfragen</h3>
              <p>
                Formulareingaben löschen wir bei Netlify spätestens drei Monate nach Eingang; das
                gilt auch für mitgesendete Fotos (zur Erreichbarkeit des Datei-Links nach dem Löschen
                siehe oben).
                Anfragen in unserem E-Mail-Postfach, aus denen kein Auftrag entsteht, löschen wir 
                spätestens zwölf Monate nach Eingang. Entsteht ein Auftrag, bewahren wir die 
                Unterlagen so lange auf, wie gesetzliche Aufbewahrungspflichten es vorschreiben.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">6. Analyse-Tools und Werbung</h2>
              <p>
                Diese Website verwendet derzeit keine Analyse-Tools oder Tracking-Cookies. 
                Sollten wir in Zukunft Analysewerkzeuge einsetzen (z. B. Plausible Analytics), 
                werden wir Sie darüber in dieser Datenschutzerklärung informieren.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">7. Plugins und Tools</h2>
              <h3 id="google-maps" className="text-xl font-semibold mb-3 scroll-mt-28">
                Google Maps (erst nach Klick)
              </h3>
              <p>
                Auf unserer Kontaktseite können Sie eine Karte von Google Maps einblenden. Wir
                verwenden Google Maps, um unseren Standort darzustellen und Ihnen die Anfahrt zu
                erleichtern. Anbieter ist die Google Ireland Limited, Gordon House, Barrow Street,
                Dublin 4, Irland („Google“).
              </p>
              <p>
                Die Nutzung ist freiwillig und für eine Kontaktaufnahme nicht erforderlich. Die Karte
                wird erst geladen, wenn Sie auf „Google Maps laden“ klicken. Ohne Ihre Aktivierung
                werden über diese Karteneinbindung keine Daten an Google übertragen; unsere
                Kontaktdaten und das Kontaktformular können Sie trotzdem nutzen.
              </p>
              <p>
                Mit der Aktivierung stellt Ihr Browser eine Verbindung zu Servern von Google her.
                Dabei erhält Google insbesondere Ihre IP-Adresse, Angaben zu Browser und Endgerät,
                Informationen über die aufgerufene Seite sowie Datum und Uhrzeit. Google kann
                außerdem Cookies oder ähnliche Technologien auf Ihrem Endgerät einsetzen. Über die
                weitere Verarbeitung der an Google übermittelten Daten informiert Google in seiner{" "}
                <a
                  href="https://policies.google.com/privacy?hl=de"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  Datenschutzerklärung
                </a>
                .
              </p>
              <p>
                Die Verarbeitung im Zusammenhang mit unserer Karteneinbindung erfolgt auf Grundlage
                Ihrer Einwilligung nach Art. 6 Abs. 1 lit. a DSGVO. Soweit dabei Informationen auf
                Ihrem Endgerät gespeichert oder ausgelesen werden und eine Einwilligung erforderlich
                ist, erfolgt dies auf Grundlage von § 25 Abs. 1 TDDDG.
              </p>
              <p>
                Sie können Ihre Einwilligung in die Karteneinbindung jederzeit über „Karte
                deaktivieren / Einwilligung widerrufen“ mit Wirkung für die Zukunft widerrufen.
                Dadurch wird die Karte entfernt und die weitere Datenübertragung durch diese
                Einbindung beendet. Bereits an Google übermittelte Daten oder dort gesetzte Cookies
                werden dadurch nicht automatisch gelöscht. Die Rechtmäßigkeit der bis zum Widerruf
                erfolgten Verarbeitung bleibt unberührt.
              </p>
              <p>
                Wir speichern Ihre Kartenfreigabe nicht über den aktuellen Aufruf der Kontaktseite
                hinaus. Google kann übermittelte Daten darüber hinaus speichern; die Dauer hängt
                insbesondere von Datenart, Verarbeitungszweck, Ihren Einstellungen und gesetzlichen
                Aufbewahrungspflichten ab. Einzelheiten erläutert Google in seinen{" "}
                <a
                  href="https://policies.google.com/technologies/retention?hl=de"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  Informationen zur Datenspeicherung
                </a>
                .
              </p>
              <p>
                Google kann Daten auch an die Google LLC in den USA übermitteln. Die Übermittlung
                stützt sich auf den Angemessenheitsbeschluss der Europäischen Kommission zum EU-US
                Data Privacy Framework (Art. 45 DSGVO), unter dem die Google LLC zertifiziert ist.
              </p>

              <h3 className="text-xl font-semibold mb-3 mt-6">Links zu anderen Anbietern</h3>
              <p>
                Unsere Website enthält einfache Links zu anderen Anbietern, etwa zu unserem Eintrag
                bei Google Maps, zu unseren Seiten bei Facebook und Instagram sowie zu WhatsApp (siehe
                „Kontakt per E-Mail, Telefon und WhatsApp“). Beim Aufruf unserer Website werden über diese Links keine
                Daten an die Anbieter übertragen. Erst wenn Sie einen Link anklicken, öffnet sich die
                Seite des Anbieters; dort gilt dessen Datenschutzerklärung.
              </p>
              <p>
                Darüber hinaus bindet diese Website keine externen Plugins oder Tools ein.
              </p>
            </section>

            <section
              id="widerspruchsrecht"
              aria-labelledby="widerspruchsrecht-titel"
              className="border-2 border-primary rounded-md p-6 scroll-mt-28"
            >
              <h2 id="widerspruchsrecht-titel" className="text-2xl font-semibold mb-4">
                8. Widerspruchsrecht nach Art. 21 DSGVO
              </h2>
              <p className="font-semibold">
                Soweit wir Ihre Daten auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO (berechtigtes
                Interesse) verarbeiten, haben Sie das Recht, aus Gründen, die sich aus Ihrer
                besonderen Situation ergeben, jederzeit Widerspruch gegen diese Verarbeitung
                einzulegen.
              </p>
              <p className="mt-4">
                Das betrifft in dieser Datenschutzerklärung insbesondere die Server-Log-Dateien, die
                Beantwortung von Anfragen außerhalb vorvertraglicher Maßnahmen, die Angabe zur
                Herkunft einer Konfiguration bzw. Anfrage, den Missbrauchsschutz beim ChatGPT-Plugin
                und die Aufbewahrung von Bewerbungsunterlagen. Legen Sie Widerspruch ein, verarbeiten
                wir Ihre Daten nicht mehr zu diesen Zwecken, es sei denn, wir können zwingende
                schutzwürdige Gründe für die Verarbeitung nachweisen, die Ihre Interessen, Rechte und
                Freiheiten überwiegen, oder die Verarbeitung dient der Geltendmachung, Ausübung oder
                Verteidigung von Rechtsansprüchen.
              </p>
              <p className="mt-4">
                Ihren Widerspruch richten Sie formlos an: Rex Bedachungs GmbH, Paulinenstraße 22,
                44799 Bochum, E-Mail: info@rex-bedachung.de
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">9. Ihre Rechte</h2>
              <p>Sie haben jederzeit das Recht:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Auskunft über Ihre bei uns gespeicherten personenbezogenen Daten zu erhalten</li>
                <li>Die Berichtigung unrichtiger Daten zu verlangen</li>
                <li>Die Löschung Ihrer Daten zu verlangen</li>
                <li>Die Einschränkung der Verarbeitung zu verlangen</li>
                <li>Datenübertragbarkeit zu verlangen</li>
              </ul>
              <p className="mt-4">
                Zu Ihrem Widerspruchsrecht siehe Abschnitt 8.
              </p>
              <h3 className="text-xl font-semibold mb-3 mt-6">Widerruf Ihrer Einwilligung</h3>
              <p>
                Soweit eine Verarbeitung auf Ihrer Einwilligung beruht, können Sie diese jederzeit
                mit Wirkung für die Zukunft widerrufen (Art. 7 Abs. 3 DSGVO). Die Rechtmäßigkeit der
                bis zum Widerruf erfolgten Verarbeitung bleibt davon unberührt.
              </p>
              <p className="mt-4">
                Für diese Anliegen wenden Sie sich bitte an: info@rex-bedachung.de
              </p>
              <h3 className="text-xl font-semibold mb-3 mt-6">Beschwerderecht bei der Aufsichtsbehörde</h3>
              <p>
                Außerdem haben Sie das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu
                beschweren. Für uns zuständig ist:
              </p>
              <p>
                Landesbeauftragte für Datenschutz und Informationsfreiheit Nordrhein-Westfalen<br />
                Kavalleriestraße 2–4<br />
                40213 Düsseldorf<br />
                Postanschrift: Postfach 20 04 44, 40102 Düsseldorf<br />
                Telefon: 0211 / 38424-0<br />
                E-Mail: poststelle@ldi.nrw.de<br />
                Website:{" "}
                <a
                  href="https://www.ldi.nrw.de"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  www.ldi.nrw.de
                </a>
              </p>
            </section>

            <p className="text-sm text-muted-foreground">Stand: Dezember 2026</p>
          </div>
        </div>
      </div>
    </>
  );
}
