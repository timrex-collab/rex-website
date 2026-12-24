/**
 * Förder-Policies der VELUX-Kostenschätzung: BEG EM (BAFA-Zuschuss) und
 * Steuerermäßigung nach §35c EStG — als gleichrangige, nicht kombinierbare
 * Alternativen, ohne Empfehlung.
 *
 * Geltungsbereich: erste Wohneinheit (EFH/ZFH); §35c nur bei Selbstnutzung. Jede Ausgabe
 * ist ein „rechnerischer Maximalwert unter Annahmen" (status
 * potentially_eligible); fehlende Antworten werden als Annahme ausgewiesen.
 *
 * BEG EM zuletzt an den Primärquellen geprüft am 01.12.2026: Förderrichtlinie BEG EM vom
 * 17.08.2026 (BAnz AT 27.08.2026 B1, gültig ab 21.07.2026) und BAFA-Infoblatt förderfähige
 * Maßnahmen Version 11.1; Befund in FOERDER-WIEDERVORLAGE-2026-12.md, Abschnitt 9.
 * §35c EStG in der Fassung des Jahressteuergesetzes 2026 vom 21.12.2026, BGBl. 2026 I Nr. 408
 * (Art. 4 Nr. 3, Inkrafttreten 01.01.2027,
 * Art. 35 Abs. 5): je 5 % im Abschlussjahr und in den zwei Folgejahren, höchstens je 10.000 €
 * (Basis bis 200.000 €); keine Ermäßigung, wenn der Vorzustand die Mindestanforderungen schon
 * erfüllte (Abs. 3 Satz 2 n. F.). ESanMV n. F. gilt für Maßnahmen mit Beginn nach dem 31.12.2026
 * (Art. 31 Nr. 2), Dachflächenfenster weiter Uw ≤ 1,0 (Anlage 4 Nr. 4.5).
 * Am 23.12.2026 am verkündeten Wortlaut geprüft (BGBl. 2026 I Nr. 408 vom 22.12.2026); er entspricht
 * dem Gesetzesbeschluss BR-Drs. 693/26. § 52 EStG enthält keine eigene Anwendungsregel für §35c n. F.
 * (nur § 52 Abs. 1 n. F.: erstmals VZ 2027). Entscheidungen Tim 17.12.2026: Vor 2027 begonnene Maßnahmen (auch
 * mit Abschluss ab 2027) und Folgejahre von Altfällen rechnet der Rechner nicht, er verweist auf den
 * Steuerberater; „Beginn“ wird nur als Hinweis genannt, nicht ausgelegt; der Ausschluss „Vorzustand
 * erfüllt Mindestanforderungen“ steht als Annahme, ohne zusätzliche Abfrage.
 */

import { isEligibleGlazing, LABOR } from "./catalog";
import type { PositionDetail } from "./estimate";

export type TriState = "yes" | "no" | "unknown";
export type BuildingAge = "under_5" | "5_to_10" | "over_10" | "unknown";

/** Antworten des Förder-Checks. Im Wizard-Entwurf sind leere Strings erlaubt. */
export interface FundingAnswers {
  buildingAge: BuildingAge | "";
  energyRenovation: TriState | "";
  ownerOccupied: TriState | "";
  hasIsfp: TriState | "";
}

export const EMPTY_FUNDING_ANSWERS: FundingAnswers = {
  buildingAge: "",
  energyRenovation: "",
  ownerOccupied: "",
  hasIsfp: "",
};

export function isFundingComplete(a: FundingAnswers): boolean {
  return Boolean(a.buildingAge && a.energyRenovation && a.ownerOccupied && a.hasIsfp);
}

export interface RuleSetMeta {
  rulesVersion: string;
  label: string;
  effectiveFrom: string;
  lastReviewedAt: string;
  /** Wiedervorlage: bis dahin gilt die Regel als geprüft. */
  validThrough: string;
}

export const RULES: { beg: RuleSetMeta; tax35c: RuleSetMeta } = {
  beg: {
    rulesVersion: "beg-em-2026-07-21",
    label: "BEG EM – BAFA-Zuschuss",
    effectiveFrom: "2026-07-21",
    lastReviewedAt: "2026-12-01",
    validThrough: "2027-03-31",
  },
  tax35c: {
    rulesVersion: "estg-35c-2027",
    label: "Steuerermäßigung §35c EStG",
    // Gilt für Maßnahmen mit Beginn ab 01.01.2027 (JStG 2026). Vorher kein Betrag, siehe evaluateFunding.
    effectiveFrom: "2027-01-01",
    lastReviewedAt: "2026-12-23",
    validThrough: "2027-03-31",
  },
};

export const BEG = {
  rate: 0.15,
  isfpBonusRate: 0.05,
  /** Höchstgrenze förderrelevanter Ausgaben je WE/Jahr ohne iSFP (= iSFP-Bonus-Schwelle). */
  capWithoutIsfp: 30000,
  capWithIsfp: 60000,
} as const;

