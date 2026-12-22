import { type ReactNode, useEffect, useRef } from "react";
import { ArrowDown, Pause, Play, RotateCcw } from "lucide-react";
import { Link } from "wouter";
import "../dachreise/dachreise.css";
import "./fensterreise.css";

// Reihenfolge von oben nach unten, passend zu den Punkten in player.ts.
const layers: { name: string; kind: string; href?: string; key?: boolean }[] = [
  {
    name: "VELUX Dachfenster",
    kind: "mit Eindeckrahmen",
    href: "/velux-preisrechner-bochum",
  },
  { name: "Dachsteine", kind: "Eindeckung", href: "/steildach-bochum" },
  { name: "Lattung", kind: "Trag- und Konterlatten" },
  { name: "VELUX BGX", kind: "Dämm- und Montagerahmen", key: true },
  {
    name: "Aufsparrendämmung",
    kind: "hartes Unterdach",
    href: "/aufsparrendaemmung-bochum",
  },
  { name: "Dampfbremse", kind: "luftdichte Ebene" },
  { name: "Sparren", kind: "mit Wechsel", href: "/dachsanierung-bochum" },
];

export default function Fensterreise({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    // Ohne Player bleibt der Header mit allen Kontaktlinks unverändert nutzbar.
    import("./player")
      .then(({ mount }) => {
        if (!disposed) cleanup = mount(root);
      })
      .catch(() => {
        if (!disposed) root.classList.add("rd-failed");
      });
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return (
    <div ref={ref} className="rd-reise fr-reise">
      <div className="rd-sticky">
        <div className="rd-hero">
          <div className="fr-foto">{children}</div>
          <div className="rd-film">
            <canvas
              className="rd-image"
              role="img"
              aria-label="Einbau eines Dachfensters in Schichten: Auf den Sparren liegen Dampfbremse und Aufsparrendämmung, darauf der VELUX BGX Dämm- und Montagerahmen zwischen den Latten, darüber Dachsteine und das Dachfenster mit Eindeckrahmen."
            />
            <div className="rd-shade" />
            <p className="rd-ki">KI-gestützte 3D-Visualisierung</p>
            <div className="rd-caption" aria-hidden="true">
              <div className="rd-kicker">
                <span className="rd-knum" /> <span className="rd-word" />
              </div>
              <span className="rd-title" />
            </div>
            <div
              className="fr-map"
              {...{ inert: "" }}
              role="group"
              aria-label="Die Schichten beim Dachfenster-Einbau"
            >
              <svg width="100%" height="100%" aria-hidden="true">
                {layers.map(({ name, key }, i) => (
                  <g key={name} className={key ? "fr-key" : undefined}>
                    <path className="fr-under" />
                    <path />
                    <circle />
                    <text>{i + 1}</text>
                  </g>
                ))}
              </svg>
              <ol>
                {layers.map(({ name, kind, href, key }, i) => {
                  const text = (
                    <>
                      <span aria-hidden="true">{i + 1}</span>
                      <b>
                        {name}
                        <small>{kind}</small>
                      </b>
                    </>
                  );
                  return (
                    <li key={name} className={key ? "fr-key" : undefined}>
                      {href ? <Link href={href}>{text}</Link> : <div>{text}</div>}
                    </li>
                  );
                })}
              </ol>
              <p className="fr-note">
                <b>BGX:</b> verbindet Fenster und Unterdach ohne Wärmebrücke,
                regensicher und winddicht.
              </p>
            </div>
          </div>
          <div className="rd-actions">
            <button type="button" className="rd-control">
              <span className="rd-icon">
                <Play className="rd-play" size={14} fill="currentColor" />
                <Pause className="rd-pause" size={15} fill="currentColor" />
                <RotateCcw className="rd-replay" size={16} />
              </span>
              <span className="rd-action-name">Einbau ansehen</span>
            </button>
            <button className="rd-skip" type="button" aria-label="Überspringen">
              <span>Überspringen</span>
              <ArrowDown size={15} />
            </button>
          </div>
          <div className="rd-progress" aria-hidden="true">
            <div />
          </div>
        </div>
      </div>
    </div>
  );
}
