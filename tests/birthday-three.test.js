/* Smritighor — birthday three-photo design (owner, 2026-12-15
   21:32): big frames, little wasted space, vertical A4 only,
   windows transparent, photos behind design, contain-fit.
   Run: node tests/birthday-three.test.js */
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
check("A4-only registration", js.includes('id: "frame-a4-birthday-three"'));
check("three windows", (js.match(/birthday-three/g) || []).length >= 3 &&
  js.includes("{ x0: 0.3152, y0: 0.0915, x1: 0.6866, y1: 0.4874 }"));
const buf = fs.readFileSync(path.join(root, "assets", "artwork-birthday-three-overlay.webp"));
check("asset WebP", buf.toString("ascii", 0, 4) === "RIFF");
const vx = buf.indexOf("VP8X");
const w = buf.readUIntLE(vx + 12, 3) + 1, h = buf.readUIntLE(vx + 15, 3) + 1;
check("asset 1120x1584 A4 ratio", w === 1120 && h === 1584 && Math.abs(w / h - 0.7071) < 0.001);
(async () => {
  const dom = new JSDOM(html, { url: "https://smritighor.test/", runScripts: "dangerously", pretendToBeVisual: true });
  dom.window.HTMLElement.prototype.scrollIntoView = function () {};
  const script = dom.window.document.createElement("script");
  script.textContent = js;
  dom.window.document.body.appendChild(script);
  const d = dom.window.document;
  const ids = (d.querySelector("#galleryMosaic").dataset.templateIds || "").split(",");
  check("mosaic total 129", d.querySelector("#galleryMosaic").dataset.totalTemplates === "129");
  check("in mosaic set", ids.includes("frame-a4-birthday-three"));
  for (const code of ["3r", "4r", "5r", "6r", "8r", "10r"])
    check(`no ${code} birthday-three (A4 only)`, !ids.includes(`frame-${code}-birthday-three`));
  dom.window.location.hash = "#editor/frame-a4-birthday-three";
  dom.window.dispatchEvent(new dom.window.HashChangeEvent("hashchange"));
  await until(() => !d.querySelector("#editorView").classList.contains("hidden"));
  await sleep(30);
  check("title", d.querySelector("#editorTemplateTitle").textContent === "জন্মদিন ফ্রেম — তিন ছবি বেলুন-কেক");
  check("price ৳২০", d.querySelector("#checkoutPrice").textContent.includes("৳২০"));
  const sheet = [...d.querySelectorAll(".artwork-sheet.is-birthday-three")]
    .find((el) => el.closest("#editorView"));
  check("sheet exists", Boolean(sheet));
  if (sheet) {
    check("vertical inside", !sheet.classList.contains("is-frame-landscape"));
    const kids = [...sheet.children];
    const photoIdxs = kids.map((el, i) => el.classList.contains("photo-slot-box") ? i : -1).filter((i) => i > -1);
    const overlayIdx = kids.findIndex((el) => el.classList.contains("artwork-overlay"));
    const textIdx = kids.findIndex((el) => el.classList.contains("four-headline"));
    check("three photo slots behind overlay, text on top",
      photoIdxs.length === 3 && Math.max(...photoIdxs) < overlayIdx && textIdx > overlayIdx);
    check("headline", sheet.querySelector(".four-headline").textContent === "Happy Birthday");
    check("name", sheet.querySelector(".four-name").textContent === "Tanvir Ahmed");
    check("date", sheet.querySelector(".four-date").textContent === "5 March 2026");
    const labels = [...sheet.querySelectorAll(".photo-slot-box img")]
      .map((img) => decodeURIComponent(img.src));
    check("labels ছবি ১/২/৩", labels[0].includes("ছবি ১") && labels[1].includes("ছবি ২") && labels[2].includes("ছবি ৩"));
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
