import { useState } from "react";
import { Helmet } from "react-helmet";
import OrganizationSchema from "@/components/OrganizationSchema";
import AuthorSchema from "@/components/AuthorSchema";
import ExpertenBlock from "@/components/ExpertenBlock";
import Breadcrumb from "@/components/Breadcrumb";
import {
  Euro, FileCheck, Lightbulb, ShieldCheck, ArrowRight,
  CheckCircle, CheckCircle2, Info, ChevronDown, ChevronUp,
  AlertTriangle, Phone, Mail, ThermometerSun, Home,
} from "lucide-react";
const grants = [
  {
    provider: "BAFA (BEG EM)",
    title: "Einzelmaßnahmen",
    description: "Ideal für Dachdämmung oder den Austausch von Dachfenstern. 15 % Grundförderung; der iSFP-Bonus von 5 Prozentpunkten greift seit 21.07.2026 nur noch auf den Kostenanteil über 30.000 €.",
    amount: "15 % Zuschuss",
    benefit: "Direkter Cash-Zuschuss auf Ihr Konto.",
    tags: ["Dämmung", "Fenster", "Neue Richtlinie 07/2026"],
  },
  {
    provider: "KFW-ERGÄNZUNGSKREDIT 358/359",
    title: "Nach BAFA-Zusage",
    description: "Zinsgünstiges Darlehen nach BAFA-Förderzusage. Bei Haushaltseinkommen ≤ 90.000 € (KfW 358 Plus) besonders günstige Konditionen. Kombinierbar mit BAFA-Zuschuss.",
    amount: "Bis zu 120.000 € pro Wohneinheit",
    benefit: "Zinsgünstiges Darlehen nach BAFA-Förderzusage.",
    tags: ["Einzelmaßnahmen", "Zinsgünstig"],
  },
  {
    provider: "Finanzamt (§ 35c EStG)",
    title: "Steuerbonus",
    description: "Energetische Sanierung direkt von der Steuer absetzen.",
    amount: "15 % der Kosten",
    benefit: "Maßnahmenbeginn ab 2027: über 3 Jahre je 5 % von der Steuerschuld abziehbar, höchstens 30.000 € je Objekt.",
    tags: ["Ohne Energieberater", "Eigennutzung"],
  },
  {
    provider: "NRW.BANK",
    title: <>NRW.BANK.<br />Gebäudesanierung</>,
    description: "Zinsgünstiges Annuitätendarlehen für selbst genutztes Wohneigentum. Finanzierungsanteil bis 100 %, Laufzeiten bis 35 Jahre. Antragstellung über Ihre Hausbank vor Maßnahmenbeginn. Kombinierbar mit der BAFA-Förderung.",
    amount: "2.500 – 150.000 €",
    benefit: "Landesdarlehen NRW mit günstigen Zinsen.",
    tags: ["Kombinierbar mit BEG EM", "NRW"],
  },
];

const benefits = [
  {
    icon: <ThermometerSun className="w-12 h-12 text-blue-900" />,
    title: "Perfektes Raumklima",
    description: "Keine Sauna im Sommer, keine Eisbox im Winter. Genießen Sie das ganze Jahr über angenehme Temperaturen unter dem Dach.",
  },
  {
    icon: <Euro className="w-12 h-12 text-blue-900" />,
    title: "Energie sparen",
    description: "Sparen Sie bis zu 30% Heizenergie durch moderne Dämmung und senken Sie nachhaltig Ihre Nebenkosten.",
  },
  {
    icon: <Home className="w-12 h-12 text-blue-900" />,
    title: "Wertsteigerung",
    description: "Ein saniertes Dach steigert den Wohnkomfort und den Immobilienwert – eine Investition, die sich doppelt auszahlt.",
  },
];

const steps = [
  {
    title: "Energieeffizienz-Experte",
    desc: "Der Energieeffizienz-Experte wird eingebunden, erstellt die Technische Projektbeschreibung (TPB) und prüft, ob sich der iSFP-Bonus beim geplanten Volumen noch rechnet. Seit 21.07.2026 ist für jeden Antrag eine neue TPB-ID nötig.",
  },
  {
    title: "BAFA-Antrag",
    desc: "Der Antrag wird online beim BAFA gestellt. Dafür muss bereits ein Vertrag vorliegen, der unter der Bedingung der Förderzusage steht – ein unbedingter Vertrag oder eine Anzahlung vor dem Antrag kostet die Förderung.",
  },
  {
    title: "Zuwendungsbescheid",
    desc: "Das BAFA bewilligt die Förderung. Damit tritt die Bedingung im Vertrag ein – jetzt kann die Ausführung beginnen.",
  },
  {
    title: "Umsetzung & Nachweis",
    desc: "Ausführung durch Rex Bedachung, Technischer Projektnachweis und Verwendungsnachweis. Der BAFA-Zuschuss wird nach Prüfung ausgezahlt; KfW- oder NRW.BANK-Bausteine laufen separat über die Hausbank.",
  },
];

