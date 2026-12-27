// Animated map whose camera lands on a place when the narration says its name.
//
//   npm install maplibre-gl@5 playwright && npx playwright install chromium     (ffmpeg on the PATH)
//   node mapa.mjs mapa.json saida.mp4 [--quadros 0,2.5,4]      --quadros: only those seconds, as PNG
//
// See mapa.exemplo.json for the config. Paths in it are relative to the config file.
import { readFileSync, mkdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const args = process.argv.slice(2);
const iq = args.indexOf("--quadros");
const soQuadros = iq >= 0 ? args.splice(iq, 2)[1].split(",").map(Number) : null;
const [cfgPath, saida] = args;
if (!cfgPath || !saida) { console.error("usage: node mapa.mjs mapa.json out.mp4 [--quadros 0,2.5]"); process.exit(2); }
const base = dirname(resolve(cfgPath));
const ler = (p) => JSON.parse(readFileSync(resolve(base, p), "utf8"));
const cfg = ler(resolve(cfgPath));
const palavras = cfg.palavras ? ler(cfg.palavras).palavras : [];

const limpa = (s) => s.toLowerCase().replace(/[.,;:!?…"'“”]/g, "");
// a moment is seconds (number) or a word ("Panamá", or "Panamá#1" for its second occurrence)
function tempo(q) {
  if (typeof q === "number") return q;
  const [w, n = "0"] = q.split("#");
  const p = palavras.filter((x) => limpa(x.palavra) === limpa(w))[Number(n)];
  if (!p) throw new Error(`word not found in the narration: ${q}`);
  return Math.max(0, p.ini - 0.18);          // the image lands just before the word
}
const camera = cfg.camera.map((k) => ({ ...k, t: tempo(k.quando) })).sort((a, b) => a.t - b.t);
const rotas = (cfg.rotas ?? []).map((r) => ({ ...r, t0: tempo(r.de), t1: tempo(r.ate) }));
const lugares = (cfg.lugares ?? []).map((l) => ({ ...l, t: tempo(l.quando) }));
// real pictures (NASA, old maps) pinned to the map by their four corners: NW, NE, SE, SW
const MIME = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp" };
const imagens = (cfg.imagens ?? []).map((m) => ({
  cantos: m.cantos,
  url: `data:${MIME[m.arquivo.split(".").pop().toLowerCase()]};base64,` + readFileSync(resolve(base, m.arquivo)).toString("base64"),
}));
const W = cfg.largura ?? 1080, H = cfg.altura ?? 1920;
const DES = cfg.desenhos_por_segundo ?? 14;   // paper look: 14 drawings/s inside a 28 fps file
const fim = cfg.duracao ?? (palavras.at(-1)?.fim ?? 0) + 1;

const require = createRequire(resolve(process.cwd(), "x.js"));
const { chromium } = require("playwright");
const lib = dirname(require.resolve("maplibre-gl/package.json")) + "/dist/";
const nav = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const pg = await nav.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
pg.on("pageerror", (e) => console.error("page:", e.message));
await pg.setContent(`<body style="margin:0;background:${cfg.cores?.mar ?? "#2f5573"}"><div id="m" style="width:${W}px;height:${H}px"></div></body>`);
await pg.addStyleTag({ path: lib + "maplibre-gl.css" });
await pg.addScriptTag({ path: lib + "maplibre-gl.js" });

await pg.evaluate(async ({ geo, cfg, camera, rotas, lugares, imagens }) => {
  const c = { mar: "#2f5573", terra: "#e6dcc0", borda: "#8a7f66", destaque: "#d9a441", rota: "#c8321f", ...cfg.cores };
  const linha = (coords) => ({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: coords } });
  const map = new maplibregl.Map({
    container: "m", interactive: false, fadeDuration: 0, attributionControl: false,
    center: camera[0].centro, zoom: camera[0].zoom,
    style: cfg.estilo ?? {
      version: 8, sources: { paises: { type: "geojson", data: geo } },
      layers: [
        { id: "mar", type: "background", paint: { "background-color": c.mar } },
        { id: "terra", type: "fill", source: "paises", paint: { "fill-color": ["match", ["get", "ADMIN"], cfg.destaques?.length ? cfg.destaques : ["-"], c.destaque, c.terra] } },
        { id: "borda", type: "line", source: "paises", paint: { "line-color": c.borda, "line-width": 2 } },
      ],
    },
  });
  await new Promise((ok) => map.once("load", ok));
  imagens.forEach((m, i) => {
    map.addSource("i" + i, { type: "image", url: m.url, coordinates: m.cantos });
    map.addLayer({ id: "i" + i, type: "raster", source: "i" + i, paint: { "raster-fade-duration": 0 } }, map.getLayer("borda") ? "borda" : undefined);
  });
  if (cfg.credito) {
    const d = document.createElement("div");
    d.textContent = cfg.credito;
    d.style.cssText = "position:fixed;left:80px;right:120px;bottom:24px;font:24px Arial,sans-serif;color:#fff;text-shadow:0 1px 4px #000";
    document.body.append(d);
  }
  rotas.forEach((r, i) => {
    map.addSource("r" + i, { type: "geojson", data: linha([r.pontos[0], r.pontos[0]]) });
    map.addLayer({ id: "r" + i, type: "line", source: "r" + i, layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": c.rota, "line-width": r.espessura ?? 10 } });
  });
  const marcas = lugares.map((l) => {
    const el = document.createElement("div");
    el.innerHTML = `<div style="background:#f6f0e2;color:#202321;font:800 52px Arial,sans-serif;padding:8px 22px;transform:rotate(-2deg);box-shadow:0 6px 14px #0005"></div>`;
    el.firstChild.textContent = l.nome;
    new maplibregl.Marker({ element: el, anchor: "bottom", offset: [0, -24] }).setLngLat(l.ponto).addTo(map);
    return el.firstChild;                    // MapLibre owns opacity on el, so the label is toggled inside it
  });
  const bez = (t, x1 = 0.82, y1 = 0, x2 = 0.3, y2 = 1) => {     // cubic-bezier(.82,0,.3,1), the curve from the video
    const b = (s, p, q) => 3 * (1 - s) ** 2 * s * p + 3 * (1 - s) * s * s * q + s ** 3;
    let lo = 0, hi = 1;
    for (let i = 0; i < 40; i++) { const s = (lo + hi) / 2; b(s, x1, x2) < t ? (lo = s) : (hi = s); }
    return b(lo, y1, y2);
  };
  const mistura = (a, b, k) => a + (b - a) * k;
  window.quadro = async (t) => {
    let i = camera.findLastIndex((k) => k.t <= t); if (i < 0) i = 0;
    const a = camera[i], b = camera[i + 1];
    let k = 0;
    if (b) { const dur = Math.min(b.viagem ?? 1.6, b.t - a.t) || 1e-6; k = bez(Math.min(1, Math.max(0, (t - (b.t - dur)) / dur))); }
    const v = b ?? a;
    rotas.forEach((r, n) => {
      const p = bez(Math.min(1, Math.max(0, (t - r.t0) / (r.t1 - r.t0 || 1e-6)))) * (r.pontos.length - 1);
      const j = Math.min(Math.floor(p), r.pontos.length - 2), f = p - j;
      const ponta = [0, 1].map((d) => mistura(r.pontos[j][d], r.pontos[j + 1][d], f));
      map.getSource("r" + n).setData(linha([...r.pontos.slice(0, j + 1), ponta]));
    });
    marcas.forEach((m, n) => { m.style.visibility = t >= lugares[n].t ? "visible" : "hidden"; });
    const pronto = new Promise((ok) => map.once("idle", ok));
    map.jumpTo({ center: [mistura(a.centro[0], v.centro[0], k), mistura(a.centro[1], v.centro[1], k)], zoom: mistura(a.zoom, v.zoom, k) });
    map.triggerRepaint();
    await pronto;
  };
}, { geo: ler(cfg.geojson), cfg, camera, rotas, lugares, imagens });

const tmp = resolve(saida + ".quadros");
mkdirSync(tmp, { recursive: true });
const tempos = soQuadros ?? Array.from({ length: Math.round(fim * DES) }, (_, i) => i / DES);
for (const [i, t] of tempos.entries()) {
  await pg.evaluate((t) => window.quadro(t), t);
  await pg.screenshot({ path: `${tmp}/${soQuadros ? "t" + t.toFixed(2) : String(i).padStart(5, "0")}.png` });
}
await nav.close();
if (soQuadros) { console.log("frames in", tmp); process.exit(0); }
const som = cfg.audio ? ["-i", resolve(base, cfg.audio), "-c:a", "aac", "-b:a", "192k"] : [];
const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-framerate", String(DES), "-i", `${tmp}/%05d.png`, ...som,
  "-r", String(DES * 2), "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", saida], { stdio: "inherit" });
if (r.status === 0) rmSync(tmp, { recursive: true });
console.log(r.status === 0 ? `ok ${saida} (${fim.toFixed(2)} s)` : "ffmpeg failed");
process.exit(r.status ?? 1);
