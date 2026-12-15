/* Smritighor — PDF A4 template (owner's own design PDF, "PDF-ই টেমপ্লেট"
   method) checks.
   Run: NODE_PATH=/tmp/smriti-test/node_modules node tests/pdfa4-template.test.js
   Covers: registration in the baby section for exactly the safe-zone
   sizes (3R/4R/5R/6R/A4 — 8R/10R would crop the middle frame), the
   artwork-layer sheet structure (hero + 3 window photos behind overlay
   → Italianno name), the exact-A4 export size (2480×3508), the overlay
   asset's real dimensions, the owner's font record, and the designer-
   crop default photo transforms reaching the editor draft. */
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
  while (Date.now() - start < timeout) {
    if (fn()) return true;
    await sleep(50);
  }
  return fn();
}

console.log("== Static checks ==");
check("PDFA4_ARTWORK spec present", js.includes("const PDFA4_ARTWORK = {"));
check("overlay asset path (transparent windows)", js.includes('src: "assets/artwork-pdfa4-windows-overlay.webp"'));
check("layout id pdf-fullpage", js.includes('layout: "pdf-fullpage"'));
check("registered inside PRINT_SIZES loop", js.includes("frame-${sizeKey}-pdf-fullpage"));
check("safe-zone size gate + A4-only catalog", js.includes('["3R", "4R", "5R", "6R", "A4"].includes(size.id)') && js.includes('TEMPLATES[i].sizeId !== "A4"'));
check("baby frameCategory + title", /frameCategory: "baby",\s*\n\s*sizeId: size\.id,\s*\n\s*title: "বড় ছবি \+ ৩টি ছোট ফ্রেম"/.test(js));
check("default name from design", js.includes('name: "Ohi"'));
check("fontRoles Italianno", js.includes('fontRoles: { script: "Italianno" }'));
check("Italianno stack registered", js.includes('Italianno: \'"Italianno", "Noto Serif Bengali", "Hind Siliguri", cursive\''));
check("Italianno in Google Fonts link", html.includes("family=Italianno"));
check("canvas artwork gate includes pdf-fullpage", js.includes('tpl.layout === "pdf-fullpage"'));
check("DOM builder present", js.includes("function buildPdfFullpageArtworkSheet("));
check("CSS .pdfa4-name present", css.includes(".pdfa4-name {"));
check("A4 exact inches (2480x3508 export)", js.includes("widthIn: 8.2677, heightIn: 11.6929"));