export const TAX35C = {
  rate: 0.15,
  /** 3 × 5 % von max. 200.000 € = 30.000 € je Objekt (§35c Abs. 1 Satz 1 n. F.: höchstens je 10.000 €). */
  maxBase: 200000,
  years: [0.05, 0.05, 0.05] as const,
  yearCaps: [10000, 10000, 10000] as const,
} as const;

export interface BegScenario {
  kind: "beg";
  status: "potentially_eligible";
  eligibleCostsGross: number;
  cap: number;
  capApplied: boolean;
  base: number;
  isfpBonus: number;
  rateLabel: string;
  amountMax: number;
  assumptions: string[];
  missingAnswers: string[];
  meta: RuleSetMeta;
}

export interface TaxScenario {
  kind: "tax35c";
  status: "potentially_eligible";
  eligibleCostsGross: number;
  base: number;
  capApplied: boolean;
  totalMax: number;
  year1: number;
  year2: number;
  year3: number;
  assumptions: string[];
  missingAnswers: string[];
  meta: RuleSetMeta;
}

export interface FundingEvaluation {
  eligibleCostsNet: number;
  eligibleCostsGross: number;
  ineligibleThermoPositions: number;
  beg: BegScenario | null;
  /** Grund, warum kein BEG-Szenario ausgewiesen wird. */
  begReason: string | null;
  tax35c: TaxScenario | null;
  tax35cReason: string | null;
  notCombinable: true;
}

const fmtEur = (n: number) => new Intl.NumberFormat("de-DE").format(n);

/** Förderrelevante Kosten: nur Positionen mit Uw ≤ 1,0 (Material + Einbau). */
export function eligibleCosts(details: PositionDetail[]): { net: number; gross: number; thermoPositions: number } {
  // Innenrollos DKL/DSL sind kein außenliegender Sonnenschutz. Ihre Material-
  // und Montagekosten bleiben im Kaufpreis, aber außerhalb der Förderbasis.
  // Außenrollläden sind hier nur Umfeldmaßnahme eines relevanten Fenstertauschs;
  // eigenständigen sommerlichen Wärmeschutz bewertet dieser Rechner nicht.
  const net = details.filter((d) => isEligibleGlazing(d.glazing)).reduce((s, d) =>
    s + d.matPos + d.labPos - (d.bp ? (d.bp + LABOR.rollo) * d.blindQty : 0), 0);
  const thermoPositions = details.filter((d) => !isEligibleGlazing(d.glazing)).length;
  return { net, gross: Math.round(net * 1.19), thermoPositions };
}

export function evaluateBeg(eligibleGross: number, a: FundingAnswers): { scenario: BegScenario | null; reason: string | null } {
  if (eligibleGross <= 0) return { scenario: null, reason: "Keine förderrelevante Verglasung gewählt (BEG-Anforderung Uw ≤ 1,0 W/m²K)." };
  if (a.buildingAge === "under_5") return { scenario: null, reason: "Das Gebäude ist jünger als 5 Jahre (Bauantrag); die BEG EM setzt mindestens 5 Jahre voraus." };
  if (a.energyRenovation === "no") return { scenario: null, reason: "Kein Fenstertausch mit verbessertem Uw-Wert angegeben." };

  const assumptions = ["erste Wohneinheit, Jahresbudget noch nicht verbraucht", "Antrag vor Vorhabenbeginn; Vertrag mit Förderbedingung liegt bei Antragstellung vor; Energieeffizienz-Experte eingebunden", "Außenrollläden nur als Umfeldmaßnahme des förderrelevanten Fenstertauschs; Innenrollos einschließlich Montage nicht eingerechnet"];
  const missingAnswers: string[] = [];
  if (a.buildingAge === "unknown" || a.buildingAge === "") { assumptions.push("Gebäude älter als 5 Jahre (Angabe fehlt)"); missingAnswers.push("buildingAge"); }
  if (a.energyRenovation === "unknown" || a.energyRenovation === "") { assumptions.push("Fenstertausch mit verbessertem Uw-Wert (Angabe fehlt)"); missingAnswers.push("energyRenovation"); }
  const hasIsfp = a.hasIsfp === "yes";
  if (a.hasIsfp === "unknown" || a.hasIsfp === "") { assumptions.push("ohne iSFP gerechnet (Angabe fehlt)"); missingAnswers.push("hasIsfp"); }
  if (hasIsfp) assumptions.push("iSFP gültig und zur Maßnahme passend");

  const cap = hasIsfp ? BEG.capWithIsfp : BEG.capWithoutIsfp;
  const base = Math.min(eligibleGross, cap);
  const isfpBonus = hasIsfp ? Math.round(Math.max(0, base - BEG.capWithoutIsfp) * BEG.isfpBonusRate) : 0;
  const amountMax = Math.round(base * BEG.rate) + isfpBonus;
  const rateEffective = base > 0 ? amountMax / base : 0;
  const rateLabel = isfpBonus > 0
    ? `${(rateEffective * 100).toLocaleString("de-DE", { maximumFractionDigits: 1 })} % (15 % + 5 % iSFP-Bonus auf den Anteil über ${fmtEur(BEG.capWithoutIsfp)} €)`
    : "15 %";

  return {
    scenario: {
      kind: "beg", status: "potentially_eligible", eligibleCostsGross: eligibleGross,
      cap, capApplied: eligibleGross > cap, base, isfpBonus, rateLabel, amountMax,
      assumptions, missingAnswers, meta: RULES.beg,
    },
    reason: null,
  };
}

