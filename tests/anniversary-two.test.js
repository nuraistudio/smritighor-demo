/* Smritighor — two NEW anniversary designs (owner, 2026-12-15
   night): one vertical A4, one landscape A4, old designs
   untouched. Text-free artwork (blank text space, editable text
   on the website, no blur), photo/placeholder always BEHIND the
   design/background, mosaic tiles exact A4 aspect and
   orientation-matched, photo-editor popup box fills its stage.
   Run: node tests/anniversary-two.test.js */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");
const js = fs.readFileSync(path.join(root, "app.js"), "utf8");
let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log("  PASS", name); }
  else { fail++; console.log("  FAIL", name); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(fn, timeout = 4000) {
  const start = Date.now();
  while (Date.now() - start < timeout) { if (fn()) return true; await sleep(50); }
  return fn();
}
const DESIGNS = [
  { layout: "anniversary-gold-vertical", id: "frame-a4-anniversary-gold-vertical",
    title: "বিবাহবার্ষিকী ফ্রেম — লাল-সোনালি (ভার্টিক্যাল)",
    asset: "artwork-anniversary-gold-vertical-overlay.webp", iw: 1120, ih: 1584, landscape: false },
  { layout: "anniversary-gold-landscape", id: "frame-a4-anniversary-gold-landscape",
    title: "বিবাহবার্ষিকী ফ্রেম — লাল-সোনালি (ল্যান্ডস্কেপ)",
    asset: "artwork-anniversary-gold-landscape-overlay.webp", iw: 1810, ih: 1280, landscape: true },
  { layout: "anniversary-hero-vertical", id: "frame-a4-anniversary-hero-vertical",
    title: "বিবাহবার্ষিকী ফ্রেম — বড় ছবি সোনালি (ভার্টিক্যাল)",
    asset: "artwork-anniversary-hero-vertical-overlay.webp", iw: 1280, ih: 1810, landscape: false, singleLine: true },
  { layout: "anniversary-hero-landscape", id: "frame-a4-anniversary-hero-landscape",
    title: "বিবাহবার্ষিকী ফ্রেম — বড় ছবি সোনালি (ল্যান্ডস্কেপ)",
    asset: "artwork-anniversary-hero-landscape-overlay.webp", iw: 1810, ih: 1280, landscape: true },
];
console.log("== Static checks ==");
check("mosaic pattern exact A4 aspects",
  js.includes("GALLERY_MOSAIC_PATTERN = [0.7071, 1.4142, 0.7071, 1.4142, 0.7071, 1.4142]"));
check("mosaic orientation-matched assignment",
  js.includes("galleryMosaicTileOrientation(col, idx)") &&
  js.includes('(tpl.artworkOrientation || "vertical") === orientation'));
// Fix round 2026-12-15 night: picker must rotate through the
// whole same-direction pool — the old col*5+idx*3 formula
// aliased with the alternating pattern and hero-vertical
// never got a বিবাহবার্ষিকী tile.
check("mosaic picker rotates whole pool (no aliasing)",
  js.includes("const seq = Math.floor(idx / 2) * 11 + col * 5;") &&
  !js.includes("col * 5 + idx * 3"));
{
  const pattern = [0.7071, 1.4142, 0.7071, 1.4142, 0.7071, 1.4142];
  const pools = { vertical: ["goldV", "heroV"],
    landscape: ["red", "red", "red", "red", "red", "red", "red", "goldL", "heroL"] };
  const seen = { vertical: new Set(), landscape: new Set() };
  for (let col = -2; col < 6; col++) for (let idx = -6; idx < 18; idx++) {
    const o = pattern[(((col + idx) % 6) + 6) % 6] > 1 ? "landscape" : "vertical";
    const pool = pools[o];
    const seq = Math.floor(idx / 2) * 11 + col * 5;
    seen[o].add(pool[((seq % pool.length) + pool.length) % pool.length]);
  }
  check("both vertical anniversary designs get tiles",
    seen.vertical.has("goldV") && seen.vertical.has("heroV"));
  check("all landscape anniversary designs get tiles",
    seen.landscape.has("red") && seen.landscape.has("goldL") && seen.landscape.has("heroL"));
}
check("hero-landscape text clear of frame ornament",
  js.includes('cx: 0.685, top: 0.545, size: 0.032') &&
  !js.includes("cx: 0.655"));
check("photo box behind frame (expanded past window)",
  js.includes("const behind = spec.circle ? 0 : 0.006;"));
check("photo-editor box fills stage, card scrolls",
  /\.photo-edit-stage \{[^}]*padding: 0;/.test(css) &&
  /\.photo-edit-box \{[^}]*max-width: none;/.test(css) &&
  /\.photo-edit-card \{[^}]*overflow-y: auto;/.test(css));
for (const dsgn of DESIGNS) {
  check(`${dsgn.layout} A4-only registration`, js.includes(`id: "${dsgn.id}"`) &&
    js.includes('if (size.id === "A4")'));
  const buf = fs.readFileSync(path.join(root, "assets", dsgn.asset));
  check(`${dsgn.asset} WebP`, buf.toString("ascii", 0, 4) === "RIFF");
  const vx = buf.indexOf("VP8X");
  const w = buf.readUIntLE(vx + 12, 3) + 1, h = buf.readUIntLE(vx + 15, 3) + 1;
  check(`${dsgn.asset} ${dsgn.iw}x${dsgn.ih} A4 ratio`, w === dsgn.iw && h === dsgn.ih &&
    Math.abs(w / h - (dsgn.landscape ? 1.4142 : 0.7071)) < 0.001);
}
function makeDom() {
  const dom = new JSDOM(html, { url: "https://smritighor.test/", runScripts: "dangerously", pretendToBeVisual: true });
  dom.window.HTMLElement.prototype.scrollIntoView = function () {};
  const script = dom.window.document.createElement("script");
  script.textContent = js;
  dom.window.document.body.appendChild(script);
  return dom;
}
(async () => {
  const dom = makeDom();
  const d = dom.window.document;
  const ids = (d.querySelector("#galleryMosaic").dataset.templateIds || "").split(",");
  check("mosaic total 129", d.querySelector("#galleryMosaic").dataset.totalTemplates === "129");
  for (const dsgn of DESIGNS) {
    check(`${dsgn.id} in mosaic set`, ids.includes(dsgn.id));
    for (const code of ["3r", "4r", "5r", "6r", "8r", "10r"])
      check(`no ${code} ${dsgn.layout} (A4 only)`, !ids.includes(`frame-${code}-${dsgn.layout}`));
  }
  async function openEditor(id) {
    dom.window.location.hash = `#editor/${id}`;
    dom.window.dispatchEvent(new dom.window.HashChangeEvent("hashchange"));
    await until(() => !d.querySelector("#editorView").classList.contains("hidden"));
    await sleep(30);
  }
  for (const dsgn of DESIGNS) {
    console.log(`== ${dsgn.layout} editor ==`);
    await openEditor(dsgn.id);
    check("title", d.querySelector("#editorTemplateTitle").textContent === dsgn.title);
    check("price ৳২০", d.querySelector("#checkoutPrice").textContent.includes("৳২০"));
    const sheet = [...d.querySelectorAll(`.artwork-sheet.is-${dsgn.layout}`)]
      .find((el) => el.closest("#editorView"));
    check("sheet exists", Boolean(sheet));
    if (!sheet) continue;
    check("direction class", sheet.classList.contains("is-frame-landscape") === dsgn.landscape);
    check("sheet aspect A4", (sheet.style.getPropertyValue("--frame-aspect") || "").includes("8.2677"));
    const kids = [...sheet.children];
    const photoIdx = kids.findIndex((el) => el.classList.contains("photo-slot-box"));
    const overlayIdx = kids.findIndex((el) => el.classList.contains("artwork-overlay"));
    const textIdx = kids.findIndex((el) => el.classList.contains("four-headline"));
    check("layer order photo → overlay → text (photo behind design)",
      photoIdx > -1 && overlayIdx > photoIdx && textIdx > overlayIdx);
    check("headline", sheet.querySelector(".four-headline").textContent === (dsgn.singleLine ? "Happy Anniversary" : "Happy\nAnniversary"));
    check("name", sheet.querySelector(".four-name").textContent === "Shakib & Farhana");
    check("date", sheet.querySelector(".four-date").textContent === "20 December 2025");
    const slot = sheet.querySelector(".photo-slot-box");
    check("placeholder label ছবি", decodeURIComponent(slot.querySelector("img").src).includes("ছবি"));
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
