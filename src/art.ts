// The pictures of Pixel du jour: original 72x16 pixel renditions, drawn in code for this app.
// Each one paints a grid of palette keys with a few shapes; frameXpm() turns it into an XPM2 bitmap.

export const W = 72;
export const H = 16;

export interface Art {
  name: string; // shown on the front and the back
  where: string; // artist or place, and date
  fact: string; // one or two sentences for the back
  palette: Record<string, string>;
  /** Paints the picture; `f` counts the frames of the animated ones (2 a second). */
  paint: (c: Canvas, f: number) => void;
  animated?: boolean;
}

export class Canvas {
  grid: string[][] = [];
  constructor(fill: string) {
    for (let y = 0; y < H; y++) {
      const row: string[] = [];
      for (let x = 0; x < W; x++) row.push(fill);
      this.grid.push(row);
    }
  }
  px(x: number, y: number, c: string): void {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && x < W && y >= 0 && y < H) this.grid[y][x] = c;
  }
  rect(x: number, y: number, w: number, h: number, c: string): void {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c);
  }
  hline(x0: number, x1: number, y: number, c: string): void {
    for (let x = x0; x <= x1; x++) this.px(x, y, c);
  }
  vline(x: number, y0: number, y1: number, c: string): void {
    for (let y = y0; y <= y1; y++) this.px(x, y, c);
  }
  /** Rows painted with one key each, top to bottom (a sky, say). */
  bands(keys: string, from = 0): void {
    for (let i = 0; i < keys.length; i++) this.hline(0, W - 1, from + i, keys.charAt(i));
  }
  /** A filled triangle standing on its base: apex (ax, ay), base from x0 to x1 on row by. */
  tri(ax: number, ay: number, x0: number, x1: number, by: number, c: string, shade?: string): void {
    for (let y = ay; y <= by; y++) {
      const t = by === ay ? 1 : (y - ay) / (by - ay);
      const l = Math.round(ax + (x0 - ax) * t);
      const r = Math.round(ax + (x1 - ax) * t);
      for (let x = l; x <= r; x++) this.px(x, y, shade && x > ax ? shade : c);
    }
  }
  disc(cx: number, cy: number, r: number, c: string): void {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) this.px(x, y, c);
  }
  /** Rows of text drawn at (x, y); '.' leaves the pixel alone. */
  sprite(x: number, y: number, rows: string[]): void {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++) {
        const c = rows[j].charAt(i);
        if (c !== ".") this.px(x + i, y + j, c);
      }
  }
}

export function frameXpm(art: Art, f = 0): string {
  const c = new Canvas(Object.keys(art.palette)[0]);
  art.paint(c, f);
  const keys = Object.keys(art.palette);
  const lines = ["! XPM2", `${W} ${H} ${keys.length} 1`];
  for (const k of keys) lines.push(`${k} c ${art.palette[k]}`);
  for (const row of c.grid) lines.push(row.join(""));
  return lines.join("\n");
}

/** A fixed scatter of stars, the same every time. */
function stars(c: Canvas, key: string, maxY: number, seed: number, count: number): void {
  let s = seed;
  for (let i = 0; i < count; i++) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const x = s % W;
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const y = s % (maxY + 1);
    c.px(x, y, key);
  }
}

