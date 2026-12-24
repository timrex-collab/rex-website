import {
  Sequence,
  clamp,
  fade,
  format,
  lerp,
  type Media,
  type Shot,
} from "../dachreise/player";

type Points = Record<"quer" | "hoch", [number, number][]>;
/** Ein Film im Header. Fenster- und Rollladenseite teilen sich diesen Player. */
export type Film = {
  /** Scrollanteil -> Filmbild. Gleiche Bildwerte hintereinander sind Lesepausen. */
  keys: [number, number][];
  /** Dasselbe für den Abspielknopf: Scrollanteil -> Millisekunden. */
  times: [number, number][];
  cues: [number, number, number, number, string, string][];
  /** Hinweispunkte im beschrifteten Bild, Reihenfolge wie in der Liste. */
  points: Points;
  media: Media;
  portrait: Media;
  /** Beschriftung: ab welchem Bild und zwischen welchen Scrollanteilen. */
  labels: { frame: number; show: [number, number, number, number] };
  action: string;
  /** Scrollweg im Verhältnis zum Dachfenster-Film. */
  length?: number;
  /** Das Bild füllt den Header bis zum Schluss, statt vor dem Himmel zu stehen. */
  cover?: { x: number; y: number; portraitX: number };
  /** Zusätzliches scharfes Standbild für eine Lesepause vor dem letzten Bild. */
  rest?: { frame: number; name: string };
  /** Hinweise, deren Bauteil erst später zu sehen ist: Nummer -> Filmbilder. */
  late?: Record<number, [number, number]>;
};

// Der Film läuft vorwärts (Fenster zu, Aufbau hoch) und beim Weiterscrollen
// exakt rückwärts. Damit endet er immer im selben Bild wie der Header.
const last = 224;
/** Bild, in dem das Fenster ganz geschlossen ist. */
const closed = 84;
const keys: [number, number][] = [
  [0, 0],
  [0.06, 0],
  [0.24, closed],
  [0.29, closed],
  [0.54, last],
  [0.72, last],
  [0.86, closed],
  [0.88, closed],
  [0.965, 0],
  [1, 0],
];
const times: [number, number][] = [
  [0, 0],
  [0.06, 500],
  [0.24, 3300],
  [0.29, 4100],
  [0.54, 8300],
  [0.72, 14300],
  [0.86, 17300],
  [0.88, 17600],
  [1, 20600],
];
const cues: [number, number, number, number, string, string][] = [
  [0.09, 0.14, 0.24, 0.29, "Dachfenster", "Fenster zu."],
  [0.3, 0.35, 0.41, 0.46, "Einbau", "Was darunter steckt."],
];
/** Seitenverhältnis der beiden Filme: quer für Desktop, hoch für Handys. */
const wide = 16 / 9,
  tall = 4 / 5;
/** Anteil der Breite, der im letzten Bild sichtbar sein muss. */
const span = 0.82;
/** Unterkante des Aufbaus im letzten Bild als Anteil der Höhe: hoch, quer. */
const foot = [0.69, 1];
const points: Points = {
  quer: [
    [0.781, 0.435],
    [0.2998, 0.2216],
    [0.3024, 0.3529],
    [0.2461, 0.3973],
    [0.2797, 0.5079],
    [0.2667, 0.5805],
    [0.2497, 0.6826],
  ],
  hoch: [
    [0.825, 0.45],
    [0.2274, 0.1814],
    [0.2371, 0.2851],
    [0.2249, 0.3562],
    [0.2303, 0.4204],
    [0.2092, 0.4733],
    [0.2139, 0.5447],
  ],
};
/** Himmel des Films als Formel (je Farbe: 1, u, v, u*v, u*u, v*v). Füllt bei
 *  sehr breiten oder schmalen Fenstern den Rand, ohne Bildteile zu wiederholen. */
const sky = [
  [168.5, -8.5, 22.4, -55.1, 23.5, 117.4],
  [198.3, 2.8, 27.3, -29.7, 9.6, 38.4],
  [253.9, -6.9, 8.4, -5.7, 7.3, -2.8],
];

function map(table: [number, number][], v: number, from = 0) {
  const to = 1 - from;
  for (let i = 1; i < table.length; i++) {
    const a = table[i - 1],
      b = table[i];
    if (v <= b[from] || i === table.length - 1)
      return b[from] === a[from]
        ? b[to]
        : lerp(a[to], b[to], clamp((v - a[from]) / (b[from] - a[from])));
  }
  return table[0][to];
}
const fix = (n: number) => n.toFixed(4);

