import { type ReactNode, useEffect, useRef } from "react";
import { ArrowDown, Pause, Play, RotateCcw } from "lucide-react";
import { Link } from "wouter";
import "../dachreise/dachreise.css";
// Inline statt eigener CSS-Datei: Der Prerender lädt keine Stylesheets, und Vite bricht
// den Lazy-Import der Seite ab, sobald eine davon fehlt. Google sähe die Fehlerseite.
import styles from "./fensterreise.css?inline";

// Reihenfolge und Nummern passen zu den Punkten in player.ts.
const layers: { name: string; kind: string; href?: string }[] = [
  {
    name: "Eindeckung",
    kind: "Frankfurter Pfanne, Granit",
    href: "/steildach-bochum",
  },
  {
    name: "Flügel",
    kind: "mit Verglasung",
    href: "/velux-preisrechner-bochum",
  },
  { name: "Rahmen", kind: "Blendrahmen" },
  { name: "Eindeckrahmen", kind: "für profilierte Dachsteine" },
  { name: "BDX 2000", kind: "Dämm- und Anschluss-Set" },
  { name: "BGX", kind: "Dämm- und Montagerahmen" },
  { name: "Dachlattung", kind: "Trag- und Konterlatten" },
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
      <style>{styles}</style>
      <div className="rd-sticky">
        <div className="rd-hero">
          <div className="fr-foto">{children}</div>
          <div className="rd-film">
            <canvas
              className="rd-image"
              role="img"
              aria-label="Ein offenes VELUX Dachfenster schließt sich. Danach heben sich die Bauteile nacheinander ab: Flügel, Rahmen, Eindeckrahmen, BDX 2000 und BGX, darunter die Dachlattung mit der Eindeckung aus Frankfurter Pfannen."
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
                {layers.map(({ name }, i) => (
                  <g key={name}>
                    <path className="fr-under" />
                    <path />
                    <circle />
                    <text>{i + 1}</text>
                  </g>
                ))}
              </svg>
              <ol>
                {layers.map(({ name, kind, href }, i) => {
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
                    <li key={name}>
                      {href ? (
                        <Link href={href}>{text}</Link>
                      ) : (
                        <div>{text}</div>
                      )}
                    </li>
                  );
                })}
              </ol>
              <p className="fr-note">
                <b>BGX mit BDX 2000:</b> dämmt rundum und schließt das Fenster
                regensicher und winddicht ans Unterdach an.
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
