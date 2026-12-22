import {
  Sequence,
  clamp,
  fade,
  format,
  lerp,
  type Media,
  type Shot,
} from "../dachreise/player";

// Der Film läuft vorwärts (Fenster zu, Aufbau hoch) und beim Weiterscrollen
// exakt rückwärts. Damit endet er immer im selben Bild wie der Header.
const last = 224;
/** Bild, in dem das Fenster ganz geschlossen ist. */
const closed = 84;
/** Scrollanteil -> Filmbild. Gleiche Bildwerte hintereinander sind Lesepausen. */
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
/** Dasselbe für den Abspielknopf: Scrollanteil -> Millisekunden. */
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
/** Lage des Aufbaus im letzten Bild, als Anteil von Breite und Höhe. */
const box = { left: 0.37, right: 0.89 };
/** Hinweispunkte im letzten Bild, Reihenfolge wie in Fensterreise.tsx. */
const points: [number, number][] = [
  [0.612, 0.132],
  [0.475, 0.305],
  [0.468, 0.447],
  [0.545, 0.537],
  [0.43, 0.652],
  [0.43, 0.75],
  [0.41, 0.882],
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

export function mount(root: HTMLElement) {
  const get = <T extends Element = HTMLElement>(s: string) =>
    root.querySelector(s) as unknown as T;
  const sticky = get(".rd-sticky"),
    hero = get(".rd-hero"),
    photo = get(".fr-foto"),
    text = get(".fr-foto > section > .relative"),
    film = get(".rd-film"),
    canvas = get<HTMLCanvasElement>(".rd-image"),
    shade = get(".rd-shade"),
    copy = get(".rd-caption"),
    diagram = get(".fr-map"),
    control = get(".rd-control"),
    action = get(".rd-action-name"),
    skip = get(".rd-skip"),
    bar = get(".rd-progress > div");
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
    upright = false;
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
    frame = -1;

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
  function fit() {
    root.style.height = sticky.style.height = hero.style.height = "";
    startH = hero.offsetHeight;
    width = hero.clientWidth;
    navH = document.querySelector("nav")?.getBoundingClientRect().height || 64;
    const callBar = innerWidth < 768 ? 76 : 0;
    endH = Math.max(260, innerHeight - navH - callBar);
    upright = width / endH < 1.1;
    root.classList.toggle("fr-upright", upright);
    // Ein Header, der höher ist als der Bildschirm, wird erst zu Ende gelesen.
    const hidden = Math.max(0, startH - endH);
    start =
      root.getBoundingClientRect().top + window.scrollY - navH + hidden;
    travel = clamp(innerHeight / 1100) * 2100 + 2300;
    if (idle()) {
      sticky.style.top = "";
      sticky.style.position = "relative";
    } else {
      sticky.style.position = "";
      root.style.height = startH + travel + "px";
      sticky.style.height = startH + "px";
    }
    const tall = Math.max(startH, endH);
    const pixel = Math.min(
      devicePixelRatio || 1,
      Math.sqrt((callBar ? 3.2e6 : 8.3e6) / (width * tall)),
    );
    canvas.width = Math.round(width * pixel);
    canvas.height = Math.round(tall * pixel);
    // Feste Höhe: der Header schrumpft beim Start, das Bild darf es nicht.
    canvas.style.height = tall + "px";
    const wish = format(width, endH, pixel);
    const key = wish === "uhd" ? "breit" : wish;
    if (!sequence || sequence.profile !== key) {
      sequence?.dispose();
      sequence = new Sequence(key, queue, media);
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

  /** Bildlage: am Anfang deckungsgleich mit dem Header-Foto, offen ganz im Blick. */
  function place(H: number, open: number) {
    const ratio = 16 / 9;
    const cover = Math.max(width, H * ratio);
    let w = Math.min(width, H * ratio),
      x = width - w,
      y = (H - w / ratio) * 0.5;
    if (upright) {
      const top = innerHeight > 740 ? 70 : 24,
        room = H - 226 - top;
      w = Math.min((width * 0.95) / (box.right - box.left), room * ratio);
      x = width * 0.5 - ((box.left + box.right) / 2) * w;
      y = top + (room - w / ratio) * 0.4;
    }
    const cx = (width - cover) / 2,
      cy = (H - cover / ratio) / 2;
    return {
      x: lerp(cx, x, open),
      y: lerp(cy, y, open),
      w: lerp(cover, w, open),
      h: lerp(cover, w, open) / ratio,
    };
  }
  function layout() {
    const p = place(endH, 1);
    if (upright) {
      const list = Math.min(endH - 226, p.y + p.h + 12);
      root.style.setProperty("--list", list + "px");
    }
    const top = endH * 0.1,
      bottom = endH - (endH < 640 ? 40 : 128);
    points.forEach(([u, v], i) => {
      const px = p.x + u * p.w,
        py = p.y + v * p.h;
      const ly = lerp(top, bottom, i / (points.length - 1));
      items[i].style.top = upright ? "" : ly + "px";
      if (!upright) {
        const from = items[i].offsetLeft + items[i].offsetWidth + 14;
        const bend = Math.max(from + 6, Math.min(px - 24, p.x + p.w * 0.35));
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

  function paint(near: Shot, other: Shot | undefined, mix: number, H: number) {
    const id = other ? lerp(near.id, other.id, mix) : near.id;
    const { x, y, w, h } = place(H, fade(closed + 45, last - 12, id));
    const c = ctx!;
    c.setTransform(canvas.width / width, 0, 0, canvas.width / width, 0, 0);
    const draw = ({ image }: Shot, alpha: number) => {
      const iw =
          (image as VideoFrame).displayWidth ||
          (image as HTMLVideoElement).videoWidth ||
          (image as HTMLImageElement).naturalWidth,
        ih =
          (image as VideoFrame).displayHeight ||
          (image as HTMLVideoElement).videoHeight ||
          (image as HTMLImageElement).naturalHeight;
      c.globalAlpha = alpha;
      // Der Himmel am Bildrand wird weitergezogen, damit keine Balken entstehen:
      // je [Quelle, Länge, Ziel, Länge] für davor, Bild, danach.
      const spans = (from: number, size: number, src: number, full: number) => [
        ...(from > 0 ? [[1, 2, -1, from + 2]] : []),
        ...(from + size < full
          ? [[src - 3, 2, from + size - 1, full - from - size + 2]]
          : []),
        [0, src, from, size],
      ];
      for (const [sy, sh, dy, dh] of spans(y, h, ih, H))
        for (const [sx, sw, dx, dw] of spans(x, w, iw, width))
          c.drawImage(image, sx, sy, sw, sh, dx, dy, dw, dh);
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
          : "Einbau ansehen";
  }
  function draw() {
    const p = progress;
    const stage = fade(0.005, 0.07, p) * (1 - fade(0.93, 0.995, p));
    const H = Math.round(lerp(startH, endH, stage));
    if (!idle()) {
      hero.style.height = H + "px";
      hero.style.minHeight = "0";
      sticky.style.top = navH - Math.max(0, H - endH) + "px";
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
    const wanted = map(keys, p);
    const moving = playing || target !== progress;
    if (use) {
      const { near, other } = sequence.seek(wanted, moving, playing);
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
      frame >= 0 && use ? fade(0.008, 0.055, p) * (1 - fade(0.968, 0.996, p)) : 0;
    film.style.opacity = fix(visible);
    const words = 1 - fade(0.003, 0.045, p) + fade(0.965, 0.996, p);
    text.style.opacity = fix(words);
    text.style.transform =
      words < 1 ? `translate3d(0,${fix(-18 * (1 - words))}px,0)` : "";
    photo.toggleAttribute("inert", words < 0.5);

    const open =
      frame > last - 6 ? fade(0.53, 0.575, p) * (1 - fade(0.69, 0.725, p)) : 0;
    diagram.style.opacity = fix(open);
    diagram.classList.toggle("rd-linked", open > 0.8);
    diagram.toggleAttribute("inert", open <= 0.8);

    let strength = 0;
    cues.forEach(([a, b, c, d, word, line], i) => {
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
      progress = target = clamp(map(times, clock, 1));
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
    clock = map(times, progress);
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

// Erzeugte Bytetabelle der Filme (Stelle und Größe jedes Einzelbilds).
// prettier-ignore
const media: Media = { base: "/dach/fenster/", streams: {"mini":{"bytes":1842207,"config":"0164001fffe1001d6764001facb301e022fdcd40808050000003001000000303c0f183268001000668e970b2c8b0fdf8f800","first":1850,"sizes":[47240,303,3255,4996,7688,7171,6782,2531,2554,1976,53004,1909,1458,1465,1698,1893,1689,1559,2717,1684,50955,1359,1625,1383,1375,2492,1620,1696,1772,2121,49268,1911,3270,2108,2024,2248,2093,1993,2190,2747,52692,1893,1958,2020,1902,1963,2715,1985,2057,2380,55272,2041,2156,3459,2080,2361,2466,2317,2034,2041,56273,1910,2189,2172,2388,2556,2558,3393,1751,1508,56302,738,687,797,1426,1509,1995,1437,397,323,54288,664,318,890,441,107,784,6950,14813,11363,47247,2414,4385,5647,6753,7089,7325,8208,8608,8619,43400,7187,13262,7778,10337,9178,8262,8087,10070,9199,40735,5615,8342,8040,7466,7489,9328,9922,8820,8170,33127,10624,10187,8975,12149,12064,10117,8368,9207,7957,31493,6024,8450,8514,7691,7606,9493,11599,7156,10422,26035,6268,6684,10424,9297,8333,7692,9321,7805,6663,29164,5167,5631,5732,5412,6476,5686,5244,5614,6575,27949,3882,4645,5702,5255,5185,5040,5482,5271,4978,26657,4174,6375,4498,5316,5083,4521,4559,4857,4955,28247,3095,4050,4099,4092,4452,4427,4571,4613,4374,29178,2490,3271,3838,3464,3817,3716,4022,3475,3602,29866,2292,2955,3019,2950,3818,3165,3725,3062,3115,31134,1137,2242,2147,2501,2456,2407,2412,1690,1506,31115,838,472,927,160],"step":10,"codec":"avc1.64001f","width":960,"height":540},"telefon":{"bytes":3343953,"config":"0164001fffe1001c6764001facb300a00b74d40808050000030001000003003c0f18326801000668e9704cb22cfdf8f800","first":1881,"sizes":[81186,719,7510,12309,17338,16420,14349,5066,5308,3899,86889,4268,2909,2907,3797,3797,3176,2984,5326,3296,84549,2951,3237,3053,2754,4640,3096,3083,3527,3932,83045,3668,5897,3551,3774,4323,3988,3522,3792,5254,88836,3547,3584,3664,3601,3526,5118,3589,3851,4272,92548,3997,3963,6433,4073,4263,4498,4278,3711,3628,94941,3754,3876,4203,4340,4598,4586,6107,3251,2784,94091,1512,1305,1596,2687,2603,3506,2727,1033,1225,90016,1895,1100,3906,4186,325,2619,19229,32304,25863,77414,5312,8589,11000,12185,12323,12699,14884,14886,14672,71282,14274,23073,14067,18426,17208,14830,14168,18466,16682,67366,11311,16579,15773,14111,13612,17773,18488,15704,15733,54342,20216,18675,16354,22327,22149,18724,15664,17745,15293,51644,11609,16995,16449,14915,14513,18475,21665,13584,19665,44256,12055,12841,19793,17562,15260,14016,17990,14695,12455,48868,11365,11198,10902,10448,12475,11185,10552,10323,12455,47154,7935,8862,11228,10344,9730,9761,11172,9975,9086,44852,9168,12579,9123,10536,10171,8786,9227,9817,9388,48218,6552,8206,8487,7752,8571,8723,9108,9237,8278,50047,5564,7316,7679,7087,7652,7590,8560,7019,7512,51341,5748,6730,6799,6370,7214,6527,7357,6975,6240,54040,2656,5080,5030,5194,5150,5268,5656,4077,4476,54588,2148,1420,2401,711],"step":10,"codec":"avc1.64001f","width":1280,"height":720},"breit":{"bytes":6439560,"config":"01640028ffe1001c67640028acb280f0044fcb3502020140000003004000000f03c60c9601000668e9305cb22cfdf8f800","first":1929,"sizes":[147404,2838,21993,29928,39711,38013,36709,11516,12194,7924,144751,9217,5988,5987,7894,7774,6309,6224,11527,6820,143043,6388,6558,5717,5387,9523,5961,6208,8449,7899,141334,6729,11060,6701,6818,8236,7238,6751,7329,9874,150804,6726,7153,6773,6395,6214,9937,6696,7331,8444,157009,7407,7517,11689,8784,8368,8765,8283,7141,6721,162055,7252,7274,7969,8766,8454,8288,11422,6613,6243,161279,3858,3438,4021,6325,5531,7137,5311,2949,5088,155664,6620,11064,20492,16027,607,11825,46353,67298,58410,132216,13845,18765,22108,24328,24025,25259,28438,28927,28196,119864,29152,42447,29442,35075,32652,28463,29050,34756,32259,112422,25192,32318,31508,27333,28366,34877,35272,30682,31467,91618,37680,34111,32156,41611,41240,34033,31152,33569,30009,85233,24628,32908,32422,28342,28776,34892,41284,27547,37562,74726,24997,26475,37894,34097,28652,27391,32889,28707,23747,82150,23731,23420,21072,22580,24407,23543,20474,21593,24535,79288,17473,20432,23033,21550,19510,21360,21999,21104,17935,76594,19787,26193,20549,21684,21652,17731,19883,20367,20261,81578,16755,18492,19828,17372,19305,19664,20640,20222,19956,87093,15685,17415,18634,16548,18245,16617,21026,15999,17743,90675,16950,16571,18427,15488,19254,14847,19348,18268,14827,97679,9908,14668,13547,13860,12167,13900,13931,10279,12769,102634,9507,7501,12460,4693],"step":10,"codec":"avc1.640028","width":1920,"height":1080}} };
