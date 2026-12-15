/* Smritighor — Pinterest-idea five (owner, 2026-12-15 22:23:
   only 5, one per category). A4 only, fixed direction, windows
   transparent, photos behind design, editable fictional text.
   Run: node tests/pinterest-five.test.js */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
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
const FIVE = [
  { id: "frame-a4-pin-birthday-polaroid", layout: "pin-birthday-polaroid", land: false, slots: 3, name: "Tanvir Ahmed" },
  { id: "frame-a4-pin-wedding-arch", layout: "pin-wedding-arch", land: true, slots: 1, name: "Imran & Ayesha" },
  { id: "frame-a4-pin-family-collage", layout: "pin-family-collage", land: true, slots: 5, name: "The Rahman Family" },
  { id: "frame-a4-pin-anniversary-timeline", layout: "pin-anniversary-timeline", land: true, slots: 3, name: "Shakib & Farhana" },
  { id: "frame-a4-pin-baby-year", layout: "pin-baby-year", land: false, slots: 12, name: "Ariba Islam" },
];
for (const f of FIVE) {
  check(`registered ${f.id}`, js.includes(`id: "${f.id}"`));
  const buf = fs.readFileSync(path.join(root, "assets", `artwork-${f.layout}-overlay.webp`));
  check(`asset webp ${f.layout}`, buf.toString("ascii", 0, 4) === "RIFF");
  const vx = buf.indexOf("VP8X");
  const w = buf.readUIntLE(vx + 12, 3) + 1, h = buf.readUIntLE(vx + 15, 3) + 1;
  const ratio = f.land ? 1.4142 : 0.7071;
  check(`A4 ratio ${f.layout} ${w}x${h}`, Math.abs(w / h - ratio) < 0.002 && (f.land ? w > h : h > w));
}
(async () => {
  const dom = new JSDOM(html, { url: "https://smritighor.test/", runScripts: "dangerously", pretendToBeVisual: true });
  dom.window.HTMLElement.prototype.scrollIntoView = function () {};
  const script = dom.window.document.createElement("script");
  script.textContent = js;
  dom.window.document.body.appendChild(script);
  const d = dom.window.document;
  const ids = (d.querySelector("#galleryMosaic").dataset.templateIds || "").split(",");
  check("mosaic total 134", d.querySelector("#galleryMosaic").dataset.totalTemplates === "134");
  for (const f of FIVE) {
    check(`in mosaic ${f.id}`, ids.includes(f.id));
    for (const code of ["3r", "4r", "5r", "6r", "8r", "10r"])
      check(`A4 only ${f.id} no ${code}`, !ids.includes(f.id.replace("a4", code)));
    dom.window.location.hash = `#editor/${f.id}`;
    dom.window.dispatchEvent(new dom.window.HashChangeEvent("hashchange"));
    await until(() => !d.querySelector("#editorView").classList.contains("hidden"));
    await sleep(30);
    const sheet = [...d.querySelectorAll(`.artwork-sheet.is-${f.layout}`)]
      .find((el) => el.closest("#editorView"));
    check(`sheet ${f.layout}`, Boolean(sheet));
    if (sheet) {
      check(`direction ${f.layout}`, sheet.classList.contains("is-frame-landscape") === f.land);
      const kids = [...sheet.children];
      const photoIdxs = kids.map((el, i) => el.classList.contains("photo-slot-box") ? i : -1).filter((i) => i > -1);
      const overlayIdx = kids.findIndex((el) => el.classList.contains("artwork-overlay"));
      const textIdx = kids.findIndex((el) => el.classList.contains("four-headline"));
      check(`slots behind overlay, text top ${f.layout}`,
        photoIdxs.length === f.slots && Math.max(...photoIdxs) < overlayIdx && textIdx > overlayIdx);
      check(`name ${f.layout}`, sheet.querySelector(".four-name").textContent === f.name);
    }
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