export function evaluateTax35c(eligibleGross: number, a: FundingAnswers): { scenario: TaxScenario | null; reason: string | null } {
  if (eligibleGross <= 0) return { scenario: null, reason: "Keine energetische Maßnahme im Sinne der ESanMV gewählt (Dachflächenfenster Uw ≤ 1,0 W/m²K)." };
  if (a.buildingAge === "under_5" || a.buildingAge === "5_to_10") return { scenario: null, reason: "Das Gebäude ist höchstens 10 Jahre alt; §35c EStG setzt mehr als 10 Jahre seit Herstellungsbeginn voraus." };
  if (a.ownerOccupied === "no") return { scenario: null, reason: "Kein selbstgenutztes Wohneigentum angegeben; §35c EStG gilt nur für Selbstnutzer." };

  const assumptions = ["Gebäude älter als 10 Jahre (ab Herstellungsbeginn)", "Fachunternehmer-Bescheinigung (amtliches Muster), Rechnung, unbare Zahlung", "ausreichende Einkommensteuer, Selbstnutzung in allen drei Jahren", "keine öffentliche Förderung und kein §35a/§10f für dieselbe Maßnahme", "Beginn ab 2027 (früher: Steuerberater); Altfenster über Uw 1,0 (sonst kein §35c)", `Höchstbetrag ${fmtEur(TAX35C.maxBase * TAX35C.rate)} € je Objekt nicht ausgeschöpft`, "Innenrollos samt Montage nicht eingerechnet; Außenrollläden nur als bestätigte Umfeldmaßnahme"];
  const missingAnswers: string[] = [];
  if (a.buildingAge === "unknown" || a.buildingAge === "") { assumptions.push("Gebäude älter als 10 Jahre (Angabe fehlt)"); missingAnswers.push("buildingAge"); }
  if (a.ownerOccupied === "unknown" || a.ownerOccupied === "") { assumptions.push("selbstgenutztes Wohneigentum (Angabe fehlt)"); missingAnswers.push("ownerOccupied"); }

  const base = Math.min(eligibleGross, TAX35C.maxBase);
  // Gesamt = 15 % der Basis (max. 30.000 €); Jahresbeträge einzeln gerundet, Summe kann um 1 € abweichen.
  const totalMax = Math.min(Math.round(base * TAX35C.rate), TAX35C.maxBase * TAX35C.rate);
  const [y1, y2, y3] = TAX35C.years.map((r, i) => Math.min(Math.round(base * r), TAX35C.yearCaps[i]));
  return {
    scenario: {
      kind: "tax35c", status: "potentially_eligible", eligibleCostsGross: eligibleGross,
      base, capApplied: eligibleGross > TAX35C.maxBase, totalMax, year1: y1, year2: y2, year3: y3,
      assumptions, missingAnswers, meta: RULES.tax35c,
    },
    reason: null,
  };
}

export function evaluateFunding(details: PositionDetail[], a: FundingAnswers, asOf = new Date().toISOString().slice(0, 10)): FundingEvaluation {
  const { net, gross, thermoPositions } = eligibleCosts(details);
  const beg = evaluateBeg(gross, a);
  const tax = evaluateTax35c(gross, a);
  // Ein veralteter Build darf nicht dauerhaft ungeprüfte Förderbeträge ausgeben.
  // Preise bleiben nutzbar, die Beratung ersetzt nur das überfällige Szenario.
  for (const [result, meta] of [[beg, RULES.beg], [tax, RULES.tax35c]] as const) {
    if (asOf < meta.effectiveFrom || asOf > meta.validThrough) {
      result.scenario = null;
      result.reason = asOf < meta.effectiveFrom && meta === RULES.tax35c
        ? "§35c EStG wird für Maßnahmen mit Beginn ab 01.01.2027 neu geregelt (Jahressteuergesetz 2026). Für früher begonnene Maßnahmen, auch bei Abschluss ab 2027, bitte mit Ihrem Steuerberater klären, welche Fassung gilt. Der Rechner weist dafür keinen Betrag aus."
        : "Der Förderregelstand muss erneut geprüft werden. Bitte aktuelle Förderung persönlich klären; derzeit wird kein Betrag ausgewiesen.";
    }
  }
  return {
    eligibleCostsNet: net, eligibleCostsGross: gross, ineligibleThermoPositions: thermoPositions,
    beg: beg.scenario, begReason: beg.reason, tax35c: tax.scenario, tax35cReason: tax.reason,
    notCombinable: true,
  };
}
