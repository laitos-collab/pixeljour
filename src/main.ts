import { device } from "@shared/device";
import { measure } from "@busy-app/busy-lib";
import manifest from "./appmeta/manifest.json";
import { ARTS, frameXpm } from "./art";

// Pixel du jour: each day a famous artwork or monument, redrawn in 72x16 pixels.
// The name shows on the front for a few seconds, then the picture alone. The back tells its story.
// Wheel: other days. OK: the name again. Start: today.

const APP = manifest.id;
const NAME_MS = 5000;
const BACK_W = 146;

const report = (err: unknown) =>
  console.error(`${APP}: ${err instanceof Error ? err.message : String(err)}`);

function today(): number {
  const d = new Date();
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}

function wrap(text: string, maxLines: number): string[] {
  // One measure per word (measuring whole lines again and again is slow on the BUSY Bar).
  const width = (s: string) => measure({ type: "text", id: "m", text: s, font: "small" } as never).width;
  const space = width("a a") - width("aa");
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  let lineW = 0;
  for (const w of words) {
    const ww = width(w);
    if (line && lineW + space + ww > BACK_W) {
      lines.push(line);
      line = w;
      lineW = ww;
    } else {
      lineW = line ? lineW + space + ww : ww;
      line = line ? line + " " + w : w;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = kept[maxLines - 1].replace(/\s*\S*$/, "") + "...";
    return kept;
  }
  return lines;
}
let offset = 0;
let shownDay = -1;
let stopped = false;
let nameTimer: ReturnType<typeof setTimeout> | null = null;
let dayTimer: ReturnType<typeof setTimeout> | null = null;
let drawing: Promise<void> = Promise.resolve();

function queue(work: () => Promise<unknown>): void {
  drawing = drawing.then(work).then(() => undefined).catch(report);
}

function artFor(day: number) {
  const n = ARTS.length;
  return ARTS[((day % n) + n) % n];
}

// Turning the wheel fast asks for many frames: only the last one is drawn, one at a time.
let scheduled = false;
let wantName = false;

function draw(withName: boolean): void {
  wantName = wantName || withName;
  if (scheduled) return;
  scheduled = true;
  drawing = drawing
    .then(() => {
      scheduled = false;
      const name = wantName;
      wantName = false;
      if (!stopped) return render(name);
    })
    .catch(report);
}

async function render(withName: boolean): Promise<void> {
  const day = today() + offset;
  shownDay = day;
  const art = artFor(day);
  const front: unknown[] = [{ id: "art", type: "xpmbitmap", x: 0, y: 0, align: "top_left", z_index: 0, data: frameXpm(art, frame) }];
  if (withName) {
    front.push(
      { id: "band", type: "rectangle", x: 0, y: 7, width: 72, height: 9, fill: "solid", fill_colors: ["#000000D0"], border_width: 0, z_index: 1 },
      { id: "name", type: "text", text: art.name, font: "small", color: "#FFFFFFFF", x: 1, y: 7, align: "top_left", width: 70, scroll_rate: 1800, scroll_start_delay: 700, scroll_repeat_delay: 1000, z_index: 2 },
    );
  }
  await device.DisplayDraw({ application_name: APP, priority: 50, elements: front } as never);
  if (stopped) return;
  if (withName) {
    if (nameTimer !== null) clearTimeout(nameTimer);
    nameTimer = setTimeout(() => {
      nameTimer = null;
      if (!stopped) queue(() => device.DisplayClear({ application_name: APP, element_ids: ["band", "name"] } as never));
    }, NAME_MS + Math.max(0, art.name.length - 12) * 250);
  }

  const lines = wrap(art.fact, 4);
  const when = offset === 0 ? "Aujourd'hui" : offset === -1 ? "Hier" : offset === 1 ? "Demain" : offset > 0 ? `Dans ${offset} jours` : `Il y a ${-offset} jours`;
  const t = (id: string, text: string, y: number, font: string, extra?: object) => ({
    id, type: "text", text: text || " ", font, color: "#FFFFFFFF", x: 1, y, align: "top_left", display: "back", ...extra,
  });
  const back: unknown[] = [
    t("b-name", art.name, 0, "bold", { width: BACK_W, scroll_rate: 1500, scroll_start_delay: 1500, scroll_repeat_delay: 2000 }),
    t("b-where", art.where, 13, "tiny"),
    t("b-when", `${when} - molette: autres jours`, 73, "tiny"),
  ];
  for (let i = 0; i < 4; i++) back.push(t(`b-l${i}`, lines[i] || " ", 24 + i * 11, "small"));
  await device.DisplayDraw({ application_name: APP, priority: 50, elements: back } as never);
}

// Some pictures move a little (stars, waves, a lighthouse): 2 frames a second, one frame in flight at most,
// and only the picture is sent again.
let frame = 0;
let animBusy = false;
let animTimer: ReturnType<typeof setInterval> | null = null;

function tick(): void {
  if (stopped || animBusy || scheduled) return;
  const art = artFor(today() + offset);
  if (!art.animated) return;
  frame++;
  animBusy = true;
  device
    .DisplayDraw({ application_name: APP, priority: 50, elements: [{ id: "art", type: "xpmbitmap", x: 0, y: 0, align: "top_left", z_index: 0, data: frameXpm(art, frame) }] } as never)
    .catch(report)
    .then(() => {
      animBusy = false;
    });
}

/** Checks once a minute whether a new day has begun. */
function watchDay(): void {
  dayTimer = null;
  if (stopped) return;
  if (today() + offset !== shownDay) draw(true);
  dayTimer = setTimeout(watchDay, 60000);
}

function main(): void {
  draw(true);
  dayTimer = setTimeout(watchDay, 60000);
  animTimer = setInterval(tick, 500);

  const unbind = listen("input", (event) => {
    if (stopped) return;
    if (event.key === "encoder") {
      offset += event.delta;
      draw(true);
      return;
    }
    if (event.action !== "short") return;
    if (event.key === "ok") draw(true);
    else if (event.key === "start") {
      offset = 0;
      draw(true);
    } else if (event.key === "back") {
      stopped = true;
      if (nameTimer !== null) clearTimeout(nameTimer);
      if (dayTimer !== null) clearTimeout(dayTimer);
      if (animTimer !== null) clearInterval(animTimer);
      nameTimer = dayTimer = null;
      animTimer = null;
      setTimeout(unbind, 0);
    }
  });
}

main();
