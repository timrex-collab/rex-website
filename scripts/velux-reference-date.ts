/**
 * Stichtag für die Goldwert-Prüfungen der Förderlogik (Förder-Wiedervorlage 12/2026, F5 a).
 *
 * `evaluateFunding` unterdrückt Beträge, sobald `RULES.*.validThrough` überschritten ist. Das ist im
 * Betrieb gewollt, würde aber die Goldwerte in `estimate:check` und `mcp-check` ab dem Folgetag rot
 * machen. Deshalb rechnen die Prüfskripte nach Ablauf am letzten gültigen Tag (frühestes
 * `validThrough`). Der Ablauf selbst wird in `estimate:check` getrennt geprüft und gemeldet.
 * Umgekehrt rechnen sie vor dem Gültigkeitsbeginn eines Regelwerks (spätestes `effectiveFrom`,
 * z. B. §35c n. F. ab 01.01.2027) an dessen erstem Tag, damit die neuen Goldwerte schon vorher
 * prüfbar sind.
 * Nur für Prüfskripte, nie im Client importieren.
 */
import { RULES } from "../client/src/lib/velux/funding";

export interface ReferenceDate {
  /** Tatsächliches Datum (UTC, YYYY-MM-DD) für Fristwarnungen. */
  realToday: string;
  /** Datum, mit dem die Goldwerte gerechnet werden. */
  referenceDay: string;
  /** true, wenn die Uhr für die Prüfung auf referenceDay gestellt wurde. */
  pinned: boolean;
}

export function pinFundingReferenceDate(): ReferenceDate {
  const realToday = new Date().toISOString().slice(0, 10);
  const earliest = [RULES.beg.validThrough, RULES.tax35c.validThrough].sort()[0];
  const latestStart = [RULES.beg.effectiveFrom, RULES.tax35c.effectiveFrom].sort().reverse()[0];
  if (latestStart > earliest) throw new Error(`Kein Tag, an dem alle Förder-Regelwerke gelten (${latestStart} > ${earliest})`);
  if (realToday >= latestStart && realToday <= earliest) return { realToday, referenceDay: realToday, pinned: false };
  const day = realToday < latestStart ? latestStart : earliest;

  const RealDate = Date;
  const fixed = new RealDate(`${day}T12:00:00Z`).getTime();
  class PinnedDate extends RealDate {
    constructor(...args: unknown[]) {
      if (args.length === 0) super(fixed);
      else super(...(args as [string | number | Date]));
    }
    static now() { return fixed; }
  }
  globalThis.Date = PinnedDate as DateConstructor;
  console.log(day === earliest
    ? `::warning title=Prüf-Stichtag::Goldwerte werden am ${day} (letzter gültiger Tag) statt am ${realToday} gerechnet, weil eine Förder-Prüffrist abgelaufen ist.`
    : `::notice title=Prüf-Stichtag::Goldwerte werden am ${day} (Gültigkeitsbeginn) statt am ${realToday} gerechnet, weil ein Förder-Regelwerk erst ab dann gilt.`);
  return { realToday, referenceDay: day, pinned: true };
}
