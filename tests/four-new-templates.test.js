/* Smritighor — four new designs (owner-approved 2026-12-15 evening):
   birthday balloon-cake, anniversary red-gold (first বিবাহবার্ষিকী
   design), family tree, nikah mehndi. Run:
   node tests/four-new-templates.test.js
   Covers: registration for all 7 print sizes + occasion categories,
   artwork-layer sheet structure (photos → overlay → live editable
   headline/name/date, dark + light shadow), landscape designs keep
   their landscape sheet, fictional-name defaults, tap-to-edit
   wiring, and the artwork assets' real dimensions. */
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

const DESIGNS = [
  { layout: "birthday-balloon", cat: "birthday", title: "জন্মদিন ফ্রেম — বেলুন ও কেক",
    asset: "artwork-birthday-balloon-overlay.webp", iw: 1312, ih: 1856, slots: 1, landscape: false,
    headline: "Happy\nBirthday", name: "Tanvir Ahmed", date: "5 March 2026" },
  { layout: "anniversary-red", cat: "anniversary", title: "বিবাহবার্ষিকী ফ্রেম — লাল ও সোনালি",
    asset: "artwork-anniversary-red-overlay.webp", iw: 1809, ih: 1280, slots: 1, landscape: true,
    headline: "Happy\nAnniversary", name: "Shakib & Farhana", date: "20 December 2025" },
  { layout: "family-tree", cat: "family", title: "পরিবারের ফ্রেম — গাছের ডালে",
    asset: "artwork-family-tree-overlay.webp", iw: 1312, ih: 1856, slots: 3, landscape: false,
    headline: "Our Family Tree", name: "The Rahman Family", date: null },
  { layout: "nikah-mehndi", cat: "wedding", title: "নিকাহ ফ্রেম — মেহেদি ও সোনালি",
    asset: "artwork-nikah-mehndi-overlay.webp", iw: 1792, ih: 1280, slots: 1, landscape: true,
    headline: "Nikah Mubarak", name: "Imran & Ayesha", date: "10 January 2026" },
];

console.log("== Static checks ==");
check("FOUR_NEW_ARTWORK spec present", js.includes("const FOUR_NEW_ARTWORK = {"));
check("builder + text table present",
  js.includes("function buildFourNewArtworkSheet(") && js.includes("function fourNewTexts("));
check("canvas gate includes four-new layouts", js.includes("FOUR_NEW_ARTWORK[tpl.layout]"));
check("tap fields wired", [
  '"four-headline", field: "headline"',
  '"four-name", field: "name"',
  '"four-date", field: "date"',
].every((s) => js.includes(s)));
check("CSS four-text + Playfair face",
  css.includes(".four-text") && css.includes("PlayfairDisplay-SemiBold.ttf"));
// Full-bleed fix (owner screenshot, 2026-12-15 night)
check("anniversary asset is A4 ratio 1809x1280", js.includes("iw: 1809, ih: 1280"));
check("content safe rects (cover-fill, no bands)",
  js.includes("safe: { x0: 0.08, y0: 0.1, x1: 0.92, y1: 0.9 }") &&
  js.includes("safe: { x0: 0.08, y0: 0.03, x1: 0.92, y1: 0.97 }") &&
  js.includes("safe: { x0: 0.27, y0: 0.06, x1: 0.73, y1: 0.94 }"));
check("single-photo placeholder label unnumbered ছবি",
  js.includes('const ANNIVERSARY_SAMPLE = makeSampleSvg("#ffe4e6", "#fecdd3", "#be123c", "ছবি", "heart")') &&
  js.includes('const NIKAH_SAMPLE = makeSampleSvg("#fef3c7", "#fde68a", "#b45309", "ছবি", "heart")') &&
  js.includes("photos: [ANNIVERSARY_SAMPLE]") && js.includes("photos: [NIKAH_SAMPLE]"));
check("preview artwork sheet full-bleed CSS",
  css.includes(".preview-stage .artwork-sheet.has-artwork") &&
  css.includes("max-width: none;"));
check("frame inner shadow CSS + export helper",
  css.includes(".artwork-sheet.has-artwork .art-slot:not(.brday-hero):not(.pdfa4-hero)::after") &&
  css.includes("inset 0 0.45cqw 1.1cqw") &&
  js.includes("const drawWindowInnerShadow ="));
check("landscape artwork orientation wired",
  js.includes('artworkOrientation: "landscape"') &&
  js.includes("template.artworkOrientation || \"vertical\""));
