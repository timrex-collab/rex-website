import { useState } from "react";
import DachfensterScrollAnimation from "@/components/DachfensterScrollAnimation";
import { Helmet } from "react-helmet";
import OrganizationSchema from "@/components/OrganizationSchema";
import AuthorSchema from "@/components/AuthorSchema";
import ExpertenBlock from "@/components/ExpertenBlock";
import { useLocation } from "wouter";
import Breadcrumb from "@/components/Breadcrumb";
import {
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Phone,
  Wind,
  Droplets,
  Eye,
  Thermometer,
  Settings,
  Calendar,
  Layers,
  Maximize,
  Zap,
  Clock,
  Shield,
  MapPin,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";


const symptomCards = [
  {
    icon: <Wind className="w-8 h-8 text-primary" />,
    title: "Zugerscheinungen",
    text: "Kalte Luft dringt trotz geschlossenem Fenster ein – ein sicheres Zeichen für verschlissene Dichtungen oder verzogenen Rahmen.",
    testId: "card-symptom-zug",
  },
  {
    icon: <Droplets className="w-8 h-8 text-primary" />,
    title: "Undichte Anschlüsse",
    text: "Wasserflecken an der Laibung oder am Rahmen deuten auf defekte Eindeckrahmen oder schadhafte Abdichtung hin.",
    testId: "card-symptom-undicht",
  },
  {
    icon: <Eye className="w-8 h-8 text-primary" />,
    title: "Blindes oder beschädigtes Glas",
    text: "Beschlagenes Isolierglas, Risse oder Verfärbungen sind nicht reparierbar – ein Fenstertausch ist die einzige Lösung.",
    testId: "card-symptom-glas",
  },
  {
    icon: <Thermometer className="w-8 h-8 text-primary" />,
    title: "Veraltete Wärmedämmung",
    text: "Alte VELUX Fenster erreichen moderne Uw-Werte nicht mehr. Ein Austausch senkt den Wärmeverlust um bis zu 30 %.",
    testId: "card-symptom-daemmung",
  },
  {
    icon: <Settings className="w-8 h-8 text-primary" />,
    title: "Schwergängige Bedienung",
    text: "Fenster lässt sich schwer öffnen oder schließt nicht mehr richtig – meist wirtschaftlicher austauschen als reparieren.",
    testId: "card-symptom-bedienung",
  },
  {
    icon: <Calendar className="w-8 h-8 text-primary" />,
    title: "Alter über 20 Jahre",
    text: "Ab 20–25 Jahren sind Ersatzteile oft nicht mehr lieferbar. Ein modernes Fenster spart langfristig Energie und Wartungskosten.",
    testId: "card-symptom-alter",
  },
];

const modelCards = [
  {
    icon: <Layers className="w-8 h-8 text-primary" />,
    title: "VELUX GGL – Holzfenster klassisch",
    text: "Das meistgenutzte VELUX Modell – Holzrahmen mit klarer oder weißer Lackierung, ideal für Wohnräume mit normaler Luftfeuchtigkeit. Langlebig, gut dämmend, natürlich im Erscheinungsbild.",
    badge: "Der Klassiker",
    testId: "card-model-ggl",
  },
  {
    icon: <Droplets className="w-8 h-8 text-primary" />,
    title: "VELUX GGU – Kunststoff für Langlebigkeit",
    text: "Kunststoffummantelung macht das GGU besonders widerstandsfähig gegen Feuchtigkeit – ideal für jeden Raum: Bad, Küche oder Dachgeschoss-Nassbereiche. Pflegeleicht und langlebig.",
    badge: "Bestseller",
    testId: "card-model-ggu",
  },
  {
    icon: <Maximize className="w-8 h-8 text-primary" />,
    title: "VELUX GPU – Klapp-Schwingfenster",
    text: "Das GPU öffnet als Klappfenster nach oben und bietet maximalen Ausblick und Bewegungsfreiheit. Ideal für niedrige Kniestöcke und Bereiche mit eingeschränktem Platz.",
    badge: "Mehr Ausblick",
    testId: "card-model-gpu",
  },
  {
    icon: <Zap className="w-8 h-8 text-primary" />,
    title: "VELUX Integra – elektrisch oder solar",
    text: "Das Integra öffnet per Fernbedienung oder Smartphone – elektrisch oder solar betrieben. Ideal für schwer erreichbare Fenster und Smart-Home-Installationen.",
    badge: "Komfort & Smart Home",
    testId: "card-model-integra",
  },
];

const comparisonRows = [
  { label: "Material", ggl: "Holz", ggu: "Kunststoff", gpu: "Holz/Poly", integra: "Holz/Poly" },
  { label: "Öffnungsart", ggl: "Schwing", ggu: "Schwing", gpu: "Klapp", integra: "Schwing/Klapp" },
  { label: "Einsatzbereich", ggl: "Wohnraum", ggu: "Feuchtraum", gpu: "Niedrig KS", integra: "Überall" },
  { label: "Bedienung", ggl: "Manuell", ggu: "Manuell", gpu: "Manuell", integra: "Elektrisch" },
  { label: "Preisniveau", ggl: "●●○○", ggu: "●●○○", gpu: "●●●○", integra: "●●●●" },
];

const ablaufSteps = [
  { name: "Vor-Ort-Termin und Aufmaß", text: "Rex Bedachungs GmbH kommt kostenlos zu Ihnen – Bestandsaufnahme, Fenstertyp, Dachsituation, genaue Maße und Zugänglichkeit." },
  { name: "Modellauswahl und Beratung", text: "Gemeinsame Auswahl des passenden VELUX Modells – abgestimmt auf Bedarf, Raum, Budget und technische Eignung." },
  { name: "Angebot und Terminplanung", text: "Transparentes Angebot mit vollständiger Leistungsaufstellung – kein versteckter Nachtragsaufwand." },
  { name: "Ausbau des alten Dachfensters", text: "Fachgerechter Rückbau, Schutzmaßnahmen für Wohnraum und Dachaufbau, Vorbereitung der Einbauöffnung." },
  { name: "Einbau des neuen VELUX Fensters", text: "Montage, Eindeckrahmen, Dämmkragen, vollständige Abdichtung aller Anschlüsse gegen Wasser und Wärmebrücken." },
  { name: "Innenarbeiten und Anschlussdetails", text: "Innenfutter, Laibung und eventuelle Nacharbeiten – sauber und passgenau zum Bestand." },
  { name: "Funktionsprüfung und Abnahme", text: "Gemeinsame Abnahme: Öffnung, Schließung, Dichtheit, Optik – erst wenn alles stimmt, ist der Auftrag abgeschlossen." },
];

const faqItems = [
  {
    question: "Was kostet der Austausch eines VELUX Dachfensters in Bochum?",
    answer: "Rex Bedachungs GmbH führt VELUX Dachfenster-Austausch in Bochum ab 1.323 € inkl. 19 % MwSt., Lieferung und Einbau durch (ohne Anfahrt und Gerüst) – je nach Modell, Größe und notwendigen Nebenarbeiten. Nach kostenlosem Aufmaß erhalten Sie ein transparentes Angebot.",
  },
  {
    question: "Wie lange dauert der Austausch?",
    answer: "Ein Standard-VELUX-Austausch dauert in der Regel einen halben bis ganzen Arbeitstag. Bei Zusatzarbeiten (Innenverkleidung, Integra-Elektrik) 1–2 weitere Tage.",
  },
  {
    question: "Kann ein altes VELUX Fenster 1:1 ersetzt werden?",
    answer: "In vielen Fällen ja – besonders bei VELUX Fenstern nach Baujahr 1980. Rex Bedachungs GmbH prüft beim Aufmaß ob ein 1:1-Austausch möglich ist oder Anpassungen am Eindeckrahmen oder Innenfutter nötig werden.",
  },
  {
    question: "Welches Modell ist besser – GGL, GGU oder GPU?",
    answer: "Das hängt vom Einsatzbereich ab: GGL für trockene Wohnräume, GGU für Feuchträume wie Bad oder Küche, GPU bei niedrigem Kniestock für mehr Ausblick. Rex Bedachungs GmbH berät Sie kostenlos vor Ort.",
  },
  {
    question: "Lohnt sich Austausch statt Reparatur?",
    answer: "Ab einem Fensteralter von 20+ Jahren und mehreren gleichzeitigen Defekten ist der Austausch meist wirtschaftlicher. Wir beraten Sie ehrlich – wenn Reparatur sinnvoller ist, sagen wir das.",
  },
  {
    question: "Muss die Innenverkleidung erneuert werden?",
    answer: "Nicht immer. Beim 1:1-Austausch auf gleiche Baugröße bleibt die Innenverkleidung meist erhalten. Bei Modellwechsel oder Größenanpassung sind Innenarbeiten nötig – das klären wir beim Aufmaß.",
  },
  {
    question: "Ist ein Austausch im bewohnten Dachgeschoss möglich?",
    answer: "Ja. Rex Bedachungs GmbH schützt Ihren Wohnraum während der Arbeiten vollständig mit Abdeckungen und Folie. In der Regel ist die Wohnung abends wieder vollständig nutzbar.",
  },
];

const PAGE_URL = "https://www.rex-bedachung.de/velux-dachfenster-austausch-bochum";
const PAGE_IMAGE = "https://www.rex-bedachung.de/images/velux-dachfenster-einbau-bochum-fachbetrieb.webp";
// Letzte inhaltliche Änderung laut freigegebener Datumstabelle (E2, SEO-Plan) – nie das Builddatum.
const DATE_MODIFIED = "2026-08-30T00:00:00+02:00";

const pageSchema = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${PAGE_URL}#webpage`,
      "url": PAGE_URL,
      "name": "VELUX Dachfenster austauschen – Bochum & Umgebung",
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
        { "@type": "ListItem", "position": 2, "name": "Dachfenster Bochum", "item": "https://www.rex-bedachung.de/dachfenster-bochum" },
        { "@type": "ListItem", "position": 3, "name": "VELUX Dachfenster Austausch Bochum", "item": PAGE_URL },
      ],
    },
    {
      "@type": "Service",
      "@id": `${PAGE_URL}#service`,
      "name": "VELUX Dachfenster Austausch Bochum",
      "provider": { "@id": "https://www.rex-bedachung.de/#organization" },
      "areaServed": [
        { "@type": "City", "name": "Bochum" },
        { "@type": "City", "name": "Herne" },
        { "@type": "City", "name": "Castrop-Rauxel" },
        { "@type": "City", "name": "Witten" },
        { "@type": "City", "name": "Hattingen" },
        { "@type": "City", "name": "Gelsenkirchen" },
      ],
      "description": "VELUX Dachfenster Austausch in Bochum – GGL, GGU, GPU und Integra, ab 1.323 € inkl. 19 % MwSt., autorisierter VELUX-Partner, kostenlose Beratung und transparentes Angebot.",
      "offers": {
        "@type": "Offer",
        "priceCurrency": "EUR",
        "price": "1323",
        "priceSpecification": {
          "@type": "PriceSpecification",
          "price": "1323",
          "priceCurrency": "EUR",
          "valueAddedTaxIncluded": true,
        },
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
      "@type": "HowTo",
      "@id": `${PAGE_URL}#howto`,
      "name": "VELUX Dachfenster Austausch in Bochum – Ablauf von Aufmaß bis Abnahme",
      "description": "Rex Bedachungs GmbH erklärt den vollständigen Ablauf eines VELUX Dachfenster-Austauschs in Bochum in 7 Schritten.",
      "totalTime": "PT8H",
      "estimatedCost": {
        "@type": "MonetaryAmount",
        "currency": "EUR",
        "value": "1323",
      },
      "step": [
        { "@type": "HowToStep", "position": 1, "name": "Vor-Ort-Termin und Aufmaß", "text": "Kostenlose Bestandsaufnahme vor Ort in Bochum – Fenstertyp, Dachsituation, genaue Maße und Zugänglichkeit." },
        { "@type": "HowToStep", "position": 2, "name": "Modellauswahl und Beratung", "text": "Gemeinsame Auswahl des passenden VELUX Modells (GGL, GGU, GPU oder Integra)." },
        { "@type": "HowToStep", "position": 3, "name": "Angebot und Terminplanung", "text": "Transparentes Angebot mit vollständiger Leistungsaufstellung." },
        { "@type": "HowToStep", "position": 4, "name": "Ausbau des alten Dachfensters", "text": "Fachgerechter Rückbau mit Schutzmaßnahmen für Wohnraum und Dachaufbau." },
        { "@type": "HowToStep", "position": 5, "name": "Einbau des neuen VELUX Fensters", "text": "Montage, Eindeckrahmen, Dämmkragen und vollständige Abdichtung aller Anschlüsse." },
        { "@type": "HowToStep", "position": 6, "name": "Innenarbeiten und Anschlussdetails", "text": "Innenfutter, Laibung und Nacharbeiten passgenau zum Bestand." },
        { "@type": "HowToStep", "position": 7, "name": "Funktionsprüfung und Abnahme", "text": "Gemeinsame Abnahme: Öffnung, Schließung, Dichtheit und optische Kontrolle." },
      ],
    },
  ],
});