const faqItems = [
  {
    question: "Was wird bei einer Dachsanierung in Bochum gefördert?",
    answer: "Förderrelevant sind energetische Maßnahmen an der Gebäudehülle: Dachdämmung, Dachfenster mit Uw ≤ 1,0 W/(m²·K) und außenliegender Sonnenschutz mit optimierter Tageslichtversorgung. Umfeldarbeiten wie Gerüst, Entsorgung und – bei Aufsparrendämmung – auch die Neueindeckung können förderrelevant sein, wenn der Energieeffizienz-Experte sie der energetischen Maßnahme zuordnet.",
  },
  {
    question: "Wann lohnt sich ein individueller Sanierungsfahrplan (iSFP)?",
    answer: "Der iSFP verdoppelt die Obergrenze der förderrelevanten Kosten von 30.000 € auf 60.000 € für die erste Wohneinheit und das Kalenderjahr. Das ist seit der BEG-Reform vom 21.07.2026 sein eigentlicher Hebel: Der 5-Prozentpunkte-Bonus wird nur noch auf den Kostenanteil oberhalb von 30.000 € gewährt. Bei einem Vorhaben unter 30.000 € bringt der iSFP beim Fördersatz nichts mehr – es bleiben 15 %. Bei größeren Dachsanierungen bleibt er wirtschaftlich sinnvoll: Aus 60.000 € förderrelevanten Kosten werden 10.500 € Zuschuss statt 4.500 €. Der Energieeffizienz-Experte prüft vor Antragstellung, ob der iSFP für den Bonus anerkannt wird.",
  },
  {
    question: "Was hat sich bei der BEG-Förderung zum 21. Juli 2026 geändert?",
    answer: "Die BEG wird in gewohnter Struktur fortgeführt – das BAFA bleibt für Einzelmaßnahmen zuständig, die Richtlinie gilt bis 31.12.2030. Für die Gebäudehülle bleibt die Grundförderung bei 15 %, die Kostenobergrenzen bleiben bei 30.000 € bzw. 60.000 € für die erste Wohneinheit, und die technischen Mindestanforderungen (U ≤ 0,14 W/(m²·K) am Dach, Uw ≤ 1,0 für Dachflächenfenster) sind unverändert. Neu ist die Deckelung des iSFP-Bonus nach Nummer 8.4.2 der Richtlinie: Er setzt ein förderrelevantes Mindestinvestitionsvolumen von 30.000 € brutto voraus und wird nur auf die Ausgaben oberhalb der Höchstgrenze ohne iSFP gewährt. Für die erste Wohneinheit sinkt der maximale Zuschuss dadurch von 12.000 € auf 10.500 € je Kalenderjahr; ab der zweiten Wohneinheit gelten niedrigere Höchstgrenzen. Bereits bewilligte und vor dem 21.07.2026 beantragte Vorhaben behalten die alten Konditionen.",
  },
  {
    question: "Was ist der neue Bonus für Worst Performing Buildings (WPB)?",
    answer: "Die neue Richtlinie führt ab dem ersten Quartal 2027 einen zusätzlichen Bonus von 5 Prozentpunkten für Dämmmaßnahmen an der Gebäudehülle ein, wenn sich das Vorhaben auf ein sogenanntes Worst Performing Building bezieht – ein Gebäude, das energetisch zu den schlechtesten des deutschen Gebäudebestands zählt. Aus 15 % werden damit 20 %. Voraussetzung ist ein über die Energieberatung für Wohngebäude (EBW) geförderter iSFP; das Mindestinvestitionsvolumen von 30.000 € muss für diesen Bonus ausdrücklich nicht erfüllt sein. Der Bonus wird für maximal drei Anträge gewährt. Für viele ungedämmte Altbauten in Bochum ist das ab 2027 der interessanteste Hebel – wir prüfen im Erstgespräch, ob Ihr Gebäude in Frage kommt.",
  },
  {
    question: "Welche Rolle spielt der Energieeffizienz-Experte (EEE)?",
    answer: "Bei Gebäudehüllen-Maßnahmen ist ein Energieeffizienz-Experte Pflicht. Er erstellt die Technische Projektbeschreibung (TPB) vor Antragstellung und den Technischen Projektnachweis nach Abschluss. Seit dem 21.07.2026 muss dafür eine neue TPB-ID erzeugt werden – vor dem 09.07.2026 erstellte Projektbeschreibungen sind nicht mehr verwendbar. Fachplanung und Baubegleitung werden mit 50 % bezuschusst; förderrelevant sind dafür bis zu 5.000 € bei Ein- und Zweifamilienhäusern (also maximal 2.500 € Zuschuss) bzw. 2.000 € je Wohneinheit ab drei Wohneinheiten. Die EBW-Energieberatung (iSFP-Erstellung) wird ebenfalls mit 50 % gefördert, gedeckelt bei 650 € (Ein- und Zweifamilienhaus) bzw. 850 € (ab drei Wohneinheiten).",
  },
  {
    question: "Kann eine Neueindeckung des Dachs förderrelevant sein?",
    answer: "Wenn die Neueindeckung technisch notwendig für die Dämmmaßnahme ist – etwa bei einer Aufsparrendämmung – kann sie als Umfeldmaßnahme förderrelevant sein. Das kann auch eine Indach-PV-Eindeckung sein, sofern für sie keine EEG-Vergütung bezogen wird. Eine reine optische Neueindeckung ohne energetische Verbesserung wird nicht gefördert.",
  },
  {
    question: "Welche Dachfenster sind förderrelevant?",
    answer: "Förderrelevant sind Dachfenster mit einem Uw-Wert von 1,0 W/(m²·K) oder besser, in der Regel mit Dreifachverglasung. Standardverglasungen erreichen diesen Wert oft nicht. Als autorisierter VELUX-Partner prüfen wir vor dem Angebot, welche Modelle die BEG-Anforderung erfüllen.",
  },
  {
    question: "Kann ich BAFA-Zuschuss und KfW-Kredit kombinieren?",
    answer: "Ja. Nach Erhalt des BAFA-Zuwendungsbescheids kann zusätzlich der KfW-Ergänzungskredit 358/359 über bis zu 120.000 € je Wohneinheit beantragt werden. Die Beantragung erfolgt über die Hausbank.",
  },
  {
    question: "Welche NRW-Förderung kommt ergänzend infrage?",
    answer: "Die NRW.BANK.Gebäudesanierung bietet Darlehen bis 150.000 €, Finanzierungsanteile bis 100 % und Laufzeiten bis 35 Jahre. Antrag über die Hausbank vor Maßnahmenbeginn, ausschließlich für selbst genutztes Wohneigentum. Eine Kombination mit der BAFA-Förderung ist möglich.",
  },
  {
    question: "Was ist der Unterschied zwischen BEG EM und §35c EStG?",
    answer: "BEG EM ist ein direkter Zuschuss von 15 % (plus iSFP-Bonus auf den Kostenanteil über 30.000 €), der nach Maßnahmenende ausgezahlt wird. § 35c EStG ist eine Steuerermäßigung von 15 % für Maßnahmen mit Beginn ab 2027, verteilt über drei Jahre (je 5 %), maximal 30.000 € je Objekt; die bisherige Fassung sah 20 % und höchstens 40.000 € vor. Welche Fassung für vor 2027 begonnene Maßnahmen gilt, klären Sie bitte mit Ihrem Steuerberater. Die BEG EM setzt einen Energieeffizienz-Experten und einen Antrag vor Vorhabenbeginn voraus. § 35c braucht keinen Antrag vorab, sondern eine Bescheinigung des Fachunternehmens; die Steuerermäßigung wirkt über drei Veranlagungszeiträume und setzt Selbstnutzung, ein Gebäude älter als 10 Jahre und eine ausreichende Steuerschuld voraus. Welcher Weg im Einzelfall günstiger ist, hängt von Kosten, iSFP und Steuersituation ab. § 35c kann nicht für dieselbe energetische Maßnahme parallel zur BEG-Förderung genutzt werden; für unterschiedliche Maßnahmen am selben Objekt sind verschiedene Förderwege möglich.",
  },
  {
    question: "Was zählt als vorzeitiger Maßnahmenbeginn?",
    answer: "Ein unbedingter Vertragsschluss, ein Baubeginn oder eine Anzahlung vor der BAFA-Antragstellung – außer der Vertrag enthält ausdrücklich eine auflösende oder aufschiebende Bedingung zur Förderzusage. Andernfalls droht der vollständige Förderverlust.",
  },
  {
    question: "Wann darf der Auftrag unterschrieben werden?",
    answer: "Die BEG EM verlangt sogar, dass zum Zeitpunkt der Antragstellung bereits ein Liefer- oder Leistungsvertrag vorliegt – dieser muss aber eine aufschiebende oder auflösende Bedingung zur Förderzusage enthalten, seine Wirksamkeit also vom BAFA-Bescheid abhängig machen. Ein unbedingter Vertrag oder eine Anzahlung vor Antragstellung gilt als vorzeitiger Maßnahmenbeginn und kostet die Förderung. Wir formulieren die Bedingung im Angebot mit.",
  },
  {
    question: "Welche U-Werte verlangt die BEG-Förderung für die Dachsanierung?",
    answer: "Die BEG EM verlangt für Steildach und Flachdach einen U-Wert von maximal 0,14 W/(m²·K) – das sind 30 bis 42 % strengere Werte als die gesetzliche Mindestanforderung bei Bauteilsanierung. Für Dachfenster gilt Uw ≤ 1,0 W/(m²·K), für senkrechte Gaubenfenster Uw ≤ 0,95. Diese Anforderungen hat die BEG-Reform zum 21.07.2026 nicht verändert. Wer nur auf gesetzlichem Mindestniveau dämmt, erfüllt die BEG-Anforderung für diese Maßnahme nicht und verliert dafür den Förderanspruch.",
  },
  {
    question: "Gilt die Solardachpflicht NRW bei meiner Dachsanierung?",
    answer: "Seit dem 1. Januar 2026 muss bei vollständiger Erneuerung der Dachhaut in NRW grundsätzlich mindestens 30 % der Nettodachfläche mit Photovoltaik belegt werden; bei bestimmten Wohngebäuden genügt alternativ eine Mindestleistung nach kWp. Eine energetische Komplettsanierung löst die Pflicht aus, wenn dabei die Dachhaut vollständig erneuert wird; kleine Reparaturen nicht. Bei ungeeigneter oder unwirtschaftlicher Dachfläche entfällt die Pflicht. Wir prüfen das im Rahmen der Sanierungsplanung.",
  },
  {
    question: "Kann ich mehrere Förderprogramme kombinieren?",
    answer: "Der BAFA-Zuschuss (BEG EM) lässt sich mit dem KfW-Ergänzungskredit 358/359 und der NRW.BANK.Gebäudesanierung kombinieren. Die öffentliche Gesamtförderung darf dabei 60 % der förderrelevanten Kosten nicht übersteigen. Nicht kombinierbar für dieselbe Maßnahme sind BEG EM und die Steuerermäßigung nach § 35c EStG – verschiedene Maßnahmen am selben Gebäude können aber über verschiedene Förderwege laufen.",
  },
];