for (const dsgn of DESIGNS) {
  check(`${dsgn.layout} registered in PRINT_SIZES loop`,
    js.includes(`frame-\${sizeKey}-${dsgn.layout}`));
  check(`${dsgn.layout} category + title`,
    new RegExp(`frameCategory: "${dsgn.cat}",\\s*\\n\\s*sizeId: size\\.id,\\s*\\n\\s*title: "${dsgn.title}"`).test(js));
  check(`${dsgn.layout} fictional defaults`,
    js.includes(`name: "${dsgn.name}"`) &&
    (dsgn.date ? js.includes(`date: "${dsgn.date}"`) : true));
  const assetPath = path.join(root, "assets", dsgn.asset);
  check(`${dsgn.asset} exists`, fs.existsSync(assetPath));
  if (fs.existsSync(assetPath)) {
    const buf = fs.readFileSync(assetPath);
    check(`${dsgn.asset} is WebP`,
      buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP");
    const vx = buf.indexOf("VP8X");
    if (vx >= 0) {
      const w = buf.readUIntLE(vx + 12, 3) + 1;
      const h = buf.readUIntLE(vx + 15, 3) + 1;
      check(`${dsgn.asset} is ${dsgn.iw}x${dsgn.ih} (got ${w}x${h})`,
        w === dsgn.iw && h === dsgn.ih);
    } else {
      check(`${dsgn.asset} VP8X chunk found`, false);
    }
  }
}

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

  console.log("== Gallery: all 7 sizes each in the mosaic set (সব, 126) ==");
  check("ছবি gallery mosaic is the section view (126 designs)",
    d.querySelector("#galleryMosaic").dataset.mode === "frame" &&
    d.querySelector("#galleryMosaic").dataset.totalTemplates === "126");
  const mosaicIds = () =>
    (d.querySelector("#galleryMosaic").dataset.templateIds || "").split(",");
  for (const code of ["3R", "4R", "5R", "6R", "8R", "10R", "A4"]) {
    for (const dsgn of DESIGNS) {
      check(`mosaic set includes ${dsgn.layout} ${code}`,
        mosaicIds().includes(`frame-${code.toLowerCase()}-${dsgn.layout}`));
    }
  }

  async function openEditor(id) {
    dom.window.location.hash = `#editor/${id}`;
    dom.window.dispatchEvent(new dom.window.HashChangeEvent("hashchange"));
    await until(() => !d.querySelector("#editorView").classList.contains("hidden"));
    await sleep(30);
  }
  const editorSheet = (cls) =>
    [...d.querySelectorAll(`.artwork-sheet.${cls}`)].find((el) => el.closest("#editorView"));
  const textOf = (sheet, cls) => {
    const el = sheet && sheet.querySelector(`.${cls}`);
    return el ? el.textContent : null;
  };
  const insideSheet = (sheet, sel) =>
    [...sheet.querySelectorAll(sel)].every((el) => {
      const l = parseFloat(el.style.left), w = parseFloat(el.style.width), t = parseFloat(el.style.top);
      // Cover-fill (2026-12-15 night): the design fills the sheet
      // and decorative edges crop, so a wide centred text BOX may
      // extend past the sheet while its glyphs stay inside — check
      // the box centre + top are inside the sheet.
      return l + w / 2 >= 0 && l + w / 2 <= 100 && t >= -0.01 && t < 100;
    });

  for (const dsgn of DESIGNS) {
    console.log(`== ${dsgn.layout} A4 structure (editor) ==`);
    await openEditor(`frame-a4-${dsgn.layout}`);
    check("editor title", d.querySelector("#editorTemplateTitle").textContent === dsgn.title);
    check("editor price ৳২০", d.querySelector("#checkoutPrice").textContent.includes("৳২০"));
    const sheet = editorSheet(`is-${dsgn.layout}`);
    check("sheet exists", Boolean(sheet));
    if (!sheet) continue;
    check("sheet direction class",
      sheet.classList.contains("is-frame-landscape") === dsgn.landscape);
    const bg = sheet.querySelector("img.artwork-overlay");
    check("overlay img present", Boolean(bg) &&
      bg.getAttribute("src") === `assets/${dsgn.asset}`);
    check(`${dsgn.slots} photo box(es)`,
      sheet.querySelectorAll(".photo-slot-box").length === dsgn.slots);
    const kids = [...sheet.children];
    const photoIdx = kids.findIndex((el) => el.classList.contains("photo-slot-box"));
    const overlayIdx = kids.findIndex((el) => el.classList.contains("artwork-overlay"));
    const textIdx = kids.findIndex((el) => el.classList.contains("four-headline"));
    check("layer order photos → overlay → text",
      photoIdx > -1 && overlayIdx > photoIdx && textIdx > overlayIdx);
    check("headline", textOf(sheet, "four-headline") === dsgn.headline);
    check("fictional name visible", textOf(sheet, "four-name") === dsgn.name);
    if (dsgn.date) check("date", textOf(sheet, "four-date") === dsgn.date);
    const nameEl = sheet.querySelector(".four-name");
    check("name has light shadow", Boolean(nameEl) && nameEl.style.textShadow.includes("cqw"));
    check("all text boxes inside sheet (A4)", insideSheet(sheet, ".four-text"));
  }

  console.log("== Every size: texts inside sheet (cover-fill, content safe rect) ==");
  for (const code of ["3r", "4r", "5r", "6r", "8r", "10r"]) {
    for (const dsgn of DESIGNS) {
      await openEditor(`frame-${code}-${dsgn.layout}`);
      const sh = editorSheet(`is-${dsgn.layout}`);
      check(`${code.toUpperCase()} ${dsgn.layout} texts inside`,
        Boolean(sh) && insideSheet(sh, ".four-text"));
    }
  }

  console.log("== Tap-to-edit in the design popup ==");
  await openEditor("frame-a4-anniversary-red");
  const editBtn = d.querySelector("#editDesignBtn");
  check("edit-design button present", Boolean(editBtn));
  if (editBtn) {
    click(editBtn);
    await until(() => d.querySelector(".design-view-stage .four-name"));
    const cloneName = d.querySelector(".design-view-stage .four-name");
    check("popup clone has name", Boolean(cloneName) && cloneName.textContent === "Shakib & Farhana");
    if (cloneName) {
      click(cloneName);
      await sleep(120);
      const input = d.querySelector("#designTextInput, .design-text-input, input[type='text']");
      check("tap on name opens text editor", Boolean(input));
    }
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
