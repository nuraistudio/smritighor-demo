/* Smritighor — wedding reception album page (owner idea image,
   2026-12-15 23:04 "এটা বানাও তো"). Exact A4 landscape, wedding
   category, 3 photo placeholders behind the design, transparent
   windows, editable RECEPTION + fictional date, no extra text.
   Run: node tests/wedding-reception.test.js */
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
check("registered frame-a4-wedding-reception", js.includes('id: "frame-a4-wedding-reception"'));
check("wedding category", /frame-a4-wedding-reception", frameCategory: "wedding"/.test(js));
check("landscape fixed", js.includes('artworkOrientation: "landscape"'));
const buf = fs.readFileSync(path.join(root, "assets", "artwork-wedding-reception-overlay.webp"));
check("asset webp", buf.toString("ascii", 0, 4) === "RIFF");
const vx = buf.indexOf("VP8X");
const w = buf.readUIntLE(vx + 12, 3) + 1, h = buf.readUIntLE(vx + 15, 3) + 1;
check(`exact A4 landscape ratio ${w}x${h}`, Math.abs(w / h - 1.4142) < 0.002 && w > h);
check("3 windows in spec", (js.match(/x0: 0\.302, y0: 0, x1: 1, y1: 0\.662/) || []).length === 1 &&
  js.includes("x0: 0.018, y0: 0.528, x1: 0.424, y1: 0.842") &&
  js.includes("x0: 0.442, y0: 0.688, x1: 0.888, y1: 1"));
// White separator frame in overlay (owner 2026-12-15 23:09: photo 2
// must not merge into photo 1) — pixel-verified opaque white rings
// around photo 2, top/left of photo 3, bottom of big photo.
check("white separator documented", js.includes("White\n  // separator frame painted in the overlay around photo 2"));
(async () => {
  const dom = new JSDOM(html, { url: "https://smritighor.test/", runScripts: "dangerously", pretendToBeVisual: true });
  dom.window.HTMLElement.prototype.scrollIntoView = function () {};
  const script = dom.window.document.createElement("script");
  script.textContent = js;
  dom.window.document.body.appendChild(script);
  const d = dom.window.document;
  const ids = (d.querySelector("#galleryMosaic").dataset.templateIds || "").split(",");
  check("mosaic total 35", d.querySelector("#galleryMosaic").dataset.totalTemplates === "35");
  check("in mosaic", ids.includes("frame-a4-wedding-reception"));
  for (const code of ["3r", "4r", "5r", "6r", "8r", "10r"])
    check(`A4 only, no ${code}`, !ids.includes(`frame-${code}-wedding-reception`));
  dom.window.location.hash = "#editor/frame-a4-wedding-reception";
  dom.window.dispatchEvent(new dom.window.HashChangeEvent("hashchange"));
  await until(() => !d.querySelector("#editorView").classList.contains("hidden"));
  await sleep(30);
  const sheet = [...d.querySelectorAll(".artwork-sheet.is-wedding-reception")]
    .find((el) => el.closest("#editorView"));
  check("editor sheet", Boolean(sheet));
  if (sheet) {
    check("landscape direction", sheet.classList.contains("is-frame-landscape"));
    const kids = [...sheet.children];
    const photoIdxs = kids.map((el, i) => el.classList.contains("photo-slot-box") ? i : -1).filter((i) => i > -1);
    const overlayIdx = kids.findIndex((el) => el.classList.contains("artwork-overlay"));
    const textIdx = kids.findIndex((el) => el.classList.contains("four-headline"));
    check("3 slots behind overlay, text on top",
      photoIdxs.length === 3 && Math.max(...photoIdxs) < overlayIdx && textIdx > overlayIdx);
    check("RECEPTION headline", sheet.querySelector(".four-headline").textContent === "RECEPTION");
    check("ceremony date line", sheet.querySelector(".four-date").textContent === "RECEPTION CEREMONY ON 10 APRIL 2026");
    check("no extra text", sheet.querySelectorAll(".four-text").length === 2);
    const slots = [...sheet.querySelectorAll(".photo-slot-box")];
    check("no shadow inside placeholders",
      slots.every((el) => !/inset/.test(el.style.boxShadow || "")));
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
