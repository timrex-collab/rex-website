import { Children, type ReactNode, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  ArrowDown,
  ArrowRight,
  ZoomIn,
  ZoomOut,
  X,
} from "lucide-react";
import { Link } from "wouter";
import "./dachreise.css";
const lines = [
  ["Photovoltaik", "/dach-photovoltaik-bochum"],
  ["Dachziegel", "/steildach-bochum"],
  ["Lattung", "/steildach-bochum"],
  ["BauderPIR PLUS", "/aufsparrendaemmung-bochum", "Aufsparrendämmung"],
  ["BauderVAP DB", "/aufsparrendaemmung-bochum", "Dampfbremse"],
  ["Sparren", "/dachsanierung-bochum"],
];
export default function Dachreise({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    // Leave the original hero and its contact links usable if the player is unavailable.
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
  const [hero, stats] = Children.toArray(children);
  return (
    <section
      ref={ref}
      className="rd-reise"
      aria-label="Rex Bedachung und interaktiver Dachaufbau"
    >
      <div className="rd-sticky">
        <div className="rd-hero">
          <div className="rd-foto">{hero}</div>
          <div className="rd-film">
            <canvas
              className="rd-image"
              role="img"
              aria-label="Auf den Sparren liegt die orange Dampfbremse BauderVAP DB, darüber die Aufsparrendämmung BauderPIR PLUS mit integrierter Unterdeckung, Lattung, Ziegel und Photovoltaik."
            ></canvas>

            <div className="rd-shade" />
            <p className="rd-ki">KI-gestützte 3D-Visualisierung</p>
            <div className="rd-caption" aria-hidden="true">
              <div className="rd-kicker">
                <span className="rd-knum" /> <span className="rd-word" />
              </div>
              <span className="rd-title" />
            </div>
            <div
              className="rd-map"
              {...{ inert: "" }}
              role="group"
              aria-label="Die Schichten eines Steildachs"
            >
              <div className="rd-mobile-title">
                <span>Steildach</span>Ihr Dach im Detail
              </div>
              <svg width="100%" height="100%" aria-hidden="true">
                {lines.map(([s]) => (
                  <g key={s}>
                    <path className="rd-under" />
                    <path />
                    <circle r="6.8" />
                    <circle r="3.3" />
                  </g>
                ))}
              </svg>
              {lines.map(([s, href, kind], i) =>
                kind ? (
                  <button
                    className="rd-label rd-system"
                    key={s}
                    type="button"
                    aria-haspopup="dialog"
                    aria-label={s + " – " + kind + " im Detail"}
                  >
                    <span>0{i + 1}</span>
                    <b>
                      {s}
                      <small>{kind}</small>
                    </b>
                  </button>
                ) : (
                  <Link
                    className="rd-label"
                    key={s}
                    href={href}
                    aria-label={s + " – zur Leistung"}
                  >
                    <span>0{i + 1}</span>
                    {s}
                  </Link>
                ),
              )}
              <button
                type="button"
                className="rd-closeup"
                aria-haspopup="dialog"
              >
                <ZoomIn size={17} />
                Bauder im Detail
              </button>
            </div>
          </div>
          <div className="rd-veil" aria-hidden="true" />
          <div className="rd-outro" {...{ inert: "" }}>
            <div className="rd-kicker">Rex Bedachungs GmbH</div>
            <h2>Ihr Dach in Meisterhand.</h2>
            <Link href="/dachsanierung-bochum" className="rd-link">
              Zur Dachsanierung <ArrowRight size={17} />
            </Link>
          </div>
          <div className="rd-actions">
            <button type="button" className="rd-control">
              <span className="rd-icon">
                <Play className="rd-play" size={14} fill="currentColor" />
                <Pause className="rd-pause" size={15} fill="currentColor" />
                <RotateCcw className="rd-replay" size={16} />
              </span>
              <span className="rd-action-name">Dachaufbau ansehen</span>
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
        <div className="rd-stats">{stats}</div>
      </div>
      <dialog className="rd-dialog" aria-labelledby="rd-detail-title">
        <div className="rd-frame">
          <button
            className="rd-close"
            type="button"
            aria-label="Detailansicht schließen"
          >
            <X size={21} />
          </button>
          <button
            className="rd-lupe"
            type="button"
            aria-label="Bauder-Nahaufnahme vergrößern"
            aria-pressed="false"
          >
            <img
              draggable="false"
              alt="Detailansicht der hellen BauderPIR PLUS Platten mit Profilkante über der orangen BauderVAP DB auf Holzsparren"
              className="rd-macro"
            />
            <span className="rd-lens-btn" aria-hidden="true">
              <ZoomIn size={17} className="rd-zi" />
              <ZoomOut size={17} className="rd-zo" />
              <span>Vergrößern</span>
            </span>
          </button>
          <div className="rd-detail">
            <div className="rd-kicker">KI-gestützte 3D-Visualisierung · Steildach</div>
            <h2 id="rd-detail-title">Aufsparrendämmung</h2>
            <div className="rd-key rd-pir">
              <h3>BauderPIR PLUS</h3>
              <p>
                Die Unterdeckung ist fest mit dem Dämmkern verbunden. Nut und
                Feder greifen an den Plattenstößen ineinander.
              </p>
            </div>
            <div className="rd-key rd-vap">
              <h3>BauderVAP DB</h3>
              <p>
                Die orange Dampfbremse liegt direkt auf den Sparren. Sie bildet
                die luftdichte Schicht unter der Dämmung.
              </p>
            </div>
            <Link href="/aufsparrendaemmung-bochum" className="rd-link">
              Zur Aufsparrendämmung <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </dialog>
    </section>
  );
}
