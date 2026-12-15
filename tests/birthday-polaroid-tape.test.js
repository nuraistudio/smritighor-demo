/* Smritighor — Emma Rose polaroid birthday (owner reference,
   2026-12-15 23:29). A4 vertical, birthday, 5 tilted polaroids
   with tape, script name + date line, no extra text.
   Run: node tests/birthday-polaroid-tape.test.js */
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
check("registered frame-a4-birthday-polaroid-tape",
  js.includes('id: "frame-a4-birthday-polaroid-tape"'));
check("birthday category",
  /frame-a4-birthday-polaroid-tape", frameCategory: "birthday"/.test(js));
const buf = fs.readFileSync(path.join(root, "assets", "artwork-birthday-polaroid-tape-overlay.webp"));
const vx = buf.indexOf("VP8X");
const w = buf.readUIntLE(vx + 12, 3) + 1, h = buf.readUIntLE(vx + 15, 3) + 1;
check(`exact A4 vertical ${w}x${h}`, Math.abs(h / w - 1.4142) < 0.002 && h > w);
(async () => {
  const dom = new JSDOM(html, { url: "https://smritighor.test/", runScripts: "dangerously", pretendToBeVisual: true });
  dom.window.HTMLElement.prototype.scrollIntoView = function () {};
  const script = dom.window.document.createElement("script");
  script.textContent = js;
  dom.window.document.body.appendChild(script);
  const d = dom.window.document;
  check("mosaic total 35", d.querySelector("#galleryMosaic").dataset.totalTemplates === "35");
  dom.window.location.hash = "#editor/frame-a4-birthday-polaroid-tape";
  dom.window.dispatchEvent(new dom.window.HashChangeEvent("hashchange"));
  await until(() => !d.querySelector("#editorView").classList.contains("hidden"));
  await sleep(60);
  const sheet = d.querySelector("#previewStage .artwork-sheet");
  check("editor sheet vertical", Boolean(sheet) && !sheet.classList.contains("is-frame-landscape"));
  check("5 placeholders", sheet.querySelectorAll(".photo-slot-box").length === 5);
  const texts = [...sheet.querySelectorAll(".four-text")].map((el) => el.textContent.trim());
  check("name Emma Rose", texts.includes("Emma Rose"));
  check("date line", texts.some((t) => t.includes("happy 24th birthday") && t.includes("12.09.2024")));
  check("only name + date line", texts.length === 2);
  check("no shadow inside placeholders",
    [...sheet.querySelectorAll(".photo-slot-box")].every((el) => !/inset/.test(el.style.boxShadow || "")));
  console.log(`birthday-polaroid-tape: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
