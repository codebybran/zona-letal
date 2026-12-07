/* =====================================================================
   ZONA LETAL · GENERAR LOS GRÁFICOS DEL CANAL
   Abre cada diseño de canal/fuentes con Playwright y lo guarda como PNG
   en esta carpeta (canal/).

   Uso (desde la carpeta del proyecto):
     npm install --no-save playwright
     npx playwright install chromium
     node canal/generar.js

   Los textos (nombre, lema, redes) salen de config.js.
   ===================================================================== */
const path = require("path");
const { pathToFileURL } = require("url");
const { chromium } = require("playwright");

const CARPETA = __dirname;
const piezas = [
  { fuente: "perfil.html",    salida: "foto-perfil.png",    w: 800,  h: 800,  tipos: ["Teko"] },
  { fuente: "portada.html",   salida: "portada.png",        w: 2560, h: 1440, tipos: ["Teko", "Rajdhani"] },
  { fuente: "miniatura.html", salida: "miniatura-base.png", w: 1280, h: 720,  tipos: ["Teko", "Rajdhani"] }
];

(async () => {
  const navegador = await chromium.launch();
  let ok = true;
  for (const p of piezas) {
    const pagina = await navegador.newPage({ viewport: { width: p.w, height: p.h } });
    const url = pathToFileURL(path.join(CARPETA, "fuentes", p.fuente)).href;
    await pagina.goto(url, { waitUntil: "networkidle" });
    await pagina.evaluate(() => document.fonts.ready);
    const fuentes = await pagina.evaluate((tipos) =>
      tipos.filter(f => !document.fonts.check(`700 40px "${f}"`)), p.tipos);
    if (fuentes.length) { console.warn(`  ! ${p.fuente}: no cargó la fuente ${fuentes.join(", ")} (¿sin internet?)`); ok = false; }

    // La portada: comprobar que todo lo importante quepa en la zona segura
    if (p.fuente === "portada.html") {
      const fuera = await pagina.evaluate(() => {
        const z = document.querySelector(".segura").getBoundingClientRect();
        return [...document.querySelectorAll(".segura *")].filter(el => {
          const r = el.getBoundingClientRect();
          if (getComputedStyle(el).display === "inline") return false;   // caja de la letra, no lo visible
          return r.width && (r.left < z.left || r.right > z.right || r.top < z.top || r.bottom > z.bottom);
        }).map(el => el.getAttribute("class") || el.tagName);
      });
      if (fuera.length) { console.warn("  ! portada: se sale de la zona segura:", fuera.join(", ")); ok = false; }
    }

    await pagina.screenshot({ path: path.join(CARPETA, p.salida) });
    console.log(`  ✓ ${p.salida} (${p.w} x ${p.h})`);
    await pagina.close();
  }
  await navegador.close();
  process.exit(ok ? 0 : 1);
})();
