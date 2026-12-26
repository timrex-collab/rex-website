import { useState } from "react";
import { Helmet } from "react-helmet";
import OrganizationSchema from "@/components/OrganizationSchema";
import AuthorSchema from "@/components/AuthorSchema";
import ExpertenBlock from "@/components/ExpertenBlock";
import Breadcrumb from "@/components/Breadcrumb";
import {
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Phone,
  Search,
  Droplets,
  Shield,
  FileText,
  Calendar,
  Home,
  Building2,
  TrendingUp,
  MapPin,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const heroImagePath = "/images/dachdecker-inspektion-dachwartung-bochum.webp";
const heroImage = heroImagePath;
const heroImageFallback = "/images/dachdecker-inspektion-dachwartung-bochum.jpg";

const services = [
  {
    icon: <Search className="w-8 h-8 text-primary" />,
    title: "Dachinspektion & Sichtprüfung Bochum",
    text: "Unsere Fachleute prüfen alle Dachbereiche systematisch – Eindeckung, Anschlüsse, Abdichtungen, Dachrinnen, Kehlen und Durchdringungen. Dokumentation mit Fotos, damit Sie genau sehen was wir sehen.",
    testId: "card-inspektion",
  },
  {
    icon: <Droplets className="w-8 h-8 text-primary" />,
    title: "Dachrinnen, Gullys & Abläufe reinigen",
    text: "Verstopfte Dachrinnen und Abläufe sind die häufigste Ursache für Wasserschäden an Fassade und Fundament. Wir reinigen gründlich, prüfen auf Undichtigkeiten und montieren auf Wunsch Laubschutzgitter. Am Flachdach legen wir zusätzlich Gullys und Einläufe frei und befreien Rand- und Eckbereiche vom Schmutzeintrag – dort sammelt sich der Laub- und Sandeintrag, weil der Wind ihn an die Attika treibt.",
    testId: "card-dachrinnen",
  },
  {
    icon: <Shield className="w-8 h-8 text-primary" />,
    title: "Dichtigkeitskontrolle & Anschlüsse",
    text: "Wir kontrollieren alle Abdichtungen, Kaminanschlüsse, Gaubenanschlüsse und Dachdurchdringungen auf Dichtigkeit. Kleine Mängel beheben wir direkt vor Ort – ohne extra Termin, ohne Mehrkosten.",
    testId: "card-dichtigkeit",
  },
  {
    icon: <FileText className="w-8 h-8 text-primary" />,
    title: "Dokumentation mit Fotos",
    text: "Nach jeder Wartung erhalten Sie einen detaillierten Bericht mit Fotos aller geprüften Bereiche. So haben Sie stets den Überblick über den Zustand Ihres Daches – ideal auch für Versicherungen und Eigentümernachweise. Auf Wunsch erstellen wir eine vollständige Schadensdokumentation für Ihre Gebäudeversicherung.",
    testId: "card-dokumentation",
  },
  {
    icon: <Calendar className="w-8 h-8 text-primary" />,
    title: "Wartungsvertrag – planen statt reagieren",
    text: "Mit unserem Wartungsvertrag kümmern wir uns regelmäßig um Ihr Dach – jährlich oder halbjährlich. Sie erhalten Terminplanung, Priorität bei Reparaturen und vergünstigte Konditionen. Für Hausverwaltungen und Eigentümer mehrerer Objekte besonders empfehlenswert.",
    testId: "card-wartungsvertrag",
  },
];

const vorteile = [
  "Regelmäßige Inspektion durch Fachleute",
  "Schadensprävention und Werterhaltung",
  "Reinigung von Dachrinnen und Kehlen",
  "Kontrolle aller Abdichtungen und Anschlüsse",
  "Sofortbehebung kleiner Mängel vor Ort",
  "Fotodokumentation nach jeder Wartung",
  "Wartungsverträge – jährlich oder halbjährlich",
  "Günstigere Konditionen bei Folgereparaturen",
];

const vorgehen = [
  "Sichtprüfung aller Dachbereiche",
  "Reinigung von Dachrinnen und Abläufen",
  "Kontrolle von Dichtungen und Anschlüssen",
  "Sofortbehebung kleiner Mängel vor Ort",
  "Dokumentation mit Fotos",
  "Übergabe des Wartungsberichts",
];

const kostenKarten = [
  {
    icon: <Home className="w-8 h-8 text-primary" />,
    title: "Einfamilienhaus",
    text: "Inspektion, Reinigung der Dachrinnen und Dichtigkeitskontrolle – exakter Preis nach Aufmaß und Dachgröße. Kostenloses Angebot auf Anfrage.",
    testId: "card-kosten-efh",
  },
  {
    icon: <Building2 className="w-8 h-8 text-primary" />,
    title: "Mehrfamilienhaus",
    text: "Je nach Größe und Anzahl der Wohneinheiten – Preis nach Aufmaß. Für Hausverwaltungen bieten wir Rahmenverträge mit vergünstigten Konditionen.",
    testId: "card-kosten-mfh",
  },
  {
    icon: <TrendingUp className="w-8 h-8 text-primary" />,
    title: "Was Sie sparen",
    text: "Eine nicht erkannte Undichtigkeit kann innerhalb einer Saison erhebliche Folgeschäden verursachen. Regelmäßige Wartung kostet ein Bruchteil davon.",
    testId: "card-kosten-sparen",
  },
];

const faqItems = [
  {
    question: "Wie oft sollte ein Dach gewartet werden?",
    answer:
      "Experten empfehlen eine Inspektion mindestens einmal jährlich – idealerweise im Herbst vor der Regenzeit. Bei älteren Dächern oder nach Sturmereignissen ist eine zusätzliche Kontrolle sinnvoll.",
  },
  {
    question: "Was kostet ein Wartungsvertrag?",
    answer:
      "Die Kosten hängen von Dachgröße und Leistungsumfang ab. Wir erstellen Ihnen ein individuelles Angebot nach Aufmaß.",
  },
  {
    question: "Beheben Sie Mängel direkt bei der Wartung?",
    answer:
      "Ja – kleine Mängel wie lose Ziegel, defekte Anschlüsse oder verstopfte Abläufe beheben wir direkt vor Ort, ohne extra Termin. Größere Schäden dokumentieren wir und erstellen Ihnen sofort ein Angebot.",
  },
  {
    question: "Ist Dachwartung für Vermieter Pflicht?",
    answer:
      "Eine gesetzliche Pflicht zur regelmäßigen Dachwartung besteht nicht überall, jedoch sind Eigentümer zur Verkehrssicherungspflicht verpflichtet – das schließt die Instandhaltung des Daches ein. Bei Schäden durch unterlassene Wartung kann die Versicherung Leistungen kürzen.",
  },
  {
    question: "Bieten Sie Wartungsverträge für Hausverwaltungen an?",
    answer:
      "Ja – wir betreuen mehrere Hausverwaltungen und WEGs im Ruhrgebiet mit individuellen Rahmenverträgen. Feste Ansprechpartner, Priorität bei Reparaturen, vergünstigte Konditionen und zentrale Dokumentation für alle Objekte.",
  },
  {
    question: "Reinigen Sie bei der Wartung auch das Flachdach?",
    answer:
      "Ja – im Rahmen der Wartung reinigen wir die Entwässerung: Gullys und Einläufe werden freigelegt und auf Durchgang geprüft, Rand- und Eckbereiche vom Laub- und Schmutzeintrag befreit. Genau dort sammelt sich der Schmutz, weil der Wind ihn an die Attika treibt. Ein zugesetzter Gully führt zu stehendem Wasser – das erhöht die Last auf der Konstruktion und belastet die Abdichtung dauerhaft.",
  },
  {
    question: "Bieten Sie Dachreinigung oder Algenentfernung an?",
    answer:
      "Nein. Das Reinigen oder Beschichten von Dachflächen – etwa das Abstrahlen von Ziegeln oder das Entfernen von Moos und Algen – gehört nicht zu unserem Leistungsumfang. Wir reinigen ausschließlich die Entwässerung: Dachrinnen, Fallrohre und Abläufe am Steildach sowie Gullys, Rand- und Eckbereiche am Flachdach, jeweils im Rahmen einer Wartung.",
  },
];

const PAGE_URL = "https://www.rex-bedachung.de/dachwartung-bochum";
const PAGE_IMAGE = "https://www.rex-bedachung.de/images/dachdecker-inspektion-dachwartung-bochum.webp";
// Letzte inhaltliche Änderung laut freigegebener Datumstabelle (E2, SEO-Plan) – nie das Builddatum.
const DATE_MODIFIED = "2026-08-26T00:00:00+02:00";

const schemaJson = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${PAGE_URL}#webpage`,
      "url": PAGE_URL,
      "name": "Dachwartung Bochum – Inspektion & Wartungsvertrag",
      "isPartOf": { "@id": "https://www.rex-bedachung.de/#website" },
      "about": { "@id": "https://www.rex-bedachung.de/#organization" },
      "breadcrumb": { "@id": `${PAGE_URL}#breadcrumb` },
      "mainEntity": { "@id": `${PAGE_URL}#service` },
      "primaryImageOfPage": PAGE_IMAGE,
      "dateModified": DATE_MODIFIED,
      "inLanguage": "de-DE",
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${PAGE_URL}#breadcrumb`,
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Startseite", "item": "https://www.rex-bedachung.de/" },
        { "@type": "ListItem", "position": 2, "name": "Dachwartung Bochum", "item": PAGE_URL },
      ],
    },
    {
      "@type": "Service",
      "@id": `${PAGE_URL}#service`,
      "name": "Dachwartung Bochum – Dachinspektion & Wartungsvertrag",
      "serviceType": "Dachwartung",
      "description": "Dachwartung in Bochum – jährliche Dachinspektion, Reinigung von Dachrinnen und Abläufen, Dichtigkeitskontrolle und Wartungsverträge für Privat und Hausverwaltungen.",
      "provider": { "@id": "https://www.rex-bedachung.de/#organization" },
      "areaServed": [
        { "@type": "City", "name": "Bochum" },
        { "@type": "City", "name": "Herne" },
        { "@type": "City", "name": "Castrop-Rauxel" },
        { "@type": "City", "name": "Witten" },
        { "@type": "City", "name": "Hattingen" },
        { "@type": "City", "name": "Gelsenkirchen" }
      ],
      "offers": {
        "@type": "Offer",
        "availability": "https://schema.org/InStock",
      },
    },
    {
      "@type": "FAQPage",
      "@id": `${PAGE_URL}#faq`,
      "mainEntity": faqItems.map((item) => ({
        "@type": "Question",
        "name": item.question,
        "acceptedAnswer": { "@type": "Answer", "text": item.answer },
      })),
    },
    {
      "@type": "Article",
      "@id": `${PAGE_URL}#article`,
      "headline": "Dachwartung Bochum – Dachinspektion & Wartungsvertrag vom Meisterbetrieb",
      "author": { "@id": "https://www.rex-bedachung.de/#author" },
      "publisher": { "@id": "https://www.rex-bedachung.de/#organization" },
      "mainEntityOfPage": { "@id": `${PAGE_URL}#webpage` },
      "image": PAGE_IMAGE,
      "dateModified": DATE_MODIFIED,
      "url": PAGE_URL,
    },
  ],
});

