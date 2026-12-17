/**
 * WebMCP-Smoke-Test des VELUX-Preisrechners im echten Chrome (≥ 150).
 *
 * CI nutzt einen ausdrücklich gekennzeichneten Shim. Der native Test ist für
 * den manuellen Lauf gegen eine Netlify-Preview oder `vite preview`, bei der
 * VITE_WEBMCP_ENABLED=true und VITE_WEBMCP_ORIGINS die Test-URL enthalten.
 *
 * Voraussetzungen: `npm ci` (Playwright exakt gepinnt), geeignetes Chrome
 * mit aktiviertem chrome://flags/#enable-webmcp-testing – oder ein Origin-Trial-
 * Token für die Test-Origin. Der Flag-Name kann per WEBMCP_CHROME_FLAG gesetzt
 * werden (Standard: --enable-features=WebMCP; beim ersten Lauf verifizieren).
 *
 * Aufruf:
 *   node scripts/webmcp-smoke.mjs https://deploy-preview-123--leafy-sprite-bbbfd6.netlify.app
 *   SHIM=1 node scripts/webmcp-smoke.mjs http://localhost:4174   # Adapter-Test mit Shim (kein Browser-Nachweis)
 *
 * Prüft: Tools nur auf der Rechner-Route, Abmeldung bei Routenwechsel, keine
 * Duplikate, Promise-Verhalten von registerTool, calculate-Roundtrip (Goldwert)
 * mit calculatorUrl, Fehlerpfad, Bestätigungsanweisung bei confirmation_required,
 * CONFIRMATION_REQUIRED ohne Nutzerbestätigung (W1, Befund Fall 4), Apply mit
 * bestätigtem UI-Commit, DRAFT_EXISTS, dass kein Tool Netzwerkverkehr auslöst, und
 * dass eine Anfrage nach der KI-Übernahme die Herkunft „per KI übernommen“ trägt (P1).
 * Der Absendeversuch wird im Browser abgebrochen; es verlässt kein Formular den Test.
 */
import { chromium } from "playwright";
import { readFileSync } from "node:fs";

const base = process.argv[2];
if (!base) { console.error("Basis-URL fehlt."); process.exit(2); }
const useShim = process.env.SHIM === "1";
// Chrome 152 (nativ geprüft 06.09.2026): JSON-Text. Neuer Draft: Objekt.
// Keine automatische Wiederholung eines schreibenden Tool-Aufrufs!
const inputFormat = process.env.WEBMCP_INPUT_FORMAT ?? "json-string";
if (!["json-string", "object"].includes(inputFormat)) throw new Error("WEBMCP_INPUT_FORMAT: json-string oder object");
const flag = process.env.WEBMCP_CHROME_FLAG ?? "--enable-features=WebMCP";

// Minimaler Shim: reproduziert nur die Adapter-Sicht (registerTool: Promise, Abort = abmelden).
const SHIM = `(() => {
  const tools = new Map();
  const mc = new EventTarget();
  mc.registerTool = (tool, opts = {}) => new Promise((resolve, reject) => {
    if (opts.signal?.aborted) return reject(new DOMException("aborted", "AbortError"));
    if (tools.has(tool.name)) return reject(new DOMException("duplicate tool " + tool.name, "InvalidStateError"));
    tools.set(tool.name, tool);
    opts.signal?.addEventListener("abort", () => { tools.delete(tool.name); mc.dispatchEvent(new Event("toolchange")); }, { once: true });
    mc.dispatchEvent(new Event("toolchange"));
    resolve();
  });
  mc.getTools = async () => [...tools.values()].map(t => ({ name: t.name, description: t.description, inputSchema: t.inputSchema, annotations: t.annotations, origin: location.origin, window }));
  mc.executeTool = async (registered, input, options = {}) => {
    if (!registered || typeof registered !== "object" || registered.origin !== location.origin) throw new TypeError("RegisteredTool required");
    const t = tools.get(registered.name); if (!t) throw new Error("no tool");
    const signal = options.signal ?? new AbortController().signal;
    if (signal.aborted) throw new DOMException("aborted", "AbortError");
    return t.execute(typeof input === "string" ? JSON.parse(input) : input, { signal });
  };
  Object.defineProperty(document, "modelContext", { value: mc, configurable: true });
  window.__webmcpShim = true;
})();`;

