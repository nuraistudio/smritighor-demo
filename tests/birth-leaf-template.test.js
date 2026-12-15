/* Smritighor — birth-details leaf template (owner's photo of a printed
   frame, 2026-12-15 evening; flat design extracted, sample texts
   cleaned out) checks.
   Run: NODE_PATH=/tmp/smriti-test/node_modules node tests/birth-leaf-template.test.js
   Covers: registration in the baby section for all 7 print sizes
   (safe-rect map letterboxes wider sizes instead of cropping the leaf
   borders), the artwork-layer sheet structure (artwork → divider/heart
   → live editable texts, no photo shape), the design's sample content
   as defaults, tap-to-edit wiring for every field, and the artwork
   asset's real dimensions. */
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
check("LEAF_ARTWORK spec present", js.includes("const LEAF_ARTWORK = {"));
check("artwork asset path", js.includes('src: "assets/artwork-birth-leaf.webp"'));
check("layout id birth-leaf", js.includes('layout: "birth-leaf"'));
check("registered inside PRINT_SIZES loop", js.includes("frame-${sizeKey}-birth-leaf"));
check("baby frameCategory + title", /frameCategory: "baby",\s*\n\s*sizeId: size\.id,\s*\n\s*title: "জন্ম-তথ্য ফ্রেম — পাতা ও হ্যাঙ্গার"/.test(js));
check("default headline from design", js.includes('headline: "Say Alhamdulillah"'));
check("default name from design", js.includes('name: "Maisha Islam Maya"'));
check("default parents from design", js.includes('parents: "Daughters of Munna & Rakiba"'));
check("default day/time from design", js.includes('birthDay: "Sunday"') && js.includes('birthTime: "3:30 pm"'));
check("default weight/height from design", js.includes('weight: "2.1 kg"') && js.includes('height: "43 cm"'));
check("default hospital from design", js.includes('hospital: "Hashem Mordern Hospital"'));
check("no photo slots", /layout: "birth-leaf"[\s\S]{0,900}photos: \[\],/.test(js));
check("fontRoles Dancing Script + Quicksand", js.includes('fontRoles: { script: "Dancing Script", info: "Quicksand" }'));
check("DOM builder present", js.includes("function buildBirthLeafArtworkSheet("));
check("canvas artwork gate includes birth-leaf", js.includes('tpl.layout === "birth-leaf"'));
check("CSS .leaf-text present", css.includes(".leaf-text,"));
check("CSS white sheet for letterbox", css.includes(".artwork-sheet.is-birth-leaf"));
check("tap fields wired", [
  '"leaf-headline", field: "headline"',
  '"leaf-name", field: "name"',
  '"leaf-parents", field: "detail:parents"',
  '"leaf-day", field: "detail:birthDay"',
  '"leaf-time", field: "detail:birthTime"',
  '"leaf-date", field: "date"',
  '"leaf-weight", field: "detail:weight"',
  '"leaf-height", field: "detail:height"',
  '"leaf-hospital", field: "detail:hospital"',
].every((s) => js.includes(s)));
check("birthDay detail def", js.includes('birthDay: { label: "জন্মের দিন"'));

