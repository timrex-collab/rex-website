// The standard MP4s are seekable without WebCodecs as well. A small sample table
// lets supported browsers request just the blocks around the current scroll point.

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
export function format(width: number, height: number, pixel: number) {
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
export type Shot = { id: number; image: Img; square: boolean };
export type Stream = {
  bytes: number;
  config: string;
  first: number;
  sizes: number[];
  step: number;
  codec: string;
  width: number;
  height: number;
};
// Other pages reuse the loader with their own film: 30 fps, key frame every 10.
export type Media = { base: string; streams: Record<string, Stream> };
// Encoded video kept in memory while the tour is off screen. Decoded frames are
// always released, they are the expensive part.
const retainLimit = 32e6;
const grp = (n: number) => Math.floor(n / 10);
function imageUrl(id: string) {
  return "/dach/" + id + ".webp";
}
export class Sequence {
  private key: string;
  private media: Media;
  private mode: "start" | "avc" | "movie" | "stills" = "start";
  private get index() {
    return this.media.streams[this.key];
  }
  /** Last frame and last group of ten in this film. */
  private last: number;
  private end: number;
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
    if (n > this.last - 6 && this.photo) return 1;
    const ready = (steps: number) =>
      !!this.samples[Math.min(this.last, Math.max(0, n + this.dir * steps))];
    // Estimate the amount of time needed for the next second of camera travel.
    // Ramp gently towards a sustainable speed rather than alternating stalls and jumps.
    const trail = Math.min(this.last + 1, n + 44);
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

  constructor(
    key: string,
    redraw: () => void,
    media: Media = { base: "/dach/", streams },
  ) {
    this.key = key;
    this.media = media;
    this.redraw = redraw;
    let sum = this.index.first;
    for (const size of this.index.sizes) {
      this.offsets.push(sum);
      sum += size;
    }
    this.offsets.push(sum);
    this.last = this.index.sizes.length - 1;
    this.end = grp(this.last);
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
    img.src = this.media.base + "aufbau-" + variant + ".webp";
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
      g > this.end ||
      this.jobs.has(g) ||
      this.samples[g * 10] ||
      this.jobs.size >= 6
    )
      return;
    let hi = g;
    while (
      hi < Math.min(end, this.end) &&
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
      until = Math.min(this.last + 1, 10 * (hi + 1));
    const begin = this.offsets[one],
      stop = this.offsets[until];
    const consume = async () => {
      if (!this.transferStart) this.transferStart = performance.now();
      const r = await fetch(this.media.base + this.key + ".mp4", {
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
      for (
        let n = entire ? 0 : one;
        n < (entire ? this.last + 1 : until);
        n++
      ) {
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
        for (let j = ahead; j <= g + aheadCount && j <= this.end; j++) {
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
        ahead > this.end ||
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
      for (
        let j = target * 10;
        j < Math.min(this.last + 1, target * 10 + 10);
        j++
      ) {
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
    v.src = this.media.base + this.key + ".mp4";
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
    if (k >= this.last - 8) this.warmPhoto();
    for (const i of [k, k + this.dir * hop, k + this.dir * 2 * hop]) {
      if (this.backup.has(i) || i < 0 || i > this.last - 4) continue;
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (!this.dead) this.redraw();
      };
      this.backup.set(i, img);
      img.src = this.media.base + "still/" + i + ".webp";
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
    const n = Math.max(0, Math.min(this.last, Math.round(pos)));
    if (n !== this.aim) {
      this.dir = n > this.aim ? 1 : -1;
      if (Math.abs(this.aim - n) > 30) this.forgetFar(grp(n));
      this.aim = n;
    }
    this.active = running;
    if (n >= this.last - 31) this.warmPhoto();
    if (n === this.last && this.photo) {
      if (!running && this.mode === "avc" && this.pending < 0) {
        // Full-resolution poster remains on the canvas while readers inspect the roof.
        for (const [id, f] of Array.from(this.frames)) {
          f.close();
          this.frames.delete(id);
        }
      }
      return { near: this.picture(this.last, this.photo) };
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
  // Keeping the loaded sections avoids downloading them again on every return.
  suspend(keep = false) {
    if (this.dead) return;
    this.dropDecode();
    this.stopLoads();
    this.removeMovie();
    this.backup.clear();
    if (!keep || this.index.bytes > retainLimit) this.samples = [];
    this.mode = "start";
  }
  dispose() {
    this.suspend();
    this.samples = [];
    this.photo = this.post = undefined;
    this.dead = true;
  }
}

export const clamp = (n: number) => Math.min(1, Math.max(0, n));
export const fade = (lo: number, hi: number, t: number) => {
  const a = clamp((t - lo) / (hi - lo));
  return a * a * (3 - 2 * a);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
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
    sequence.suspend(true);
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
      // Phones give everything back in the background so the tab survives.
      sequence.suspend(window.innerWidth >= 768);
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
const streams={"mini":{"bytes":3515215,"config":"0164001fffe1001c6764001facb201e03cd350202014000003000400000300f03c60c92001000668ebc132c8b0fdf8f800","first":1882,"sizes":[82801,793,740,2664,5216,11226,14252,15467,16074,14148,91496,9298,12029,13139,14105,14526,14855,14168,15001,14340,89318,7158,10742,13012,13977,15449,15688,16143,16424,15825,88946,8439,12952,13089,14629,14649,14992,14689,14630,13364,82949,8306,11978,12201,13346,13499,14144,13480,13169,12778,73262,8316,11128,11166,12094,11887,11946,12018,12013,11092,68733,6845,9191,9620,10459,10304,10950,10366,10725,10065,68680,7207,9605,9785,10101,10133,10683,10280,11044,10133,69983,7015,9526,9498,10673,10528,10988,10716,11324,10652,70454,7293,9794,10016,10739,10700,11037,10545,10693,10362,69626,6907,9448,9495,10695,10183,10753,10222,11103,10554,69174,7035,9466,9879,10524,11082,11192,10950,11969,11169,68003,7477,9734,9921,10940,10660,11774,10305,11509,10492,66175,7400,9841,9606,10733,10329,10416,10057,10825,9911,66085,6565,8865,8828,9895,9346,10011,9582,9898,9473,65197,6277,8749,8520,9398,8907,9912,8957,9858,8811,63222,5567,8407,8058,9302,8498,9493,8938,9389,8724,63178,4638,7192,7067,7449,7292,8051,7411,7571,6884,61849,3814,5508,5720,6681,6621,7002,6759,7223,6605,60555,3777,5575,5578,6509,6315,6804,6442,6755,6420,59503,3290,4951,4982,5626,6125,6095,6231,5934,6321,60436,2773,4427,4467,4925,5276,5350,5151,5188,4364,56233,1832,2343,2027,1302],"step":10,"codec":"avc1.64001f","width":960,"height":960},"telefon":{"bytes":5964144,"config":"01640028ffe1001b67640028acb200b405ad3502020140000003004000000f03c60c9201000668ebc3cb22c0fdf8f800","first":1889,"sizes":[138371,2688,1656,6129,13429,29489,30600,30372,25805,22162,153369,15696,20925,23729,24402,26789,25504,26819,26221,26000,152468,12566,19929,22125,24198,26976,26270,27226,27839,26869,146480,15073,22325,23908,25482,25084,26253,25365,26240,24058,135210,15562,21211,22031,22972,23502,23569,23016,23071,21423,118527,15270,19072,19452,20130,19902,20185,19911,19586,18158,111868,12987,15367,16902,17082,17024,17926,16934,17569,16912,113090,12908,16030,16500,16968,16530,17346,17269,17657,16622,114618,12364,15873,16474,18068,17372,17959,17163,17965,17077,113252,12576,16641,16642,17373,17473,18374,16846,17251,16343,111334,12203,15966,16405,17747,16981,17716,16986,18059,16937,111879,13041,16129,16489,17320,18566,18466,18303,19499,18568,109613,13206,16404,17145,18221,18265,19534,18198,19274,17829,107901,13937,17178,16918,17839,17340,17294,16825,17739,17059,108865,12179,15476,15749,16700,16424,17210,16275,16689,15445,107283,11313,14878,15006,15965,15377,16735,15457,16053,15383,104942,10703,14220,14579,15595,14961,15401,14987,15706,14288,104634,9117,13127,12858,13452,13011,13605,13100,13316,12934,102994,7255,10566,10639,11923,11980,13047,12130,12840,11959,100914,7161,10212,10606,11435,11191,11849,11380,11826,11529,100740,6839,10044,9726,11237,10819,11150,10893,11146,10625,101467,5964,8588,8752,9464,9498,9971,9788,9724,8576,94431,4085,5150,4163,2824],"step":10,"codec":"avc1.640028","width":1440,"height":1440},"breit":{"bytes":9849964,"config":"01640028ffe1001c67640028acb200f0044fcb3502020140000003004000000f03c60c9201000668ebc172c8b0fdf8f800","first":1958,"sizes":[186839,2611,1365,10066,30060,58474,53283,45534,38106,33293,215657,20967,26934,29870,33871,35847,37760,38151,39775,40971,215012,21068,31652,37351,39335,41931,41902,42918,43224,41028,206115,20977,32949,34312,37322,36781,37561,35845,37454,34678,191838,20397,29215,30008,31858,32489,33210,32037,32480,30074,178436,21648,27596,28772,30335,30210,31762,30777,32238,30254,177984,23799,28763,30471,31737,31217,32423,31388,32445,30649,181005,25531,31090,30638,31480,30775,33071,31575,32996,31639,186088,25462,30655,31253,33238,32260,34284,32250,34038,32510,185222,25727,31593,31522,32720,32522,33753,32221,32672,31445,184198,25148,31162,30984,33238,31854,32117,31603,33512,31889,181137,24995,29943,30106,31328,33766,33089,32909,34739,33433,178350,25688,30109,32483,32218,32812,35434,32160,35120,32224,178055,26379,30527,29859,31620,30217,30696,29434,32061,30405,178995,23297,28065,27932,29358,27889,30472,28709,31082,28482,176226,21820,27882,27088,28342,27576,29624,27741,28659,27793,172943,19844,26779,26021,27812,26891,28721,27000,28308,26465,173369,18196,24163,23184,25580,23654,25501,23669,24650,22723,169718,13886,19974,19633,22184,21044,22988,21297,22699,21305,165918,13224,20294,18946,21889,20326,22123,20901,22740,20874,165840,12463,18793,18337,20343,19398,20999,20225,21232,19459,164018,11142,16978,16415,18908,18576,18755,17244,17770,16527,153105,8139,11245,8450,5582],"step":10,"codec":"avc1.640028","width":1920,"height":1080},"uhd":{"bytes":26804844,"config":"01640033ffe1001d67640033acb200780087d350202014000003000400000300f03c60c92001000668ebc3cb22c0fdf8f800","first":2067,"sizes":[391079,9007,5183,22226,95049,152840,131232,110728,82525,59022,495232,44573,59241,69033,75782,79629,83019,82803,85927,86782,489088,53572,75396,84859,91060,94564,94358,95407,97497,91832,471117,60124,82096,85111,90989,88570,91730,87677,89208,82345,455196,60835,77947,78995,80780,79492,82227,78216,78339,72508,430640,65909,76602,76254,78280,77862,81727,79755,80605,74969,430797,72447,81960,82027,84018,83747,84441,82103,85315,81280,455822,84008,91017,87522,87028,84641,88961,86451,86443,81395,468671,83770,89927,86653,91635,89767,91963,87456,88769,83611,459887,81171,90431,86347,87531,86939,88658,83437,84162,80684,448740,76354,87255,85414,86366,84004,83948,83889,83678,79981,440847,77905,80992,81816,83928,88336,84842,86047,87099,83530,443009,77485,83570,86826,85731,87874,91358,86680,88273,83408,446375,79302,86037,84883,86768,84643,85184,82811,87465,82343,460897,77964,84916,83158,84409,81292,86383,81507,83574,80553,460913,78976,85894,82541,84820,82552,86878,82831,85115,81463,465340,74413,89650,84869,89719,86253,88090,85109,87344,81905,474048,75037,85632,81655,84997,81021,84095,80447,81811,76359,475242,67814,80760,77467,82258,78237,80551,78201,80789,75122,474580,70808,84404,76952,82742,77691,79051,75581,78711,73879,473960,67264,80120,75630,79000,74763,77100,74462,76893,71415,470787,63794,74066,72290,77566,73611,75266,70968,72748,65944,447728,58313,58165,43572,29544],"step":10,"codec":"avc1.640033","width":3840,"height":2160}};
// prettier-ignore
const heights=[3840,3840,3840,3840,3840,3840,3840,3840,3840,3840,3840,3840,3840,3840,3838,3832,3824,3812,3798,3780,3758,3734,3708,3680,3648,3616,3580,3542,3504,3462,3420,3376,3332,3286,3238,3190,3142,3092,3044,2994,2944,2894,2846,2796,2748,2700,2654,2608,2564,2520,2480,2440,2402,2366,2332,2300,2272,2246,2224,2204,2188,2176,2166,2162,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160,2160];
// prettier-ignore
const points=[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[[0.41405,0.16218],[0.39206,0.44682],[0.44574,0.73651],[0.45122,0.85383],[0.45439,0.93573],[0.48141,0.96518]],[[0.41558,0.16115],[0.39331,0.44228],[0.44579,0.7283],[0.45125,0.84749],[0.45441,0.93178],[0.48119,0.96338]],[[0.41706,0.16007],[0.39453,0.43784],[0.44583,0.72036],[0.45128,0.84122],[0.45442,0.92786],[0.48099,0.96162]],[[0.4185,0.15898],[0.39571,0.43353],[0.44587,0.71269],[0.45131,0.83505],[0.45443,0.92398],[0.48079,0.95989]],[[0.4199,0.15788],[0.39685,0.42936],[0.44592,0.70532],[0.45134,0.82898],[0.45445,0.92015],[0.48062,0.95821]],[[0.42128,0.1568],[0.39795,0.42535],[0.44597,0.69826],[0.45138,0.82301],[0.45448,0.91637],[0.48045,0.95657]],[[0.42261,0.15575],[0.39902,0.42152],[0.44603,0.69154],[0.45142,0.81717],[0.45451,0.91264],[0.48031,0.95497]],[[0.42392,0.15474],[0.40007,0.41789],[0.44609,0.68517],[0.45147,0.81147],[0.45454,0.90897],[0.48019,0.95342]],[[0.42519,0.15381],[0.40108,0.41447],[0.44616,0.67918],[0.45153,0.8059],[0.45459,0.90536],[0.48009,0.95191]],[[0.42645,0.15295],[0.40206,0.41129],[0.44625,0.67359],[0.4516,0.80049],[0.45465,0.90183],[0.48001,0.95045]],[[0.42767,0.15216],[0.40302,0.40832],[0.44634,0.66837],[0.45169,0.79524],[0.45472,0.89837],[0.47996,0.94904]],[[0.42888,0.15138],[0.40396,0.40551],[0.44645,0.66347],[0.45178,0.79017],[0.45481,0.89499],[0.47994,0.94768]],[[0.43006,0.15062],[0.40487,0.40287],[0.44658,0.65891],[0.4519,0.78528],[0.45491,0.89169],[0.47995,0.94637]],[[0.43122,0.14982],[0.40576,0.40035],[0.44672,0.65462],[0.45203,0.78059],[0.45504,0.88848],[0.47999,0.94511]],[[0.43237,0.14885],[0.40663,0.39781],[0.44688,0.65048],[0.45218,0.7761],[0.45518,0.88536],[0.48006,0.94391]],[[0.4335,0.14772],[0.40748,0.39525],[0.44706,0.64648],[0.45236,0.77184],[0.45535,0.88234],[0.48017,0.94277]],[[0.43462,0.14642],[0.40832,0.39269],[0.44727,0.64264],[0.45256,0.76781],[0.45554,0.87942],[0.48032,0.94168]],[[0.43573,0.14497],[0.40914,0.39013],[0.44749,0.63897],[0.45279,0.76402],[0.45576,0.87662],[0.48052,0.94066]],[[0.43683,0.14337],[0.40995,0.38758],[0.44775,0.63549],[0.45305,0.7605],[0.45601,0.87392],[0.48076,0.93969]],[[0.43793,0.14162],[0.41074,0.38505],[0.44804,0.6322],[0.45334,0.75726],[0.45629,0.87135],[0.48104,0.93879]],[[0.43902,0.13997],[0.41153,0.38271],[0.44834,0.62921],[0.45365,0.75436],[0.4566,0.86891],[0.48136,0.93794]],[[0.44008,0.13868],[0.4123,0.38077],[0.44864,0.62665],[0.45395,0.75187],[0.45689,0.86661],[0.48167,0.93711]],[[0.44112,0.13764],[0.41306,0.3791],[0.44894,0.62438],[0.45426,0.74967],[0.45719,0.86448],[0.48197,0.93631]],[[0.44212,0.13673],[0.41379,0.37758],[0.44924,0.62229],[0.45456,0.74764],[0.45749,0.86251],[0.48228,0.93553]],[[0.4431,0.13597],[0.41451,0.37623],[0.44954,0.62039],[0.45486,0.74579],[0.45777,0.86073],[0.48257,0.93479]],[[0.44404,0.13536],[0.41521,0.37507],[0.44982,0.61869],[0.45515,0.74414],[0.45806,0.85913],[0.48286,0.93407]],[[0.44495,0.13492],[0.41588,0.37408],[0.4501,0.6172],[0.45543,0.74269],[0.45833,0.85774],[0.48314,0.93338]],[[0.44582,0.13465],[0.41653,0.3733],[0.45038,0.61593],[0.45571,0.74147],[0.4586,0.85657],[0.48342,0.93272]],[[0.44666,0.13456],[0.41715,0.37273],[0.45064,0.61491],[0.45598,0.74047],[0.45886,0.85562],[0.48368,0.93209]],[[0.44745,0.13463],[0.41774,0.37234],[0.45089,0.6141],[0.45623,0.73969],[0.45911,0.85489],[0.48393,0.9315]],[[0.4482,0.13473],[0.4183,0.372],[0.45113,0.61335],[0.45648,0.73898],[0.45935,0.85421],[0.48417,0.93093]],[[0.4489,0.13482],[0.41883,0.37168],[0.45136,0.61263],[0.45671,0.7383],[0.45957,0.85357],[0.4844,0.93039]],[[0.44955,0.13491],[0.41931,0.37138],[0.45158,0.61196],[0.45692,0.73765],[0.45978,0.85297],[0.48461,0.92989]],[[0.45015,0.135],[0.41977,0.37109],[0.45177,0.61132],[0.45712,0.73704],[0.45997,0.85241],[0.48481,0.92942]],[[0.4507,0.13508],[0.42018,0.37082],[0.45196,0.61072],[0.4573,0.73648],[0.46015,0.85188],[0.48499,0.92898]]];