function FoerderdetailsBlock() {
  const [activeTab, setActiveTab] = useState<"fenster" | "daemmung">("fenster");

  const fensterItems = {
    yes: [
      "Dachfenster mit U-Wert 1,0 oder besser (Dreifachverglasung)",
      "Fachgerechter, luftdichter Einbau inkl. Laibung",
      "Eindeckrahmen & Dämmset je Fenster",
      "Außenliegender Hitzeschutz (Rollladen, Jalousie) mit automatischer Steuerung",
      "Innenfutter / Laibungsverkleidung",
    ],
    no: [
      "VELUX THERMO -70 (Uw 1,3) – nicht förderrelevant",
      "Innenliegender Sonnenschutz – nicht förderrelevant",
    ],
    note: "Förderrelevant: VELUX ENERGIE PLUS -66 (Uw 1,0 · g 0,44) und ENERGIE -84 (Uw 1,0 · g 0,46). THERMO -70 (Uw 1,3) erfüllt die BEG-Anforderung nicht.",
    req: "Förderrelevant bei Uw ≤ 1,0 W/(m²K)",
  };

  const daemmungItems = {
    yes: [
      "Aufsparrendämmung (PUR/PIR, Holzfaser) inkl. Neueindeckung",
      "Zwischensparrendämmung inkl. Dampfbremse",
      "Flachdachdämmung (Steildach und Flachdach U ≤ 0,14 W/(m²·K))",
      "Gerüst, Entsorgung, Baustelleneinrichtung (Umfeldmaßnahmen)",
      "Energieberater (EEE) zu 50 % gefördert",
    ],
    no: [
      "Reine Neueindeckung ohne Dämmung – nicht förderrelevant",
      "Nur gesetzliches Mindestniveau (U 0,24) – kein Förderanspruch",
    ],
    note: "BEG-Mindestanforderung: U ≤ 0,14 W/(m²·K) – deutlich strenger als die gesetzliche Pflicht nach GModG (0,24). Gilt für Steildach und Flachdach gleichermaßen.",
    req: "Förderrelevant bei U ≤ 0,14 W/(m²·K)",
  };

  const items = activeTab === "fenster" ? fensterItems : daemmungItems;

  return (
    <div className="bg-card rounded-md shadow-lg overflow-hidden border border-border">
      <div className="flex flex-col lg:flex-row">
        {/* Linke Spalte – Förderhöhe */}
        <div className="lg:w-1/2 bg-blue-50 p-8 lg:p-10 flex flex-col justify-start border-r border-border">
          <p className="text-xs text-blue-600 font-medium mb-4 uppercase tracking-wider">
            Gilt für alle energetischen Maßnahmen an der Gebäudehülle (BEG EM)
          </p>
          <h3 className="text-2xl font-bold mb-1 text-blue-900">Wie viel gibt es konkret?</h3>
          <div className="text-7xl font-extrabold text-blue-900 mb-1 tracking-tight">15%</div>
          <p className="text-base mb-6 text-blue-800">Basisförderung auf alle förderfähigen Kosten</p>
          <div className="bg-white rounded-md p-5 border border-blue-100 shadow-sm mb-6">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-3xl font-bold text-blue-900">+5%</span>
              <span className="font-semibold text-lg">iSFP-Bonus</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Der individuelle Sanierungsfahrplan verdoppelt die Obergrenze der förderrelevanten Kosten von 30.000 auf 60.000 € für die erste Wohneinheit. Seit dem 21.07.2026 gilt der Bonus von 5 Prozentpunkten allerdings nur noch für den Kostenanteil <strong>oberhalb von 30.000 €</strong> – und setzt ein Mindestinvestitionsvolumen von 30.000 € brutto voraus. Bei kleineren Vorhaben bleibt es bei 15 %.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-md p-4 border border-gray-200 text-center">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Ohne iSFP</p>
              <p className="text-2xl font-bold text-gray-900">30.000 €</p>
              <p className="text-xs text-gray-500 mt-0.5">max. pro WE / Jahr</p>
              <p className="text-sm font-bold text-blue-900 mt-2">→ max. 4.500 € Zuschuss</p>
              <p className="text-xs text-gray-400">(15 % von 30.000 €)</p>
            </div>
            <div className="bg-white rounded-md p-4 border-2 border-blue-500 text-center relative">
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-xs font-bold px-3 py-0.5 rounded-full">AB 30.000 €</span>
              <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-1">Mit iSFP</p>
              <p className="text-2xl font-bold text-gray-900">60.000 €</p>
              <p className="text-xs text-gray-500 mt-0.5">max. pro WE / Jahr</p>
              <p className="text-sm font-bold text-blue-900 mt-2">→ max. 10.500 € Zuschuss</p>
              <p className="text-xs text-gray-400">(15 % von 60.000 € + 5 % von 30.000 €)</p>
            </div>
          </div>
          <p className="text-xs text-blue-800/70 mt-4 leading-relaxed">
            Angaben für die erste Wohneinheit nach Richtlinie BEG EM vom 17.08.2026 (gültig 21.07.2026 bis 31.12.2030). Ab der zweiten Wohneinheit gelten gestaffelt niedrigere Höchstgrenzen. Vorher beantragte und bereits bewilligte Vorhaben behalten die alten Konditionen. Ab dem ersten Quartal 2027 kommen für Dämmmaßnahmen an Worst Performing Buildings 5 Prozentpunkte hinzu; für Fenster gilt dieser Bonus nicht.
          </p>
        </div>

        {/* Rechte Spalte – Was wird gefördert */}
        <div className="lg:w-1/2 p-8 lg:p-10 flex flex-col">
          <h3 className="text-lg font-bold mb-4 text-foreground">Was wird konkret gefördert?</h3>

          {/* Tabs */}
          <div className="flex gap-2 mb-5">
            <button
              onClick={() => setActiveTab("fenster")}
              className={`px-4 py-1.5 rounded-md text-sm font-medium border transition ${
                activeTab === "fenster"
                  ? "bg-blue-50 text-blue-800 border-blue-300"
                  : "bg-muted text-muted-foreground border-border hover:bg-card"
              }`}
            >
              Dachfenster
            </button>
            <button
              onClick={() => setActiveTab("daemmung")}
              className={`px-4 py-1.5 rounded-md text-sm font-medium border transition ${
                activeTab === "daemmung"
                  ? "bg-blue-50 text-blue-800 border-blue-300"
                  : "bg-muted text-muted-foreground border-border hover:bg-card"
              }`}
            >
              Dachdämmung
            </button>
          </div>

          <p className="text-xs font-medium text-muted-foreground mb-3 uppercase tracking-wider">{items.req}</p>

          {/* Förderfähig */}
          <ul className="space-y-2 mb-4">
            {items.yes.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm">
                <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {/* Nicht förderfähig */}
          <ul className="space-y-2 mb-4">
            {items.no.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                <span className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-500 font-bold text-base leading-none">✕</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {/* Hinweis */}
          <div className="mt-auto bg-muted rounded-md p-3 text-xs text-muted-foreground">
            {items.note}
          </div>
        </div>
      </div>
    </div>
  );
}

const schemaJson = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://www.rex-bedachung.de/foerderung#webpage",
      "url": "https://www.rex-bedachung.de/foerderung",
      "name": "BAFA & KfW Förderung für Dachsanierung Bochum",
      "isPartOf": { "@id": "https://www.rex-bedachung.de/#website" },
      "about": { "@id": "https://www.rex-bedachung.de/#organization" },
      "breadcrumb": { "@id": "https://www.rex-bedachung.de/foerderung#breadcrumb" },
      "mainEntity": { "@id": "https://www.rex-bedachung.de/foerderung#service" },
      "primaryImageOfPage": { "@id": "https://www.rex-bedachung.de/foerderung#primaryimage" },
      "inLanguage": "de-DE",
    },
    {
      "@type": "Article",
      "@id": "https://www.rex-bedachung.de/foerderung#article",
      "headline": "BAFA & KfW Förderung für Dacharbeiten in Bochum",
      "name": "BAFA & KfW Förderung für Dachsanierung Bochum",
      "description": "Staatliche Förderung für Dachsanierung und VELUX-Dachfenster bei Rex Bedachungs GmbH Bochum",
      "url": "https://www.rex-bedachung.de/foerderung",
      "author": { "@id": "https://www.rex-bedachung.de/#author" },
      "publisher": { "@id": "https://www.rex-bedachung.de/#organization" },
      "image": { "@id": "https://www.rex-bedachung.de/foerderung#primaryimage" },
    },
    {
      "@type": "ImageObject",
      "@id": "https://www.rex-bedachung.de/foerderung#primaryimage",
      "url": "https://www.rex-bedachung.de/images/dach-hintergrund-rex-bedachung.webp",
      "contentUrl": "https://www.rex-bedachung.de/images/dach-hintergrund-rex-bedachung.webp",
      "width": 1200,
      "height": 630,
      "caption": "Geförderte Dachsanierung in Bochum – Rex Bedachungs GmbH",
      "creditText": "Rex Bedachungs GmbH",
      "copyrightNotice": "© Rex Bedachungs GmbH",
      // Google-Bildmetadaten erwarten für creator den Typ Person oder Organization (wie #primaryimage
      // in OrganizationSchema.tsx); der Verweis auf #organization (RoofingContractor) gilt als ungültig.
      "creator": {
        "@type": "Organization",
        "name": "Rex Bedachungs GmbH",
        "url": "https://www.rex-bedachung.de"
      },
    },
    {
      "@type": "GovernmentService",
      "@id": "https://www.rex-bedachung.de/foerderung#service",
      "name": "BAFA & KfW Förderberatung Dach Bochum",
      "provider": { "@id": "https://www.rex-bedachung.de/#organization" },
      "serviceOutput": "Zuschüsse und Förderung für energetische Dachsanierung",
      "audience": {
        "@type": "Audience",
        "audienceType": "Hauseigentümer und Vermieter in Bochum und Umgebung",
      },
      "areaServed": [
        { "@type": "City", "name": "Bochum" },
        { "@type": "City", "name": "Herne" },
        { "@type": "City", "name": "Castrop-Rauxel" },
        { "@type": "City", "name": "Witten" },
        { "@type": "City", "name": "Hattingen" },
        { "@type": "City", "name": "Gelsenkirchen" }
      ],
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://www.rex-bedachung.de/foerderung#breadcrumb",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Startseite", "item": "https://www.rex-bedachung.de/" },
        { "@type": "ListItem", "position": 2, "name": "Förderung", "item": "https://www.rex-bedachung.de/foerderung" },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": "https://www.rex-bedachung.de/foerderung#faq",
      "mainEntity": faqItems.map((item) => ({
        "@type": "Question",
        "name": item.question,
        "acceptedAnswer": { "@type": "Answer", "text": item.answer },
      })),
    },
  ],
});