const overlayPath = path.join(root, "assets", "artwork-pdfa4-windows-overlay.webp");
check("overlay asset exists", fs.existsSync(overlayPath));
if (fs.existsSync(overlayPath)) {
  const buf = fs.readFileSync(overlayPath);
  check("overlay is WebP", buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP");
  // VP8X payload: flags(1) + reserved(3) + width-1 (3 bytes LE) + height-1.
  const vx = buf.indexOf("VP8X");
  if (vx >= 0) {
    const w = buf.readUIntLE(vx + 12, 3) + 1;
    const h = buf.readUIntLE(vx + 15, 3) + 1;
    check(`overlay is 2480x3512 (got ${w}x${h})`, w === 2480 && h === 3512);
  } else {
    check("overlay VP8X chunk found", false);
  }
}
["sample-pdfa4-hero.jpg", "sample-pdfa4-1.jpg", "sample-pdfa4-2.jpg", "sample-pdfa4-3.jpg"].forEach((f) => {
  check(`assets/${f} exists`, fs.existsSync(path.join(root, "assets", f)));
});
check("assets/fonts/Italianno-Regular.ttf exists", fs.existsSync(path.join(root, "assets", "fonts", "Italianno-Regular.ttf")));
const fontsDoc = fs.readFileSync(path.join(root, "assets", "fonts", "FONTS.md"), "utf8");
check("FONTS.md records Italianno", fontsDoc.includes("Italianno-Regular.ttf"));
check("capture JSON archived", fs.existsSync(path.join(root, "design-uploads", "a4-capture.json")));
check("template spec JSON archived", fs.existsSync(path.join(root, "design-uploads", "a4-template-spec.json")));

function makeDom() {
  const dom = new JSDOM(html, {
    url: "https://smritighor.test/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
  });
  const { window } = dom;
  window.HTMLElement.prototype.scrollIntoView = function () {};
  const script = window.document.createElement("script");
  script.textContent = js;
  window.document.body.appendChild(script);
  return dom;
}
const click = (el) =>
  el.dispatchEvent(new el.ownerDocument.defaultView.MouseEvent("click", { bubbles: true, cancelable: true }));

(async () => {
  const dom = makeDom();
  const d = dom.window.document;

  console.log("== Gallery: safe-zone sizes only in the mosaic set (gallery-first, 2026-12-15) ==");
  check("no size picker in the frame bar", !d.querySelector("#frameSizePicker"));
  check("ছবি gallery mosaic is the section view (34 designs)",
    d.querySelector("#galleryMosaic").dataset.mode === "frame" &&
    d.querySelector("#galleryMosaic").dataset.totalTemplates === "34" &&
    !d.querySelector("#galleryMosaic").classList.contains("hidden"));
  const mosaicIds = () =>
    (d.querySelector("#galleryMosaic").dataset.templateIds || "").split(",");
  const OFFERED = ["A4"];
  const NOT_OFFERED = ["8R", "10R"];
  for (const code of OFFERED) {
    const id = `frame-${code.toLowerCase()}-pdf-fullpage`;
    check(`mosaic set includes ${id}`, mosaicIds().includes(id));
  }
  for (const code of NOT_OFFERED) {
    const id = `frame-${code.toLowerCase()}-pdf-fullpage`;
    check(`mosaic set excludes ${id} (safe-zone)`, !mosaicIds().includes(id));
  }

  console.log("== A4 design structure (editor, native size) ==");
  dom.window.location.hash = "#editor/frame-a4-pdf-fullpage";
  dom.window.dispatchEvent(new dom.window.HashChangeEvent("hashchange"));
  await until(() => !d.querySelector("#editorView").classList.contains("hidden"));
  check("editor title", d.querySelector("#editorTemplateTitle").textContent === "বড় ছবি + ৩টি ছোট ফ্রেম");
  check("editor price ৳২০ (owner price table)", d.querySelector("#checkoutPrice").textContent.includes("৳২০"));
  const sheet = [...d.querySelectorAll(".artwork-sheet.is-pdf-fullpage")]
    .find((el) => el.closest("#editorView"));
  check("sheet exists", Boolean(sheet));
  if (sheet) {
    check("sheet has-artwork + is-pdf-fullpage", sheet.classList.contains("has-artwork") && sheet.classList.contains("is-pdf-fullpage"));
    check("sheet aspect A4 exact", (sheet.style.getPropertyValue("--frame-aspect") || "").includes("8.2677 / 11.6929"));
    const bg = sheet.querySelector("img.artwork-bg");
    check("overlay img present", Boolean(bg) && bg.getAttribute("src") === "assets/artwork-pdfa4-windows-overlay.webp");
    {
      const kids = [...sheet.children];
      const oi = kids.findIndex((el) => el.classList.contains("artwork-overlay"));
      const boxIdx = kids.map((el, i) => (el.classList.contains("photo-slot-box") ? i : -1)).filter((i) => i > -1);
      check("all 4 photos behind overlay", oi > -1 && boxIdx.length === 4 && boxIdx.every((i) => i < oi));
      const ni = kids.findIndex((el) => el.classList.contains("pdfa4-name"));
      check("name above overlay", ni > oi);
    }
    check("4 photo boxes (hero + 3 windows)", sheet.querySelectorAll(".photo-slot-box").length === 4);
    check("hero box first", sheet.querySelector(".photo-slot-box").classList.contains("pdfa4-hero"));
    const nameEl = sheet.querySelector(".pdfa4-name");
    check("name element = Ohi", Boolean(nameEl) && nameEl.textContent === "Ohi");
    check("name font Italianno stack", Boolean(nameEl) && nameEl.style.fontFamily.includes("Italianno"));
    check("name colour white", Boolean(nameEl) && (nameEl.style.color === "" || nameEl.style.color === "rgb(255, 255, 255)"));
  }

  console.log("== Editor: draft seeding ==");
  // A4 editor already open from the structure check above.
  const findEditorSheet = () =>
    [...d.querySelectorAll(".artwork-sheet.is-pdf-fullpage")].find((s) => s.closest("#editorView"));
  const opened = await until(() => Boolean(findEditorSheet()));
  const editorSheet = findEditorSheet();
  check("editor sheet renders pdf-fullpage layout", opened && Boolean(editorSheet));
  if (editorSheet) {
    const imgs = editorSheet.querySelectorAll(".photo-slot-box img");
    check("editor has 4 slot images", imgs.length === 4);
    check("hero transform = designer crop", (imgs[0].style.transform || "").includes("scale(1.8952"));
    check("hero offset = designer placement", (imgs[0].style.transform || "").includes("translate(20.24%"));
    check("window 1 transform = designer crop", (imgs[1].style.transform || "").includes("scale(1.0625"));
    check("window 3 transform = designer crop (logo, zoom < 1)", (imgs[3].style.transform || "").includes("scale(0.7813"));
    check("editor name = Ohi", editorSheet.querySelector(".pdfa4-name") && editorSheet.querySelector(".pdfa4-name").textContent === "Ohi");
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.error("ERROR", e);
  process.exit(1);
});