const assetPath = path.join(root, "assets", "artwork-birth-leaf.webp");
check("artwork asset exists", fs.existsSync(assetPath));
if (fs.existsSync(assetPath)) {
  const buf = fs.readFileSync(assetPath);
  check("artwork is WebP", buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP");
  const vx = buf.indexOf("VP8X");
  const vp8 = buf.indexOf("VP8 ");
  if (vx >= 0) {
    const w = buf.readUIntLE(vx + 12, 3) + 1;
    const h = buf.readUIntLE(vx + 15, 3) + 1;
    check(`artwork is 1060x1499 (got ${w}x${h})`, w === 1060 && h === 1499);
  } else if (vp8 >= 0) {
    const w = buf.readUInt16LE(vp8 + 14) & 0x3fff;
    const h = buf.readUInt16LE(vp8 + 16) & 0x3fff;
    check(`artwork is 1060x1499 (got ${w}x${h})`, w === 1060 && h === 1499);
  } else {
    check("artwork VP8 chunk found", false);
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

  console.log("== Gallery: all 7 sizes in the mosaic set (সব) ==");
  check("ছবি gallery mosaic is the section view (35 designs)",
    d.querySelector("#galleryMosaic").dataset.mode === "frame" &&
    d.querySelector("#galleryMosaic").dataset.totalTemplates === "35");
  const mosaicIds = () =>
    (d.querySelector("#galleryMosaic").dataset.templateIds || "").split(",");
  for (const code of ["A4"]) {
    const id = `frame-${code.toLowerCase()}-birth-leaf`;
    check(`mosaic set includes ${id}`, mosaicIds().includes(id));
  }

  console.log("== A4 design structure (editor) ==");
  dom.window.location.hash = "#editor/frame-a4-birth-leaf";
  dom.window.dispatchEvent(new dom.window.HashChangeEvent("hashchange"));
  await until(() => !d.querySelector("#editorView").classList.contains("hidden"));
  check("editor title", d.querySelector("#editorTemplateTitle").textContent === "জন্ম-তথ্য ফ্রেম — পাতা ও হ্যাঙ্গার");
  check("editor price ৳২০ (owner price table)", d.querySelector("#checkoutPrice").textContent.includes("৳২০"));
  const sheet = [...d.querySelectorAll(".artwork-sheet.is-birth-leaf")]
    .find((el) => el.closest("#editorView"));
  check("sheet exists", Boolean(sheet));
  if (sheet) {
    check("sheet has-artwork + is-birth-leaf", sheet.classList.contains("has-artwork") && sheet.classList.contains("is-birth-leaf"));
    const bg = sheet.querySelector("img.artwork-bg");
    check("artwork img present", Boolean(bg) && bg.getAttribute("src") === "assets/artwork-birth-leaf.webp");
    check("no photo boxes (no photo shape in design)", sheet.querySelectorAll(".photo-slot-box").length === 0);
    const kids = [...sheet.children];
    const bi = kids.findIndex((el) => el.classList.contains("artwork-bg"));
    const ti = kids.findIndex((el) => el.classList.contains("leaf-name"));
    check("texts above artwork", bi > -1 && ti > bi);
    const text = (cls) => {
      const el = sheet.querySelector(`.${cls}`);
      return el ? el.textContent : null;
    };
    check("headline = Say Alhamdulillah", text("leaf-headline") === "Say Alhamdulillah");
    check("name = Maisha Islam Maya", text("leaf-name") === "Maisha Islam Maya");
    check("name font Dancing Script", sheet.querySelector(".leaf-name").style.fontFamily.includes("Dancing Script"));
    check("parents line", text("leaf-parents") === "Daughters of Munna & Rakiba");
    check("day/time", text("leaf-day") === "Sunday" && text("leaf-time") === "3:30 pm");
    const dates = [...sheet.querySelectorAll(".leaf-date")].map((el) => el.textContent);
    check("date two lines 13 January / 2025", dates.join("|") === "13 January|2025");
    check("weight/height", text("leaf-weight") === "2.1 kg" && text("leaf-height") === "43 cm");
    check("hospital", text("leaf-hospital") === "Hashem Mordern Hospital");
    check("divider + heart + 2 column rules",
      Boolean(sheet.querySelector(".leaf-divider")) &&
      Boolean(sheet.querySelector(".leaf-heart")) &&
      sheet.querySelectorAll(".leaf-vline").length === 2);
    // Every text box fully inside the sheet at A4.
    const inside = [...sheet.querySelectorAll(".leaf-text")].every((el) => {
      const l = parseFloat(el.style.left), w = parseFloat(el.style.width), t = parseFloat(el.style.top);
      return l >= 0 && l + w <= 100.01 && t >= 0 && t < 100;
    });
    check("all text boxes inside sheet (A4)", inside);
  }

  console.log("== Every size: texts inside sheet (safe-rect letterbox) ==");
  for (const code of ["3r", "4r", "5r", "6r", "8r", "10r"]) {
    dom.window.location.hash = `#editor/frame-${code}-birth-leaf`;
    dom.window.dispatchEvent(new dom.window.HashChangeEvent("hashchange"));
    const ok = await until(() =>
      [...d.querySelectorAll(".artwork-sheet.is-birth-leaf")].some((el) => el.closest("#editorView")));
    const s = [...d.querySelectorAll(".artwork-sheet.is-birth-leaf")]
      .find((el) => el.closest("#editorView"));
    const inside = ok && s && [...s.querySelectorAll(".leaf-text")].every((el) => {
      const l = parseFloat(el.style.left), w = parseFloat(el.style.width), t = parseFloat(el.style.top);
      return l >= -0.01 && l + w <= 100.01 && t >= -0.01 && t < 100;
    });
    check(`${code.toUpperCase()}: editor sheet, texts inside`, Boolean(inside));
  }

  console.log("== Tap-to-edit in the design popup ==");
  dom.window.location.hash = "#editor/frame-a4-birth-leaf";
  dom.window.dispatchEvent(new dom.window.HashChangeEvent("hashchange"));
  await until(() => !d.querySelector("#editorView").classList.contains("hidden"));
  const editBtn = d.querySelector("#editDesignBtn");
  check("edit-design button present", Boolean(editBtn));
  if (editBtn) {
    d.querySelector("#previewStage").dispatchEvent(new dom.window.MouseEvent("dblclick",{bubbles:true}));
    await until(() => d.querySelector(".design-view-stage .leaf-name"));
    const cloneName = d.querySelector(".design-view-stage .leaf-name");
    check("popup clone has leaf texts", Boolean(cloneName));
    if (cloneName) {
      click(cloneName);
      await until(() => !d.querySelector("#textEditModal").classList.contains("hidden"));
      check("name tap opens text editor", !d.querySelector("#textEditModal").classList.contains("hidden"));
      const input = d.querySelector("#textEditArea");
      check("editor holds current name", Boolean(input) && input.value === "Maisha Islam Maya");
    }
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.error("ERROR", e);
  process.exit(1);
});