/**
 * Prüf-Stichtag wie scripts/velux-reference-date.ts (Förder-Wiedervorlage 12/2026, F5 a), hier aus
 * funding.ts gelesen, weil das Skript kein TypeScript lädt. Liegt heute vor dem spätesten
 * effectiveFrom oder nach dem frühesten validThrough, läuft die Browser-Uhr auf diesem Grenztag.
 * Der §35c-Goldwert (Fall 1 GGU MK08 ENERGIE, Basis 2.104 €) folgt dem Satz aus TAX35C.
 */
function fundingReference() {
  const src = readFileSync("client/src/lib/velux/funding.ts", "utf8");
  const rules = src.slice(src.indexOf("export const RULES"), src.indexOf("export const BEG"));
  const from = [...rules.matchAll(/effectiveFrom: "(\d{4}-\d{2}-\d{2})"/g)].map(m => m[1]).sort().at(-1);
  const through = [...rules.matchAll(/validThrough: "(\d{4}-\d{2}-\d{2})"/g)].map(m => m[1]).sort()[0];
  const rate = Number(/rate: ([\d.]+)/.exec(src.slice(src.indexOf("export const TAX35C")))?.[1]);
  if (!from || !through || !(rate > 0) || from > through) throw new Error("Förder-Stichtag aus funding.ts nicht bestimmbar");
  const today = new Date().toISOString().slice(0, 10);
  const day = today < from ? from : today > through ? through : today;
  if (day !== today) console.log(`::notice title=Prüf-Stichtag::Browser-Uhr auf ${day} statt ${today} (Förder-Regelwerke gelten ${from} bis ${through}).`);
  return { day, pinned: day !== today, tax35cGolden: Math.round(2104 * rate) };
}
const FUNDING_REF = fundingReference();
/** Stellt nur Date() ohne Argument und Date.now() auf den Stichtag (12:00 UTC); Timer laufen normal. */
async function pinFundingClock(context) {
  if (!FUNDING_REF.pinned) return;
  await context.addInitScript(fixed => {
    const RealDate = Date;
    class PinnedDate extends RealDate {
      constructor(...args) { if (args.length === 0) super(fixed); else super(...args); }
      static now() { return fixed; }
    }
    globalThis.Date = PinnedDate;
  }, Date.parse(`${FUNDING_REF.day}T12:00:00Z`));
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  channel: process.env.CHROME_PATH ? undefined : (process.env.CHROME_CHANNEL || (useShim ? undefined : "chrome")),
  args: useShim || flag === 'none' ? [] : [flag],
});
const ctx = await browser.newContext({ viewport: { width: 1200, height: 2000 } });
await pinFundingClock(ctx);
// Nicht-GET wird immer abgebrochen; der Body bleibt für die Herkunftsprüfung (P1) lesbar.
let lastSubmitBody = null;
await ctx.route('**/*', route => {
  if (route.request().method() === 'GET') return route.continue();
  lastSubmitBody = route.request().postDataBuffer()?.toString('utf8') ?? '';
  return route.abort();
});
if (useShim) await ctx.addInitScript(SHIM);
const page = await ctx.newPage();
console.log(`Browser ${await browser.version()}, ${useShim ? "SHIM (kein nativer Nachweis)" : "NATIV"}, Eingabeformat ${inputFormat}`);
const errors = []; page.on("pageerror", (e) => errors.push(String(e)));
const requests = []; page.on("request", (r) => requests.push(r.url()));
let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? "✓" : "✗"} ${msg}`); if (!ok) failures++; };
const listTools = () => page.evaluate(async () => {
  const mc = document.modelContext;
  if (!mc) return null;
  if (typeof mc.getTools !== "function") return "no-getTools";
  return (await mc.getTools()).map((t) => t.name).sort();
});
const call = (name, input) => page.evaluate(async ({ name, input, inputFormat }) => {
  const mc = document.modelContext;
  if (typeof mc?.executeTool !== "function") throw new Error("executeTool fehlt: kein vollständiger Browser-Nachweis");
  const registered = (await mc.getTools()).find(t => t.name === name);
  if (!registered) throw new Error("Tool not registered: " + name);
  const result = await mc.executeTool(registered, inputFormat === "json-string" ? JSON.stringify(input) : input);
  // Chrome-Versionen können das Resultat bereits als JSON-Text liefern.
  return typeof result === "string" ? JSON.parse(result) : result;
}, { name, input, inputFormat });

await page.goto(`${base}/`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(800);
const home = await listTools();
check(home === null || home === "no-getTools" || home.length === 0, `Startseite: keine Tools registriert (${JSON.stringify(home)})`);

await page.goto(`${base}/velux-preisrechner-bochum`, { waitUntil: "domcontentloaded" });
await page.waitForSelector("#preisrechner");
await page.waitForTimeout(1500);
const onCalc = await listTools();
if (process.env.EXPECTED_WEBMCP === 'off') {
  check(onCalc === null || (Array.isArray(onCalc) && onCalc.length === 0), 'Deaktivierter Build/Origin: keine Registrierung');
  check(await page.locator('meta[data-rex-webmcp]').count() === 0, 'Deaktivierter Build/Origin: kein Origin-Trial-Meta-Tag');
  check(errors.length === 0, 'Deaktivierter Build: keine JS-Fehler');
  await browser.close();
  process.exit(failures ? 1 : 0);
}
const expected = ["rex_velux_apply_configuration_v1", "rex_velux_calculate_estimate_v1", "rex_velux_get_options_v1", "rex_velux_resolve_existing_window_v1"];
check(Array.isArray(onCalc) && JSON.stringify(onCalc) === JSON.stringify(expected), `Rechner-Seite: genau die vier Tools registriert (${JSON.stringify(onCalc)})`);
if (onCalc === null) { console.error("document.modelContext fehlt – Flag/Token/Chrome-Version prüfen."); await browser.close(); process.exit(1); }

const before = requests.length;
const est = await call("rex_velux_calculate_estimate_v1", { positions: [{ model: "GGU", size: "MK08", glazing: "ENERGIE", quantity: 1 }], funding: { buildingAge: "over_10", energyRenovation: "yes", ownerOccupied: "yes", hasIsfp: "no" } });
if (est?.skipped) console.log("… " + est.skipped);
else {
  check(est?.ok === true && est.totals?.grossFrom === 2104 && est.funding?.begGrant?.amountMax === 316 && est.funding?.taxBonus35c?.totalMax === FUNDING_REF.tax35cGolden, `calculate: Goldwert 2.104 € brutto / BEG 316 € / §35c ${FUNDING_REF.tax35cGolden} € (${JSON.stringify(est?.totals)})`);
  console.log(`… calculate: Antwortgröße ${JSON.stringify(est).length} Zeichen`);
  check(est?.calculatorUrl === "https://www.rex-bedachung.de/velux-preisrechner-bochum#rechner=1&p=GGU.MK08.ENERGIE.1&f=over_10.yes.yes.no", `calculate: calculatorUrl für den vorbefüllten Rechner (${est?.calculatorUrl})`);
  const bad = await call("rex_velux_calculate_estimate_v1", { positions: [{ model: "GPU", size: "CK02", glazing: "ENERGIE", quantity: 1 }], funding: { buildingAge: "unknown", energyRenovation: "unknown", ownerOccupied: "unknown", hasIsfp: "unknown" } });
  check(bad?.ok === false && bad.error?.code === "INVALID_SIZE_FOR_MODEL" && Array.isArray(bad.error.allowedSizes), "calculate: ungültige Kombination liefert INVALID_SIZE_FOR_MODEL mit allowedSizes");
  const resolved = await call("rex_velux_resolve_existing_window_v1", { windowType: "GGL", sizeCode: "M08", source: "agent_image_recognition" });
  check(resolved?.status === "confirmation_required" && resolved.existingWindow?.sizeCode === "MK08", "resolve: M08 aus Bild → confirmation_required mit MK08");
  check(resolved?.userConfirmationRequired === true && /Frage den Nutzer/.test(resolved?.agentInstruction ?? "") && /existingWindowConfirmed=true/.test(resolved?.agentInstruction ?? ""), "resolve: confirmation_required trägt eine ausdrückliche Anweisung an die KI");
  const stillNoNetwork = requests.slice(before).filter((u) => !/\.(js|css|woff2?|png|webp|svg|ico)(\?|$)/.test(u));
  check(stillNoNetwork.length === 0, `Tools lösen keinen Netzwerkverkehr aus (${stillNoNetwork.length} Requests)`);
  const mk08 = { positions: [{ model: "GGU", size: "MK08", glazing: "ENERGIE", quantity: 1 }], funding: { buildingAge: "over_10", energyRenovation: "yes", ownerOccupied: "yes", hasIsfp: "no" } };
  const unconfirmed = await call("rex_velux_apply_configuration_v1", mk08);
  check(unconfirmed?.ok === false && unconfirmed.error?.code === "CONFIRMATION_REQUIRED", "apply: unbestätigte Typenschild-Zuordnung → CONFIRMATION_REQUIRED");
  check(!/Kostenschätzung brutto/.test(await page.locator("#preisrechner").innerText()), "apply: ohne Bestätigung bleibt der Rechner unverändert");
  const applied = await call("rex_velux_apply_configuration_v1", { ...mk08, existingWindowConfirmed: true });
  check(applied?.ok === true && applied.uiApplied === true, "apply: nach Nutzerbestätigung übernommen (bestätigter Commit)");
  const shown = await page.locator("#preisrechner").innerText();
  check(/Kostenschätzung brutto \(inkl\. MwSt\.\)\s+ab 2\.104 €/.test(shown.replace(/\s+/g, " ")), "apply: Schritt 3 zeigt 2.104 € brutto");
  const draft = await call("rex_velux_apply_configuration_v1", { positions: [{ model: "GGL", size: "MK08", glazing: "ENERGIE", quantity: 1 }], funding: { buildingAge: "over_10", energyRenovation: "yes", ownerOccupied: "yes", hasIsfp: "no" } });
  check(draft?.ok === false && draft.error?.code === "DRAFT_EXISTS", "apply: zweiter Aufruf ohne replaceExisting → DRAFT_EXISTS");
  const postAppliedNetwork = requests.slice(before).filter((u) => !/\.(js|css|woff2?|png|webp|svg|ico)(\?|$)/.test(u));
  check(postAppliedNetwork.length === 0, "apply: weiterhin kein Netzwerkverkehr (kein Formular-Submit)");
  const calcEl = page.locator("#preisrechner");
  await calcEl.getByPlaceholder("Vor- und Nachname").fill("Testfall KI");
  await calcEl.getByPlaceholder("ihre@email.de").fill("local-test@example.invalid");
  await calcEl.getByRole("button", { name: /Anfrage senden/ }).click();
  await page.waitForFunction(() => document.body.innerText.includes("Senden fehlgeschlagen"));
  check(/Konfiguration: per KI übernommen, unverändert/.test(lastSubmitBody ?? ""), "Anfrage nach KI-Übernahme: Herkunft „per KI übernommen, unverändert“ (abgebrochen, nichts versendet)");
}

await page.getByRole("link", { name: /Startseite|Rex Bedachung/i }).first().click().catch(() => page.goto(`${base}/`));
await page.waitForTimeout(800);
const after = await listTools();
check(after === null || after === "no-getTools" || after.length === 0, `Nach Routenwechsel: Tools abgemeldet (${JSON.stringify(after)})`);
await page.goto(`${base}/velux-preisrechner-bochum`, { waitUntil: "domcontentloaded" });
await page.waitForSelector("#preisrechner"); await page.waitForTimeout(1500);
const again = await listTools();
check(Array.isArray(again) && again.length === 4, `Erneuter Besuch: vier Tools, keine Duplikate (${JSON.stringify(again)})`);
check(errors.length === 0, `Keine JS-Fehler (${errors.join(" | ")})`);
await page.evaluate(() => localStorage.setItem('rex.webmcp', 'off'));
await page.reload();
await page.waitForSelector('#preisrechner'); await page.waitForTimeout(1600);
const locallyOff = await listTools();
check(locallyOff === null || (Array.isArray(locallyOff) && locallyOff.length === 0), 'Lokaler Ausschalter nach Reload: keine Tools');
check(await page.locator('meta[data-rex-webmcp]').count() === 0, 'Lokaler Ausschalter: kein Token-Meta-Tag');
await browser.close();
console.log(failures ? `\n${failures} Prüfung(en) fehlgeschlagen` : "\nAlle Prüfungen bestanden.");
process.exit(failures ? 1 : 0);