export default function VeluxAustausch() {
  const [, setLocation] = useLocation();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <>
      <Helmet>
        <title>VELUX Dachfenster austauschen – Bochum &amp; Umgebung</title>
        <meta
          name="description"
          content="Altes Dachfenster raus, neues rein – meist an einem Arbeitstag. Verglasung, Eindeckrahmen und Förderprüfung inklusive. Autorisierter VELUX-Partner."
        />
        <meta property="og:title" content="VELUX Dachfenster Austausch Bochum | Rex Bedachungs GmbH" />
        <meta property="og:description" content="VELUX Dachfenster austauschen in Bochum: GGL, GGU, GPU & Integra. Ab 1.323 € inkl. 19 % MwSt. und Einbau, kostenloser Aufmaß-Service. Autorisierter VELUX-Partner – Rex Bedachungs GmbH." />
        <meta property="og:url" content="https://www.rex-bedachung.de/velux-dachfenster-austausch-bochum" />
        <meta property="og:image" content="https://www.rex-bedachung.de/images/velux-dachfenster-einbau-bochum-fachbetrieb.webp" />
        <meta property="og:site_name" content="Rex Bedachungs GmbH" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="VELUX Dachfenster Austausch Bochum | Rex Bedachungs GmbH" />
        <meta name="twitter:description" content="VELUX Dachfenster Austausch Bochum ✓ GGL, GGU, GPU & Integra ✓ Ab 1.323 € inkl. MwSt. ✓ Autorisierter VELUX-Partner – Rex Bedachungs GmbH." />
        <meta name="twitter:image" content="https://www.rex-bedachung.de/images/velux-dachfenster-einbau-bochum-fachbetrieb.webp" />
        <link rel="canonical" href="https://www.rex-bedachung.de/velux-dachfenster-austausch-bochum" />
        <script type="application/ld+json">{pageSchema}</script>
      </Helmet>
      <OrganizationSchema />
      <AuthorSchema />

      <Breadcrumb items={[
        { label: "Startseite", href: "/" },
        { label: "Dachfenster Bochum", href: "/dachfenster-bochum" },
        { label: "VELUX Dachfenster Austausch" }
      ]} />

      {/* ── Hero ── */}
      <section
        className="relative text-white py-24 px-4 overflow-hidden"
        data-testid="section-hero"
      >
        <picture aria-hidden="true">
          <source
            type="image/webp"
            srcSet="/images/velux-dachfenster-einbau-bochum-fachbetrieb-480w.webp 480w, /images/velux-dachfenster-einbau-bochum-fachbetrieb-1024w.webp 1024w, /images/velux-dachfenster-einbau-bochum-fachbetrieb-1920w.webp 1920w"
            sizes="100vw"
          />
          <img
            src="/images/velux-dachfenster-einbau-bochum-fachbetrieb-1920w.webp"
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
            loading="eager"
            decoding="async"
          />
        </picture>
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/55 to-black/30" aria-hidden="true" />
        <div className="relative z-10 max-w-7xl mx-auto">
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight mb-4 max-w-3xl" data-testid="heading-hero">
            VELUX Dachfenster Austausch in Bochum – fachgerecht erneuern lassen
          </h1>
          <p className="text-lg md:text-xl text-slate-200 mb-8 max-w-xl" data-testid="text-hero-subtitle">
            Austausch alter VELUX Dachfenster in Bochum – inklusive Beratung, Aufmaß, Ausbau, Einbau und sauberer Abnahme
          </p>
          <div className="flex flex-wrap gap-3 mb-8">
            <Button
              size="lg"
              className="pulse-ring cta-pulse"
              onClick={() => setLocation("/kontakt")}
              data-testid="button-hero-beratung"
            >
              Beratung anfragen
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
            Autorisierter VELUX-Partner &bull; Meisterbetrieb seit 1984 &bull; Bochum &amp; Ruhrgebiet
          </p>
          <a
            href="/velux-preisrechner-bochum"
            className="inline-block mt-2 text-sm text-slate-200 underline underline-offset-2 hover:text-white transition-colors"
            data-testid="link-hero-preisrechner"
          >
            Preis in 3 Schritten berechnen →
          </a>
        </div>
      </section>

      <ExpertenBlock normen={["Autorisierter VELUX-Partner", "BEG EM Uw ≤ 1,0", "GModG 2026"]} />

      {/* ── Einleitungstext ── */}
      <section className="py-16 px-4 bg-muted/40" data-testid="section-einleitung">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-muted-foreground leading-relaxed text-base md:text-lg" data-testid="text-einleitung">
            Rex Bedachungs GmbH ist autorisierter VELUX-Partner in Bochum und tauscht VELUX Dachfenster aller Modelle fachgerecht aus – im Bestand, ohne unnötige Nebenarbeiten, mit transparenter Kostenaufstellung ab 1.323 € inkl. 19 % MwSt. Ob GGL, GGU, GPU oder Integra: Wir beraten Sie kostenlos zum passenden Modell für Ihr Dach und Ihren Bedarf.
          </p>
        </div>
      </section>

      {/* ── Preisrechner-Sektion (D27: nach oben verschoben) ── */}
      <section className="py-12 px-4 bg-background" data-testid="section-preisrechner">
        <div className="max-w-4xl mx-auto">
          <div className="rounded-xl bg-gradient-to-r from-red-700 to-red-500 p-6 text-white shadow-lg">
            <h2 className="mb-2 text-xl md:text-2xl font-bold">VELUX Preisrechner Bochum</h2>
            <p className="mb-4 text-sm md:text-base leading-relaxed">
              Kosten für Ihr VELUX Dachfenster in 3 Schritten berechnen – Fenstertyp, Größe und Eindeckrahmen auswählen, sofort Preisindikation erhalten.
            </p>
            <a
              href="/velux-preisrechner-bochum"
              className="inline-block rounded-lg bg-white px-5 py-2 font-semibold text-red-700 hover:bg-gray-100 transition-colors"
              data-testid="button-preisrechner-section"
            >
              Jetzt Preis berechnen →
            </a>
          </div>
        </div>
      </section>

      {/* ── Wann lohnt sich ein Austausch ── */}
      <section className="py-16 px-4 bg-background" data-testid="section-symptome">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-4 text-foreground" data-testid="heading-symptome">
            Wann sich ein VELUX Dachfenster Austausch lohnt
          </h2>
          <p className="text-muted-foreground text-center mb-10 max-w-3xl mx-auto" data-testid="text-symptome-intro">
            Viele Dachfenster in Bochumer Bestandsgebäuden sind 20–30 Jahre alt. Ab diesem Alter lohnt sich der Austausch meist mehr als eine Reparatur – energetisch und wirtschaftlich.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            {symptomCards.map((s) => (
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

      {/* ── Scroll-Animation ── */}
      <DachfensterScrollAnimation />

      {/* ── Modellvergleich ── */}
      <section className="py-16 px-4 bg-muted/40" data-testid="section-modelle">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-4 text-foreground" data-testid="heading-modelle">
            VELUX Modelle im Vergleich – GGL, GGU, GPU und Integra
          </h2>
          <p className="text-muted-foreground text-center mb-10 max-w-3xl mx-auto" data-testid="text-modelle-intro">
            Rex Bedachungs GmbH berät Sie in Bochum zu allen aktuellen VELUX Modellen und empfiehlt das passende Fenster für Ihre Dachsituation und Ihren Bedarf.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {modelCards.map((m) => (
              <Card key={m.testId} data-testid={m.testId}>
                <CardHeader className="flex flex-row items-start gap-4 flex-wrap pb-2">
                  <div className="shrink-0 mt-1">{m.icon}</div>
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg leading-snug">{m.title}</CardTitle>
                    <Badge variant="secondary" className="mt-2" data-testid={`badge-${m.testId}`}>{m.badge}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-sm leading-relaxed">{m.text}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Vergleichstabelle */}
          <div className="overflow-x-auto" data-testid="table-modellvergleich">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Merkmal</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">GGL</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">GGU</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">GPU</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Integra</th>
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row, i) => (
                  <tr key={i} className="border-b border-border last:border-b-0" data-testid={`row-vergleich-${i}`}>
                    <td className="py-3 px-4 font-medium text-foreground">{row.label}</td>
                    <td className="py-3 px-4 text-muted-foreground">{row.ggl}</td>
                    <td className="py-3 px-4 text-muted-foreground">{row.ggu}</td>
                    <td className="py-3 px-4 text-muted-foreground">{row.gpu}</td>
                    <td className="py-3 px-4 text-muted-foreground">{row.integra}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── Preise ── */}
      <section className="py-16 px-4 bg-background" data-testid="section-preise">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-4 text-foreground" data-testid="heading-preise">
            Was kostet ein VELUX Dachfenster Austausch in Bochum?
          </h2>
          <p className="text-muted-foreground text-center mb-10 max-w-3xl mx-auto" data-testid="text-preise-intro">
            Für den Standard-Austausch nennen wir einen Einstiegspreis. Alle weiteren Varianten kalkulieren wir nach kostenlosem Aufmaß – eine erste Orientierung gibt unser VELUX-Preisrechner.
          </p>
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {/* Standard */}
            <Card className="border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/20" data-testid="card-preis-standard">
              <CardHeader>
                <CardTitle className="text-lg">Standard-Austausch</CardTitle>
                <p className="text-2xl font-bold text-foreground mt-2" data-testid="text-preis-standard">ab 1.323 &euro;</p>
                <p className="text-sm text-muted-foreground">inkl. 19 % MwSt., Lieferung und Einbau</p>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />VELUX GGL oder GGU</li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />1:1 Austausch im Bestand</li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />Eindeckrahmen erneuern</li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />Dachanschlüsse</li>
                </ul>
              </CardContent>
            </Card>

            {/* GPU-Variante – hervorgehoben */}
            <Card className="border-primary bg-primary/5 dark:bg-primary/10 ring-2 ring-primary" data-testid="card-preis-anpassung">
              <CardHeader>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <CardTitle className="text-lg">GPU-Variante</CardTitle>
                  <Badge data-testid="badge-haeufigste">Häufigste Variante</Badge>
                </div>
                <p className="text-2xl font-bold text-foreground mt-2" data-testid="text-preis-anpassung">Preis nach Aufma&szlig;</p>
                <p className="text-sm text-muted-foreground">Angebot nach kostenlosem Aufma&szlig; vor Ort</p>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />Alle Modelle inkl. GPU</li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />Auf Wunsch: Anpassung Innenverkleidung</li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />Eindeckrahmen + Dämmrahmen</li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />Dachanschlüsse</li>
                </ul>
              </CardContent>
            </Card>

            {/* Premium */}
            <Card className="border-blue-800 dark:border-blue-700 bg-blue-900/10 dark:bg-blue-900/30" data-testid="card-preis-premium">
              <CardHeader>
                <CardTitle className="text-lg">Premium / Integra</CardTitle>
                <p className="text-2xl font-bold text-foreground mt-2" data-testid="text-preis-premium">Preis nach Aufma&szlig;</p>
                <p className="text-sm text-muted-foreground">Angebot nach kostenlosem Aufma&szlig; vor Ort</p>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />VELUX Integra elektrisch/solar</li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />Verkabelung und Steuerung</li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />Smart-Home-Integration möglich</li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />Dachanschlüsse</li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Hinweis-Box */}
          <div className="rounded-md border border-border p-6 bg-muted/40" data-testid="box-preishinweis">
            <p className="text-sm text-muted-foreground leading-relaxed">
              <span className="font-semibold text-foreground">Hinweis:</span> Alle Preise sind Orientierungsrahmen für den Großraum Bochum und das Ruhrgebiet. Der genaue Preis hängt ab von Anzahl, Fenstertyp, Verglasung, Größe, Dachzugang und notwendigen Nebenarbeiten sowie Sicherheitsbestimmungen. Rex Bedachungs GmbH erstellt Ihnen nach kostenlosem Aufmaß ein transparentes Angebot.
            </p>
            <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
              Für eine erste Selbst-Einschätzung können Sie unseren{" "}
              <a
                href="/velux-preisrechner-bochum"
                className="text-primary font-semibold underline underline-offset-2 hover:no-underline"
                data-testid="link-preisrechner-hinweis"
              >
                VELUX-Preisrechner für Bochum
              </a>{" "}
              nutzen.
            </p>
          </div>

        </div>
      </section>

      {/* ── Ablauf ── */}
      <section className="py-16 px-4 bg-muted/40" data-testid="section-ablauf">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-10 text-foreground" data-testid="heading-ablauf">
            So läuft der VELUX Dachfenster Austausch ab – von Aufmaß bis Abnahme
          </h2>
          <div className="space-y-6">
            {ablaufSteps.map((step, i) => (
              <div key={i} className="flex gap-4" data-testid={`step-ablauf-${i}`}>
                <div className="shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                  {i + 1}
                </div>
                <div className="pt-1">
                  <h3 className="font-semibold text-foreground mb-1">{step.name}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Dauer ── */}
      <section className="py-16 px-4 bg-background" data-testid="section-dauer">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8 text-foreground" data-testid="heading-dauer">
            Wie lange dauert ein VELUX Dachfensteraustausch?
          </h2>
          <div className="rounded-md border border-border p-8 bg-muted/40 flex gap-6 items-start" data-testid="box-dauer">
            <Clock className="w-10 h-10 text-primary shrink-0 mt-1" aria-hidden="true" />
            <p className="text-muted-foreground leading-relaxed">
              Ein Standard-Austausch dauert in der Regel einen halben bis ganzen Arbeitstag – von Ausbau bis Abnahme. Bei Zusatzarbeiten wie Innenverkleidung oder Elektroinstallation (Integra) können 1–2 weitere Tage anfallen. Rex Bedachungs GmbH plant termingerecht und informiert Sie vorab über den genauen Ablauf.
            </p>
          </div>
        </div>
      </section>

      {/* ── Austausch vs. Reparatur ── */}
      <section className="py-16 px-4 bg-muted/40" data-testid="section-vergleich">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-10 text-foreground" data-testid="heading-vergleich">
            VELUX Dachfenster austauschen oder reparieren?
          </h2>
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Reparatur */}
            <Card data-testid="card-reparatur-sinnvoll">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Wrench className="w-5 h-5 text-primary" />
                  Reparatur sinnvoll wenn:
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />Fenster unter 15 Jahre alt</li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />Einzelner Defekt (Griff, Dichtung, Bediengestänge)</li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />Glas intakt, Rahmen in Ordnung</li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />Ersatzteile noch lieferbar</li>
                </ul>
              </CardContent>
            </Card>

            {/* Austausch */}
            <Card data-testid="card-austausch-sinnvoll">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Shield className="w-5 h-5 text-primary" />
                  Austausch sinnvoll wenn:
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />Fenster über 20 Jahre alt</li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />Mehrere Defekte gleichzeitig</li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />Blindes Glas oder gerissener Rahmen</li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />Hohe Energieverluste messbar</li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />Ersatzteile nicht mehr lieferbar</li>
                </ul>
              </CardContent>
            </Card>
          </div>
          <p className="text-sm text-muted-foreground text-center" data-testid="text-vergleich-hinweis">
            Rex Bedachungs GmbH berät Sie ehrlich – wenn eine Reparatur wirtschaftlich sinnvoller ist, sagen wir das.
          </p>
        </div>
      </section>

      {/* ── Warum Rex ── */}
      <section className="py-16 px-4 bg-background" data-testid="section-warum-rex">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-10 text-foreground" data-testid="heading-warum-rex">
            Warum Rex Bedachungs GmbH als autorisierter VELUX-Partner in Bochum
          </h2>
          <div className="grid sm:grid-cols-2 gap-8">
            <div className="flex items-start gap-3" data-testid="item-usp-0">
              <CheckCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold text-foreground mb-1">Autorisierter VELUX-Partner</p>
                <p className="text-sm text-muted-foreground leading-relaxed">Rex Bedachungs GmbH ist autorisierter VELUX-Partner – mit direktem Zugriff auf alle aktuellen Modelle, Zubehör und Ersatzteile.</p>
                <p className="text-sm text-slate-600 mt-2">Als autorisierter VELUX-Partner in Bochum führt die Rex Bedachungs GmbH den Dachfensteraustausch gemäß den aktuellen Vorgaben des Gebäudemodernisierungsgesetzes (GModG) durch – Montage und Abdichtung aus einer Hand, in der Regel innerhalb eines Arbeitstages.</p>
              </div>
            </div>
            <div className="flex items-start gap-3" data-testid="item-usp-1">
              <CheckCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold text-foreground mb-1">Kostenlose Beratung vor Ort</p>
                <p className="text-sm text-muted-foreground leading-relaxed">Wir kommen zu Ihnen nach Bochum oder ins gesamte Ruhrgebiet – Aufmaß, Modellberatung und Angebot sind kostenlos und unverbindlich.</p>
              </div>
            </div>
            <div className="flex items-start gap-3" data-testid="item-usp-2">
              <CheckCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold text-foreground mb-1">Faire, transparente Preise</p>
                <p className="text-sm text-muted-foreground leading-relaxed">Kein Nachtragsaufwand: Das Angebot von Rex Bedachungs GmbH enthält alle Leistungen – transparent und verbindlich kalkuliert.</p>
              </div>
            </div>
            <div className="flex items-start gap-3" data-testid="item-usp-3">
              <CheckCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold text-foreground mb-1">Sauber und termingerecht</p>
                <p className="text-sm text-muted-foreground leading-relaxed">Schutzmaßnahmen für Ihren Wohnraum, pünktliche Fertigstellung und gemeinsame Abnahme nach jedem Auftrag.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="py-16 px-4 bg-muted/40" data-testid="section-faq">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-10 text-foreground" data-testid="heading-faq">
            Häufige Fragen zum VELUX Dachfenster Austausch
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

      {/* ── Regionen ── */}
      <section className="py-16 px-4 bg-background" data-testid="section-regionen">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-6 text-foreground" data-testid="heading-regionen">
            VELUX Dachfenster Austausch im gesamten Ruhrgebiet
          </h2>
          <p className="text-muted-foreground leading-relaxed text-base md:text-lg flex items-center justify-center gap-2 flex-wrap" data-testid="text-regionen">
            <MapPin className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
            Rex Bedachungs GmbH tauscht VELUX Dachfenster in Bochum, Herne, Castrop-Rauxel, Witten, Hattingen, Wattenscheid, Altenbochum, Ehrenfeld, Langendreer und dem gesamten Ruhrgebiet aus – termingerecht, zuverlässig und zu fairen Preisen.
          </p>
        </div>
      </section>

      {/* Verwandte Leistungen */}
      <section className="py-12 bg-gray-50" data-testid="section-verwandte-leistungen">
        <div className="container mx-auto px-4">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Verwandte Leistungen</h2>
          <p className="text-sm text-gray-500 mb-6">Passend zum Fensteraustausch:</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <a href="/velux-dachfenster-rolllaeden-bochum" className="block p-5 bg-white rounded-xl border border-gray-200 hover:border-primary hover:shadow-md transition-all">
              <div className="font-semibold text-gray-900 mb-1">VELUX Rollläden nachrüsten</div>
              <div className="text-sm text-gray-500">Beim Austausch gleich mitmachen – SSL Solar, kabellos, Montage von innen.</div>
            </a>
            <a href="/dachgaube-bochum" className="block p-5 bg-white rounded-xl border border-gray-200 hover:border-primary hover:shadow-md transition-all">
              <div className="font-semibold text-gray-900 mb-1">Dachgaube Bochum</div>
              <div className="text-sm text-gray-500">Wenn statt eines größeren Fensters mehr Stehhöhe gebraucht wird.</div>
            </a>
          </div>
        </div>
      </section>

      {/* ── Abschluss-CTA ── */}
      <section className="py-16 px-4 bg-muted/40" data-testid="section-cta">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4 text-foreground" data-testid="heading-cta">
            Jetzt VELUX Dachfenster Austausch in Bochum anfragen
          </h2>
          <p className="text-muted-foreground mb-8 text-base" data-testid="text-cta">
            Kostenloser Vor-Ort-Termin – wir melden uns zeitnah.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button
              size="lg"
              className="pulse-ring cta-pulse"
              onClick={() => setLocation("/kontakt")}
              data-testid="button-cta-beratung"
            >
              Beratung anfragen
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
