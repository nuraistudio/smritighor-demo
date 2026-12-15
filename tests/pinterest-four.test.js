/* Smritighor — Pinterest samples round 2 (owner, 2026-12-15
   23:11: all four, A4 size; no extra text like "Save" /
   "Wedding Highlights" / month labels — only editable name +
   date). Four NEW layouts distinct from the first Pinterest
   five. Run: node tests/pinterest-four.test.js */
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
const TPLS = [
  { id: "frame-a4-pin2-birthday-polaroid5", cat: "birthday", slots: 5, dir: "vertical",
    asset: "artwork-pin2-birthday-polaroid5-overlay.webp", name: "Nusrat Jahan", texts: 2 },
  { id: "frame-a4-pin2-wedding-film", cat: "wedding", slots: 4, dir: "landscape",
    asset: "artwork-pin2-wedding-film-overlay.webp", name: "Arif & Priya", texts: 2 },
  { id: "frame-a4-pin2-baby-months", cat: "baby", slots: 12, dir: "vertical",
    asset: "artwork-pin2-baby-months-overlay.webp", name: "Zara Rahman", texts: 2 },
  { id: "frame-a4-pin2-family-nine", cat: "family", slots: 11, dir: "landscape",
    asset: "artwork-pin2-family-nine-overlay.webp", name: "The Chowdhury Family", texts: 1 },
];
for (const t of TPLS) {
  check(`registered ${t.id}`, js.includes(`id: "${t.id}"`));
  check(`${t.id} category ${t.cat}`,
    new RegExp(`${t.id}", frameCategory: "${t.cat}"`).test(js));
  const buf = fs.readFileSync(path.join(root, "assets", t.asset));
  const vx = buf.indexOf("VP8X");
  const w = buf.readUIntLE(vx + 12, 3) + 1, h = buf.readUIntLE(vx + 15, 3) + 1;
  check(`${t.asset} exact A4 ${t.dir} ${w}x${h}`,
    Math.abs(Math.max(w, h) / Math.min(w, h) - 1.4142) < 0.002 &&
    (t.dir === "landscape" ? w > h : h > w));
}
check("no extra sample text in code",
  !js.includes("Wedding Highlights") && !js.includes("Saved to") &&
  !js.includes("MONTH 1") && !js.includes("Three Months"));
(async () => {
  const dom = new JSDOM(html, { url: "https://smritighor.test/", runScripts: "dangerously", pretendToBeVisual: true });
  dom.window.HTMLElement.prototype.scrollIntoView = function () {};
  const script = dom.window.document.createElement("script");
  script.textContent = js;
  dom.window.document.body.appendChild(script);
  const d = dom.window.document;
  const ids = (d.querySelector("#galleryMosaic").dataset.templateIds || "").split(",");
  check("mosaic total 34", d.querySelector("#galleryMosaic").dataset.totalTemplates === "34");
  for (const t of TPLS) {
    check(`${t.id} in mosaic`, ids.includes(t.id));
    dom.window.location.hash = `#editor/${t.id}`;
    dom.window.dispatchEvent(new dom.window.HashChangeEvent("hashchange"));
    await until(() => !d.querySelector("#editorView").classList.contains("hidden"));
    await sleep(60);
    const sheet = d.querySelector("#previewStage .artwork-sheet");
    check(`${t.id} editor sheet`, Boolean(sheet));
    if (!sheet) continue;
    check(`${t.id} ${t.dir} direction`,
      sheet.classList.contains("is-frame-landscape") === (t.dir === "landscape"));
    check(`${t.id} ${t.slots} placeholders`,
      sheet.querySelectorAll(".photo-slot-box").length === t.slots);
    const texts = [...sheet.querySelectorAll(".four-text")];
    check(`${t.id} only name/date text (${t.texts})`, texts.length === t.texts);
    check(`${t.id} fictional name visible`,
      texts.some((el) => el.textContent === t.name));
    check(`${t.id} no extra text on sheet`,
      !/Save|Wedding Highlights|MONTH|Three Months/.test(sheet.textContent));
    check(`${t.id} no shadow inside placeholders`,
      [...sheet.querySelectorAll(".photo-slot-box")]
        .every((el) => !/inset/.test(el.style.boxShadow || "")));
  }
  console.log(`pinterest-four: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
