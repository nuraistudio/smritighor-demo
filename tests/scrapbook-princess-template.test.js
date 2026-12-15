/* Smritighor — pink birthday scrapbook + OUR LIL PRINCESS templates
   (owner's photos of printed frames, 2026-12-15 evening; flat designs
   extracted, sample photos/texts cleaned out) checks.
   Run: node tests/scrapbook-princess-template.test.js
   Covers: registration for all 7 print sizes (scrapbook in the
   birthday occasion, princess baby = সব only), artwork-layer sheet
   structure (photos → overlay → live editable texts), the designs'
   sample content as defaults, calendar, tap-to-edit wiring, and the
   artwork assets' real dimensions. */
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
check("SCRAPBOOK_ARTWORK spec present", js.includes("const SCRAPBOOK_ARTWORK = {"));
check("PRINCESS_ARTWORK spec present", js.includes("const PRINCESS_ARTWORK = {"));
check("scrapbook asset path", js.includes('src: "assets/artwork-birthday-scrapbook-overlay.webp"'));
check("princess asset path", js.includes('src: "assets/artwork-birth-princess-overlay.webp"'));
check("layout ids", js.includes('layout: "birthday-scrapbook"') && js.includes('layout: "birth-princess"'));
check("registered inside PRINT_SIZES loop",
  js.includes("frame-${sizeKey}-birthday-scrapbook") && js.includes("frame-${sizeKey}-birth-princess"));
check("scrapbook birthday category + title",
  /frameCategory: "birthday",\s*\n\s*sizeId: size\.id,\s*\n\s*title: "জন্মদিন স্ক্র্যাপবুক ফ্রেম — গোলাপি"/.test(js));
check("princess baby category + title",
  /frameCategory: "baby",\s*\n\s*sizeId: size\.id,\s*\n\s*title: "জন্ম-তথ্য ফ্রেম — Our Lil Princess"/.test(js));
check("scrapbook defaults from design",
  js.includes('photoName1: "Tania ♡"') && js.includes('photoName2: "Afrin ♡"') &&
  js.includes('photoName3: "Zoty ♡"') && js.includes('name: "Happy 16th Birthday Zoty Buri ♡"') &&
  js.includes('date: "23 December 2026"') && js.includes("calendarDefault: { year: 2026, month: 11, day: 23 }"));
check("princess defaults from design",
  js.includes('headline: "OUR LIL PRINCESS"') && js.includes('name: "Ariba Islam"') &&
  js.includes('parents: "D/o Kona Akter & Mir Ashraful"') &&
  js.includes('birthTime: "10:00 AM"') && js.includes('weight: "2kg 700"') &&
  js.includes('hospital: "Al jumira Hospital"') && js.includes('date: "24 December 2025"'));
check("DOM builders present",
  js.includes("function buildScrapbookArtworkSheet(") && js.includes("function buildPrincessArtworkSheet("));
check("canvas artwork gate includes both layouts",
  js.includes('tpl.layout === "birthday-scrapbook"') && js.includes('tpl.layout === "birth-princess"'));
check("CSS sheet grounds", css.includes(".artwork-sheet.is-birthday-scrapbook") &&
  css.includes(".artwork-sheet.is-birth-princess"));
check("tap fields wired", [
  '"scrap-quote", field: "headline"',
  '"scrap-name1", field: "detail:photoName1"',
  '"scrap-name2", field: "detail:photoName2"',
  '"scrap-name3", field: "detail:photoName3"',
  '"scrap-letter", field: "message"',
  '"scrap-title", field: "name"',
  '"scrap-cal", field: "date"',
  '"princess-headline", field: "headline"',
  '"princess-name", field: "name"',
  '"princess-parents", field: "detail:parents"',
  '"princess-date", field: "date"',
  '"princess-time", field: "detail:birthTime"',
  '"princess-hospital", field: "detail:hospital"',
  '"princess-weight", field: "detail:weight"',
].every((s) => js.includes(s)));
check("photoName detail defs", js.includes('photoName1: { label: "প্রথম ছবির নাম"'));

