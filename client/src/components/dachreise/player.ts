// The standard MP4s are seekable without WebCodecs as well. A small sample table
// lets supported browsers request just the blocks around the current scroll point.

const last = 224;

const connection =
  typeof navigator === "undefined" ? undefined : (navigator as any).connection;
const remote =
  typeof location !== "undefined" &&
  !["localhost", "127.0.0.1", ""].includes(location.hostname);
const economy =
  !!connection?.saveData ||
  (remote &&
    (/^(slow-)?[23]g$/.test(connection?.effectiveType || "") ||
      (connection?.downlink > 0 && connection.downlink <= 9)));
function format(width: number, height: number, pixel: number) {
  const phone = width < 768,
    physical = Math.max(width, height) * pixel;
  const low =
    (navigator as any).deviceMemory <= 2 || navigator.hardwareConcurrency <= 2;
  const wide = width / height >= 1.58;

  if (economy || low) return "mini";
  if (phone || !wide || physical <= 1490) return "telefon";
  if (
    width >= 1440 &&
    physical >= 3150 &&
    (!remote || connection?.downlink == null || connection.downlink >= 8)
  )
    return "uhd";
  return "breit";
}
type Img = VideoFrame | HTMLImageElement | HTMLVideoElement;
type Shot = { id: number; image: Img; square: boolean };
type Profile = keyof typeof streams;
const grp = (n: number) => Math.floor(n / 10);
const URLof = (key: Profile) => "/dach/" + key + ".mp4";
function imageUrl(id: string) {
  return "/dach/" + id + ".webp";
}
class Sequence {
  private key: Profile;
  private mode: "start" | "avc" | "movie" | "stills" = "start";
  private get index() {
    return streams[this.key];
  }
  private samples: Uint8Array[] = [];
  private offsets: number[] = [];
  private jobs = new Map<number, AbortController>();
  private frames = new Map<number, VideoFrame>();
  private decoder?: VideoDecoder;
  private pending = -1;
  private timeout = 0;
  private serial = 0;
  private aim = 0;
  private dir = 1;
  private active = false;
  private dead = false;
  private native?: HTMLVideoElement;
  private movieID = -1;
  private seeking = -1;
  private photo?: HTMLImageElement;
  private post?: HTMLImageElement;
  private backup = new Map<number, HTMLImageElement>();
  private automatic = false;
  private recentSpeed = 1;

  private rate = Infinity;
  private transferStart = 0;
  private transferred = 0;
  get pace() {
    if (!this.active || this.mode !== "avc" || !this.automatic) return 1;
    const n = this.aim;
    // On slow connections adjust the play button only. Never delay manual scrolling.
    if (n > 218 && this.photo) return 1;
    const ready = (steps: number) =>
      !!this.samples[Math.min(last, Math.max(0, n + this.dir * steps))];
    // Estimate the amount of time needed for the next second of camera travel.
    // Ramp gently towards a sustainable speed rather than alternating stalls and jumps.
    const trail = Math.min(last + 1, n + 44);
    const required =
      ((this.offsets[trail] - this.offsets[n]) * 43) / Math.max(1, trail - n);
    const budget =
      this.dir === 1 && (!ready(20) || !ready(36))
        ? Math.max(0.35, Math.min(1, (this.rate * 0.96) / required))
        : 1;
    const speed = !ready(0)
      ? 0
      : Math.min(budget, !ready(3) ? 0.45 : !ready(10) ? 0.83 : 1);
    this.recentSpeed += 0.16 * (speed - this.recentSpeed);
    return speed === 0 ? 0 : this.recentSpeed;
  }
  private redraw: () => void;

  constructor(key: Profile, redraw: () => void) {
    this.key = key;
    this.redraw = redraw;
    let sum = this.index.first;
    for (const size of this.index.sizes) {
      this.offsets.push(sum);
      sum += size;
    }
    this.offsets.push(sum);
  }