export default function Foerderung() {
  const [activeAccordion, setActiveAccordion] = useState<number | null>(null);

  return (
    <>
      <Helmet>
        <title>Dach-Förderung 2026: 15 % BAFA-Zuschuss sichern</title>
        <meta
          name="description"
          content="BEG-Förderung für die Dachsanierung nach der Reform vom 21.07.2026: 15 % Grundförderung, bis 10.500 € mit iSFP. Beratung in Bochum."
        />
        <link rel="canonical" href="https://www.rex-bedachung.de/foerderung" />
        <meta property="og:title" content="BAFA & KfW Förderung Dachsanierung | Rex Bedachungs GmbH Bochum" />
        <meta property="og:description" content="BEG-Reform 21.07.2026: 15 % Grundförderung, bis zu 10.500 € Zuschuss für Dachsanierung & VELUX-Fenster. Wir begleiten Sie als Meisterbetrieb durch den Förderdschungel." />
        <meta property="og:image" content="https://www.rex-bedachung.de/images/dach-hintergrund-rex-bedachung.webp" />
        <meta property="og:site_name" content="Rex Bedachungs GmbH" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://www.rex-bedachung.de/images/dach-hintergrund-rex-bedachung.webp" />
        <script type="application/ld+json">{schemaJson}</script>
      </Helmet>
      <OrganizationSchema />
      <AuthorSchema />

      <Breadcrumb items={[
        { label: "Startseite", href: "/" },
        { label: "Förderung & Zuschüsse" }
      ]} />

      {/* ── Hero (Gemini-Gradient + mein Hintergrundbild) ── */}
      <header
        className="relative text-white py-20 px-4 overflow-hidden"
        style={{ background: "linear-gradient(to right, #0f172a, #1e3a8a)" }}
      >
        <div
          className="absolute inset-0 opacity-20 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/dachsanierung-bochum.png')" }}
        />
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 rounded-full px-4 py-1 mb-6">
            <Euro className="w-4 h-4 text-blue-300" />
            <span className="text-sm font-medium text-blue-100 uppercase tracking-wider">Förder-Update: BEG-Reform 21.07.2026</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
            Dachsanierung in Bochum:<br />
            <span className="text-blue-400">Staatliche Zuschüsse clever nutzen</span>
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed mb-8">
            15 % BAFA-Grundförderung auf die energetische Dachsanierung, bis zu 10.500 € Zuschuss für die erste Wohneinheit. Wir begleiten Sie als Meisterbetrieb durch den Förderdschungel – nach der neuen BEG-Richtlinie seit 21.07.2026.
          </p>
        </div>
      </header>

      {/* ── Direktantwort (Lead-Section, GEO/Snippet) ── */}
      <section className="py-12 bg-background border-b border-border">
        <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8">
          <p className="text-lg md:text-xl leading-relaxed text-foreground">
            Die BEG-Einzelmaßnahmen-Förderung (BEG EM) bezuschusst die energetische Dachsanierung mit 15 % der förderrelevanten Kosten. Seit der Reform vom 21.07.2026 wird der iSFP-Bonus von 5 Prozentpunkten nur noch auf den Kostenanteil oberhalb von 30.000 € gewährt: Bis 30.000 € bleiben es 15 %, mit individuellem Sanierungsfahrplan sind bei 60.000 € förderrelevanten Kosten maximal 10.500 € Zuschuss für die erste Wohneinheit und Jahr möglich. Förderrelevant sind Dachdämmung, Dachfenster mit Uw ≤ 1,0 W/(m²·K) und außenliegender Sonnenschutz mit optimierter Tageslichtversorgung. Bei Gebäudehüllen-Maßnahmen ist ein Energieeffizienz-Experte Pflicht. Der Antrag muss vor der Umsetzung gestellt werden.
          </p>
        </div>
      </section>

      <ExpertenBlock normen={["BAFA BEG EM", "KfW 358/359", "§35c EStG", "NRW.BANK"]} />

      {/* ── Grant Cards – überlappen den Hero (Gemini-Stil) ── */}
      <div className="max-w-6xl mx-auto px-4 -mt-10 relative z-20 mb-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {grants.map((g, i) => (
            <div key={i} className="bg-card rounded-md shadow-xl p-8 border border-border hover:border-blue-300 transition group">
              <div className="text-sm font-bold text-blue-600 mb-2 uppercase tracking-widest">{g.provider}</div>
              <h2 className="text-2xl font-bold mb-4 group-hover:text-blue-700 transition-colors break-words">{g.title}</h2>
              <p className="text-muted-foreground mb-6 text-sm leading-relaxed">{g.description}</p>
              <div className="bg-blue-50 rounded-md p-4 mb-6">
                <div className="text-xs text-blue-500 font-semibold mb-1 uppercase">Förderhöhe</div>
                <div className="text-2xl font-black text-blue-900">{g.amount}</div>
              </div>
              <div className="flex items-start gap-2 text-sm mb-6">
                <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                <span>{g.benefit}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {g.tags.map((tag, j) => (
                  <span key={j} className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded font-bold uppercase">{tag}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>


      {/* ── Benefits (nur meine Version hat das) ── */}
      <section className="py-16 bg-muted">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Warum sich der Austausch lohnt</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Ein Fenstertausch ist mehr als nur Glas – es ist ein Upgrade für Ihr Leben.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {benefits.map((b, idx) => (
              <div key={idx} className="bg-card p-8 rounded-md border border-border hover:shadow-md transition text-center">
                <div className="bg-muted rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">{b.icon}</div>
                <h3 className="text-xl font-bold mb-3">{b.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{b.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── GModG Info Box ── */}
      <section className="py-16 bg-background">
        <div className="max-w-5xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="bg-card rounded-md p-8 md:p-12 shadow-sm border border-border flex flex-col md:flex-row items-center gap-8">
            <div className="bg-blue-600 p-4 rounded-md text-white flex-shrink-0">
              <ShieldCheck className="w-12 h-12" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold mb-3">Vom GEG zum Gebäudemodernisierungsgesetz (GModG)</h2>
              <p className="text-muted-foreground leading-relaxed mb-3">
                Das Gebäudeenergiegesetz ist im Juli 2026 durch das Gebäudemodernisierungsgesetz (GModG) abgelöst worden. Für das Dach ändert sich inhaltlich nichts: Wer mehr als 10 % einer Dachfläche erneuert, muss den Bauteil-Höchstwert von 0,24 W/(m²·K) einhalten, und die Nachrüstpflicht für oberste Geschossdecke bzw. Dach binnen zwei Jahren nach Eigentümerwechsel bleibt bestehen. Geändert hat sich vor allem die Heizungsseite – die 65-%-Pflicht für erneuerbare Energien ist entfallen.
              </p>
              <p className="text-sm text-slate-600">Für energetische Dachsanierungen in Bochum sind über BAFA und KfW Zuschüsse ab 15 % der förderrelevanten Kosten möglich – Rex Bedachung berät kostenlos zur passenden Fördermaßnahme.</p>
              <div className="flex items-center gap-2 text-blue-600 font-bold">
                <Info className="w-5 h-5" />
                <span>Wichtig: Ohne Einhaltung der gesetzlichen Mindestwerte gibt es keine Förderung!</span>
              </div>
            </div>
          </div>

          <div className="mt-8 overflow-x-auto">
            <h3 className="text-xl font-bold mb-4 text-center">BEG-Förderanforderung vs. gesetzliche Mindestanforderung</h3>
            <table className="w-full text-sm border-collapse bg-card rounded-md overflow-hidden border border-border">
              <thead>
                <tr className="bg-muted">
                  <th className="text-left p-3 border border-border font-medium text-muted-foreground">Bauteil</th>
                  <th className="text-left p-3 border border-border font-medium text-muted-foreground">BEG-Förderung</th>
                  <th className="text-left p-3 border border-border font-medium text-muted-foreground">Gesetzliche Pflicht (GModG)</th>
                  <th className="text-left p-3 border border-border font-medium text-muted-foreground">Differenz</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { bauteil: "Steildach", beg: "0,14 W/(m²·K)", geg: "0,24 W/(m²·K)", diff: "−42 %" },
                  { bauteil: "Flachdach", beg: "0,14 W/(m²·K)", geg: "0,20 W/(m²·K)", diff: "−30 %" },
                  { bauteil: "Oberste Geschossdecke", beg: "0,14 W/(m²·K)", geg: "0,24 W/(m²·K)", diff: "−42 %" },
                  { bauteil: "Gauben", beg: "0,20 W/(m²·K)", geg: "0,24 W/(m²·K)", diff: "−17 %" },
                  { bauteil: "Dachfenster", beg: "Uw 1,0 W/(m²·K)", geg: "Uw 1,4 W/(m²·K)", diff: "−29 %" },
                  { bauteil: "Senkrechte Gaubenfenster", beg: "Uw 0,95 W/(m²·K)", geg: "Uw 1,3 W/(m²·K)", diff: "−27 %" },
                ].map((row, i) => (
                  <tr key={i} className={i % 2 === 0 ? "bg-card" : "bg-muted/30"}>
                    <td className="p-3 border border-border font-semibold text-foreground">{row.bauteil}</td>
                    <td className="p-3 border border-border text-blue-700 font-bold">{row.beg}</td>
                    <td className="p-3 border border-border text-muted-foreground">{row.geg}</td>
                    <td className="p-3 border border-border text-green-700 font-medium">{row.diff}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-sm text-muted-foreground mt-3 text-center">
              Wer nur auf gesetzlichem Mindestniveau plant, riskiert den BEG-Förderanspruch für diese Maßnahme. Die BEG verlangt bei Dachflächen bis zu 42 % bessere Dämmwerte als das Gesetz. Die BEG-Reform vom 21.07.2026 hat diese technischen Mindestanforderungen nicht verändert.
            </p>
          </div>

          <div className="mt-6 bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-md">
            <p className="text-sm text-amber-800">
              <strong>Solardachpflicht NRW ab 2026:</strong> Bei vollständiger Erneuerung der Dachhaut müssen Photovoltaikanlagen grundsätzlich mindestens 30 % der Nettodachfläche bedecken; bei bestimmten Wohngebäuden kann alternativ eine Mindestleistung nach kWp ausreichen. Eine energetische Komplettsanierung löst die Pflicht aus, wenn dabei die Dachhaut vollständig erneuert wird; kleine Reparaturen oder einzelne Ziegelwechsel nicht. Wir planen Dach und PV als ein Projekt – das spart doppelte Gerüst- und Bauzeit. <a href="/solarpflicht" className="font-bold underline hover:text-amber-900">Mehr zur Solarpflicht</a>
            </p>
          </div>
        </div>
      </section>

      {/* ── iSFP-Hebel ── */}
      <section className="py-12 bg-background">
        <div className="max-w-5xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="bg-blue-600 text-white rounded-md p-8 md:p-10">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Warum der iSFP nur noch bei größeren Dachsanierungen entscheidend ist</h2>
            <div className="grid sm:grid-cols-2 gap-6 mb-6">
              <div className="bg-white/10 rounded-md p-5">
                <p className="text-sm text-blue-100 mb-1">Ohne iSFP</p>
                <p className="text-lg font-bold">15 % auf max. 30.000 €</p>
                <p className="text-blue-100 text-sm mt-1">→ bis zu 4.500 € Zuschuss</p>
              </div>
              <div className="bg-white/20 rounded-md p-5 border border-white/30">
                <p className="text-sm text-blue-100 mb-1">Mit iSFP</p>
                <p className="text-lg font-bold">15 % auf max. 60.000 € + 5 % auf den Anteil über 30.000 €</p>
                <p className="text-blue-100 text-sm mt-1">→ bis zu 10.500 € Zuschuss</p>
              </div>
            </div>
            <p className="text-blue-100 leading-relaxed text-sm">
              Seit dem 21.07.2026 liegt der Hebel des individuellen Sanierungsfahrplans fast vollständig in der verdoppelten Kostenobergrenze: Der 5-Prozentpunkte-Bonus greift erst ab 30.000 € förderrelevanten Kosten und nur auf den darüber liegenden Anteil. Für eine Komplettsanierung von Dach und Dämmung bleibt der iSFP damit klar wirtschaftlich, für einen reinen Dachfenstertausch in der Regel nicht mehr – dort lohnt der Vergleich der BEG EM mit der Steuerermäßigung nach § 35c EStG als Alternative. Die iSFP-Erstellung wird über die Energieberatung für Wohngebäude (EBW) mit 50 % gefördert, gedeckelt bei 650 € (Ein- und Zweifamilienhaus) bzw. 850 € (ab drei Wohneinheiten). Der Energieeffizienz-Experte prüft vor Antragstellung, ob der iSFP für den Bonus anerkannt wird.
            </p>
          </div>
        </div>
      </section>

      {/* ── Förderdetails mit Tabs ── */}
      <section className="py-16 bg-muted">
        <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8">
          <FoerderdetailsBlock />
        </div>
      </section>

      {/* ── Förder-Checkliste ── */}
      <section className="py-16 bg-background">
        <div className="max-w-5xl mx-auto px-4 md:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-4">Vom Erstgespräch bis zur Auszahlung</h2>
          <p className="text-muted-foreground text-center mb-4 max-w-2xl mx-auto">
            Der BAFA-Förderantrag muss gestellt sein, bevor das Vorhaben verbindlich wird. Ein vorzeitiger Maßnahmenbeginn führt zum vollständigen Förderverlust.
          </p>
          <div className="bg-blue-50 border-l-4 border-blue-700 p-4 rounded-r-md mb-8 max-w-3xl mx-auto">
            <p className="text-sm text-blue-800 font-medium">
              Wichtigste Regel: Vertrag nur mit aufschiebender oder auflösender Bedingung zur Förderzusage unterschreiben → BAFA-Antrag stellen → Zuwendungsbescheid abwarten → erst dann mit der Ausführung beginnen oder eine Anzahlung leisten.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse bg-card rounded-md overflow-hidden border border-border">
              <thead>
                <tr className="bg-muted">
                  <th className="text-left p-3 border border-border font-medium text-muted-foreground w-8">#</th>
                  <th className="text-left p-3 border border-border font-medium text-muted-foreground">Schritt</th>
                  <th className="text-left p-3 border border-border font-medium text-muted-foreground w-32">Zeitrahmen</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { n: 1, step: "Erstinteresse", desc: "Eigentümer äußert Sanierungswunsch", zeit: "Tag 0", highlight: false },
                  { n: 2, step: "Erstberatung", desc: "Förderfähigkeit prüfen: Gebäudealter ≥ 5 Jahre? Eigentümer?", zeit: "Tag 1–7", highlight: false },
                  { n: 3, step: "Energieberater (EEE) einbinden", desc: "Sofort starten – größter Engpass mit 3–8 Wochen Wartezeit", zeit: "Tag 7–14", highlight: true },
                  { n: 4, step: "iSFP / Energieberatung", desc: "EEE erstellt Sanierungsfahrplan – hebt die Kostenobergrenze auf 60.000 €; der +5 %-Bonus greift nur oberhalb von 30.000 €", zeit: "Woche 3–8", highlight: false },
                  { n: 5, step: "BEG-konformes Angebot", desc: "Rex erstellt Angebot mit Trennung förderfähig / nicht förderfähig, U-Wert-Nachweis und Förderbedingung (aufschiebend oder auflösend)", zeit: "Woche 4–9", highlight: false },
                  { n: 6, step: "Technische Projektbeschreibung (TPB)", desc: "EEE erstellt TPB mit allen technischen Daten für den Antrag. Seit 21.07.2026 ist eine neue TPB-ID nach der aktuellen Richtlinie erforderlich", zeit: "Woche 5–10", highlight: false },
                  { n: 7, step: "Vertrag mit Förderbedingung", desc: "Eigentümer unterschreibt den Vertrag mit Rex Bedachungs GmbH unter der Bedingung der Förderzusage – er ist Pflichtunterlage für den Antrag", zeit: "Woche 5–10", highlight: true },
                  { n: 8, step: "BAFA-Antrag stellen", desc: "Eigentümer beantragt online unter bafa.de – TPB-ID eingeben; der bedingte Vertrag liegt bereits vor", zeit: "Woche 6–11", highlight: true },
                  { n: 9, step: "Eingangsbestätigung", desc: "BAFA bestätigt Eingang des Antrags", zeit: "1–2 Wochen", highlight: false },
                  { n: 10, step: "Zuwendungsbescheid", desc: "BAFA bewilligt die Förderung – die Bedingung im Vertrag tritt ein, die Ausführung kann beginnen", zeit: "6–8 Wochen", highlight: true },
                  { n: 11, step: "Ausführung", desc: "Baumaßnahme durch Rex – Rechnung mit Trennung förderfähig / nicht förderfähig", zeit: "1–4 Wochen", highlight: false },
                  { n: 12, step: "Technischer Projektnachweis (TPN)", desc: "EEE erstellt TPN nach Abschluss der Maßnahme", zeit: "Nach Abschluss", highlight: false },
                  { n: 13, step: "Verwendungsnachweis", desc: "Eigentümer reicht Rechnungen und TPN beim BAFA ein – unbare Bezahlung Pflicht", zeit: "Nach TPN", highlight: false },
                  { n: 14, step: "Auszahlung", desc: "BAFA überweist Zuschuss direkt auf das Konto des Eigentümers", zeit: "4–8 Wochen", highlight: true },
                ].map((row) => (
                  <tr key={row.n} className={row.highlight ? "bg-blue-50" : (row.n % 2 === 0 ? "bg-muted/30" : "bg-card")}>
                    <td className="p-3 border border-border text-center">
                      <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${row.highlight ? "bg-blue-600 text-white" : "bg-muted text-muted-foreground"}`}>
                        {row.n}
                      </span>
                    </td>
                    <td className="p-3 border border-border">
                      <p className="font-semibold text-foreground">{row.step}</p>
                      <p className="text-muted-foreground text-xs mt-0.5">{row.desc}</p>
                    </td>
                    <td className="p-3 border border-border text-muted-foreground text-xs whitespace-nowrap">
                      {row.zeit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid sm:grid-cols-2 gap-4 mt-6 max-w-xl mx-auto">
            <div className="bg-muted rounded-md p-4 text-center">
              <p className="text-xs text-muted-foreground font-medium">Gesamtdauer typisch</p>
              <p className="text-xl font-bold text-foreground mt-1">4–8 Monate</p>
            </div>
            <div className="bg-muted rounded-md p-4 text-center">
              <p className="text-xs text-muted-foreground font-medium">Bewilligungszeitraum</p>
              <p className="text-xl font-bold text-foreground mt-1">36 Monate ab Bescheid</p>
            </div>
          </div>
          <div className="mt-6 bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-md max-w-3xl mx-auto">
            <p className="text-sm text-amber-800">
              <strong>Häufigster Fehler:</strong> Vertrag ohne Förderbedingung, Baubeginn oder Anzahlung <em>vor</em> BAFA-Antragstellung = vorzeitiger Maßnahmenbeginn = vollständiger Förderverlust.
            </p>
          </div>
        </div>
      </section>

      {/* ── 4 Schritte + Warn-Box ── */}
      <section className="py-16 bg-background">
        <div className="max-w-5xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="bg-blue-50 border-l-4 border-blue-900 p-6 rounded-r-md mb-12 flex items-start gap-4">
            <AlertTriangle className="w-10 h-10 text-blue-900 flex-shrink-0" />
            <div>
              <h3 className="text-xl font-bold text-blue-900 mb-2">Die wichtigste Regel: Erst Antrag, dann Ausführung!</h3>
              <p className="text-blue-800">Vor dem Förderantrag unterschreiben Sie nur einen Vertrag mit Förderbedingung – ohne Anzahlung und ohne Baubeginn. Ein unbedingter Vertrag vor Antragstellung kostet den Anspruch auf Förderung!</p>
            </div>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">In 4 Schritten zum geförderten Dach</h2>
          <p className="text-muted-foreground text-center mb-12 max-w-3xl mx-auto">
            Der Förderprozess folgt einer festen Reihenfolge — wer sie verletzt, verliert den Anspruch. Wir koordinieren die Schritte mit Ihrem Energieeffizienz-Experten und stellen sicher, dass vor dem Antrag kein Vertrag ohne Förderbedingung unterschrieben wird.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {steps.map((step, idx) => (
              <div key={idx} className="relative">
                <div className="bg-card p-6 rounded-md border border-border h-full">
                  <div className="text-4xl font-black text-muted mb-4">0{idx + 1}</div>
                  <h4 className="font-bold text-lg mb-2">{step.title}</h4>
                  <p className="text-muted-foreground text-sm leading-relaxed">{step.desc}</p>
                </div>
                {idx < 3 && (
                  <div className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 z-10 text-muted-foreground">
                    <ArrowRight className="w-5 h-5" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Energieberater + Steuerbonus (beide hatten das) ── */}
      <section className="py-16 bg-muted">
        <div className="max-w-5xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-slate-900 text-white rounded-md p-8 flex flex-col justify-between">
              <div>
                <div className="bg-blue-500 w-12 h-12 rounded-md flex items-center justify-center mb-6">
                  <FileCheck className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-bold mb-4 text-blue-100">Energieeffizienz-Experte (EEE)</h3>
                <p className="text-slate-400 mb-6 leading-relaxed">
                  Für BAFA und KfW ist die Einbindung eines Energieeffizienz-Experten (EEE) Pflicht. Wir arbeiten eng mit lokalen Experten in Bochum zusammen und koordinieren den gesamten Prozess für Sie. Fachplanung und Baubegleitung werden mit 50 % bezuschusst – förderrelevant sind dafür bis zu 5.000 € beim Ein- und Zweifamilienhaus.
                </p>
              </div>
              <div className="text-sm font-medium border-t border-slate-700 pt-4 flex justify-between">
                <span>Expertise-Partner in Bochum</span>
                <span className="text-blue-400">Verfügbar</span>
              </div>
            </div>
            <div className="bg-blue-50 border border-blue-100 rounded-md p-8">
              <h3 className="text-2xl font-bold mb-4 text-blue-900">Steuervorteil nach § 35c EStG</h3>
              <p className="text-blue-800/70 mb-4 leading-relaxed">
                Alternativ zur BAFA-Förderung kann die steuerliche Förderung nach § 35c EStG genutzt werden: Für Maßnahmen mit Beginn ab 01.01.2027 sind das nach dem Jahressteuergesetz 2026 15 % der Sanierungskosten als Steuerermäßigung, verteilt über drei Jahre (je 5 %), maximal 30.000 € je Objekt. Ausgeschlossen ist die Ermäßigung, wenn das alte Bauteil die Mindestanforderungen schon erfüllte. Die bisherige Fassung sah 20 % vor (7 % / 7 % / 6 %, maximal 40.000 €). Welche Fassung für vor 2027 begonnene Maßnahmen gilt, auch bei Abschluss ab 2027, klären Sie bitte mit Ihrem Steuerberater. Welche der beiden Alternativen günstiger ist, hängt von Kosten, iSFP und Ihrer Steuersituation ab.
              </p>
              <p className="text-blue-800/70 mb-6 leading-relaxed text-sm">
                § 35c kann nicht für dieselbe energetische Maßnahme parallel zur BEG-Förderung genutzt werden. Für unterschiedliche Maßnahmen am selben Objekt können verschiedene Förderwege getrennt geprüft werden – etwa Dachdämmung über BEG EM und Fassadendämmung über § 35c. Voraussetzung: Gebäude älter als 10 Jahre (ab Herstellungsbeginn), Selbstnutzung, unbare Bezahlung und Fachunternehmer-Bescheinigung nach amtlichem Muster.
              </p>
              <div className="p-4 bg-white rounded-md border border-blue-200">
                <h4 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-yellow-500" />
                  Dachdecker-Tipp
                </h4>
                <p className="text-sm text-blue-800 italic">
                  „Diese Variante ist oft unbürokratischer, erfordert aber eine Bescheinigung nach amtlichem Muster durch uns als Fachbetrieb."
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 bg-card border border-border rounded-md p-8">
            <h3 className="text-xl font-bold mb-4 text-foreground">Förderung kombinieren in NRW</h3>
            <p className="text-muted-foreground mb-5 leading-relaxed text-sm">
              Der BAFA-Zuschuss lässt sich mit zinsgünstigen Darlehen kombinieren. So senken Sie die Finanzierungslast auch bei größeren Vorhaben:
            </p>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-muted rounded-md p-4">
                <p className="font-bold text-foreground mb-1">KfW-Ergänzungskredit 358/359</p>
                <p className="text-sm text-muted-foreground">Zinsvergünstigtes Darlehen bis 120.000 € je Wohneinheit nach BAFA-Zusage. Besonders günstig bei Haushaltseinkommen bis 90.000 € (358 Plus).</p>
              </div>
              <div className="bg-muted rounded-md p-4">
                <p className="font-bold text-foreground mb-1">NRW.BANK.Gebäudesanierung</p>
                <p className="text-sm text-muted-foreground">Darlehen bis 150.000 €, Finanzierungsanteil bis 100 %, Laufzeit bis 35 Jahre. Aktuelle Konditionen unter nrwbank.de/konditionen.</p>
              </div>
              <div className="bg-muted rounded-md p-4">
                <p className="font-bold text-foreground mb-1">NRW-Eigentumsförderung Modernisierung</p>
                <p className="text-sm text-muted-foreground">Für selbstnutzende Eigentümer mit kleinen und mittleren Einkommen: vergünstigte Zinsen und Tilgungsnachlass, Antragstellung über die zuständige Bewilligungsbehörde.</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              Kumulierungsgrenze: Die öffentliche Gesamtförderung darf 60 % der förderrelevanten Kosten nicht übersteigen.
            </p>
          </div>
        </div>
      </section>

      {/* ── FAQ (nur meine Version) ── */}
      <section className="py-16 bg-background">
        <div className="max-w-3xl mx-auto px-4 md:px-6">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">Häufige Fragen zur Förderung</h2>
          <div className="space-y-4">
            {faqItems.map((item, idx) => (
              <div key={idx} className="bg-card rounded-md border border-border overflow-hidden">
                <button
                  onClick={() => setActiveAccordion(activeAccordion === idx ? null : idx)}
                  className="w-full flex justify-between items-center p-5 text-left font-medium hover:bg-muted transition"
                >
                  <span>{item.question}</span>
                  {activeAccordion === idx
                    ? <ChevronUp className="w-5 h-5 text-muted-foreground flex-shrink-0 ml-4" />
                    : <ChevronDown className="w-5 h-5 text-muted-foreground flex-shrink-0 ml-4" />
                  }
                </button>
                {activeAccordion === idx && (
                  <div className="p-5 pt-0 text-muted-foreground bg-muted border-t border-border">
                    {item.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Verwandte Leistungen */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-xl font-bold text-gray-900 mb-6">
            Unsere geförderten Leistungen
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-4">
            <a href="/dachsanierung-bochum" className="block p-5 bg-white rounded-xl border border-gray-200 hover:border-primary hover:shadow-md transition-all">
              <div className="font-semibold text-gray-900 mb-1">Dachsanierung Bochum</div>
              <div className="text-sm text-gray-500">Komplette energetische Dachsanierung – Ihr Überblick zu Ablauf und Förderung.</div>
            </a>
            <a href="/steildach-bochum" className="block p-5 bg-white rounded-xl border border-gray-200 hover:border-primary hover:shadow-md transition-all">
              <div className="font-semibold text-gray-900 mb-1">Steildach Sanierung</div>
              <div className="text-sm text-gray-500">Energetische Steildachsanierung mit Aufsparrendämmung – BEG-förderrelevant.</div>
            </a>
            <a href="/flachdach-bochum" className="block p-5 bg-white rounded-xl border border-gray-200 hover:border-primary hover:shadow-md transition-all">
              <div className="font-semibold text-gray-900 mb-1">Flachdach Abdichtung</div>
              <div className="text-sm text-gray-500">Flachdachdämmung und Abdichtung – mit KfW-Förderung kombinierbar.</div>
            </a>
            <a href="/dachreparatur-bochum" className="block p-5 bg-white rounded-xl border border-gray-200 hover:border-primary hover:shadow-md transition-all">
              <div className="font-semibold text-gray-900 mb-1">Dachreparatur</div>
              <div className="text-sm text-gray-500">Sturmschäden und dringende Reparaturen – schnell und zuverlässig.</div>
            </a>
            <a href="/dach-photovoltaik-bochum" className="block p-5 bg-white rounded-xl border border-gray-200 hover:border-primary hover:shadow-md transition-all">
              <div className="font-semibold text-gray-900 mb-1">Dach &amp; Photovoltaik</div>
              <div className="text-sm text-gray-500">Dachsanierung mit PV – Indach-PV kann zur geförderten Gebäudehülle zählen.</div>
            </a>
            <a href="/solarpflicht" className="block p-5 bg-white rounded-xl border border-gray-200 hover:border-primary hover:shadow-md transition-all">
              <div className="font-semibold text-gray-900 mb-1">NRW-Solarpflicht</div>
              <div className="text-sm text-gray-500">Pflicht ab 01.01.2026 bei vollständiger Dacherneuerung.</div>
            </a>
            <a href="/wann-lohnt-sich-dachsanierung" className="block p-5 bg-white rounded-xl border border-gray-200 hover:border-primary hover:shadow-md transition-all">
              <div className="font-semibold text-gray-900 mb-1">Wann lohnt sich die Sanierung?</div>
              <div className="text-sm text-gray-500">Bevor es um Förderung geht: die fünf Kriterien für die Entscheidung.</div>
            </a>
          </div>
        </div>
      </section>

      {/* ── CTA (Gemini-Gradient-Design – viel stärker als meine Version) ── */}
      <section
        className="mx-4 mb-16 rounded-[2rem] p-12 text-center text-white shadow-2xl"
        style={{ background: "linear-gradient(135deg, #1d4ed8, #1e3a8a)" }}
      >
        <h2 className="text-3xl md:text-5xl font-black mb-6">Starten Sie jetzt Ihren Förder-Check</h2>
        <p className="text-blue-100 text-lg mb-10 max-w-xl mx-auto">
          Wir prüfen kostenlos vor Ort, welche Maßnahmen an Ihrem Objekt in Bochum sinnvoll sind und welche Fördertöpfe wir für Sie anzapfen können.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <a
            href="/kontakt"
            className="pulse-ring cta-pulse bg-white text-blue-900 px-8 py-4 rounded-full font-bold text-lg hover:bg-slate-100 transition shadow-lg flex items-center justify-center gap-2"
          >
            Kostenlose Beratung anfragen
            <ArrowRight className="w-5 h-5" />
          </a>
          <a
            href="tel:+49234583100"
            className="bg-blue-800/50 border border-blue-400/30 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-blue-800/70 transition flex items-center justify-center gap-2"
          >
            <Phone className="w-5 h-5" />
            +49 234 583100
          </a>
        </div>
        <p className="mt-8 text-xs text-blue-300 opacity-70">Meisterbetrieb Rex Bedachungs GmbH · Paulinenstraße 22, 44799 Bochum</p>
      </section>

      {/* ── Disclaimer (Gemini hatte den vollständigeren) ── */}
      <div className="bg-muted border-t border-border py-8 px-4">
        <div className="max-w-4xl mx-auto text-xs text-muted-foreground text-center leading-relaxed">
          Stand: September 2026 · Grundlage: Richtlinie BEG Einzelmaßnahmen vom 17.08.2026 (BAnz AT 27.08.2026 B1, gültig ab 21.07.2026). Hinweis: Alle Angaben zu Förderungen dienen der Information und stellen keine Rechts- oder Steuerberatung dar. Förderbedingungen können sich kurzfristig ändern. Die Einbindung eines Statikers sowie eines zertifizierten Energieeffizienz-Experten ist je nach Maßnahme gesetzlich vorgeschrieben.
        </div>
      </div>
    </>
  );
}