export const ARTS: Art[] = [
  {
    name: "Tour Eiffel",
    where: "Paris, France - 1889",
    fact: "Construite pour l'Exposition universelle de 1889. Le soir, elle scintille cinq minutes au debut de chaque heure.",
    palette: { k: "#070B22", n: "#101A44", m: "#1C2C66", g: "#0A0A14", h: "#151A30", t: "#B07A30", T: "#E8B850", y: "#FFFFA0", w: "#C8D0FF" },
    animated: true,
    paint(c, f) {
      c.bands("kkkkkknnnnnmmmgg");
      stars(c, "w", 9, 7, 22);
      // the city
      c.rect(0, 12, 14, 2, "h"); c.rect(4, 11, 6, 1, "h"); c.rect(56, 12, 16, 2, "h"); c.rect(60, 11, 7, 1, "h");
      // the tower
      c.px(36, 0, "y");
      c.vline(36, 1, 3, "t");
      c.rect(35, 2, 3, 4, "t");
      c.hline(33, 39, 6, "T");
      c.rect(34, 7, 5, 2, "t");
      c.hline(32, 40, 9, "T");
      c.hline(31, 41, 10, "t");
      c.hline(30, 33, 11, "t"); c.hline(39, 42, 11, "t");
      c.hline(29, 31, 12, "t"); c.hline(41, 43, 12, "t");
      c.hline(28, 30, 13, "t"); c.hline(42, 44, 13, "t");
      c.hline(27, 29, 14, "t"); c.hline(43, 45, 14, "t");
      // sparkles, a different handful on every frame
      const pts = [35, 3, 37, 5, 34, 8, 38, 7, 31, 10, 41, 11, 28, 13, 44, 13, 36, 4, 33, 6, 39, 6, 32, 9, 40, 9, 30, 11, 42, 12, 36, 8, 35, 1, 37, 2];
      for (let i = 0; i < pts.length; i += 2) if ((i * 7 + f * 13) % 5 < 2) c.px(pts[i], pts[i + 1], "y");
    },
  },
  {
    name: "Chateau Frontenac",
    where: "Quebec, Canada - 1893",
    fact: "Grand hotel du Canadien Pacifique perche sur le cap Diamant, au-dessus du fleuve Saint-Laurent.",
    palette: { a: "#2A3466", b: "#4A5A9A", c: "#C07A80", d: "#F0A060", r: "#3E3630", w: "#8A4A36", W: "#6A3426", v: "#3FA080", V: "#2C7A60", y: "#FFD060", e: "#16304E", E: "#2E5A80" },
    paint(c) {
      c.bands("aaaabbbbccdd", 0);
      // cliff and river
      c.rect(0, 12, W, 2, "r");
      c.rect(0, 14, W, 2, "e");
      for (let x = 2; x < W; x += 7) c.hline(x, x + 2, 15, "E");
      // wings
      c.rect(16, 7, 41, 5, "w");
      c.tri(26, 4, 16, 36, 7, "v", "V");
      c.tri(46, 4, 36, 56, 7, "v", "V");
      // central tower with its tall copper roof
      c.rect(31, 4, 10, 8, "W");
      c.tri(36, 0, 30, 42, 4, "v", "V");
      // turrets
      c.rect(14, 8, 3, 4, "W"); c.tri(15, 5, 14, 16, 8, "v");
      c.rect(56, 8, 3, 4, "W"); c.tri(57, 5, 56, 58, 8, "v");
      // lit windows
      for (let x = 18; x < 56; x += 3) { c.px(x, 9, "y"); if (x % 2) c.px(x, 11, "y"); }
      c.px(33, 6, "y"); c.px(36, 6, "y"); c.px(39, 6, "y"); c.px(36, 8, "y");
    },
  },
  {
    name: "La Nuit etoilee",
    where: "Vincent van Gogh - 1889",
    fact: "Inspiree de la vue de sa fenetre a l'asile de Saint-Remy-de-Provence. Le tableau est aujourd'hui au MoMA, a New York.",
    palette: { b: "#0E2A6E", s: "#2F5CB0", c: "#7FA8E0", y: "#FFE040", Y: "#C8A830", k: "#0A1A10", K: "#1E3A1E", h: "#16264E", H: "#26386A", o: "#FFC060" },
    animated: true,
    paint(c, f) {
      c.bands("bbbbbbbbbbbbhhhh");
      // the swirls, turning slowly
      const swirl = (cx: number, cy: number, r: number) => {
        for (let a = 0; a < 6.2; a += 0.35) {
          const rr = r * (0.5 + a / 12);
          const b = a + f * 0.35;
          c.px(cx + Math.cos(b) * rr * 1.6, cy + Math.sin(b) * rr, a % 0.7 < 0.35 ? "c" : "s");
        }
      };
      swirl(30, 5, 3.5); swirl(46, 4, 3);
      for (let x = 12; x < 66; x++) c.px(x, 8 + Math.round(Math.sin(x / 4 + f * 0.3) * 1.2), (x + f) % 3 ? "s" : "c");
      // stars that twinkle, and the moon
      const star = (x: number, y: number) => {
        const big = (x + f) % 3 !== 0;
        c.px(x, y, "y");
        const arm = big ? "y" : "Y";
        c.px(x - 1, y, arm); c.px(x + 1, y, arm); c.px(x, y - 1, arm); c.px(x, y + 1, arm);
      };
      star(18, 2); star(40, 1); star(56, 6); star(24, 7); star(52, 1);
      c.disc(65, 3, 2.2, "y"); c.disc(66, 2.5, 1.6, "b");
      // the village and hills
      c.hline(12, 71, 12, "H");
      for (let x = 20; x < 66; x += 5) { c.rect(x, 13, 3, 2, "H"); c.px(x + 1, 13, "o"); }
      c.vline(44, 9, 12, "H"); c.px(44, 8, "H");
      // the cypress, a dark flame
      for (let y = 1; y < 16; y++) {
        const half = Math.round((y / 15) * 3.5);
        c.hline(7 - half, 7 + half, y, (y % 3 === 0) ? "K" : "k");
      }
    },
  },
  {
    name: "La Grande Vague",
    where: "Hokusai - vers 1831",
    fact: "Estampe des Trente-six vues du mont Fuji : le Fuji, minuscule, se cache entre les vagues.",
    palette: { p: "#E8DCB8", P: "#D8C8A0", B: "#123A78", b: "#3A6EB4", w: "#F8F6EE", f: "#4A6A96", F: "#F0F0F0", k: "#8A6A40" },
    animated: true,
    paint(c, f) {
      c.bands("pppppppPPPPPPPPP");
      // Mount Fuji, far away
      c.tri(50, 9, 44, 56, 13, "f");
      c.tri(50, 9, 48, 52, 10, "F");
      // the big wave on the left, curling to the right
      const crest = [15, 12, 9, 7, 5, 4, 3, 2, 2, 1, 1, 1, 1, 2, 2, 3, 4, 5, 6, 8, 10, 13, 15];
      for (let i = 0; i < crest.length; i++) {
        const x = 2 + i;
        c.vline(x, crest[i], 15, i < 10 ? "B" : "b");
        c.px(x, crest[i], "w");
      }
      c.rect(0, 9, 3, 7, "B");
      // the curl and its foam claws
      c.sprite(14, 1, ["..wwww..", ".w....ww", "w.w.w..w", "..w.w.w."]);
      c.sprite(20, 4, ["w.w", ".w.", "w.."]);
      // the boats and the sea
      c.rect(30, 12, 8, 1, "k"); c.rect(54, 13, 7, 1, "k");
      for (let x = 25; x < W; x++) {
        const y = 13 + Math.round(Math.sin(x / 3 - f * 0.6) * 1.2);
        c.vline(x, y, 15, "b");
        c.px(x, y, ((x + f) % 4 === 0) ? "w" : "b");
      }
      c.tri(64, 10, 58, 71, 15, "B", "b");
      c.px(64, 10, "w"); c.px(63, 11, "w");
    },
  },
  {
    name: "Composition en rouge, jaune et bleu",
    where: "Piet Mondrian - 1930",
    fact: "Des lignes noires et trois couleurs primaires : Mondrian voulait une peinture reduite a l'essentiel.",
    palette: { w: "#F2EEE4", k: "#141414", r: "#D42A20", b: "#1F3FA0", y: "#F2CC20" },
    paint(c) {
      c.rect(0, 0, 21, 10, "r");
      c.rect(52, 12, 12, 4, "b");
      c.rect(66, 0, 6, 4, "y");
      c.rect(21, 0, 2, 16, "k");
      c.rect(50, 0, 2, 16, "k");
      c.rect(64, 0, 2, 16, "k");
      c.hline(0, 20, 10, "k"); c.hline(0, 20, 11, "k");
      c.hline(52, 71, 11, "k");
      c.hline(66, 71, 4, "k");
      c.hline(0, 20, 14, "k");
      c.vline(10, 11, 15, "k");
    },
  },
  {
    name: "Pyramides de Gizeh",
    where: "Egypte - vers 2560 av. J.-C.",
    fact: "La pyramide de Kheops est restee le plus haut monument construit par l'homme pendant plus de 3800 ans.",
    palette: { a: "#F0A040", b: "#F8C060", c: "#FCE0A0", s: "#D8B070", S: "#C09050", p: "#E8C080", P: "#B08850", u: "#FFF4C0" },
    paint(c) {
      c.bands("aaaabbbbbcccssss");
      c.disc(14, 4, 2.5, "u");
      c.tri(30, 2, 18, 42, 13, "p", "P");
      c.tri(50, 5, 41, 59, 13, "p", "P");
      c.tri(63, 9, 58, 68, 13, "p", "P");
      for (let x = 0; x < W; x += 6) c.px(x + 2, 14, "S");
      c.hline(0, 71, 15, "S");
    },
  },
  {
    name: "Golden Gate Bridge",
    where: "San Francisco, Etats-Unis - 1937",
    fact: "Sa couleur, l'orange international, a ete choisie pour qu'il reste visible dans le brouillard.",
    palette: { f: "#9AB0C8", F: "#B8C8D8", g: "#D8E0E8", e: "#1E3E5A", E: "#2E5878", r: "#C0392B", R: "#8E2A20", h: "#3E5A44" },
    paint(c) {
      c.bands("ffffffFFFFggggee");
      c.rect(0, 14, W, 2, "e");
      for (let x = 3; x < W; x += 6) c.hline(x, x + 1, 15, "E");
      c.tri(0, 8, 0, 10, 14, "h"); c.tri(70, 9, 62, 72, 14, "h");
      const towers = [18, 54];
      // main cables: from the towers' tops, sagging in between
      for (let x = 0; x < W; x++) {
        let y: number;
        if (x < 18) y = 1 + ((18 - x) / 18) * 8;
        else if (x > 54) y = 1 + ((x - 54) / 18) * 8;
        else { const t = (x - 36) / 18; y = 1 + 8 * (1 - t * t); }
        c.px(x, Math.round(y), "r");
        if (x % 3 === 0) c.vline(x, Math.round(y) + 1, 9, "R");
      }
      for (const t of towers) {
        c.rect(t - 1, 0, 1, 14, "r"); c.rect(t + 1, 0, 1, 14, "r");
        c.hline(t - 1, t + 1, 1, "r"); c.hline(t - 1, t + 1, 4, "r"); c.hline(t - 1, t + 1, 7, "r");
      }
      c.hline(0, 71, 10, "r");
      c.hline(0, 71, 11, "R");
    },
  },
  {
    name: "Taj Mahal",
    where: "Agra, Inde - acheve vers 1653",
    fact: "Mausolee de marbre blanc eleve par l'empereur Shah Jahan a la memoire de son epouse Mumtaz Mahal.",
    palette: { a: "#9CC8F0", b: "#C0DCF4", w: "#F4F2EA", W: "#C8C4B8", d: "#5A5870", g: "#4A8A4A", e: "#4A7AB0", E: "#B8D0E8" },
    paint(c) {
      c.bands("aaaaaabbbbbbbggg");
      // the pool and its reflection
      c.rect(33, 13, 7, 3, "e"); c.vline(36, 13, 15, "E");
      // terrace and main hall
      c.rect(22, 11, 29, 2, "W");
      c.rect(26, 6, 21, 5, "w");
      c.rect(33, 7, 7, 4, "d"); c.rect(34, 7, 5, 1, "w"); // the great arch
      c.rect(28, 8, 3, 3, "W"); c.rect(42, 8, 3, 3, "W");
      // the dome, its neck and finial
      c.disc(36.5, 3.5, 3.5, "w");
      c.rect(33, 5, 8, 1, "w");
      c.vline(36, 0, 0, "W"); c.px(37, 0, "W");
      c.disc(28.5, 5, 1.2, "w"); c.disc(44.5, 5, 1.2, "w");
      // minarets
      for (const x of [21, 51]) { c.vline(x, 3, 12, "w"); c.px(x, 2, "W"); c.hline(x - 1, x + 1, 6, "W"); c.hline(x - 1, x + 1, 9, "W"); }
    },
  },
  {
    name: "Statue de la Liberte",
    where: "New York, Etats-Unis - 1886",
    fact: "Un cadeau de la France aux Etats-Unis. Sa charpente interieure est l'oeuvre de Gustave Eiffel.",
    palette: { a: "#5A8AC8", b: "#8AB4E0", c: "#C8DCF0", g: "#5AA890", G: "#3A7A68", p: "#9A8A78", P: "#7A6A5A", y: "#FFC830", e: "#2A5A8A", E: "#7AA8D0", k: "#2E3A4E" },
    paint(c) {
      c.bands("aaaaabbbbbbccccc");
      // the city far behind and the water
      c.rect(0, 12, 16, 2, "k"); c.rect(3, 10, 3, 2, "k"); c.rect(9, 11, 2, 1, "k"); c.rect(58, 12, 14, 2, "k"); c.rect(62, 10, 2, 2, "k");
      c.rect(0, 14, W, 2, "e");
      for (let x = 1; x < W; x += 5) c.px(x, 14, "E");
      // pedestal
      c.rect(31, 11, 11, 3, "p"); c.hline(32, 40, 12, "P"); c.rect(30, 13, 13, 1, "P");
      // the statue: crown, raised arm and torch, tablet, robe
      c.sprite(31, 0, [
        "........yy.",
        "........yy.",
        ".........G.",
        "..g.g.g..g.",
        "...ggg...g.",
        "...ggg..g..",
        "..ggggggg..",
        ".GGgggg....",
        ".GGgGgg....",
        "..gggGg....",
        ".gggggGg...",
      ]);
    },
  },
  {
    name: "Rocher Perce",
    where: "Gaspesie, Quebec",
    fact: "Un bloc de calcaire de plus de 400 m perce d'une arche. Tout pres, l'ile Bonaventure abrite une immense colonie de fous de Bassan.",
    palette: { a: "#F4B070", b: "#F8D0A0", c: "#B8D4E8", r: "#C06A3C", R: "#8E4A2A", v: "#5A9A4A", e: "#2A5A8A", E: "#6A9AC8", w: "#FFFFFF", k: "#3A6A40" },
    animated: true,
    paint(c, f) {
      c.bands("bbbaaaccccc");
      c.rect(0, 11, W, 5, "e");
      for (let x = 0; x < W; x += 4) c.px(x + (x % 3), 12 + (x % 3), "E");
      // Bonaventure island, far right
      c.rect(60, 9, 12, 2, "k"); c.rect(63, 8, 7, 1, "k");
      // the rock with its arch
      c.rect(8, 4, 44, 8, "r");
      c.tri(10, 3, 8, 14, 4, "r");
      c.hline(9, 51, 3, "v");
      for (let y = 5; y < 12; y += 2) c.hline(10, 50, y, "R");
      c.rect(40, 7, 6, 5, "e"); c.hline(41, 44, 6, "e"); // the arch
      c.rect(52, 6, 3, 6, "r"); c.hline(52, 54, 5, "v"); // the little standing rock
      // gannets gliding by, wings up and down
      for (const [x0, y0, v] of [[20, 1, 1], [26, 0, 2], [57, 2, 1], [33, 1, 3]]) {
        const x = (x0 + f * v) % 80 - 4;
        const up = (f + x0) % 2 === 0;
        c.px(x, y0 + 1, "w"); c.px(x - 1, up ? y0 : y0 + 1, "w"); c.px(x + 1, up ? y0 : y0 + 1, "w");
      }
    },
  },
  {
    name: "Colisee",
    where: "Rome, Italie - an 80",
    fact: "Inaugure en l'an 80, il pouvait accueillir environ 50 000 spectateurs.",
    palette: { a: "#78A8E0", b: "#A8C8F0", s: "#D8B880", S: "#B09058", d: "#5A4630", g: "#8A9A6A" },
    paint(c) {
      c.bands("aaaaaaabbbbbbbgg");
      // the four storeys, the top one broken on the right
      const top = (x: number) => (x < 46 ? 2 : x < 54 ? 2 + (x - 46) : x < 62 ? 10 - Math.round((x - 54) / 3) : 9);
      for (let x = 8; x < 64; x++) {
        const t = x < 12 || x > 60 ? top(x) + 2 : top(x);
        c.vline(x, t, 14, "s");
      }
      for (const y of [5, 9, 13]) c.hline(8, 63, y, "S");
      // arches
      for (let x = 10; x < 62; x += 3) {
        for (const y of [6, 10]) if (y >= top(x) + 1) { c.vline(x, y, y + 2, "d"); c.vline(x + 1, y, y + 2, "d"); }
        if (top(x) <= 2) { c.px(x, 3, "d"); }
      }
    },
  },
  {
    name: "Tour de Pise",
    where: "Pise, Italie - 1173 a 1372",
    fact: "Elle penche depuis sa construction, a cause d'un sol trop mou. Des travaux l'ont redressee d'environ 40 cm.",
    palette: { a: "#6AA8E8", b: "#A0C8F0", g: "#5A9A3A", G: "#3E7A2A", w: "#F4F0E4", W: "#C8C0AC", d: "#8A8070" },
    paint(c) {
      c.bands("aaaaaabbbbbbbbgg");
      c.rect(0, 13, W, 3, "g");
      for (let x = 0; x < W; x += 3) c.px(x, 13, "G");
      // the cathedral, low on the left
      c.rect(6, 9, 18, 4, "w"); c.tri(15, 6, 6, 24, 9, "W"); c.rect(13, 10, 2, 3, "d");
      // the leaning tower: each storey shifted a little more to the right
      for (let y = 1; y < 13; y++) {
        const shift = Math.round((13 - y) / 4);
        const x0 = 40 + shift;
        c.hline(x0, x0 + 6, y, y % 2 === 0 ? "W" : "w");
        if (y % 2 === 1) for (let x = x0 + 1; x < x0 + 6; x += 2) c.px(x, y, "d");
      }
      c.hline(43, 48, 0, "w");
    },
  },
  {
    name: "Moai",
    where: "Rapa Nui (ile de Paques), Chili",
    fact: "Pres de 900 statues sculptees par les Rapanui; la plupart regardent vers l'interieur de l'ile.",
    palette: { a: "#F08050", b: "#F8B060", c: "#FFD890", g: "#4A7A3A", G: "#3A6A2E", m: "#5A5048", M: "#3A322C", k: "#2A2420", u: "#FFF0C0" },
    paint(c) {
      c.bands("aaaabbbbbccccggg");
      c.disc(60, 9, 3, "u");
      c.hline(0, 71, 13, "G");
      c.rect(6, 12, 52, 1, "M"); // the ahu, their stone platform
      const head = ["..mmmm.", ".mmmmmm", ".kkmmkm", ".mmmmmm", "..mmMmm", "..mmmMm", "..kkmmm", "..mmmmm", ".mmmmmm", ".mmmmmm", "mmmmmmm"];
      for (const x of [9, 19, 29, 39, 49]) c.sprite(x, 1 + (x % 2), head);
    },
  },
  {
    name: "Big Ben",
    where: "Londres, Royaume-Uni - 1859",
    fact: "Big Ben est le nom de la grosse cloche. La tour, elle, s'appelle Elizabeth Tower depuis 2012.",
    palette: { a: "#1A2048", b: "#2A3468", c: "#5A4A80", d: "#C07060", t: "#C8A060", T: "#8A6A3A", f: "#F0E8C0", k: "#202020", y: "#FFD860", e: "#1A2A48", E: "#4A6A98" },
    animated: true,
    paint(c, f) {
      c.bands("aaabbbbccdddd");
      // the Parliament
      c.rect(4, 9, 35, 4, "T");
      for (let x = 5; x < 39; x += 4) { c.vline(x, 7, 8, "T"); c.px(x + 2, 10, "y"); }
      // the tower, its clock and roof
      c.rect(40, 7, 5, 6, "t"); c.vline(44, 7, 12, "T");
      c.rect(39, 2, 7, 5, "t");
      c.tri(42, 0, 40, 44, 1, "T");
      c.disc(42, 4, 1.6, "f");
      c.px(42, 4, "k"); c.px(42, 3, "k"); c.px(f % 4 < 2 ? 43 : 41, 4, "k");
      for (let y = 8; y < 13; y += 2) c.px(42, y, "y");
      // the bridge and the Thames
      c.rect(50, 11, 22, 2, "T");
      for (let x = 52; x < 72; x += 5) c.rect(x, 12, 3, 1, "e");
      c.rect(0, 13, W, 3, "e");
      c.vline(42, 13, 15, "E");
      for (let x = 2; x < W; x += 6) c.px(x + ((f + x) % 3), 14 + (x % 2), "E");
    },
  },
  {
    name: "Mont-Saint-Michel",
    where: "Normandie, France - abbaye du 8e siecle",
    fact: "Les marees y sont parmi les plus fortes d'Europe : la mer monte, dit-on, a la vitesse d'un cheval au galop.",
    palette: { a: "#A8C8E8", b: "#E8C8D0", c: "#F0E0C0", s: "#C8B48A", w: "#7A9AB8", r: "#6A6050", R: "#4A4238", h: "#8A7A64", g: "#5A5A50", k: "#3A3630", y: "#E0C060" },
    paint(c) {
      c.bands("aaaaabbbbcccc");
      c.rect(0, 13, W, 3, "s");
      c.hline(0, 20, 14, "w"); c.hline(52, 71, 14, "w"); c.hline(4, 14, 15, "w");
      c.hline(50, 71, 13, "R"); // the causeway
      // the island and its town
      c.tri(36, 6, 22, 50, 13, "r", "R");
      for (let x = 26; x < 47; x += 3) c.rect(x, 10 + (x % 2), 2, 2, "h");
      // the abbey and its spire
      c.rect(32, 4, 9, 4, "g");
      c.tri(36, 2, 33, 39, 4, "g");
      c.vline(36, 0, 2, "k");
      c.px(36, 0, "y");
    },
  },
  {
    name: "Mont Fuji",
    where: "Honshu, Japon - 3776 m",
    fact: "Volcan endormi depuis 1707, il est le plus haut sommet du Japon et l'un des sujets favoris des estampes.",
    palette: { a: "#4A8AD8", b: "#7AB0E8", c: "#B0D4F4", m: "#4A5A90", M: "#3A4878", n: "#FFFFFF", N: "#D8E0F0", p: "#F4A0C0", P: "#E070A0", k: "#5A3A30", g: "#5A8A4A" },
    animated: true,
    paint(c, f) {
      c.bands("aaaabbbbcccccc");
      c.rect(0, 14, W, 2, "g");
      c.tri(36, 3, 10, 62, 14, "m", "M");
      c.tri(36, 3, 31, 41, 6, "n", "N");
      c.px(30, 7, "n"); c.px(33, 7, "N"); c.px(39, 7, "n"); c.px(42, 7, "N");
      // cherry trees in bloom
      c.vline(3, 8, 15, "k"); c.disc(4, 6, 3, "p"); c.disc(9, 4, 2.5, "P"); c.disc(1, 3, 2, "P");
      c.vline(68, 9, 15, "k"); c.disc(66, 5, 3, "p"); c.disc(70, 8, 2.5, "P");
      // petals in the wind
      for (let i = 0; i < 6; i++) {
        const y = (f + i * 5) % 16;
        const x = (i * 13 + 8 + Math.floor((f + i * 5) / 2)) % W;
        c.px(x, y, "p");
      }
    },
  },
  {
    name: "Le Cri",
    where: "Edvard Munch - 1893",
    fact: "Munch raconte avoir senti un cri infini traverser la nature, un soir au coucher du soleil, au-dessus du fjord d'Oslo.",
    palette: { r: "#C83A20", o: "#E8702A", y: "#F0B040", b: "#2A4A8A", B: "#1A3060", g: "#3A6A3A", w: "#E8E0B0", k: "#202020", d: "#3A2A30", l: "#8A5A30" },
    animated: true,
    paint(c, f) {
      const sky = "royoroyo";
      for (let x = 0; x < W; x++)
        for (let y = 0; y < 9; y++) {
          const i = Math.floor((y + Math.sin((x + f * 2) / 5) * 1.5 + 2) / 2);
          c.px(x, y, sky.charAt(((i % 8) + 8) % 8));
        }
      // the fjord and its dark shore
      c.rect(0, 8, W, 8, "b");
      for (let x = 0; x < W; x++) c.px(x, 10 + Math.round(Math.sin((x - f) / 4)), "B");
      c.tri(66, 6, 52, 72, 12, "g");
      // the bridge, rising to the left
      for (let x = 0; x < 30; x++) {
        const y = 8 + Math.round((x / 30) * 7);
        c.vline(x, y, 15, "l");
        c.px(x, y - 1, "k");
      }
      c.px(4, 7, "d"); c.px(4, 6, "d"); c.px(7, 7, "d"); c.px(7, 6, "d");
      // the figure, hands on its face
      c.sprite(30, 6, ["..ww..", ".wwww.", "wkwwkw", "wwwwww", "wwkkww", ".wwww.", "..dd..", ".dddd.", "dddddd", "dddddd"]);
    },
  },
  {
    name: "Impression, soleil levant",
    where: "Claude Monet - 1872",
    fact: "Ce tableau du port du Havre a donne son nom a l'impressionnisme, d'abord par moquerie d'un critique.",
    palette: { a: "#7A8AA0", b: "#8A9AAE", c: "#9AAAB8", d: "#6A7A90", w: "#5A6A80", o: "#F06020", O: "#F09050", k: "#2A3040" },
    animated: true,
    paint(c, f) {
      c.bands("aaabbbccccbbaddd");
      c.vline(4, 2, 7, "d"); c.vline(8, 3, 7, "d"); c.vline(13, 4, 7, "w"); c.hline(2, 16, 7, "w");
      c.disc(44, 5, 1.8, "o");
      for (let y = 9; y < 16; y++) {
        const j = ((f + y) % 3) - 1;
        c.hline(43 + j, 45 + j + (y % 2), y, y % 2 ? "O" : "o");
        if (y % 2) c.hline(10 + ((y * 7 + f) % 50), 13 + ((y * 7 + f) % 50), y, "w");
      }
      // the rowing boats
      c.hline(18, 24, 12, "k"); c.vline(21, 9, 11, "k");
      c.hline(31, 35, 14, "k"); c.vline(33, 12, 13, "k");
      c.hline(56, 59, 10, "d");
    },
  },
  {
    name: "Les Tournesols",
    where: "Vincent van Gogh - 1888",
    fact: "Van Gogh en a peint toute une serie pour decorer la chambre de son ami Gauguin, a Arles.",
    palette: { y: "#5AA0A8", t: "#D8A838", v: "#F0C860", V: "#B08030", s: "#FFE030", S: "#F0A818", k: "#6A4020", g: "#4A7A30" },
    paint(c) {
      c.bands("yyyyyyyyyyyytttt");
      // stems
      for (const [x, y] of [[26, 4], [32, 2], [38, 4], [45, 3], [29, 7], [42, 7], [48, 7], [23, 8]]) {
        c.px((x + 36) / 2, (y + 8) / 2 + 1, "g");
      }
      // the vase
      c.hline(29, 42, 8, "V");
      c.rect(30, 9, 12, 6, "v");
      c.rect(39, 9, 3, 6, "V");
      c.hline(30, 41, 11, "s");
      // the flowers
      const head = (x: number, y: number, k: string) => { c.disc(x, y, 1.8, k); c.px(x, y, "k"); c.px(x + 1, y, "k"); };
      head(26, 4, "s"); head(32, 2, "S"); head(38, 4, "s"); head(45, 3, "S"); head(29, 7, "S"); head(42, 7, "s"); head(48, 7, "s"); head(23, 8, "S");
    },
  },
  {
    name: "Les Nympheas",
    where: "Claude Monet - 1914 a 1926",
    fact: "Monet a peint pres de 250 fois le bassin de son jardin de Giverny, jusqu'a la fin de sa vie.",
    palette: { a: "#2A5A6A", b: "#3A7A80", c: "#5A9A90", l: "#8AB8A0", g: "#4A8A3A", G: "#2E6A2E", p: "#F0A0C0", w: "#F8F0F0" },
    animated: true,
    paint(c, f) {
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) c.px(x, y, (x * 3 + y * 7 + f) % 11 === 0 ? "l" : (x + y * 5) % 9 < 3 ? "b" : y < 5 ? "a" : "c");
      const pad = (cx: number, cy: number, r: number, flower: string) => {
        c.hline(cx - r + 1, cx + r - 1, cy - 1, "G");
        c.hline(cx - r, cx + r, cy, "g");
        if (flower) { c.px(cx, cy - 1, flower); c.px(cx + 1, cy - 1, flower); c.px(cx, cy - 2, "w"); }
      };
      pad(8, 4, 3, "p"); pad(22, 9, 4, ""); pad(36, 5, 3, "w"); pad(48, 12, 4, "p"); pad(60, 6, 3, ""); pad(66, 13, 3, "w"); pad(14, 14, 3, "p"); pad(31, 14, 2, "");
    },
  },
  {
    name: "Stonehenge",
    where: "Wiltshire, Royaume-Uni - vers 2500 av. J.-C.",
    fact: "Au solstice d'ete, le soleil se leve dans l'axe du monument, au-dessus de la Heel Stone.",
    palette: { a: "#F0A050", b: "#F8C070", c: "#FCE0A0", u: "#FFF0C0", g: "#5A7A3A", G: "#4A6A30", s: "#7A7A80", S: "#5A5A64", k: "#3A3A40" },
    paint(c) {
      c.bands("aaabbbbcccc");
      c.disc(60, 10, 2.5, "u");
      c.rect(0, 11, W, 5, "g");
      for (let x = 0; x < W; x += 5) c.px(x + 2, 13 + (x % 2) * 2, "G");
      const lith = (x: number, top: number, gap: number) => {
        c.rect(x, top + 2, 3, 12 - top - 1, "s"); c.vline(x + 2, top + 2, 12, "S");
        c.rect(x + gap, top + 2, 3, 12 - top - 1, "s"); c.vline(x + gap + 2, top + 2, 12, "S");
        c.rect(x - 1, top, gap + 5, 2, "S");
      };
      lith(12, 5, 6); lith(28, 3, 6); lith(52, 6, 5);
      c.rect(44, 7, 3, 6, "s"); c.vline(46, 7, 12, "S");
      c.rect(39, 11, 5, 1, "k"); c.rect(22, 12, 4, 1, "k");
    },
  },
  {
    name: "Grande Muraille",
    where: "Chine - surtout 14e au 17e siecle",
    fact: "Avec toutes ses branches, elle mesure plus de 20 000 km. Non, elle ne se voit pas a l'oeil nu depuis l'espace.",
    palette: { a: "#8AC0F0", b: "#B0D8F8", h: "#6A9A5A", H: "#4A7A3A", w: "#C8B090", W: "#9A8468", t: "#B09A78" },
    paint(c) {
      c.bands("aaaaabbbbb");
      for (let x = 0; x < W; x++) c.vline(x, 7 + Math.round(2 * Math.sin(x / 9)), 15, "h");
      const ridge = (x: number) => 10 + Math.round(3 * Math.sin(x / 7 + 1));
      for (let x = 0; x < W; x++) {
        const y = ridge(x);
        c.vline(x, y, 15, "H");
        c.px(x, y - 1, "w"); c.px(x, y, "W");
        if (x % 2 === 0) c.px(x, y - 2, "w");
      }
      for (const x of [10, 32, 56]) { const y = ridge(x); c.rect(x - 1, y - 5, 4, 4, "t"); c.px(x - 1, y - 6, "t"); c.px(x + 2, y - 6, "t"); }
    },
  },
  {
    name: "Machu Picchu",
    where: "Andes, Perou - vers 1450",
    fact: "Cite inca perchee a 2430 m d'altitude, restee inconnue du monde exterieur jusqu'au debut du 20e siecle.",
    palette: { a: "#7AB8E8", b: "#A8D4F0", n: "#F4F8FC", m: "#3A6A3A", M: "#2A5A2A", g: "#6AA04A", G: "#4A803A", s: "#A8A090", k: "#4A4A40" },
    animated: true,
    paint(c, f) {
      c.bands("aaaabbbbbbbbbbbb");
      // clouds drifting between the peaks
      const cx = ((f + 10) % 90) - 10;
      c.hline(cx - 3, cx + 3, 3, "n"); c.hline(cx - 2, cx + 2, 2, "n");
      const dx = ((Math.floor(f / 2) + 50) % 90) - 10;
      c.hline(dx - 2, dx + 2, 6, "n");
      c.tri(54, 1, 44, 66, 15, "m", "M");
      c.tri(66, 6, 60, 72, 15, "M");
      c.rect(0, 10, 46, 6, "g");
      c.hline(4, 40, 9, "g"); c.hline(10, 34, 8, "g");
      for (const y of [11, 13, 15]) c.hline(0, 44, y, "G");
      c.rect(14, 8, 6, 2, "s"); c.rect(22, 7, 8, 3, "s"); c.rect(32, 8, 5, 2, "s"); c.rect(6, 9, 4, 1, "s");
      c.px(24, 8, "k"); c.px(27, 8, "k"); c.px(16, 9, "k"); c.px(34, 9, "k");
    },
  },
  {
    name: "Arc de Triomphe",
    where: "Paris, France - 1836",
    fact: "Douze avenues partent de la place de l'Etoile qui l'entoure. Sous l'arche repose le Soldat inconnu.",
    palette: { a: "#6AA0E0", b: "#9AC0EC", c: "#C8DCF4", s: "#E0D0B0", S: "#B8A888", d: "#4A4A58", r: "#3A3A40", t: "#5A8A4A", T: "#6A4A30", f: "#2A4ABA", w: "#F4F4F4", R: "#D03030" },
    paint(c) {
      c.bands("aaaabbbbbbcccc");
      c.rect(0, 14, W, 2, "r");
      c.rect(24, 3, 25, 11, "s");
      c.rect(23, 2, 27, 2, "S"); c.hline(23, 49, 5, "S");
      c.rect(32, 7, 9, 7, "d"); c.hline(33, 39, 6, "d");
      c.rect(26, 9, 3, 5, "d"); c.rect(44, 9, 3, 5, "d");
      c.px(27, 6, "S"); c.px(45, 6, "S"); c.px(28, 7, "S"); c.px(44, 7, "S");
      c.vline(35, 7, 10, "f"); c.vline(36, 7, 10, "w"); c.vline(37, 7, 10, "R");
      for (const x of [8, 64]) { c.vline(x, 11, 13, "T"); c.disc(x, 9, 3, "t"); }
    },
  },
  {
    name: "Chute Montmorency",
    where: "Quebec, Canada - 83 m",
    fact: "Avec ses 83 m, elle est plus haute de 30 m que les chutes du Niagara. L'hiver, sa bruine forme un cone de glace.",
    palette: { a: "#8AB8E0", b: "#B0D0EC", r: "#6A5A48", R: "#4A3E32", g: "#3A6A3A", G: "#2A5A2E", w: "#F4FAFF", W: "#B8D8F0", m: "#D8E8F4", e: "#3A6A90", k: "#5A4030", h: "#F0EEE8", H: "#9A3A2A" },
    animated: true,
    paint(c, f) {
      c.bands("aaaabbbb");
      c.rect(0, 4, 30, 12, "r"); c.rect(42, 4, 30, 12, "r");
      for (let y = 7; y < 14; y += 3) { c.hline(0, 29, y, "R"); c.hline(42, 71, y, "R"); }
      c.hline(0, 29, 4, "g"); c.hline(42, 71, 4, "g");
      for (const x of [3, 9, 15, 22, 46, 51, 66, 70]) c.disc(x, 3, 1.4, "G");
      // the falls
      for (let y = 4; y < 14; y++) for (let x = 30; x < 42; x++) c.px(x, y, (y + x * 2 - f * 2) % 4 === 0 ? "W" : "w");
      // the bridge on top, the manor on the cliff
      c.hline(27, 44, 3, "k"); c.px(30, 4, "k"); c.px(41, 4, "k");
      c.rect(56, 1, 8, 3, "h"); c.hline(55, 64, 0, "H");
      // mist and river
      c.rect(0, 14, W, 2, "e");
      c.hline(25 - (f % 2), 46 + (f % 2), 13, "m"); c.hline(27, 44, 14, "m");
    },
  },
  {
    name: "Phare de Peggy's Cove",
    where: "Nouvelle-Ecosse, Canada - 1915",
    fact: "Pose sur un immense rocher de granit poli par les glaciers, c'est l'un des phares les plus photographies au monde.",
    palette: { a: "#5A88C8", b: "#8AB0DC", c: "#C0D8EC", s: "#A8A49C", S: "#7A766E", w: "#F4F4F0", W: "#C8C8C4", r: "#C83020", y: "#FFF080", e: "#2A5A8A", E: "#E8F0F8", k: "#3A3A3A" },
    animated: true,
    paint(c, f) {
      c.bands("aaaabbbbcccc");
      c.rect(0, 12, W, 4, "e");
      for (let x = 0; x < W; x += 7) c.px((x + f) % W, 12 + (x % 3), "E");
      for (let x = 14; x < 64; x++) {
        const top = 12 - Math.round(4 * Math.sin(((x - 14) / 50) * Math.PI));
        c.vline(x, top, 15, x > 44 ? "S" : "s");
      }
      for (let y = 3; y < 10; y++) {
        const half = 2 + Math.floor((y - 3) / 4);
        c.hline(40 - half, 40 + half, y, "w");
        c.px(40 + half, y, "W");
      }
      c.px(40, 6, "k");
      const lit = f % 4 < 2;
      c.rect(38, 1, 5, 2, lit ? "y" : "k");
      c.hline(38, 42, 0, "r"); c.hline(37, 43, 3, "r");
      if (lit) { if (f % 8 < 4) c.hline(44, 58, 1, "y"); else c.hline(22, 36, 1, "y"); }
    },
  },
  {
    name: "Tour CN",
    where: "Toronto, Canada - 1976",
    fact: "Haute de 553 m, elle a ete la plus haute structure autoportante du monde pendant 32 ans.",
    palette: { a: "#0A1030", b: "#141E48", c: "#243068", s: "#C8C8D0", S: "#8A8A98", y: "#FFE070", r: "#FF3030", k: "#05070F", e: "#0A1A38", w: "#6A7AA8" },
    animated: true,
    paint(c, f) {
      c.bands("aaaabbbbbcccccee");
      stars(c, "w", 5, 11, 10);
      for (let x = 0; x < W; x += 5) {
        const h = 3 + ((x * 7) % 5);
        c.rect(x, 14 - h, 4, h, "k");
        for (let y = 15 - h; y < 13; y += 2) if ((x + y + f) % 7 !== 0) c.px(x + 1 + (y % 2), y, "y");
      }
      c.vline(36, 0, 4, "S");
      c.rect(35, 5, 3, 10, "s"); c.vline(37, 5, 14, "S");
      c.rect(33, 5, 7, 2, "s"); c.hline(34, 38, 7, "S");
      c.rect(35, 3, 3, 1, "S");
      c.rect(34, 12, 5, 3, "s");
      c.px(36, 0, f % 2 ? "r" : "S");
      c.hline(0, 71, 15, "e");
      for (let x = 2; x < W; x += 4) c.px(x, 15, (x + f) % 3 ? "e" : "w");
    },
  },
  {
    name: "Parthenon",
    where: "Athenes, Grece - 438 av. J.-C.",
    fact: "Temple d'Athena sur l'Acropole. Ses colonnes sont legerement bombees pour paraitre parfaitement droites.",
    palette: { a: "#5A9AE0", b: "#8AB8EC", c: "#B8D4F4", m: "#E8DCC0", M: "#C8B898", d: "#8A7A60", r: "#A89A80", R: "#8A7C64" },
    paint(c) {
      c.bands("aaaabbbbcccc");
      c.rect(0, 13, W, 3, "R");
      c.rect(8, 12, 56, 1, "r");
      c.rect(14, 11, 44, 2, "M");
      c.rect(15, 5, 42, 6, "d");
      for (let x = 15; x < 57; x += 3) { c.vline(x, 5, 10, "m"); c.vline(x + 1, 5, 10, "M"); }
      c.rect(14, 3, 44, 2, "m");
      c.tri(36, 0, 14, 57, 2, "m", "M");
      c.rect(48, 0, 10, 2, "b"); // the part that time took away
    },
  },
  {
    name: "Angkor Wat",
    where: "Cambodge - 12e siecle",
    fact: "Le plus grand monument religieux du monde. Ses cinq tours en bouton de lotus figurent les sommets du mont Meru.",
    palette: { a: "#E87850", b: "#F4A060", c: "#F8C880", u: "#FFF0B0", k: "#2A2030", K: "#3E2E40", e: "#C88060", E: "#7A5060", g: "#1E2A1E" },
    animated: true,
    paint(c, f) {
      c.bands("aaabbbbbcccc");
      c.disc(50, 8, 2, "u");
      c.rect(10, 9, 52, 3, "k");
      c.rect(14, 7, 44, 2, "K");
      c.tri(36, 1, 32, 40, 9, "k"); c.tri(28, 4, 25, 31, 9, "k"); c.tri(44, 4, 41, 47, 9, "k");
      c.tri(18, 6, 15, 21, 9, "k"); c.tri(54, 6, 51, 57, 9, "k");
      // the pool mirrors it all, rippling
      c.rect(0, 12, W, 4, "e");
      for (let y = 12; y < 16; y++)
        for (let x = 0; x < W; x++) {
          const src = c.grid[23 - y][x];
          if ((src === "k" || src === "K") && (x + y + f) % 5 !== 0) c.px(x, y, "E");
        }
      // a sugar palm
      c.vline(4, 5, 11, "g"); c.hline(1, 7, 4, "g"); c.px(2, 5, "g"); c.px(6, 5, "g"); c.px(4, 3, "g");
    },
  },
  {
    name: "Cathedrale Saint-Basile",
    where: "Moscou, Russie - 1561",
    fact: "Ses neuf chapelles ont chacune leur coupole. Les couleurs vives ont ete ajoutees au 17e siecle.",
    palette: { a: "#7AAAE0", b: "#A8C8F0", r: "#C83A30", R: "#8E2A22", w: "#F0E8D8", g: "#3A9A5A", y: "#F0C030", u: "#3A6AC0", o: "#E07A30", s: "#B8B0A8" },
    paint(c) {
      c.bands("aaaaaabbbbbbbbbb");
      c.rect(0, 14, W, 2, "s");
      c.rect(16, 10, 40, 4, "r");
      for (let x = 18; x < 55; x += 4) c.px(x, 11, "w");
      c.tri(36, 0, 33, 39, 9, "R", "r");
      c.rect(34, 8, 5, 2, "w");
      const onion = (cx: number, top: number, k: string, k2: string) => {
        c.px(cx, top, "y");
        c.px(cx, top + 1, k);
        for (let x = cx - 1; x <= cx + 1; x++) c.px(x, top + 2, x % 2 ? k : k2);
        for (let x = cx - 2; x <= cx + 2; x++) { c.px(x, top + 3, x % 2 ? k : k2); c.px(x, top + 4, x % 2 ? k2 : k); }
        c.hline(cx - 1, cx + 1, top + 5, k);
        c.rect(cx - 1, top + 6, 3, 10 - top - 6, "w");
      };
      onion(22, 3, "g", "y"); onion(29, 2, "u", "w"); onion(43, 2, "o", "g"); onion(50, 3, "g", "r");
    },
  },
];