export default function DachwartungBochum() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <>
      <Helmet>
        <title>Dachwartung Bochum – Inspektion &amp; Wartungsvertrag</title>
        <meta
          name="description"
          content="Jährliche Dachinspektion vom Meisterbetrieb: Schäden früh erkennen, Folgekosten vermeiden. Wartungsvertrag für Bochum und Umgebung."
        />
        <meta property="og:title" content="Dachwartung Bochum – Dachinspektion, Dichtigkeitskontrolle & Wartungsvertrag | Rex Bedachungs GmbH" />
        <meta
          property="og:description"
          content="Dachwartung Bochum ✓ Jährliche Dachinspektion ✓ Dichtigkeitskontrolle ✓ Wartungsverträge ✓ Fotodokumentation – Rex Bedachungs GmbH, Ihr Fachbetrieb im Ruhrgebiet."
        />
        <meta property="og:image" content="https://www.rex-bedachung.de/images/dachdecker-inspektion-dachwartung-bochum.webp" />
        <meta property="og:site_name" content="Rex Bedachungs GmbH" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Dachwartung Bochum – Inspektion & Wartungsvertrag | Rex Bedachung" />
        <meta name="twitter:description" content="Dachwartung Bochum ✓ Jährliche Dachinspektion ✓ Dichtigkeitskontrolle ✓ Wartungsverträge – Rex Bedachungs GmbH." />
        <meta name="twitter:image" content="https://www.rex-bedachung.de/images/dachdecker-inspektion-dachwartung-bochum.webp" />
        <link rel="canonical" href="https://www.rex-bedachung.de/dachwartung-bochum" />
        <script type="application/ld+json">{schemaJson}</script>
      </Helmet>
      <OrganizationSchema />
      <AuthorSchema />

      <Breadcrumb items={[
        { label: "Startseite", href: "/" },
        { label: "Dachwartung" }
      ]} />

      {/* Hero */}
      <section
        className="relative text-white py-24 px-4 overflow-hidden"
        data-testid="section-hero"
      >
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${heroImage}')` }}
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/55 to-black/30" aria-hidden="true" />
        <div className="relative z-10 max-w-7xl mx-auto">
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight mb-4 max-w-3xl" data-testid="heading-hero">
            Dachwartung Bochum – Schäden erkennen bevor sie teuer werden
          </h1>
          <p className="text-lg md:text-xl text-slate-200 mb-8 max-w-xl" data-testid="text-hero-subtitle">
            Regelmäßige Inspektion, Reinigung der Entwässerung und Dichtigkeitskontrolle – für die Sicherheit und Werterhaltung Ihres Gebäudes
          </p>
          <div className="flex flex-wrap gap-3 mb-8">
            <Button
              asChild
              size="lg"
              className="pulse-ring cta-pulse"
              data-testid="button-hero-wartungsvertrag"
            >
              <a href="/kontakt">Wartungsvertrag anfragen</a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="bg-white/10 border-white/40 text-white"
              data-testid="button-hero-anrufen"
            >
              <a href="tel:+49234583100" className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                +49 234 583100
              </a>
            </Button>
          </div>
          <p className="text-sm text-slate-300 font-medium" data-testid="text-trust-badge">
            Wartungsverträge verfügbar &bull; Dokumentation mit Fotos &bull; 40+ Jahre Erfahrung
          </p>
        </div>
      </section>

      <ExpertenBlock normen={["ZVDH-Regelwerk"]} />

      {/* Einleitung */}
      <section className="py-16 px-4 bg-background" data-testid="section-einleitung">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-muted-foreground leading-relaxed text-base md:text-lg" data-testid="text-einleitung">
            Regelmäßige Wartung verlängert die Lebensdauer Ihres Daches erheblich und vermeidet teure Folgeschäden. Wir prüfen Ihr Dach auf Schäden, reinigen Dachrinnen, kontrollieren Abdichtungen und beheben kleine Mängel sofort. Auf Wunsch bieten wir Wartungsverträge mit regelmäßigen Inspektionen – für Ihre Sicherheit und Werterhaltung. Ein gewartetes Dach spart langfristig ein Vielfaches seiner Wartungskosten.
          </p>
        </div>
      </section>

      {/* Wann ist Dachwartung nötig? */}
      <section className="py-16 px-4 bg-muted/40" data-testid="section-wartung-wann">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-4 text-foreground">
            Wann sollten Sie Ihr Dach warten lassen?
          </h2>
          <p className="text-muted-foreground text-center mb-10 max-w-2xl mx-auto">
            Diese Signale sollten Sie nicht ignorieren – früh erkannt, günstig behoben.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                titel: "Dach älter als 10 Jahre",
                text: "Ab diesem Alter empfiehlt sich eine regelmäßige professionelle Inspektion – unabhängig vom sichtbaren Zustand.",
              },
              {
                titel: "Nach Sturm oder Hagel",
                text: "Sturmschäden sind oft nicht sofort sichtbar – eine Inspektion nach starken Wetterereignissen verhindert teure Folgeschäden.",
              },
              {
                titel: "Moos- und Algenbefall",
                text: "Starker Bewuchs hält Feuchtigkeit und kann Ziegel durch Frost aufsprengen – rechtzeitige Reinigung verlängert die Lebensdauer.",
              },
              {
                titel: "Verstopfte Dachrinnen",
                text: "Überlaufendes Wasser beschädigt Fassade und Fundament – regelmäßige Reinigung ist Pflicht.",
              },
              {
                titel: "Feuchtigkeit im Dachgeschoss",
                text: "Feuchte Flecken oder Schimmel im Dachgeschoss deuten auf Undichtigkeiten hin – sofortige Inspektion notwendig.",
              },
              {
                titel: "Vor Ablauf der Gewährleistung",
                text: "Eine Inspektion vor Ablauf der Gewährleistung sichert Ansprüche gegenüber dem ausführenden Betrieb – wir dokumentieren den Zustand.",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="flex items-start gap-3 p-4 bg-background rounded-md border border-border"
                data-testid={`item-wartung-signal-${i}`}
              >
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-foreground text-sm">{item.titel}</p>
                  <p className="text-muted-foreground text-sm mt-1">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leistungskarten */}
      <section className="py-16 px-4 bg-muted/40" data-testid="section-leistungen">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-10 text-foreground" data-testid="heading-leistungen">
            Unsere Wartungsleistungen in Bochum
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((s) => (
              <Card key={s.testId} data-testid={s.testId}>
                <CardHeader className="flex flex-row items-start gap-4 flex-wrap pb-2">
                  <div className="shrink-0 mt-1">{s.icon}</div>
                  <CardTitle className="text-lg leading-snug">{s.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-sm leading-relaxed">{s.text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Vorteile & Vorgehen */}
      <section className="py-16 px-4 bg-background" data-testid="section-vorteile">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12">
            <div data-testid="col-vorteile">
              <h2 className="text-2xl md:text-3xl font-bold mb-8 text-foreground" data-testid="heading-vorteile">
                Ihre Vorteile
              </h2>
              <div className="space-y-4">
                {vorteile.map((v, i) => (
                  <div key={i} className="flex items-start gap-3" data-testid={`item-vorteil-${i}`}>
                    <CheckCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="text-foreground font-medium">{v}</span>
                  </div>
                ))}
              </div>
            </div>
            <div data-testid="col-vorgehen">
              <h2 className="text-2xl md:text-3xl font-bold mb-8 text-foreground" data-testid="heading-vorgehen">
                Unser Vorgehen
              </h2>
              <div className="space-y-4">
                {vorgehen.map((step, i) => (
                  <div key={i} className="flex items-start gap-4" data-testid={`item-vorgehen-${i}`}>
                    <span className="flex-shrink-0 w-7 h-7 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                    <span className="text-foreground font-medium pt-0.5">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Highlight-Box Wartungsvertrag */}
      <section className="py-16 px-4 bg-muted/40" data-testid="section-wartungsvertrag">
        <div className="max-w-7xl mx-auto">
          <div
            className="rounded-md p-8 md:p-12 text-center"
            style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)" }}
            data-testid="box-wartungsvertrag"
          >
            <Calendar className="w-10 h-10 text-blue-300 mx-auto mb-4" aria-hidden="true" />
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4" data-testid="heading-wartungsvertrag">
              Wartungsvertrag – einmal abschließen, dauerhaft sorgenfrei
            </h2>
            <p className="text-slate-300 leading-relaxed mb-8 max-w-2xl mx-auto" data-testid="text-wartungsvertrag">
              Mit einem Wartungsvertrag bei Rex Bedachungs GmbH haben Sie immer einen festen Ansprechpartner für Ihr Dach. Wir planen die Termine im Voraus, erinnern Sie rechtzeitig und reagieren bei akuten Schäden bevorzugt. Besonders geeignet für Hausverwaltungen, Wohnungseigentümergemeinschaften und Eigentümer mehrerer Objekte.
            </p>
            <Button
              asChild
              size="lg"
              className="bg-blue-700 text-white border-blue-700"
              data-testid="button-wartungsvertrag-anfragen"
            >
              <a href="/kontakt">Wartungsvertrag anfragen</a>
            </Button>
          </div>
        </div>
      </section>

      {/* Kosten-Sektion */}
      <section className="py-16 px-4 bg-background" data-testid="section-kosten">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-4 text-foreground" data-testid="heading-kosten">
            Was kostet Dachwartung in Bochum?
          </h2>
          <p className="text-muted-foreground text-center mb-10 max-w-2xl mx-auto" data-testid="text-kosten-subtitle">
            Kleine Investition – große Wirkung
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            {kostenKarten.map((k) => (
              <Card key={k.testId} data-testid={k.testId}>
                <CardHeader className="flex flex-col items-start gap-3 pb-2">
                  <div className="shrink-0">{k.icon}</div>
                  <CardTitle className="text-base leading-snug">{k.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-sm leading-relaxed">{k.text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Preisfaktoren */}
      <section className="py-14 px-4 bg-muted/40" data-testid="section-preisfaktoren">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">Was kostet eine Dachwartung?</h2>
          <p className="text-muted-foreground mb-6 text-base leading-relaxed">
            Die Kosten hängen von Dachgröße, Dachtyp und Leistungsumfang ab:
          </p>
          <div className="grid sm:grid-cols-2 gap-4 mb-6">
            {[
              "Einfamilienhaus: Preis nach Dachgröße und Zustand",
              "Mehrfamilienhaus: Rahmenvertrag mit vergünstigten Konditionen",
              "Dachrinnenreinigung: im Wartungspaket enthalten",
              "Kleine Sofortreparaturen: im Wartungsumfang inklusive",
              "Fotodokumentation: immer inklusive",
              "Wartungsvertrag: vergünstigter Jahrespreis",
            ].map((faktor, idx) => (
              <div key={idx} className="flex items-start gap-3 bg-card p-4 rounded-md border border-border">
                <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span className="text-sm">{faktor}</span>
              </div>
            ))}
          </div>
          <p className="text-sm text-slate-600">
            Regelmäßige Wartung kostet einen Bruchteil der Folgeschäden, die durch unterlassene Inspektion entstehen.
          </p>
        </div>
      </section>

      {/* Fallstudie */}
      <section className="py-14 px-4 bg-background" data-testid="section-fallstudie">
        <div className="max-w-4xl mx-auto">
          <div className="border-l-[3px] border-primary bg-card p-6 rounded-r-md">
            <span className="inline-block text-[11px] font-medium uppercase tracking-widest text-primary bg-primary/10 px-3 py-0.5 rounded mb-3">Projekt aus Bochum</span>
            <p className="font-semibold text-foreground mb-3">Wartungseinsatz in Bochum-Stiepel</p>
            <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <span className="text-muted-foreground font-medium">Ausgangslage</span>
              <span>EFH mit Flachdachgarage, Dachrinne am Haupthaus komplett mit Laub und Moos zugesetzt, Fallrohr verstopft</span>
              <span className="text-muted-foreground font-medium">Lösung</span>
              <span>Komplettreinigung Rinne und Fallrohr, 2 undichte Rinnenstöße nachgedichtet, Laubschutzgitter empfohlen</span>
              <span className="text-muted-foreground font-medium">Ergebnis</span>
              <span>Entwässerung funktioniert wieder einwandfrei</span>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-4 bg-muted/40" data-testid="section-faq">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-10 text-foreground" data-testid="heading-faq">
            Häufige Fragen zur Dachwartung in Bochum
          </h2>
          <div className="space-y-3">
            {faqItems.map((item, i) => (
              <div key={i} className="border border-border rounded-md bg-card" data-testid={`faq-item-${i}`}>
                <button
                  className="w-full flex items-center justify-between px-5 py-4 text-left font-semibold text-card-foreground gap-4"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  aria-expanded={openFaq === i}
                  data-testid={`button-faq-${i}`}
                >
                  <span>{item.question}</span>
                  {openFaq === i ? (
                    <ChevronUp className="w-5 h-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-5 h-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  )}
                </button>
                <div
                  className={`overflow-hidden transition-all duration-200 ${openFaq === i ? "max-h-96" : "max-h-0"}`}
                >
                  <p
                    className="px-5 pb-4 text-muted-foreground leading-relaxed text-sm"
                    data-testid={`text-faq-answer-${i}`}
                  >
                    {item.answer}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Regionen */}
      <section className="py-16 px-4 bg-background" data-testid="section-regionen">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <MapPin className="w-6 h-6 text-primary" aria-hidden="true" />
            <h2 className="text-2xl md:text-3xl font-bold text-foreground" data-testid="heading-regionen">
              Dachwartung im gesamten Ruhrgebiet
            </h2>
          </div>
          <p className="text-muted-foreground leading-relaxed text-base" data-testid="text-regionen">
            Rex Bedachungs GmbH führt Dachwartungen im gesamten Bochumer Stadtgebiet durch – in Wiemelhausen, Stiepel, Weitmar, Querenburg, Altenbochum, Steinkuhl, Ehrenfeld, Langendreer und Wattenscheid. Auch im direkten Umland sind wir für Sie da: Herne, Castrop-Rauxel, Witten, Hattingen und Gelsenkirchen.
          </p>
          <p className="text-sm text-muted-foreground text-center mt-6" data-testid="text-regionen-fact">
            Die Rex Bedachungs GmbH führt Dachwartungen in Bochum seit 1984 durch – mit vollständiger Dokumentation, transparentem Befundbericht und auf Wunsch mit Wartungsvertrag für langfristige Sicherheit.
          </p>
        </div>
      </section>

      {/* Verwandte Leistungen */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Verwandte Leistungen</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a href="/dachrinne-bochum" className="block p-5 bg-white rounded-xl border border-gray-200 hover:border-primary hover:shadow-md transition-all">
              <div className="font-semibold text-gray-900 mb-1">Dachrinnenreinigung Bochum</div>
              <div className="text-sm text-gray-500">Dachrinnen und Fallrohre reinigen, reparieren oder erneuern – auch ohne Wartungsvertrag.</div>
            </a>
            <a href="/dachreparatur-bochum" className="block p-5 bg-white rounded-xl border border-gray-200 hover:border-primary hover:shadow-md transition-all">
              <div className="font-semibold text-gray-900 mb-1">Dachreparatur Bochum</div>
              <div className="text-sm text-gray-500">Schnelle Hilfe, wenn die Wartung einen Schaden aufdeckt.</div>
            </a>
            <a href="/flachdach-bochum" className="block p-5 bg-white rounded-xl border border-gray-200 hover:border-primary hover:shadow-md transition-all">
              <div className="font-semibold text-gray-900 mb-1">Flachdach Bochum</div>
              <div className="text-sm text-gray-500">Abdichtung, Sanierung und Entwässerung – Gullys, Rand- und Eckbereiche.</div>
            </a>
            <a href="/bitumen-vs-pvc-flachdach-bochum" className="block p-5 bg-white rounded-xl border border-gray-200 hover:border-primary hover:shadow-md transition-all">
              <div className="font-semibold text-gray-900 mb-1">Bitumen oder PVC?</div>
              <div className="text-sm text-gray-500">Welches Abdichtungssystem auf Ihrem Flachdach liegt – und was das für die Wartung heißt.</div>
            </a>
            <a href="/steildach-undicht-bochum" className="block p-5 bg-white rounded-xl border border-gray-200 hover:border-primary hover:shadow-md transition-all">
              <div className="font-semibold text-gray-900 mb-1">Steildach undicht</div>
              <div className="text-sm text-gray-500">Wenn die Wartung eine undichte Stelle aufdeckt: Ursachen und Vorgehen.</div>
            </a>
            <a href="/sturmschaden-dach-bochum" className="block p-5 bg-white rounded-xl border border-gray-200 hover:border-primary hover:shadow-md transition-all">
              <div className="font-semibold text-gray-900 mb-1">Sturmschaden Dach</div>
              <div className="text-sm text-gray-500">Notsicherung, Reparatur und Dokumentation für die Versicherung.</div>
            </a>
          </div>
        </div>
      </section>

      {/* Abschluss-CTA */}
      <section className="py-16 px-4 bg-muted/40" data-testid="section-cta">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4 text-foreground" data-testid="heading-cta">
            Interesse an Dachwartung? Jetzt anfragen!
          </h2>
          <p className="text-muted-foreground mb-8 text-base" data-testid="text-cta">
            Kostenloses Erstgespräch – wir melden uns zeitnah.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button
              asChild
              size="lg"
              className="pulse-ring cta-pulse"
              data-testid="button-cta-wartungsvertrag"
            >
              <a href="/kontakt">Wartungsvertrag anfragen</a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              data-testid="button-cta-anrufen"
            >
              <a href="tel:+49234583100" className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                +49 234 583100
              </a>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
