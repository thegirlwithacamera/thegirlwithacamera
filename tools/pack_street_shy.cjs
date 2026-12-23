// Visuels du pack Street + Shy, sur le modele du Beginner pack :
//   public/store/street-shy-pack-box-front.jpg (900x1273), -box-spine.jpg (110x1273)
//   la couverture Gumroad public/store/street-shy.jpg (1280x720)
//   et le packshot public/store/street-shy-pack.jpg (1200x1500), pose sur
//   l'ombre du packshot beginner-pack.jpg.
// Lancer depuis la racine du site : node tools/pack_street_shy.cjs (playwright requis).
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const root = path.join(__dirname, "..", "public");
const uri = (f, t) => `data:${t};base64,${fs.readFileSync(path.resolve(root, f)).toString("base64")}`;
const jpg = (f) => uri(`store/${f}.jpg`, "image/jpeg");

const base = `<style>
@font-face{font-family:Gelasio;font-style:italic;src:url(${uri("../tools/gelasio-latin-400-italic.woff2", "font/woff2")})}
*{box-sizing:border-box;margin:0}body{color:#fff}
.a{position:absolute;white-space:nowrap}.s{font:700 22px/1 "Liberation Sans",Arial}.g{font-family:Gelasio;font-style:italic}
.v{writing-mode:vertical-rl;transform:rotate(180deg);left:0;width:110px;display:flex;align-items:center;justify-content:center}
</style>`;
const front = `${base}<body style="background:#141412">
<div class="a s" style="left:70px;top:72px">THE GIRL WITH A CAMERA</div><div class="a s" style="right:70px;top:72px">THE PACK</div>
<img class="a" src="${jpg("street-box-front")}" style="left:110px;top:180px;width:330px"><img class="a" src="${jpg("shy-box-front")}" style="left:460px;top:180px;width:330px">
<div class="a g" style="left:70px;top:852px;font-size:96px;line-height:110px">Street<br>+ Shy</div>
<div class="a g" style="left:70px;top:1092px;font-size:32px;line-height:38px;color:#e9e6df">The preset + the shy street guide</div>
<div class="a" style="left:70px;top:1163px;width:760px;height:1px;background:#fff"></div>
<div class="a s" style="left:70px;top:1195px;color:#d9573f">BY SANDRINE CEUPPENS</div><div class="a s" style="right:70px;top:1195px">THEGIRLWITHACAMERA.COM · 2026</div>`;
const spine = `${base}<body style="background:#7a1f2b">
<div class="a v" style="top:75px;font:400 21px 'Liberation Sans',Arial">SANDRINE CEUPPENS</div>
<div class="a v g" style="bottom:75px;font-size:52px">Street + Shy</div>`;

// Homographie qui pose un rectangle w x h sur quatre coins (hg, hd, bd, bg).
function matrix(w, h, q) {
  const src = [[0, 0], [w, 0], [w, h], [0, h]], M = [];
  src.forEach(([x, y], i) => {
    const [X, Y] = q[i];
    M.push([x, y, 1, 0, 0, 0, -x * X, -y * X, X], [0, 0, 0, x, y, 1, -x * Y, -y * Y, Y]);
  });
  for (let c = 0; c < 8; c++) {
    let p = c;
    for (let r = c + 1; r < 8; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < 8; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k < 9; k++) M[r][k] -= f * M[c][k]; }
  }
  const [a, b, c, d, e, f, g, i] = M.map((r, k) => r[8] / r[k]);
  return `matrix3d(${[a, d, 0, g, b, e, 0, i, 0, 0, 1, 0, c, f, 0, 1].join(",")})`;
}

(async () => {
  const browser = await chromium.launch();
  const shot = async (html, width, height, file) => {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.setContent(html);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(root, "store", file), type: "jpeg", quality: 92 });
    await page.close();
  };
  await shot(front, 900, 1273, "street-shy-pack-box-front.jpg");
  await shot(spine, 110, 1273, "street-shy-pack-box-spine.jpg");
  const face = (img, w, q, over) => `<div style="position:absolute;left:0;top:0;width:${w}px;height:1273px;transform-origin:0 0;transform:${matrix(w, 1273, q)};background:${over},url(${jpg(img)}) 0 0/100% 100%"></div>`;
  await shot(`${base}<body style="background:url(${jpg("beginner-pack")}) 0 0/1200px 1500px">
${face("street-shy-pack-box-spine", 110, [[197, 138], [253, 76], [253, 1424], [197, 1362]], "linear-gradient(rgba(0,0,0,.18),rgba(0,0,0,.18))")}
${face("street-shy-pack-box-front", 900, [[253, 75], [921.5, 261.5], [921.5, 1239], [253, 1424]], "linear-gradient(105deg,transparent 40%,rgba(255,255,255,.12) 52%,transparent 64%)")}`, 1200, 1500, "street-shy-pack.jpg");
  // Couverture Gumroad, comme celle du Beginner pack : les deux couvertures a plat.
  const flat = (img, x) => `<img class="a" src="${jpg(img)}" style="left:${x}px;top:80px;width:396px;box-shadow:0 10px 34px rgba(0,0,0,.45)">`;
  await shot(`${base}<body style="background:#e6e4df">${flat("street-box-front", 215)}${flat("shy-box-front", 669)}`, 1280, 720, "street-shy.jpg");
  await browser.close();
})();