  get profile() {
    return this.key;
  }
  private accept(image: HTMLImageElement) {
    return image.complete && image.naturalWidth > 0;
  }
  private warmPhoto() {
    if (this.post) return;
    const w = this.index.width;
    const variant =
      w >= 3000 ? 3840 : w >= 1900 ? 2160 : w >= 1400 ? 1680 : 1200;
    const img = new Image();
    img.decoding = "async";
    this.post = img;
    img.onload = () => {
      if (!this.dead) {
        this.photo = img;
        this.redraw();
      }
    };
    img.src = imageUrl("aufbau-" + variant);
  }
  private start() {
    if (this.dead || this.mode !== "start") return;

    if (
      location.protocol === "file:" ||
      !("VideoDecoder" in window) ||
      !("EncodedVideoChunk" in window)
    )
      return this.movie();
    this.mode = "avc";

    const meta = this.index;
    const cfg: VideoDecoderConfig = {
      codec: meta.codec,
      codedWidth: meta.width,
      codedHeight: meta.height,
      description: Uint8Array.from(meta.config.match(/../g)!, (x) =>
        parseInt(x, 16),
      ),
      optimizeForLatency: true,
    };
    const token = this.serial;
    try {
      this.decoder = new VideoDecoder({
        output: (frame) => {
          const n = frame.timestamp;
          if (
            this.dead ||
            token !== this.serial ||
            this.mode !== "avc" ||
            Math.abs(this.aim - n) > 21
          ) {
            frame.close();
            return;
          }
          this.frames.get(n)?.close();
          this.frames.set(n, frame);

          if (Math.abs(this.aim - n) <= 1 || !this.frames.has(this.aim))
            this.redraw();
        },
        error: () => {
          if (!this.dead && token === this.serial) this.movie();
        },
      });
      this.decoder.configure(cfg);
    } catch {
      this.movie();
    }
  }
  private dropDecode() {
    this.serial++;
    clearTimeout(this.timeout);
    this.pending = -1;
    if (this.decoder && this.decoder.state !== "closed") this.decoder.close();
    this.decoder = undefined;
    this.frames.forEach((f) => f.close());
    this.frames.clear();
  }
  private stopLoads() {
    for (const ac of Array.from(this.jobs.values())) ac.abort();
    this.jobs.clear();
    this.transferStart = 0;
    this.transferred = 0;
  }
  private load(g: number, end = g) {
    if (
      g < 0 ||
      g > 22 ||
      this.jobs.has(g) ||
      this.samples[g * 10] ||
      this.jobs.size >= 6
    )
      return;
    let hi = g;
    while (
      hi < Math.min(end, 22) &&
      !this.jobs.has(hi + 1) &&
      !this.samples[(hi + 1) * 10]
    )
      hi++;
    const ac = new AbortController();
    const timer = window.setTimeout(() => {
      if (!this.dead && !ac.signal.aborted) this.movie();
    }, 9000);
    ac.signal.addEventListener("abort", () => clearTimeout(timer), {
      once: true,
    });
    for (let i = g; i <= hi; i++) this.jobs.set(i, ac);
    const one = 10 * g,
      until = Math.min(225, 10 * (hi + 1));
    const begin = this.offsets[one],
      stop = this.offsets[until];
    const consume = async () => {
      if (!this.transferStart) this.transferStart = performance.now();
      const r = await fetch(URLof(this.key), {
        headers: { Range: "bytes=" + begin + "-" + (stop - 1) },
        signal: ac.signal,
      });
      if (!r.ok) throw Error("MP4");
      const data = new Uint8Array(await r.arrayBuffer());
      if (this.dead || ac.signal.aborted) return;

      this.transferred += data.length;
      const elapsed = performance.now() - this.transferStart;
      if (elapsed > 120 && this.transferred > 350000)
        this.rate = (this.transferred * 1000) / elapsed;
      const entire = r.status === 200 && data.length === this.index.bytes;
      if (!entire && (data.length !== stop - begin || r.status !== 206))
        throw Error("Range");
      for (let n = entire ? 0 : one; n < (entire ? 225 : until); n++) {
        const a = entire ? 0 : begin;
        this.samples[n] = data.subarray(
          this.offsets[n] - a,
          this.offsets[n + 1] - a,
        );
      }
      if (entire) {
        this.stopLoads();
        this.pump();
      }
    };
    consume()
      .catch(() => {
        if (!this.dead && !ac.signal.aborted) this.movie();
      })
      .finally(() => {
        clearTimeout(timer);
        for (let i = g; i <= hi; i++)
          if (this.jobs.get(i) === ac) this.jobs.delete(i);
        if (!this.dead && this.mode === "avc" && !ac.signal.aborted)
          this.pump();
        if (!this.jobs.size) {
          this.transferStart = 0;
          this.transferred = 0;
        }
      });
  }
  private forgetFar(g: number) {
    for (const ac of Array.from(new Set(Array.from(this.jobs.values())))) {
      const list = Array.from(this.jobs.keys()).filter(
        (k) => this.jobs.get(k) === ac,
      );
      if (list.every((k) => Math.abs(k - g) > 4)) {
        ac.abort();
        for (const k of list) this.jobs.delete(k);
      }
    }
  }
  private pump() {
    if (this.dead || !this.decoder || this.mode !== "avc") return;
    const n = this.aim,
      g = grp(n),
      ahead = g + this.dir;
    this.load(g);
    if (this.active) {
      if (this.dir > 0) {
        // Leave bandwidth to the first group at cold start on a metered connection.
        const aheadCount = this.automatic ? 4 : 2;
        if (!this.samples[g * 10] && g === 0 && this.jobs.has(0)) return;
        for (let j = ahead; j <= g + aheadCount && j <= 22; j++) {
          if (this.samples[j * 10] || this.jobs.has(j)) continue;
          this.load(j, Math.min(j + 1, g + aheadCount));
          break;
        }
      } else this.load(ahead);
    }
    if (this.pending !== -1) return;
    let target = g;
    // Keep the entire current group. Once the playhead nears the boundary,
    // decode the neighbour before reaching it, including on reverse travel.
    if (this.frames.has(n)) {
      const margin = this.dir === 1 ? 9 - (n % 10) : n % 10;
      if (
        !this.active ||
        margin > 5 ||
        ahead < 0 ||
        ahead > 22 ||
        this.frames.has(this.dir === 1 ? ahead * 10 : ahead * 10 + 9)
      )
        return;
      target = ahead;
    }
    if (!this.samples[target * 10]) return;
    const token = this.serial,
      dec = this.decoder;
    for (const [j, v] of Array.from(this.frames)) {
      if (grp(j) !== g || grp(j) === target || (n - j) * this.dir > 1) {
        v.close();
        this.frames.delete(j);
      }
    }
    this.pending = target;
    this.timeout = window.setTimeout(() => {
      if (this.serial === token && !this.dead) this.movie();
    }, 1650);
    try {
      for (let j = target * 10; j < Math.min(225, target * 10 + 10); j++) {
        dec.decode(
          new EncodedVideoChunk({
            type: j % 10 ? "delta" : "key",
            timestamp: j,
            data: this.samples[j],
          }),
        );
      }
      dec
        .flush()
        .then(() => {
          if (token !== this.serial || this.dead) return;
          clearTimeout(this.timeout);
          this.pending = -1;
          this.redraw();
          if (this.aim !== n) this.pump();
        })
        .catch(() => {
          if (!this.dead && token === this.serial) this.movie();
        });
    } catch {
      this.movie();
    }
  }
  private movie() {
    if (this.dead || this.mode === "movie" || this.mode === "stills") return;
    this.mode = "movie";
    this.dropDecode();
    this.stopLoads();
    this.samples = [];
    const v = document.createElement("video");
    if (!v.canPlayType('video/mp4; codecs="avc1.42E01F"'))
      return this.fallback();
    this.native = v;
    v.muted = true;
    v.playsInline = true;
    v.preload = "auto";
    v.disablePictureInPicture = true;
    v.onerror = () => this.fallback();
    v.onloadeddata = () => {
      if (v === this.native && this.seeking < 0) {
        this.movieID = 0;
        this.movieSeek();
        this.redraw();
      }
    };
    v.onseeked = () => {
      if (this.dead || this.native !== v) return;
      this.movieID = this.seeking;
      this.seeking = -1;
      this.redraw();
    };
    v.src = URLof(this.key);
  }
  private movieSeek() {
    const v = this.native;
    if (
      !v ||
      v.readyState < 2 ||
      v.seeking ||
      this.seeking >= 0 ||
      this.movieID === this.aim
    )
      return;
    const move = () => {
      if (
        !this.dead &&
        v === this.native &&
        this.seeking < 0 &&
        this.movieID !== this.aim
      ) {
        this.seeking = this.aim;
        try {
          v.currentTime = (this.aim + 0.15) / 30;
        } catch {
          this.fallback();
        }
      }
    };
    // Let the reader draw the current decoded surface before issuing a new seek.
    if (this.movieID >= 0) queueMicrotask(move);
    else move();
  }
  private removeMovie() {
    if (!this.native) return;
    const video = this.native;
    this.native = undefined;
    video.onloadeddata = video.onseeked = video.onerror = null;
    video.removeAttribute("src");
    video.load();
    this.movieID = this.seeking = -1;
  }
  private fallback() {
    if (this.dead) return;
    this.removeMovie();
    this.mode = "stills";
    this.redraw();
  }
  private stills(): Shot | undefined {
    const hop = 4,
      k = Math.round(this.aim / hop) * hop;
    let best = -1;
    if (k >= 216) this.warmPhoto();
    for (const i of [k, k + this.dir * hop, k + this.dir * 2 * hop]) {
      if (this.backup.has(i) || i < 0 || i > 220) continue;
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (!this.dead) this.redraw();
      };
      this.backup.set(i, img);
      img.src = imageUrl("still/" + i);
    }
    for (const [j, img] of Array.from(this.backup)) {
      if (Math.abs(j - k) > 16) {
        this.backup.delete(j);
        continue;
      }
      if (
        this.accept(img) &&
        (best < 0 || Math.abs(j - k) < Math.abs(best - k))
      )
        best = j;
    }
    if (best >= 0)
      return { id: best, image: this.backup.get(best)!, square: true };
  }
  private picture(id: number, image: Img): Shot {
    return { id, image, square: this.index.width === this.index.height };
  }
  seek(
    pos: number,
    running: boolean,
    automatic: boolean,
  ): { near?: Shot; other?: Shot } {
    this.automatic = automatic;
    if (this.dead) return {};
    const n = Math.max(0, Math.min(last, Math.round(pos)));
    if (n !== this.aim) {
      this.dir = n > this.aim ? 1 : -1;
      if (Math.abs(this.aim - n) > 30) this.forgetFar(grp(n));
      this.aim = n;
    }
    this.active = running;
    if (n >= 193) this.warmPhoto();
    if (n === last && this.photo) {
      if (!running && this.mode === "avc" && this.pending < 0) {
        // Full-resolution poster remains on the canvas while readers inspect the roof.
        for (const [id, f] of Array.from(this.frames)) {
          f.close();
          this.frames.delete(id);
        }
      }
      return { near: this.picture(last, this.photo) };
    }
    this.start();
    if (this.mode === "stills") return { near: this.stills() };
    if (this.mode === "movie") {
      this.movieSeek();
      return this.movieID >= 0 && this.native && this.native.readyState >= 2
        ? { near: this.picture(this.movieID, this.native) }
        : {};
    }
    this.pump();
    if (this.frames.has(n)) {
      const extra = n + (pos >= n ? 1 : -1),
        other = this.frames.get(extra);
      return {
        near: this.picture(n, this.frames.get(n)!),
        other: other ? this.picture(extra, other) : undefined,
      };
    }
    let best = -1;
    for (const k of Array.from(this.frames.keys()))
      if (best < 0 || Math.abs(k - n) < Math.abs(best - n)) best = k;
    if (best >= 0 && Math.abs(best - n) < 20)
      return { near: this.picture(best, this.frames.get(best)!) };
    return {};
  }
  preheat() {
    if (
      economy ||
      this.dead ||
      this.mode !== "start" ||
      location.protocol === "file:" ||
      !("VideoDecoder" in window)
    )
      return;
    this.load(0);
  }
  suspend() {
    if (this.dead) return;
    this.dropDecode();
    this.stopLoads();
    this.removeMovie();
    this.backup.clear();
    this.samples = [];
    this.mode = "start";
  }
  dispose() {
    this.suspend();
    this.samples = [];
    this.photo = this.post = undefined;
    this.dead = true;
  }
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const fade = (lo: number, hi: number, t: number) => {
  const a = clamp((t - lo) / (hi - lo));
  return a * a * (3 - 2 * a);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const aspect = 16 / 9;
const fmt = (n: number) => n.toFixed(5);
const cue: [number, number, number, number, string, string][] = [
  [0.08, 0.146, 0.204, 0.243, "Photovoltaik", "Strom vom eigenen Dach."],
  [0.224, 0.261, 0.337, 0.376, "Steildach", "Ziegel für Ziegel."],
  [0.354, 0.396, 0.447, 0.487, "Dachaufbau", "Was darunter steckt."],
];
export function mount(root: HTMLElement) {
  const get = (s: string) => root.querySelector(s) as HTMLElement;
  const hero = get(".rd-hero"),
    film = get(".rd-film"),
    map = get(".rd-map"),
    banner = get(".rd-stats"),
    copy = get(".rd-caption"),
    photo = get(".rd-foto"),
    outro = get(".rd-outro"),
    control = get(".rd-control"),
    skip = get(".rd-skip"),
    shade = get(".rd-shade");
  const labels = Array.from(
      root.querySelectorAll(".rd-label"),
    ) as HTMLElement[],
    groups = Array.from(map.querySelectorAll("g"));
  const canvas = get(".rd-image") as HTMLCanvasElement;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx || !("ResizeObserver" in window)) {
    root.classList.add("rd-failed");
    return;
  }
  const last = 112;
  const dialog = get(".rd-dialog") as HTMLDialogElement;
  const magnify = get(".rd-closeup") as HTMLButtonElement;
  const macroImg = get(".rd-macro") as HTMLImageElement;
  const macro = "detail";
  let requestedSize = 0;
  function detail(size: number) {
    if (size <= requestedSize) return;
    requestedSize = size;
    const path = imageUrl(size === 1 ? macro : size === 2 ? "lupe" : "makro");
    const img = new Image();
    img.decoding = "async";
    img.onload = async () => {
      try {
        await img.decode();
      } catch {}
      if (!disposed && size === requestedSize) macroImg.src = path;
    };
    img.onerror = () => {
      if (size === requestedSize) {
        requestedSize = 0;
        if (size > 1) detail(1);
      }
    };
    img.src = path;
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let width = 0,
    startH = 0,
    endH = 0,
    barH = 0,
    travel = 1,
    start = 0,
    pixel = 1,
    portrait = false,
    shown = "";
  let progress = 0,
    target = 0,
    raf = 0,
    playing = false,
    disposed = false,
    begin = 0,
    prevTime = 0,
    opted = false,
    marked = -1;
  let sequence: Sequence,
    cacheMargin = 0,
    labelWidths: number[] = [],
    lastDiagram = "",
    graphic = -1;
  let lastH = -1,
    restTimer = 0,
    live = false,
    released = false,
    warmed = false;
  let daylight: CanvasGradient | undefined;
  function warm() {
    if (
      !disposed &&
      !document.hidden &&
      !warmed &&
      (!reduced.matches || opted) &&
      current() <= start + travel
    ) {
      warmed = true;
      sequence?.preheat();
    }
  }
  function retire() {
    if (live || released || disposed) return;
    sequence.suspend();
    warmed = false;
    released = true;
    shown = "";
    graphic = -1;
    canvas.width = canvas.height = 2;
  }
  function allocate() {
    const height = Math.max(startH, endH);
    if (
      canvas.width !== Math.round(width * pixel) ||
      canvas.height !== Math.round(height * pixel)
    ) {
      canvas.width = Math.round(width * pixel);
      canvas.height = Math.round(height * pixel);
      shown = "";
      lastDiagram = "";
      graphic = -1;
      daylight = undefined;
    }
    released = false;
  }
  const origin = photo.querySelector("img") as HTMLElement;
  const txt = photo.querySelector(".relative.h-full") as HTMLElement;
  const timeline = get(".rd-progress>div");
  const veil = get(".rd-veil");
  const current = () => window.scrollY;
  const scrollAt = (p: number) =>
    window.scrollTo({ top: start + travel * p, behavior: "instant" });
  function queue() {
    if (!disposed && !raf) raf = requestAnimationFrame(run);
  }
  function fit() {
    hero.style.height = "";
    startH = hero.offsetHeight;
    const nav = document.querySelector("nav"),
      navH = nav?.getBoundingClientRect().height || 64;
    width = hero.clientWidth;
    const bar = window.innerWidth < 768 ? 76 : 0;
    portrait = width / startH < 1.1;
    root.classList.toggle("rd-upright", portrait);
    endH = bar ? startH : Math.max(220, innerHeight - navH - bar);
    cacheMargin = labels[0].offsetLeft;
    labelWidths = labels.map((l) => l.offsetWidth);
    lastH = -1;
    lastDiagram = "";
    graphic = -1;
    daylight = undefined;
    barH = banner.offsetHeight;
    root.style.setProperty("--bar", barH + "px");
    start = root.getBoundingClientRect().top + current() - navH;
    travel = Math.max(1, root.offsetHeight - (startH + barH));
    const height = Math.max(startH, endH);
    pixel = Math.min(
      window.devicePixelRatio || 1,
      3840 / width,
      3840 / height,
      Math.sqrt((bar ? 3.2e6 : 9e6) / (width * height)),
    );
    const key = format(width, endH, pixel);
    if (!sequence || sequence.profile !== key) {
      sequence?.dispose();
      sequence = new Sequence(key, queue);
      warmed = false;
    }
    if (live) allocate();
    shown = "";
    sync();
  }
  function sync() {
    if (playing) return;
    target =
      reduced.matches && !opted ? 0 : clamp((current() - start) / travel);
    queue();
  }
  const pinY = [0.125, 0.26, 0.39, 0.526, 0.677, 0.804];

  function project(
    n: number,
    x: number,
    y: number,
    w: number,
    h: number,
    H: number,
  ) {
    const base = Math.floor(n),
      pts = points[base];
    const compact = width < 740;
    const margin = cacheMargin;
    const widths = labelWidths;
    const height = Math.min(H * 0.655, Math.max(242, h * 0.725));
    const top = (H - height) * (H < 556 ? 0.416 : 0.47);
    for (let i = 0; i < 6; i++) {
      let [u, v] = pts[i];
      if (n > base) {
        const [u2, v2] = points[base + 1][i];
        u = lerp(u, u2, n - base);
        v = lerp(v, v2, n - base);
      }
      if (i === 1) {
        u -= 0.017;
        v -= 0.069;
      }
      if (i === 5) {
        u -= 0.0105;
        v -= 0.026;
      }
      const tx = x + u * w,
        ty = y + v * h;
      const cy = portrait ? top + (i * height) / 5 : pinY[i] * H;
      labels[i].style.top = cy + "px";
      const left = margin + widths[i] + (compact ? 6 : 15);
      const elbow = Math.min(
        tx - 6,
        Math.max(left + 5, x + w * (0.263 + 0.01 * i)),
      );
      const pointsLine =
        "M" +
        left +
        " " +
        cy +
        " H" +
        elbow +
        " L" +
        (tx - Math.min(25, Math.max(0, (tx - elbow) * 0.17))) +
        " " +
        ty +
        " H" +
        tx;
      const g = groups[i];
      for (const el of Array.from(g.querySelectorAll("path")))
        el.setAttribute("d", pointsLine);
      for (let circle of Array.from(g.querySelectorAll("circle"))) {
        circle.setAttribute("cx", String(tx));
        circle.setAttribute("cy", String(ty));
      }
    }
  }
  // The mobile video and stills share a square optical field. The tracking
  // coordinates refer to the central 16:9 exposure of this taller render.
  function paint(
    near: Shot,
    other: Shot | undefined,
    mix: number,
    n: number,
    H: number,
    push: number,
  ) {
    const upright = portrait && near.square;
    const a = fade(upright ? 30 : width / H > aspect ? 47 : 34, 0.72 * last, n);
    const gate = heights[near.id] / 3840;
    const hRatio = other ? lerp(gate, heights[other.id] / 3840, mix) : gate;
    const first = upright
      ? push * Math.max(width, H)
      : Math.max(width, H / hRatio, push * Math.max(width, H));
    const finalW =
      width / H > aspect
        ? H / hRatio
        : portrait
          ? width * (width < 480 ? 1.21 : 1.115)
          : width;
    const w = lerp(first, finalW, a);
    const h = w * hRatio;
    const x =
      width / H > aspect
        ? (width - w) * (0.5 + 0.07 * a)
        : (width - w) * 0.5 - a * (portrait && width < 480 ? width * 0.022 : 0);
    const center =
      width / H > aspect ? 0.5 : 0.5 + (portrait ? 0.05 : 0.03) * a;
    const mid = upright ? H * (0.5 + 0.012 * a) : (H - h) * center + h * 0.5;
    const y = mid - h * 0.5;
    ctx!.setTransform(canvas.width / width, 0, 0, canvas.height / H, 0, 0);
    ctx!.imageSmoothingEnabled = true;
    ctx!.imageSmoothingQuality = "low";
    const fullHeight = near.square ? w : w / aspect;
    const top = mid - fullHeight / 2,
      bottom = mid + fullHeight / 2;
    // Paint beyond both edges first, including fractional physical pixels.
    // A toolbar resize or a large jump can expose both axes at once.
    if (top > -0.5 || bottom < H + 0.5 || x > -0.5 || x + w < width + 0.5) {
      if (!daylight) {
        daylight = ctx!.createLinearGradient(0, 0, 0, H);
        daylight.addColorStop(0, "#d5e4f6");
        daylight.addColorStop(0.36, "#d5e4f6");
        daylight.addColorStop(0.66, "#e6edf2");
        daylight.addColorStop(1, "#e6edf2");
      }
      ctx!.fillStyle = daylight;
      if (x > -0.5 || x + w < width + 0.5)
        ctx!.fillRect(-1, -1, width + 2, H + 2);
      else {
        if (top > -0.5) ctx!.fillRect(-1, -1, width + 2, top + 3);
        if (bottom < H + 0.5)
          ctx!.fillRect(-1, bottom - 2, width + 2, H - bottom + 3);
      }
    }
    function exposure({ image }: Shot, alpha: number) {
      ctx!.globalAlpha = alpha;
      ctx!.drawImage(image, x, top, w, fullHeight);
    }
    exposure(near, 1);
    if (other && mix > 0) {
      exposure(other, mix);
      ctx!.globalAlpha = 1;
    }
    // Hide even a one-level colour shift between decoded YUV, the still and
    // the RGB sky. Only the empty outer strips need blending on tall phones.
    if (upright && n > 30 && (top > -5 || bottom < H + 5)) {
      const f = Math.min(32, w * 0.052);
      if (top > -5) {
        const sky = ctx!.createLinearGradient(0, top + 1, 0, top + f);
        sky.addColorStop(0, "#d5e4f6");
        sky.addColorStop(1, "rgba(213,228,246,0)");
        ctx!.fillStyle = sky;
        ctx!.fillRect(-1, top - 2, width + 2, f + 3);
      }
      if (bottom < H + 5) {
        const mist = ctx!.createLinearGradient(0, bottom - f, 0, bottom - 1);
        mist.addColorStop(0, "rgba(230,237,242,0)");
        mist.addColorStop(1, "#e6edf2");
        ctx!.fillStyle = mist;
        ctx!.fillRect(-1, bottom - f - 1, width + 2, f + 3);
      }
    }
    if (!near.square && top > 0) {
      const edge = Math.min(h * 0.11, top * 0.75 + 2);
      const light = ctx!.createLinearGradient(0, top + 1, 0, top + edge);
      light.addColorStop(0, "#d5e4f6");
      light.addColorStop(1, "rgba(213,228,246,0)");
      ctx!.fillStyle = light;
      ctx!.fillRect(0, -1, width, top + edge + 2);
      const base = ctx!.createLinearGradient(0, bottom - edge, 0, bottom - 1);
      base.addColorStop(0, "rgba(230,237,242,0)");
      base.addColorStop(1, "#e6edf2");
      ctx!.fillStyle = base;
      ctx!.fillRect(0, bottom - edge - 2, width, H - bottom + edge + 5);
    }
    if (x > 0.1) {
      const f = Math.min(w * 0.07, 5 + x * 0.7);
      for (const side of [0, 1]) {
        const b = side ? x + w : x,
          dir = side ? -1 : 1;
        const edge = ctx!.createLinearGradient(
          b - dir * 1.5,
          0,
          b + dir * f,
          0,
        );
        edge.addColorStop(0, "#dde4e8");
        edge.addColorStop(1, "rgba(221,228,232,0)");
        ctx!.fillStyle = edge;
        ctx!.fillRect(
          side ? b - f - 1 : 0,
          0,
          side ? width - b + f + 1 : b + f + 1,
          H,
        );
      }
    }
    if (n >= 80) {
      const t = fmt(n) + "/" + H;
      if (lastDiagram !== t) {
        project(n, x, y, w, h, H);
        lastDiagram = t;
      }
    }
  }
  let oldState = "";
  function parts() {
    const p = progress;
    const end = p > 0.977;
    const mid = p > 0.009 && p < 0.972;
    const currentState = [playing, end, mid, p > 0.914, p > 0.048].join();
    if (currentState === oldState) return;
    oldState = currentState;
    root.classList.toggle("rd-ended", end && !playing);
    root.classList.toggle("rd-active", mid || playing);
    root.classList.toggle("rd-playing", playing);
    const text = playing
      ? "Pause"
      : end
        ? "Erneut ansehen"
        : mid
          ? "Abspielen"
          : "Dachaufbau ansehen";
    if (control.querySelector(".rd-action-name")!.textContent !== text)
      control.querySelector(".rd-action-name")!.textContent = text;
    if (end || p > 0.914) {
      outro.removeAttribute("inert");
    } else outro.setAttribute("inert", "");
    if (p > 0.048) photo.setAttribute("inert", "");
    else photo.removeAttribute("inert");
  }
  function draw() {
    const p = progress,
      open = clamp((p - 0.077) / 0.532),
      shut = clamp((p - 0.711) / 0.241);
    const r = open - shut;
    const focus = fade(0.01, 0.155, p) * (1 - fade(0.874, 1, p));
    const H = Math.round(lerp(startH, endH, focus));
    if (lastH !== H) {
      lastH = H;
      hero.style.height = H + "px";
      daylight = undefined;
    }
    const requested = last * r;
    const moving =
      (playing || target !== progress) && requested > 0 && requested < last;
    const cover = portrait
      ? 1.165
      : Math.max(1.205, 1.775 * Math.min(width / H, H / width));
    const zoom =
      fade(0.002, 0.106, p) * (1 - fade(0.134, 0.295, p)) +
      fade(0.858, 0.934, p) * (1 - fade(0.95, 1, p));
    const push = 1 + (cover - 1) * zoom;
    const use = (p > 0.001 && p < 0.996) || (playing && p < 0.91);
    if (use !== live) {
      live = use;
      clearTimeout(restTimer);
      if (live) allocate();
      else restTimer = window.setTimeout(retire, 2300);
    }
    if (live && released) allocate();
    const { near, other } = use
      ? sequence.seek(requested * 2, playing || moving, playing)
      : {};
    if (near) {
      let mix = 0;
      let idx = near.id * 0.5;
      if (
        other &&
        moving &&
        prevTime >= singleUntil &&
        Math.abs(other.id - near.id) === 1
      ) {
        mix = fade(0.08, 0.92, Math.abs(requested * 2 - near.id));
        idx = lerp(idx, other.id * 0.5, mix);
      }
      const key =
        near.id +
        "/" +
        fmt(idx) +
        "/" +
        H +
        "/" +
        fmt(push) +
        "/" +
        (near.image instanceof HTMLImageElement);
      if (key !== shown) {
        paint(near, other, mix, idx, H, push);
        shown = key;
        graphic = idx;
      }
    }
    const idx = graphic;
    const diagram =
      idx > 79 && Math.abs(requested - idx) < 11
        ? fade(0.478, 0.576, p) * (1 - fade(0.705, 0.76, p))
        : 0;
    // The plate and the first frame have the same camera gate. Complete the handover before the first parallax.
    const visible =
      graphic >= 0 && use
        ? fade(0.013, 0.072, p) * (1 - fade(0.954, 0.996, p))
        : 0;
    film.style.opacity = String(visible);
    if (
      diagram > 0.8 &&
      !requestedSize &&
      !economy &&
      (!playing || idx === last)
    )
      detail(1);
    map.style.opacity = String(diagram);
    if (map.hasAttribute("inert") === diagram > 0.8) {
      map.classList.toggle("rd-linked", diagram > 0.8);
      if (diagram > 0.8) map.removeAttribute("inert");
      else map.setAttribute("inert", "");
    }
    photo.style.visibility =
      visible === 1 && p > 0.45 && p < 0.85 ? "hidden" : "visible";
    origin.style.transform = "scale(" + fmt(push) + ")";
    txt.style.opacity = fmt(1 - fade(0.004, 0.064, p));
    txt.style.transform =
      "translate3d(0," + fmt(-22 * fade(0, 0.075, p)) + "px,0)";
    let cap = 0;
    cue.forEach(([s0, s1, e0, e1, section, line], i) => {
      if (p < s0 || p >= e1) return;
      cap = fade(s0, s1, p) * (1 - fade(e0, e1, p));
      if (marked !== i) {
        get(".rd-knum").textContent = "0" + (i + 1) + "  /";
        get(".rd-word").textContent = section;
        get(".rd-title").textContent = line;
        marked = i;
      }
      copy.style.transform =
        "translateY(" +
        fmt(14 * (1 - fade(s0, s1, p)) - 9 * fade(e0, e1, p)) +
        "px)";
    });
    copy.style.opacity = fmt(cap);
    shade.style.opacity = fmt(
      portrait
        ? cap
        : Math.max(0.12, 0.2 + 0.65 * cap) *
            (1 - diagram) *
            (1 - fade(0.73, 0.82, p)) +
            0.6 * fade(0.87, 0.968, p),
    );
    veil.style.opacity = fmt(fade(0.9, 0.969, p) * (1 - fade(0.974, 1, p)));
    outro.style.opacity = fmt(fade(0.929, 0.986, p));
    timeline.style.transform = "scaleX(" + fmt(p) + ")";
    parts();
  }
  // The play button allows extra reading time at the fully open pose.
  const playback = (ms: number) =>
    ms < 6020
      ? (ms / 6020) * 0.61
      : ms < 11220
        ? 0.61 + (0.099 * (ms - 6020)) / 5200
        : 0.709 + (0.291 * (ms - 11220)) / 5100;
  const offset = (p: number) =>
    p < 0.61
      ? (p / 0.61) * 6020
      : p < 0.709
        ? 6020 + ((p - 0.61) / 0.099) * 5200
        : 11220 + ((p - 0.709) / 0.291) * 5100;
  let singleUntil = 0,
    lastTick = 0,
    breaks = 0;
  function run(now: number) {
    raf = 0;
    if (disposed) return;
    if (document.hidden) return;
    if (playing) {
      const dt = Math.max(0, Math.min(120, now - lastTick));
      lastTick = now;
      if (
        (progress >= 0.065 && progress < 0.608) ||
        (progress >= 0.711 && progress < 0.948)
      ) {
        const rate = sequence.pace;
        if (rate > 0) breaks = 0;
        else breaks += dt;
        if (breaks < 2400) begin += dt * (1 - rate);
      }
      progress = target = clamp(playback(now - begin));
      scrollAt(progress);
      if (progress >= 1) {
        playing = false;
      }
    } else {
      const delta = target - progress;
      progress +=
        delta * (1 - Math.exp(-Math.min(64, Math.max(6, now - prevTime)) / 72));
      if (
        Math.abs(delta) < 0.00025 ||
        Math.abs(delta) > 0.62 ||
        (reduced.matches && !opted)
      )
        progress = target;
    }
    if (now - prevTime > 32 && now - prevTime < 150) singleUntil = now + 350;
    prevTime = now;
    draw();
    if (playing || progress !== target) queue();
  }
  function cancel() {
    if (playing) {
      playing = false;
      target = progress;
      parts();
      queue();
    }
  }
  function toggle() {
    if (playing) {
      cancel();
      return;
    }
    if (reduced.matches && !opted) {
      opted = true;
      root.classList.add("rd-opted");
      fit();
    }
    if (progress > 0.976) {
      progress = target = 0;
      scrollAt(0);
    }

    warm();
    breaks = 0;
    lastTick = performance.now();
    begin = lastTick - offset(progress);
    playing = true;
    queue();
  }
  function finish() {
    cancel();
    progress = target = 1;
    draw();
    window.scrollTo({ top: start + travel + startH, behavior: "instant" });
    const next = root.nextElementSibling?.querySelector("h2");
    if (next) {
      next.setAttribute("tabindex", "-1");
      next.focus({ preventScroll: true });
    }
  }
  const key = (e: KeyboardEvent) => {
    if (
      [
        "ArrowDown",
        "ArrowUp",
        "PageDown",
        "PageUp",
        "Home",
        "End",
        " ",
        "Escape",
      ].includes(e.key)
    )
      cancel();
  };
  const stopTouch = (e: Event) => {
    if (!control.contains(e.target as Node)) cancel();
  };
  const obs = new ResizeObserver(() => {
    if (banner.offsetHeight !== barH || hero.offsetWidth !== width) fit();
  });
  obs.observe(banner);
  obs.observe(hero);
  function inspect() {
    if (dialog.open) return;
    detail(1);
    cancel();
    document.documentElement.classList.add("rd-modal-open");
    dialog.showModal();
  }
  magnify.addEventListener("click", inspect);
  labels
    .filter((l) => l.classList.contains("rd-system"))
    .forEach((l) => l.addEventListener("click", inspect));
  get(".rd-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  control.addEventListener("click", toggle);
  skip.addEventListener("click", finish);
  const loupe = get(".rd-lupe") as HTMLButtonElement;
  let enlarged = false,
    fx = 0.5,
    fy = 0.5,
    didDrag = false;
  function center(x: number, y: number) {
    fx = clamp(x);
    fy = clamp(y);
    macroImg.style.transformOrigin = fx * 100 + "% " + fy * 100 + "%";
  }
  function magnification(b: boolean) {
    enlarged = b;
    if (b) detail(width < 900 ? 2 : 3);
    loupe.setAttribute("aria-pressed", String(b));
    const word = b ? "verkleinern" : "vergrößern";
    loupe.setAttribute("aria-label", "Bauder-Nahaufnahme " + word);
    loupe.querySelector(".rd-lens-btn span")!.textContent = b
      ? "Verkleinern"
      : "Vergrößern";
  }
  function position(e: MouseEvent) {
    const r = loupe.getBoundingClientRect();
    center((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  }
  loupe.addEventListener("pointerdown", (e) => {
    didDrag = false;
    if (e.pointerType === "touch" && enlarged)
      loupe.setPointerCapture(e.pointerId);
  });
  loupe.addEventListener("pointermove", (e) => {
    if (!enlarged) return;
    if (e.pointerType === "touch" && e.buttons === 1) didDrag = true;
    position(e);
  });
  loupe.addEventListener("click", (e) => {
    if (didDrag && e.detail) {
      didDrag = false;
      return;
    }
    if (!enlarged) {
      if (!e.detail || (e.target as HTMLElement).closest(".rd-lens-btn"))
        center(0.5, 0.52);
      else position(e);
    }
    magnification(!enlarged);
  });
  loupe.addEventListener("keydown", (e) => {
    if (!enlarged || !e.key.startsWith("Arrow")) return;
    e.preventDefault();
    e.stopPropagation();
    center(
      fx + (e.key === "ArrowRight" ? 0.09 : e.key === "ArrowLeft" ? -0.09 : 0),
      fy + (e.key === "ArrowDown" ? 0.09 : e.key === "ArrowUp" ? -0.09 : 0),
    );
  });
  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("rd-modal-open");
    magnification(false);
  });
  labels.forEach((l, i) => {
    for (const t of ["mouseenter", "focus", "mouseleave", "blur"])
      l.addEventListener(t, () =>
        groups[i].classList.toggle(
          "rd-hl",
          t === "focus" || t === "mouseenter",
        ),
      );
  });
  let lastW = window.innerWidth,
    resizeRAF = 0;
  function resize() {
    if (lastW === innerWidth && innerWidth < 768) return;
    lastW = innerWidth;
    if (!resizeRAF)
      resizeRAF = requestAnimationFrame(() => {
        resizeRAF = 0;
        fit();
      });
  }
  // Older WebViews fall back to overflow:hidden, which still permits focus
  // scrolling inside the crop. Cancel any internal offset, never page scroll.
  const lockFrame = () => {
    hero.scrollTop = 0;
    hero.scrollLeft = 0;
  };
  hero.addEventListener("scroll", lockFrame, { passive: true });
  function visibility() {
    if (document.hidden) {
      cancel();
      sequence.suspend();
      shown = "";
      warmed = false;
    } else {
      sync();
      if (live) warm();
    }
  }
  const intent = (evt: Event) => {
    if (
      evt.target instanceof Element &&
      evt.target.closest("a,nav,dialog,.rd-skip")
    )
      return;
    if (!warmed && current() <= start + travel) warm();
  };
  window.addEventListener("scroll", sync, { passive: true });
  window.addEventListener("touchstart", intent, { passive: true });
  control.addEventListener("pointerenter", intent);
  document.addEventListener("visibilitychange", visibility);

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("keydown", key);
  window.addEventListener("wheel", cancel, { passive: true });
  window.addEventListener("pointerdown", stopTouch, { passive: true });
  const onMotionChange = () => {
    cancel();
    opted = false;
    root.classList.remove("rd-opted");
    fit();
  };
  reduced.addEventListener("change", onMotionChange);

  root.classList.add("rd-enabled");
  fit();
  progress = target;
  draw();
  return () => {
    disposed = true;
    sequence.dispose();
    cancelAnimationFrame(raf);
    obs.disconnect();
    clearTimeout(restTimer);
    cancelAnimationFrame(resizeRAF);
    document.documentElement.classList.remove("rd-modal-open");
    window.removeEventListener("scroll", sync);
    window.removeEventListener("resize", resize);
    hero.removeEventListener("scroll", lockFrame);
    window.removeEventListener("touchstart", intent);
    control.removeEventListener("pointerenter", intent);
    document.removeEventListener("visibilitychange", visibility);
    window.removeEventListener("wheel", cancel);
    window.removeEventListener("pointerdown", stopTouch);
    window.removeEventListener("keydown", key);
    reduced.removeEventListener("change", onMotionChange);
  };
}

// Generated MP4 byte offsets, camera heights and six label anchors per pose.
// prettier-ignore
const streams={"mini":{"bytes":4638660,"config":"0164001fffe1001c6764001facb201e03cd350202014000003000400000300f03c60c92001000668ebc1b2c8b0fdf8f800","first":1897,"sizes":[93175,805,980,4345,8792,16910,20863,22212,23608,21077,105184,14385,17683,19417,20744,21657,21747,20728,22149,21562,104345,12291,17169,19947,20943,22439,22606,22587,23098,22324,103454,13441,19391,19487,20901,20530,21008,20628,20326,19148,96087,12676,16875,17113,18671,18804,19294,18625,18482,18058,85094,12372,15994,15693,16995,16662,16964,16600,16943,15869,79509,10812,13676,14075,14901,14451,15425,14821,15310,15011,80028,10892,13967,14140,14637,14419,15297,14542,15679,14792,81072,10480,13838,13953,15432,15144,15516,15367,15847,15558,81686,10959,14414,14483,15442,15109,15708,14958,15376,15087,80797,10566,13915,14307,15659,14795,15184,14633,15854,14977,79668,10697,13546,14158,15028,15765,15840,15427,16879,16023,78391,11014,14075,14406,15232,15186,16461,14623,16244,14878,76215,10924,13989,13591,15388,14539,14755,14168,15279,14047,76064,9829,12799,12851,13999,13168,14412,13732,14247,13551,74694,9663,12534,12564,13720,12685,14182,12902,13848,12809,72497,9002,12319,11881,13195,12266,13523,12836,13567,12495,72244,7891,10778,10636,11245,10915,11574,10719,11004,10534,70487,6381,8698,8943,10172,9994,10726,10326,10882,10333,68629,6864,8955,8944,10048,10026,10654,9931,10525,10003,68031,6237,8170,8419,9307,9377,9492,9855,9388,9648,68949,5082,7212,7470,8037,8342,8455,8224,8281,7327,64498,3400,4228,3196,2350],"step":10,"codec":"avc1.64001f","width":960,"height":960},"telefon":{"bytes":9950204,"config":"01640028ffe1001b67640028acb200b405ad3502020140000003004000000f03c60c9201000668ebc1f2c8b0fdf8f800","first":1976,"sizes":[188491,2641,2567,14119,27956,53367,56710,56144,50090,42297,215757,32652,41148,44501,46589,48932,47257,48661,47152,47988,217545,28701,40156,43171,45421,47527,47430,49077,49145,48471,209818,31373,42741,43681,45814,45572,46170,44251,45001,43267,191206,30906,38595,38737,40223,40237,40917,39813,39272,38035,169105,29493,34027,34499,34865,34938,35883,34668,34986,32629,158097,26159,29385,30421,30908,31119,31952,31029,32508,31280,160203,26732,30956,30065,31832,30625,32225,31652,33059,31522,163304,25260,29685,30212,32918,32233,33209,31682,33471,32794,162117,26048,31493,31043,31967,32212,33838,31174,32268,31554,158762,25284,30971,31065,32869,31998,32610,31408,33599,32254,157550,26476,30325,30508,32090,33832,33579,33139,35197,34361,154705,26014,30998,32232,32959,33127,35393,32784,34810,33075,151768,27055,31363,30825,32653,30885,31617,30231,32345,31581,151844,24242,29149,28744,30844,29527,31576,29392,31645,29223,149208,22561,27949,27618,29291,28601,30955,28438,29958,29196,145737,22079,27438,27241,29027,27585,28939,27380,29659,27393,144415,20179,25325,24425,26424,24884,26304,24821,26262,24929,141838,16457,21819,21296,24310,23533,25552,23744,25617,24418,139456,16986,22025,21383,23470,22322,23801,23088,24856,23946,137877,17155,21745,20259,23197,21648,23565,21751,22892,22105,138353,14390,18736,18227,19923,20003,20601,19864,20460,18686,130173,10491,12522,9643,6745],"step":10,"codec":"avc1.640028","width":1440,"height":1440},"breit":{"bytes":16148836,"config":"01640028ffe1001c67640028acb200f0044fcb3502020140000003004000000f03c60c9201000668ebc08cb22cfdf8f800","first":2077,"sizes":[234489,2896,2538,19854,45228,84269,82832,76771,67443,58957,277477,47501,51446,52636,57871,59828,60853,61475,64857,66018,279131,48108,58901,63447,65781,67121,68374,68514,68847,66368,269505,46981,59686,59346,62634,60843,61256,58792,61309,57233,253179,43312,53638,51880,55166,53903,56238,52304,54884,51183,239231,43472,50745,48699,51869,51882,54765,53118,55761,52500,239013,48932,53561,52067,55791,53751,57636,55237,57659,54933,244594,52337,57239,54489,56842,54276,58751,56642,58684,56982,251782,51159,56558,54524,58386,56874,60893,56814,59692,58195,249479,51682,57864,55870,58256,55911,59952,55199,57949,55068,245793,50096,56938,54340,57526,55075,57495,55571,59191,55806,241846,49827,53688,52147,56458,57478,58943,56916,60562,57348,237688,49998,54727,55419,57120,56346,61096,55949,60503,56850,236625,51659,55870,53135,56930,53569,56667,52908,58711,54816,237580,49815,54315,51579,55241,52217,56666,53523,58531,53381,234862,47585,55071,51164,55836,52024,55605,51835,55201,53065,230052,45163,53957,51009,55708,52090,55945,52441,55540,51954,229653,44726,51513,48243,51899,48078,52356,48734,50928,46971,225469,39149,46776,43680,48856,45641,49618,46298,48883,46164,222494,41094,47886,43179,47665,44437,47954,45235,49767,45264,221744,41243,46149,42474,47296,44594,47263,44309,46582,42554,221072,37548,43905,41741,45057,42963,45351,41177,43153,39224,206447,28570,32027,23946,16507],"step":10,"codec":"avc1.640028","width":1920,"height":1080},"uhd":{"bytes":63733821,"config":"01640033ffe1001d67640033acb200780087d350202014000003000400000300f03c60c92001000668ebc08cb22cfdf8f800","first":2690,"sizes":[721203,8949,9359,61080,203602,306790,270001,255121,210224,161342,926697,135379,157209,169478,172670,175845,195199,183219,190552,200140,874265,162889,190326,215247,220162,223943,214125,216191,234529,219071,840463,197933,211895,209003,218492,214999,216180,215839,221606,223396,862015,193015,217515,206589,212312,207267,214406,223430,215781,211764,827398,205660,217900,213564,215978,215659,242187,219701,242276,214615,792921,225486,224950,225872,245815,242128,246745,243909,248387,249992,852691,241095,253767,242479,247270,244661,252472,250560,257284,249245,863251,235698,248443,238517,248297,249196,253969,252392,252392,252283,844352,233332,249487,238804,243744,240777,249537,239574,244576,239663,817381,225346,239183,234122,237826,233920,235799,237093,237578,233800,789174,225460,225845,224757,229198,233962,233795,238637,238873,237100,779351,223197,227561,230182,230752,234012,242655,236340,240335,234714,777768,226523,232754,225557,234382,229304,236205,233224,241441,236493,789782,227364,232742,227650,231769,228524,235802,231762,237601,232887,784252,231845,238249,227887,236112,230791,241560,235709,243595,237719,784899,229799,246631,235317,246325,240011,247804,243174,248627,240068,788731,230306,238803,228949,237516,230043,238941,230770,237251,228934,784725,222012,233743,224550,234471,225873,232235,231271,240225,230944,778066,226076,236624,221342,233567,224817,234857,225988,234999,227591,779961,216941,230780,215979,227786,221010,227738,219927,228743,217227,772437,209314,224704,210182,221483,213951,220888,211483,215838,200120,744422,185310,179224,138849,105100],"step":10,"codec":"avc1.640033","width":3840,"height":2160}}
// prettier-ignore
const heights=[3840,3840,3840,3840,3840,3840,3840,3840,3840,3840,3840,3840,3840,3840,3838,3832,3824,3812,3798,3780,3758,3734,3708,3680,3648,3616,3580,3542,3504,3462,3420,3376,3332,3286,3238,3190,3142,3092,3044,2994,2944,2894,2846,2796,2748,2700,2654,2608,2564,2520,2480,2440,2402,2366,2332,2300,2272,2246,2224,2204,2188,2176,2166,2162,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160]
// prettier-ignore
const points=[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[[0.41405,0.16218],[0.39206,0.44682],[0.44574,0.73651],[0.45122,0.85383],[0.45439,0.93573],[0.48141,0.96518]],[[0.41558,0.16115],[0.39331,0.44228],[0.44579,0.7283],[0.45125,0.84749],[0.45441,0.93178],[0.48119,0.96338]],[[0.41706,0.16007],[0.39453,0.43784],[0.44583,0.72036],[0.45128,0.84122],[0.45442,0.92786],[0.48099,0.96162]],[[0.4185,0.15898],[0.39571,0.43353],[0.44587,0.71269],[0.45131,0.83505],[0.45443,0.92398],[0.48079,0.95989]],[[0.4199,0.15788],[0.39685,0.42936],[0.44592,0.70532],[0.45134,0.82898],[0.45445,0.92015],[0.48062,0.95821]],[[0.42128,0.1568],[0.39795,0.42535],[0.44597,0.69826],[0.45138,0.82301],[0.45448,0.91637],[0.48045,0.95657]],[[0.42261,0.15575],[0.39902,0.42152],[0.44603,0.69154],[0.45142,0.81717],[0.45451,0.91264],[0.48031,0.95497]],[[0.42392,0.15474],[0.40007,0.41789],[0.44609,0.68517],[0.45147,0.81147],[0.45454,0.90897],[0.48019,0.95342]],[[0.42519,0.15381],[0.40108,0.41447],[0.44616,0.67918],[0.45153,0.8059],[0.45459,0.90536],[0.48009,0.95191]],[[0.42645,0.15295],[0.40206,0.41129],[0.44625,0.67359],[0.4516,0.80049],[0.45465,0.90183],[0.48001,0.95045]],[[0.42767,0.15216],[0.40302,0.40832],[0.44634,0.66837],[0.45169,0.79524],[0.45472,0.89837],[0.47996,0.94904]],[[0.42888,0.15138],[0.40396,0.40551],[0.44645,0.66347],[0.45178,0.79017],[0.45481,0.89499],[0.47994,0.94768]],[[0.43006,0.15062],[0.40487,0.40287],[0.44658,0.65891],[0.4519,0.78528],[0.45491,0.89169],[0.47995,0.94637]],[[0.43122,0.14982],[0.40576,0.40035],[0.44672,0.65462],[0.45203,0.78059],[0.45504,0.88848],[0.47999,0.94511]],[[0.43237,0.14885],[0.40663,0.39781],[0.44688,0.65048],[0.45218,0.7761],[0.45518,0.88536],[0.48006,0.94391]],[[0.4335,0.14772],[0.40748,0.39525],[0.44706,0.64648],[0.45236,0.77184],[0.45535,0.88234],[0.48017,0.94277]],[[0.43462,0.14642],[0.40832,0.39269],[0.44727,0.64264],[0.45256,0.76781],[0.45554,0.87942],[0.48032,0.94168]],[[0.43573,0.14497],[0.40914,0.39013],[0.44749,0.63897],[0.45279,0.76402],[0.45576,0.87662],[0.48052,0.94066]],[[0.43683,0.14337],[0.40995,0.38758],[0.44775,0.63549],[0.45305,0.7605],[0.45601,0.87392],[0.48076,0.93969]],[[0.43793,0.14162],[0.41074,0.38505],[0.44804,0.6322],[0.45334,0.75726],[0.45629,0.87135],[0.48104,0.93879]],[[0.43902,0.13997],[0.41153,0.38271],[0.44834,0.62921],[0.45365,0.75436],[0.4566,0.86891],[0.48136,0.93794]],[[0.44008,0.13868],[0.4123,0.38077],[0.44864,0.62665],[0.45395,0.75187],[0.45689,0.86661],[0.48167,0.93711]],[[0.44112,0.13764],[0.41306,0.3791],[0.44894,0.62438],[0.45426,0.74967],[0.45719,0.86448],[0.48197,0.93631]],[[0.44212,0.13673],[0.41379,0.37758],[0.44924,0.62229],[0.45456,0.74764],[0.45749,0.86251],[0.48228,0.93553]],[[0.4431,0.13597],[0.41451,0.37623],[0.44954,0.62039],[0.45486,0.74579],[0.45777,0.86073],[0.48257,0.93479]],[[0.44404,0.13536],[0.41521,0.37507],[0.44982,0.61869],[0.45515,0.74414],[0.45806,0.85913],[0.48286,0.93407]],[[0.44495,0.13492],[0.41588,0.37408],[0.4501,0.6172],[0.45543,0.74269],[0.45833,0.85774],[0.48314,0.93338]],[[0.44582,0.13465],[0.41653,0.3733],[0.45038,0.61593],[0.45571,0.74147],[0.4586,0.85657],[0.48342,0.93272]],[[0.44666,0.13456],[0.41715,0.37273],[0.45064,0.61491],[0.45598,0.74047],[0.45886,0.85562],[0.48368,0.93209]],[[0.44745,0.13463],[0.41774,0.37234],[0.45089,0.6141],[0.45623,0.73969],[0.45911,0.85489],[0.48393,0.9315]],[[0.4482,0.13473],[0.4183,0.372],[0.45113,0.61335],[0.45648,0.73898],[0.45935,0.85421],[0.48417,0.93093]],[[0.4489,0.13482],[0.41883,0.37168],[0.45136,0.61263],[0.45671,0.7383],[0.45957,0.85357],[0.4844,0.93039]],[[0.44955,0.13491],[0.41931,0.37138],[0.45158,0.61196],[0.45692,0.73765],[0.45978,0.85297],[0.48461,0.92989]],[[0.45015,0.135],[0.41977,0.37109],[0.45177,0.61132],[0.45712,0.73704],[0.45997,0.85241],[0.48481,0.92942]],[[0.4507,0.13508],[0.42018,0.37082],[0.45196,0.61072],[0.4573,0.73648],[0.46015,0.85188],[0.48499,0.92898]]]
