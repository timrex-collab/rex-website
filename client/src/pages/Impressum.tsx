import { Helmet } from "react-helmet";
import OrganizationSchema from "@/components/OrganizationSchema";

export default function Impressum() {
  return (
    <>
      <Helmet>
        <title>Impressum - Rex Bedachungs GmbH</title>
        <meta name="description" content="Impressum der Rex Bedachungs GmbH – Dachdecker-Meisterbetrieb in Bochum. Anschrift, Kontakt, Geschäftsführung und rechtliche Angaben gemäß § 5 DDG." />
        <link rel="canonical" href="https://www.rex-bedachung.de/impressum" />
        <meta property="og:site_name" content="Rex Bedachungs GmbH" />
      </Helmet>
      <OrganizationSchema />
      <div className="py-16 md:py-20 lg:py-24 bg-background">
        <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-12">Impressum</h1>

          <div className="prose prose-lg max-w-none space-y-8">
            <section>
              <h2 className="text-2xl font-semibold mb-4">Angaben gemäß § 5 DDG</h2>
              <p>
                Rex Bedachungs GmbH<br />
                Paulinenstraße 22<br />
                44799 Bochum
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Vertreten durch</h2>
              <p>Geschäftsführer: Peter Rex, Tim Rex</p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Kontakt</h2>
              <p>
                Telefon: +49 234 583100<br />
                E-Mail: info@rex-bedachung.de
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Registereintrag</h2>
              <p>
                Eintragung im Handelsregister<br />
                Registergericht: Amtsgericht Bochum<br />
                Registernummer: HRB 2478
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Umsatzsteuer-ID</h2>
              <p>
                Umsatzsteuer-Identifikationsnummer gemäß § 27 a Umsatzsteuergesetz:<br />
                DE124085752
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Berufsbezeichnung und berufsrechtliche Regelungen</h2>
              <p>
                Gesetzliche Berufsbezeichnung: Dachdeckermeister (verliehen in der Bundesrepublik Deutschland) – Tim Rex<br />
                Zuständige Kammer: Handwerkskammer Dortmund, Ardeystraße 93, 44139 Dortmund<br />
                Berufsrechtliche Regelungen: Handwerksordnung (HwO), abrufbar unter{" "}
                <a href="https://www.gesetze-im-internet.de/hwo/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  https://www.gesetze-im-internet.de/hwo/
                </a>
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Verbraucher­streit­beilegung</h2>
              <p>
                Wir sind weder bereit noch verpflichtet, an Streitbeilegungsverfahren vor einer
                Verbraucherschlichtungsstelle teilzunehmen.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Verantwortlich für den Inhalt</h2>
              <p>
                Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV: Tim Rex, Anschrift wie oben
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Links und Urheberrecht</h2>
              <p>
                Für die Inhalte verlinkter Seiten sind deren Anbieter verantwortlich.
              </p>
              <p>
                Texte, Fotos und Grafiken auf dieser Website sind urheberrechtlich geschützt. Eine Verwendung
                ist nur mit unserer schriftlichen Zustimmung erlaubt.
              </p>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