export function mount(root: HTMLElement, story: Film = dachfenster) {
  const get = <T extends Element = HTMLElement>(s: string) =>
    root.querySelector(s) as unknown as T;
  const sticky = get(".rd-sticky"),
    hero = get(".rd-hero"),
    photo = get(".fr-foto"),
    text = get(".fr-foto > section > .relative"),
    film = get(".rd-film"),
    canvas = get<HTMLCanvasElement>(".rd-image"),
    shade = get(".rd-shade"),
    label = get(".rd-ki"),
    copy = get(".rd-caption"),
    diagram = get(".fr-map"),
    control = get(".rd-control"),
    action = get(".rd-action-name"),
    skip = get(".rd-skip"),
    bar = get(".rd-progress > div");
  const backdrop = document.createElement("canvas");
  backdrop.width = backdrop.height = 40;
  const air = backdrop.getContext("2d")!;
  const items = Array.from(diagram.querySelectorAll<HTMLElement>("li"));
  const marks = Array.from(diagram.querySelectorAll<SVGGElement>("g"));
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx || !("ResizeObserver" in window)) {
    root.classList.add("rd-failed");
    return;
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let sequence: Sequence;
  let width = 0,
    startH = 0,
    endH = 0,
    navH = 64,
    start = 0,
    travel = 1,
    upright = false,
    listed = false;
  let progress = 0,
    target = 0,
    raf = 0,
    before = 0,
    clock = 0,
    stalled = 0;
  let playing = false,
    opted = false,
    live = false,
    warmed = false,
    disposed = false,
    restTimer = 0,
    cue = -1,
    shown = "",
    state = "",
    frame = -1,
    rest: HTMLImageElement | undefined,
    restKey = "";

  const idle = () => reduced.matches && !opted;
  const queue = () => {
    if (!disposed && !raf) raf = requestAnimationFrame(run);
  };
  const scrollAt = (p: number) =>
    window.scrollTo({ top: start + travel * p, behavior: "instant" });

  function warm() {
    if (warmed || disposed || document.hidden || idle()) return;
    warmed = true;
    sequence.preheat();
  }
  /** Scharfes Standbild für die Lesepause, erst kurz vorher laden. */
  function pause() {
    if (!story.rest || restKey === sequence.profile) return;
    const { base, streams } = upright ? story.portrait : story.media;
    const w = streams[sequence.profile].width;
    restKey = sequence.profile;
    const img = (rest = new Image());
    img.decoding = "async";
    img.onload = () => {
      shown = "";
      queue();
    };
    img.src = `${base}${story.rest.name}-${w >= 1400 ? (upright || w < 1900 ? 1680 : 2160) : 1200}.webp`;
  }
  function fit() {
    root.style.height = sticky.style.height = hero.style.height = "";
    startH = hero.offsetHeight;
    width = hero.clientWidth;
    navH = document.querySelector("nav")?.getBoundingClientRect().height || 64;
    const callBar = innerWidth < 768 ? 76 : 0;
    endH = Math.max(260, innerHeight - navH - callBar);
    // Der Hochformat-Film zeigt den mittleren Streifen des Header-Fotos und
    // reicht deshalb nur, solange der Header nicht breiter ist als dieser Streifen.
    upright = width / Math.min(startH, endH) <= (story.cover ? 0.92 : tall);
    // Schmale Fenster bekommen statt langer Linien eine Liste unter dem Bild.
    listed = width / endH < 1.1;
    root.classList.toggle("fr-upright", listed);
    // Ein Header, der höher ist als der Bildschirm, wird erst zu Ende gelesen.
    const hidden = Math.max(0, startH - endH);
    start = root.getBoundingClientRect().top + window.scrollY - navH + hidden;
    // Von ihm bleibt der untere Teil stehen; was oben steht, rückt dorthin nach.
    label.style.transform = diagram.style.transform = `translateY(${hidden}px)`;
    diagram.style.height = endH + "px";
    travel = (clamp(innerHeight / 1100) * 2100 + 2300) * (story.length ?? 1);
    if (idle()) {
      sticky.style.top = "";
      sticky.style.position = "relative";
    } else {
      sticky.style.position = "";
      root.style.height = startH + travel + "px";
      sticky.style.height = startH + "px";
    }
    const full = Math.max(startH, endH);
    const pixel = Math.min(
      devicePixelRatio || 1,
      Math.sqrt((callBar ? 3.2e6 : 8.3e6) / (width * full)),
    );
    canvas.width = Math.round(width * pixel);
    canvas.height = Math.round(full * pixel);
    // Feste Höhe: der Header schrumpft beim Start, das Bild darf es nicht.
    canvas.style.height = full + "px";
    const wish = format(width, endH, pixel);
    const key = upright
      ? wish === "mini"
        ? "hochmini"
        : "hoch"
      : wish === "uhd"
        ? "breit"
        : wish;
    if (!sequence || sequence.profile !== key) {
      sequence?.dispose();
      sequence = new Sequence(
        key,
        queue,
        upright ? story.portrait : story.media,
      );
      warmed = false;
    }
    shown = "";
    state = "";
    layout();
    sync();
  }
  function sync() {
    if (playing) return;
    target = idle() ? 0 : clamp((window.scrollY - start) / travel);
    queue();
  }

  /** Oberkante der Liste unter dem Bild, darunter liegen noch die Knöpfe. */
  const listTop = (H: number) => H - (H < 600 ? 194 : width < 600 ? 226 : 290);

  /** Bildlage: am Anfang deckungsgleich mit dem Header-Foto, offen ganz im Blick. */
  function place(H: number, open: number) {
    const cover = Math.max(width, H * wide);
    // Der Hochformat-Film ist der 864 von 1920 Pixel breite Mittelstreifen.
    const w0 = upright ? (cover * 864) / 1920 : cover,
      ratio = upright ? tall : wide;
    if (story.cover) {
      // Randlos, und das Bauteil bleibt auch bei Zuschnitt im sichtbaren Bereich.
      const w = upright ? Math.max(w0, width, H * tall) : cover,
        h = w / ratio;
      const at = (size: number, room: number, focus: number) =>
        lerp(
          (room - size) / 2,
          clamp((room / 2 - focus * size) / Math.min(-1e-6, room - size)) *
            (room - size),
          open,
        );
      return {
        x: at(
          w,
          width,
          upright ? story.cover.portraitX : listed ? 0.57 : story.cover.x,
        ),
        y: at(h, H, upright ? 0 : story.cover.y),
        w,
        h,
      };
    }
    const w1 = upright
      ? Math.min(H * tall, width / span, (listTop(H) / foot[0]) * tall)
      : listed
        ? Math.min(width / span, H * wide)
        : Math.min(width, H * wide);
    const w = lerp(w0, w1, open),
      h = w / ratio;
    // Übrige Höhe über der Liste teilt sich oben und unten auf (Tablet).
    const spare = listTop(H) - (w1 / ratio) * foot[+!upright];
    // Mit Linien links rückt der Aufbau etwas nach rechts, weg von den Texten.
    return {
      x: (width - w) / 2 + (listed ? 0 : 0.03 * w * open),
      y: lerp((H - h) / 2, listed ? Math.max(0, spare / 2) : (H - h) / 2, open),
      w,
      h,
    };
  }
  function layout() {
    const p = place(endH, 1);
    if (listed && story.cover)
      root.style.setProperty("--list", listTop(endH) + "px");
    else if (listed)
      root.style.setProperty(
        "--list",
        Math.min(listTop(endH), p.y + p.h * foot[+!upright]) + "px",
      );
    const gap = endH < 420 ? 26 : endH < 640 ? 36 : 50;
    let next = 0;
    story.points[upright ? "hoch" : "quer"].forEach(([u, v], i) => {
      const px = p.x + u * p.w,
        py = p.y + v * p.h;
      // Die Eindeckung steht rechts oben im Himmel, alle anderen links.
      const right = !story.cover && i === 0;
      const ly = right
        ? py - 0.14 * p.h
        : story.cover && i === 0
          ? py - 1.4 * gap
          : Math.max(py, next);
      if (!right) next = ly + gap;
      const { style } = items[i];
      style.top = listed ? "" : ly + "px";
      if (!listed) {
        const box = items[i];
        const from = right
          ? box.offsetLeft - 12
          : box.offsetLeft + box.offsetWidth + 12;
        const bend = right
          ? Math.min(from - 18, px + 0.06 * p.w)
          : Math.max(from, px - 30);
        const d = `M${from} ${ly}H${bend}L${px} ${py}`;
        marks[i]
          .querySelectorAll("path")
          .forEach((el) => el.setAttribute("d", d));
      }
      marks[i].querySelector("circle")!.setAttribute("cx", String(px));
      marks[i].querySelector("circle")!.setAttribute("cy", String(py));
      marks[i].querySelector("text")!.setAttribute("x", String(px));
      marks[i].querySelector("text")!.setAttribute("y", String(py));
    });
  }

  /** Himmel für die Fläche außerhalb des Films, gerechnet statt kopiert. */
  function fill(p: { x: number; y: number; w: number; h: number }, H: number) {
    const n = backdrop.width,
      data = air.createImageData(n, n);
    for (let j = 0, k = 0; j < n; j++)
      for (let i = 0; i < n; i++, k += 4) {
        let u = (((i + 0.5) / n) * width - p.x) / p.w;
        const v = 0.42 * Math.tanh((((j + 0.5) / n) * H - p.y) / p.h / 0.42);
        if (upright) u = 0.5 + (u - 0.5) * 0.45;
        const t = [1, u, v, u * v, u * u, v * v];
        for (let c = 0; c < 3; c++)
          data.data[k + c] = sky[c].reduce((sum, a, q) => sum + a * t[q], 0);
        data.data[k + 3] = 255;
      }
    air.putImageData(data, 0, 0);
    ctx!.drawImage(backdrop, 0, 0, width, H);
  }

  function paint(near: Shot, other: Shot | undefined, mix: number, H: number) {
    const id = other ? lerp(near.id, other.id, mix) : near.id;
    const p = place(
      H,
      story.cover ? fade(62, 130, id) : fade(last - 34, last - 6, id),
    );
    const c = ctx!;
    c.setTransform(canvas.width / width, 0, 0, canvas.width / width, 0, 0);
    // Der Film steht immer genau einmal im Bild. Erst wenn ringsum nur noch
    // Himmel zu sehen ist, darf er kleiner werden als die Fläche.
    if (p.x > 0 || p.y > 0 || p.y + p.h < H) fill(p, H);
    const draw = ({ image }: Shot, alpha: number) => {
      c.globalAlpha = alpha;
      c.drawImage(image, p.x, p.y, p.w, p.h);
    };
    draw(near, 1);
    if (other && mix > 0) draw(other, mix);
    c.globalAlpha = 1;
  }

  function controls(p: number) {
    const end = p > 0.985,
      mid = p > 0.004 && !end;
    const next = [playing, end, mid].join();
    if (next === state) return;
    state = next;
    root.classList.toggle("rd-ended", end && !playing);
    root.classList.toggle("rd-active", mid || playing);
    root.classList.toggle("rd-playing", playing);
    action.textContent = playing
      ? "Pause"
      : end
        ? "Erneut ansehen"
        : mid
          ? "Abspielen"
          : story.action;
  }
  function draw() {
    const p = progress;
    // Höher als der Bildschirm: Der Header behält seine Höhe, damit beim Scrollen
    // nichts springt. Nur das Bild passt sich an, während das Fenster zugeht.
    const high = startH > endH;
    const stage = high
      ? fade(0.06, 0.2, p) * (1 - fade(0.87, 0.96, p))
      : fade(0.005, 0.07, p) * (1 - fade(0.93, 0.995, p));
    const H = Math.round(lerp(startH, endH, stage));
    if (!idle()) {
      hero.style.height = (high ? startH : H) + "px";
      hero.style.minHeight = "0";
      sticky.style.top = navH - Math.max(0, startH - endH) + "px";
      canvas.style.transform = high ? `translateY(${startH - H}px)` : "";
    } else hero.style.minHeight = "";

    const use = p > 0.001 && p < 0.999;
    if (use !== live) {
      live = use;
      clearTimeout(restTimer);
      if (!live)
        restTimer = window.setTimeout(() => {
          sequence.suspend(true);
          warmed = false;
          shown = "";
          frame = -1;
        }, 2300);
    }
    const wanted = map(story.keys, p);
    const moving = playing || target !== progress;
    if (use && story.rest && Math.abs(wanted - story.rest.frame) < 50) pause();
    if (use) {
      const found = sequence.seek(wanted, moving, playing);
      const { other } = found;
      let { near } = found;
      if (
        near?.id === story.rest?.frame &&
        wanted === near?.id &&
        restKey === sequence.profile &&
        rest?.naturalWidth
      )
        near = { id: near.id, image: rest, square: false };
      if (near) {
        const mix =
          other && moving && Math.abs(other.id - near.id) === 1
            ? clamp(Math.abs(wanted - near.id))
            : 0;
        const key = [
          near.id,
          fix(mix),
          H,
          near.image instanceof HTMLImageElement,
        ].join("/");
        if (key !== shown) {
          paint(near, mix ? other : undefined, mix, H);
          shown = key;
          frame = near.id;
        }
      }
    }
    const visible =
      frame >= 0 && use
        ? fade(0.008, 0.055, p) * (1 - fade(0.968, 0.996, p))
        : 0;
    film.style.opacity = fix(visible);
    const words = 1 - fade(0.003, 0.045, p) + fade(0.965, 0.996, p);
    text.style.opacity = fix(words);
    text.style.transform =
      words < 1 ? `translate3d(0,${fix(-18 * (1 - words))}px,0)` : "";
    photo.toggleAttribute("inert", words < 0.5);

    const [from, full, leave, gone] = story.labels.show;
    const open =
      frame >= story.labels.frame
        ? fade(from, full, p) * (1 - fade(leave, gone, p))
        : 0;
    for (const [i, [a, b]] of Object.entries(story.late ?? {})) {
      const seen = fix(fade(a, b, frame));
      items[+i].style.opacity = marks[+i].style.opacity = seen;
    }
    diagram.style.opacity = fix(open);
    if (story.cover) root.style.setProperty("--labels", fix(open));
    diagram.classList.toggle("rd-linked", open > 0.8);
    diagram.toggleAttribute("inert", open <= 0.8);

    let strength = 0;
    story.cues.forEach(([a, b, c, d, word, line], i) => {
      if (p < a || p >= d) return;
      strength = fade(a, b, p) * (1 - fade(c, d, p));
      if (cue !== i) {
        cue = i;
        get(".rd-knum").textContent = `0${i + 1}  /`;
        get(".rd-word").textContent = word;
        get(".rd-title").textContent = line;
      }
    });
    copy.style.opacity = fix(strength);
    shade.style.opacity = fix(strength * 0.85);
    bar.style.transform = `scaleX(${fix(p)})`;
    controls(p);
  }

  function run(now: number) {
    raf = 0;
    if (disposed || document.hidden) return;
    const dt = Math.max(0, Math.min(120, now - before));
    before = now;
    if (playing) {
      // Bei langsamer Leitung läuft der Film ruhiger, statt zu ruckeln.
      const pace = live ? sequence.pace : 1;
      stalled = pace > 0 ? 0 : stalled + dt;
      clock += dt * (stalled > 2400 ? 1 : pace);
      progress = target = clamp(map(story.times, clock, 1));
      scrollAt(progress);
      if (progress >= 1) playing = false;
    } else {
      const delta = target - progress;
      progress += delta * (1 - Math.exp(-Math.max(6, Math.min(64, dt)) / 72));
      if (Math.abs(delta) < 0.00025 || Math.abs(delta) > 0.6 || idle())
        progress = target;
    }
    draw();
    if (playing || progress !== target) queue();
  }
  function cancel() {
    if (!playing) return;
    playing = false;
    target = progress;
    queue();
  }
  function toggle() {
    if (playing) return cancel();
    if (idle()) {
      opted = true;
      root.classList.add("rd-opted");
      fit();
    }
    if (progress > 0.985) progress = target = 0;
    scrollAt(progress);
    warm();
    clock = map(story.times, progress);
    before = performance.now();
    stalled = 0;
    playing = true;
    queue();
  }
  function finish() {
    cancel();
    progress = target = 1;
    draw();
    window.scrollTo({
      top: root.getBoundingClientRect().bottom + window.scrollY - navH,
      behavior: "instant",
    });
    const next = root.nextElementSibling as HTMLElement | null;
    next?.setAttribute("tabindex", "-1");
    next?.focus({ preventScroll: true });
  }
  const onKey = (e: KeyboardEvent) => {
    if (/^(Arrow(Up|Down)|Page(Up|Down)|Home|End|Escape| )$/.test(e.key))
      if (e.target !== control) cancel();
  };
  const onPointer = (e: Event) => {
    if (!control.contains(e.target as Node)) cancel();
  };
  const onTouch = () => {
    if (window.scrollY <= start + travel) warm();
  };
  const onVisibility = () => {
    if (document.hidden) {
      cancel();
      sequence.suspend(innerWidth >= 768);
      warmed = false;
      shown = "";
    } else sync();
  };
  let lastW = innerWidth,
    lastPhotoH = 0;
  // Ein- und ausfahrende Browserleisten am Handy dürfen nichts verschieben.
  const onResize = () => {
    if (innerWidth === lastW && innerWidth < 768) return;
    lastW = innerWidth;
    cancel();
    hero.style.minHeight = "";
    fit();
  };
  // Unter Last kann das Gerät die Zeichenfläche samt entpackter Filmbilder kurz
  // wegnehmen. Danach die Bilder aus den geladenen Daten neu holen und malen.
  const onRestored = () => {
    sequence.suspend(true);
    warmed = false;
    shown = "";
    queue();
  };
  const onMotion = () => {
    cancel();
    opted = false;
    root.classList.remove("rd-opted");
    hero.style.minHeight = "";
    fit();
  };
  // Nachladende Schrift kann den Header höher machen.
  const observer = new ResizeObserver(() => {
    const h = text.offsetHeight;
    if (h === lastPhotoH) return;
    const first = lastPhotoH === 0;
    lastPhotoH = h;
    if (!first && progress === 0) {
      hero.style.minHeight = "";
      fit();
    }
  });
  observer.observe(text);
  canvas.addEventListener("contextrestored", onRestored);
  control.addEventListener("click", toggle);
  control.addEventListener("pointerenter", warm);
  skip.addEventListener("click", finish);
  window.addEventListener("scroll", sync, { passive: true });
  window.addEventListener("wheel", cancel, { passive: true });
  window.addEventListener("pointerdown", onPointer, { passive: true });
  window.addEventListener("touchstart", onTouch, { passive: true });
  window.addEventListener("keydown", onKey);
  window.addEventListener("resize", onResize, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  reduced.addEventListener("change", onMotion);

  root.classList.add("rd-enabled");
  fit();
  progress = target;
  draw();
  return () => {
    disposed = true;
    sequence.dispose();
    observer.disconnect();
    canvas.removeEventListener("contextrestored", onRestored);
    cancelAnimationFrame(raf);
    clearTimeout(restTimer);
    window.removeEventListener("scroll", sync);
    window.removeEventListener("wheel", cancel);
    window.removeEventListener("pointerdown", onPointer);
    window.removeEventListener("touchstart", onTouch);
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("resize", onResize);
    document.removeEventListener("visibilitychange", onVisibility);
    reduced.removeEventListener("change", onMotion);
  };
}

// Erzeugte Bytetabellen der Filme (Stelle und Größe jedes Einzelbilds).
// prettier-ignore
const media: Media = { base: "/dach/fenster/", streams: {"breit":{"bytes":5961039,"config":"01640033ffe1001d67640033acb30050016b4d40808050000003001000000303c0f183268001000668e970b3c8f0fdf8f800","first":1918,"sizes":[166307,1946,3632,8778,14363,26303,25875,28966,23457,12097,225092,4056,4838,4533,4505,4591,4564,4922,5530,5901,220013,6369,7416,8056,8409,9121,9816,10009,10182,10401,204451,9308,10468,10047,10682,10473,10660,11797,12696,12176,193841,9971,10117,10728,10595,10363,10088,10356,10680,10071,203794,8682,9582,10093,9956,10600,10986,9823,9621,9475,199944,7515,9261,9666,10094,10747,10591,10532,9814,9235,171516,4539,10252,21441,26274,32713,36577,40869,42942,45466,140038,24256,37923,36557,31873,23018,12777,4940,7146,12216,151995,13193,14869,15298,14362,14111,15768,16982,16600,16260,132251,13535,16141,20455,26248,27493,26773,21969,19474,18493,101978,14807,16107,16422,15691,15105,15121,14386,14385,10892,96234,8904,11174,11097,11561,13295,14271,14153,14367,14185,90220,11831,13375,14184,16314,15198,14729,15559,16280,16243,88867,14573,15402,15085,15425,15708,16288,15979,15676,16141,89444,12291,15713,16225,16176,15978,16131,17352,17173,16932,99056,11971,14198,14875,15827,16170,16347,16307,16325,16225,112902,12145,13860,14329,14507,14372,15048,14748,14330,14403,120249,12392,13613,14063,13521,12702,12175,12028,11778,11485,125089,7920,8796,8835,8861,9105,8881,8809,8535,8477,126834,5964,6952,7166,7480,7413,7482,7284,7512,7168,138101,3947,4567,5047,4851,4749,3248,2431,1229,649,125293,873,579,765,421],"step":10,"codec":"avc1.640033","width":2560,"height":1440},"telefon":{"bytes":3313806,"config":"01640028ffe1001d67640028acb300c80e7f3cd40808050000030001000003003c0f18326801000668e970f3c8f0fdf8f800","first":1882,"sizes":[104344,795,2117,4016,6405,11413,11629,13505,10796,6158,135165,1656,2098,2210,2424,2632,2670,2719,2970,3209,131870,3332,3995,4315,4491,4757,4910,5073,5304,5330,121092,4745,5873,5373,5717,5756,5728,6557,7215,6945,114872,5603,5631,5506,5703,5830,5671,5525,5997,5679,122638,4809,5396,5494,5827,6292,6116,5398,5230,4785,120477,3860,4969,5161,5601,5638,5333,5265,5150,4725,104312,1939,4529,9930,13346,17026,19611,21394,22763,24444,79693,11024,19709,18585,16565,11059,6084,2806,3171,6858,83915,7543,8724,8763,7903,7683,9033,9694,9695,8959,74521,8029,8780,11305,15248,15310,15023,11740,10275,9871,56940,7911,9561,9321,8670,8357,8670,8159,7754,6083,52603,4138,5392,5649,5938,7247,7390,7636,7917,7958,49298,6223,7136,7845,8677,8312,8091,8807,8934,9054,49026,7646,8538,8304,8516,8656,8827,8560,8912,8810,50169,6053,7911,8153,8664,8579,8740,9203,9278,9224,55973,5818,7624,7882,8635,8661,9287,9073,8928,8768,64550,5688,7271,7135,7276,7500,7717,7532,7591,7187,68636,5550,7064,7332,6859,6663,6649,6532,6176,6477,71056,3218,4199,4134,4364,4748,4550,4642,4595,4639,70841,2437,3155,3216,3416,3668,3434,3468,3581,3430,76285,1806,2123,2360,2112,1754,1094,696,418,245,67281,434,308,225,166],"step":10,"codec":"avc1.640028","width":1600,"height":900},"mini":{"bytes":1534816,"config":"0164001fffe1001d6764001facb301e022fdcd40808050000003001000000303c0f183268001000668e970b3c8f0fdf8f800","first":1850,"sizes":[52098,272,906,1661,2412,3385,3824,4423,3794,1989,65755,652,916,1051,1077,1233,1353,1378,1401,1627,63834,1298,1753,1844,2001,2094,2154,2337,2381,2432,57504,1742,2412,2568,2536,2617,2582,3142,3457,3212,55009,2447,2661,2865,2978,3034,2801,2839,2915,2672,59317,2252,2724,2641,2750,2886,3051,2817,2597,2352,58825,1716,2198,2414,2556,2743,2416,2479,2247,2116,52354,860,1711,3672,5625,7651,8327,8843,10008,10245,38677,3386,7915,7724,6767,4428,2450,942,1177,3092,38236,3439,3980,4417,3884,3390,4070,4672,4670,4274,34654,3686,4118,5178,7182,7414,6978,4997,4364,4129,26434,3336,3546,3980,4091,3824,3758,3812,3413,2626,24256,1556,2238,2523,2635,3266,3641,3411,3653,3661,22998,2657,3115,3770,3880,3832,3798,4143,4270,4251,22379,3433,3968,3957,4127,4145,4222,4334,4217,4216,23702,2626,3643,3945,3857,4004,4173,4359,4338,4376,26669,2339,3259,3696,3995,4074,4044,4176,4123,4094,29933,2208,3151,3206,3483,3254,3542,3405,3460,3347,31506,2243,3059,2919,3030,3195,3123,3258,3171,3074,33079,1339,1976,2140,2088,2264,2161,2179,2240,2236,32659,886,1265,1424,1530,1585,1545,1784,1750,1474,35331,646,861,782,720,533,343,163,98,56,31053,104,80,73,77],"step":10,"codec":"avc1.64001f","width":960,"height":540}} };
// prettier-ignore
const portrait: Media = { base: "/dach/fenster/hoch/", streams: {"hoch":{"bytes":3423619,"config":"01640032ffe1001c67640032acb300b4071fcb3502020140000003004000000f03c60c9a01000668e971cf23c0fdf8f800","first":1869,"sizes":[87110,1553,2754,5609,7690,13367,14957,13801,12684,6886,114361,2546,2884,2990,3298,3632,3600,3726,4201,4656,110390,4642,6159,6765,7239,7988,8434,8991,9165,9356,98355,7908,9115,9174,9430,9464,9266,10426,10736,10327,93502,7590,8485,8188,8976,8928,8512,8275,8797,9108,105355,7012,7875,8477,8782,9161,9301,8381,7619,7347,103267,6080,7281,7426,8019,8209,8329,7972,7639,7180,88623,3075,6528,11414,14881,17811,20305,22127,23501,24221,72480,13170,20407,19685,17867,12499,6525,2969,4184,7952,77807,7101,8196,8749,8019,8086,9093,10172,9488,9285,69412,7593,8981,10544,13488,13160,11686,9973,8946,8213,45401,5459,7188,7414,8039,7666,7391,7976,8536,7241,43743,5588,7071,8361,9026,9095,9206,8734,9168,9490,41894,8718,9104,9826,11706,11026,11644,11505,11180,11248,45720,8581,9895,10265,10732,10844,11433,11846,11563,12516,49138,9557,11002,11473,11953,11964,12017,12075,12223,11403,56322,8164,9409,10116,10646,11034,10648,10665,10827,12110,66668,8546,9386,9934,9517,9129,9251,9417,9044,9168,69470,5969,6624,6831,7464,7716,7537,7411,7307,7049,70983,4855,5532,5715,5731,5597,5451,5620,5283,5784,71498,3446,4237,4531,4351,4597,4466,4266,4283,4222,76106,2250,2801,3130,3124,2967,2095,1408,831,464,70557,514,499,285,124],"step":10,"codec":"avc1.640032","width":1440,"height":1800},"hochmini":{"bytes":1492954,"config":"0164001fffe1001d6764001facb3016839fcf350202014000003000400000300f03c60c9a001000668e970b3c8f0fdf8f800","first":1850,"sizes":[44373,431,1108,2119,2851,4437,5119,4994,4388,2554,56509,878,1357,1375,1415,1438,1576,1605,1785,1954,53175,1802,2567,2677,2912,2979,3228,3257,3439,3561,47093,2764,3325,3426,3634,3858,3937,4373,4744,4399,44948,3374,3461,3495,3587,3631,3859,3569,3664,3773,51246,2787,3203,3667,3783,4050,4090,3523,3292,2977,50695,2405,3000,2923,3210,3104,3170,3093,2678,2588,44842,1041,2115,4196,5405,7088,8011,8805,9192,9632,33705,4023,7518,7434,6373,4281,2253,936,1792,3291,33292,2980,3529,3916,3593,3190,3979,4418,4194,3910,30743,3503,3888,4522,5899,5598,4941,3909,3552,3051,20968,2180,3056,2994,3397,3063,3024,3074,3525,2794,18906,2016,2769,3184,3543,3482,3662,3393,3779,3742,18708,3496,4044,4047,4555,4450,4698,4785,4774,4736,20796,3473,3963,4232,4425,4574,4929,4937,4969,5257,22323,3989,4728,4803,5132,5003,5120,5211,4995,5085,25581,3173,3850,4003,4556,4480,4517,4501,4457,5406,30258,3264,4187,4246,4145,4289,4105,3972,3926,4072,32040,2066,2927,3000,3237,3293,3195,3217,3083,3044,32043,1608,2341,2455,2347,2368,2243,2189,2281,2406,32117,1183,1580,1779,1679,1736,1685,1931,1643,1685,33818,738,907,1090,903,860,489,274,172,103,30453,68,41,128,82],"step":10,"codec":"avc1.64001f","width":720,"height":900}} };

const dachfenster: Film = {
  keys,
  times,
  cues,
  points,
  media,
  portrait,
  labels: { frame: last - 5, show: [0.53, 0.575, 0.69, 0.725] },
  action: "Einbau ansehen",
};