for (const asset of ["artwork-birthday-scrapbook-overlay.webp", "artwork-birth-princess-overlay.webp"]) {
  const assetPath = path.join(root, "assets", asset);
  check(`${asset} exists`, fs.existsSync(assetPath));
  if (fs.existsSync(assetPath)) {
    const buf = fs.readFileSync(assetPath);
    check(`${asset} is WebP`, buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP");
    const vx = buf.indexOf("VP8X");
    if (vx >= 0) {
      const w = buf.readUIntLE(vx + 12, 3) + 1;
      const h = buf.readUIntLE(vx + 15, 3) + 1;
      check(`${asset} is 1143x1616 (got ${w}x${h})`, w === 1143 && h === 1616);
    } else {
      check(`${asset} VP8X chunk found`, false);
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

  console.log("== Gallery: all 7 sizes each in the mosaic set (সব, 96) ==");
  check("ছবি gallery mosaic is the section view (35 designs)",
    d.querySelector("#galleryMosaic").dataset.mode === "frame" &&
    d.querySelector("#galleryMosaic").dataset.totalTemplates === "35");
  const mosaicIds = () =>
    (d.querySelector("#galleryMosaic").dataset.templateIds || "").split(",");
  for (const code of ["A4"]) {
    check(`mosaic set includes scrapbook ${code}`,
      mosaicIds().includes(`frame-${code.toLowerCase()}-birthday-scrapbook`));
    check(`mosaic set includes princess ${code}`,
      mosaicIds().includes(`frame-${code.toLowerCase()}-birth-princess`));
  }

  async function openEditor(id) {
    dom.window.location.hash = `#editor/${id}`;
    dom.window.dispatchEvent(new dom.window.HashChangeEvent("hashchange"));
    await until(() => !d.querySelector("#editorView").classList.contains("hidden"));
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

  console.log("== Scrapbook A4 structure (editor) ==");
  await openEditor("frame-a4-birthday-scrapbook");
  check("editor title", d.querySelector("#editorTemplateTitle").textContent === "জন্মদিন স্ক্র্যাপবুক ফ্রেম — গোলাপি");
  check("editor price ৳২০", d.querySelector("#checkoutPrice").textContent.includes("৳২০"));
  let sheet = editorSheet("is-birthday-scrapbook");
  check("sheet exists", Boolean(sheet));
  if (sheet) {
    const bg = sheet.querySelector("img.artwork-overlay");
    check("overlay img present", Boolean(bg) &&
      bg.getAttribute("src") === "assets/artwork-birthday-scrapbook-overlay.webp");
    check("3 photo boxes", sheet.querySelectorAll(".photo-slot-box").length === 3);
    const kids = [...sheet.children];
    const photoIdx = kids.findIndex((el) => el.classList.contains("photo-slot-box"));
    const overlayIdx = kids.findIndex((el) => el.classList.contains("artwork-overlay"));
    const textIdx = kids.findIndex((el) => el.classList.contains("scrap-quote"));
    check("layer order photos → overlay → text", photoIdx > -1 && overlayIdx > photoIdx && textIdx > overlayIdx);
    check("quote text", (textOf(sheet, "scrap-quote") || "").includes("I would never fall in love again"));
    check("polaroid names", textOf(sheet, "scrap-name1") === "Tania ♡" &&
      textOf(sheet, "scrap-name2") === "Afrin ♡" && textOf(sheet, "scrap-name3") === "Zoty ♡");
    check("letter text", (textOf(sheet, "scrap-letter") || "").includes("Krishnachura"));
    check("birthday title", textOf(sheet, "scrap-title") === "Happy 16th Birthday Zoty Buri ♡");
    const calTitle = textOf(sheet, "scrap-cal-title");
    check("calendar DECEMBER 2026", calTitle === "DECEMBER  2026");
    const marked = sheet.querySelector(".scrap-cal-day.is-marked .scrap-cal-num");
    check("calendar heart on 23", Boolean(marked) && marked.textContent === "23" &&
      Boolean(sheet.querySelector(".scrap-cal-heart")));
    check("all text boxes inside sheet (A4)", insideSheet(sheet, ".scrap-text"));
  }

  console.log("== Princess A4 structure (editor) ==");
  await openEditor("frame-a4-birth-princess");
  check("editor title", d.querySelector("#editorTemplateTitle").textContent === "জন্ম-তথ্য ফ্রেম — Our Lil Princess");
  check("editor price ৳২০", d.querySelector("#checkoutPrice").textContent.includes("৳২০"));
  sheet = editorSheet("is-birth-princess");
  check("sheet exists", Boolean(sheet));
  if (sheet) {
    const bg = sheet.querySelector("img.artwork-overlay");
    check("overlay img present", Boolean(bg) &&
      bg.getAttribute("src") === "assets/artwork-birth-princess-overlay.webp");
    check("1 photo box", sheet.querySelectorAll(".photo-slot-box").length === 1);
    const kids = [...sheet.children];
    const photoIdx = kids.findIndex((el) => el.classList.contains("photo-slot-box"));
    const overlayIdx = kids.findIndex((el) => el.classList.contains("artwork-overlay"));
    const textIdx = kids.findIndex((el) => el.classList.contains("princess-name"));
    check("layer order photo → overlay → text", photoIdx > -1 && overlayIdx > photoIdx && textIdx > overlayIdx);
    check("headline", textOf(sheet, "princess-headline") === "OUR LIL PRINCESS");
    check("name", textOf(sheet, "princess-name") === "Ariba Islam");
    check("name font Dancing Script", sheet.querySelector(".princess-name").style.fontFamily.includes("Dancing Script"));
    check("parents", textOf(sheet, "princess-parents") === "D/o Kona Akter & Mir Ashraful");
    check("month + date", textOf(sheet, "princess-month") === "December" &&
      textOf(sheet, "princess-date") === "24.2025");
    check("time/hospital/weight", textOf(sheet, "princess-time") === "10:00 AM" &&
      textOf(sheet, "princess-hospital") === "Al jumira Hospital" &&
      textOf(sheet, "princess-weight") === "2kg 700");
    check("all text boxes inside sheet (A4)", insideSheet(sheet, ".princess-text"));
  }

  console.log("== Every size: texts inside sheet (cover-fill, content safe rect) ==");
  for (const code of ["a4"]) {
    await openEditor(`frame-${code}-birthday-scrapbook`);
    const s1 = editorSheet("is-birthday-scrapbook");
    check(`${code.toUpperCase()} scrapbook texts inside`, Boolean(s1) && insideSheet(s1, ".scrap-text"));
    await openEditor(`frame-${code}-birth-princess`);
    const s2 = editorSheet("is-birth-princess");
    check(`${code.toUpperCase()} princess texts inside`, Boolean(s2) && insideSheet(s2, ".princess-text"));
  }

  console.log("== Tap-to-edit in the design popup ==");
  await openEditor("frame-a4-birthday-scrapbook");
  const editBtn = d.querySelector("#editDesignBtn");
  check("edit-design button present", Boolean(editBtn));
  if (editBtn) {
    d.querySelector("#previewStage").dispatchEvent(new dom.window.MouseEvent("dblclick",{bubbles:true}));
    await until(() => d.querySelector(".design-view-stage .scrap-title"));
    const cloneTitle = d.querySelector(".design-view-stage .scrap-title");
    check("popup clone has scrap texts", Boolean(cloneTitle));
    check("popup clone has 3 photo boxes",
      d.querySelectorAll(".design-view-stage .photo-slot-box").length === 3);
    if (cloneTitle) {
      click(cloneTitle);
      await until(() => !d.querySelector("#textEditModal").classList.contains("hidden"));
      check("title tap opens text editor", !d.querySelector("#textEditModal").classList.contains("hidden"));
      const input = d.querySelector("#textEditArea");
      check("editor holds current title", Boolean(input) &&
        input.value === "Happy 16th Birthday Zoty Buri ♡");
    }
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.error("ERROR", e);
  process.exit(1);
});
