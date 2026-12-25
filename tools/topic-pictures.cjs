/* Makes pictures/<page>.webp: a still of the 3D picture on top of each topic page, for Google, slow phones and browsers without 3D.
   Run after a scene or a card color changes:  node tools/topic-pictures.cjs   (needs Playwright) */
const { chromium } = require("playwright"), { readFileSync, writeFileSync, readdirSync } = require("fs"), root = __dirname + "/../";
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] }), p = await b.newPage();
  await p.addScriptTag({ path: root + "scenes.js" });
  for (const f of readdirSync(root).filter(f => f.endsWith(".html"))) {
    const m = readFileSync(root + f, "utf8").match(/class="ls-band"[^>]*data-art="([^"]+)"/); if (!m || f === "index.html") continue;
    const url = await p.evaluate(([bg, , [tp, i]]) => { const c = document.createElement("canvas"); c.width = 1200; c.height = 960; S3.start(); S3.paint(S3.stage(tp, i, bg), c.getContext("2d"), 1200, 960, { x: 0, y: 0, w: 1200, h: 960 }, .35, { pad: 1.1 }); return c.toDataURL("image/webp", .82); }, JSON.parse(m[1].replaceAll("&quot;", '"')));
    writeFileSync(root + "pictures/" + f.replace(".html", ".webp"), Buffer.from(url.split(",")[1], "base64")); console.log(f);
  }
  await b.close();
})();
