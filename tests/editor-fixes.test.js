/* Smritighor — editor fix batch (owner feedback, 2026-12-03) checks.
   Run: NODE_PATH=/tmp/smriti-test/node_modules node tests/editor-fixes.test.js
   Covers: (1) back/hero photo tappable in BR DAY + PDF A4 (overlay and
   text layers no longer swallow taps), (2) square corners on photo slots
   in preview CSS + canvas export, (3) uploaded photos default to FIT
   (whole photo visible, no auto-crop) with zoom allowed below 1,
   (4) tap-to-edit on slot types generally, (5) design popup: edit from
   inside + zoom/scroll isolation, (6) the button label
   "ছবি দেখতে এখানে ক্লিক করুন", and the mode rule: the full template
   editor + all photo editing work in PUBLIC mode too, while the design
   upload panel and per-template font replacement stay admin-only. */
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
const cssBlock = (re) => {
  const m = css.match(re);
  return m ? m[0] : "";
};

console.log("== Static: label (item 6) ==");
check("preview label in HTML", html.includes('<span id="previewModeLabel">ছবি দেখতে এখানে ক্লিক করুন</span>'));
check("popup title in HTML", html.includes('<h3 id="designViewTitle">ছবি দেখতে এখানে ক্লিক করুন</h3>'));
check("label set in syncViewModeUI", js.includes('previewModeLabel.textContent = "ছবি দেখতে এখানে ক্লিক করুন"'));
check("old label gone from HTML text", !html.includes(">ছবি দেখুন<"));
check("old label gone from JS strings", !js.includes('"ছবি দেখুন"'));

console.log("== Static: square corners (item 2) ==");
check(".photo-slot-box radius 0", /\.photo-slot-box \{[^}]*border-radius: 0;/.test(cssBlock(/(^|\n)\.photo-slot-box \{[^}]*\}/)));
check(".is-thumb .photo-slot-box radius 0", /\.is-thumb \.photo-slot-box \{[^}]*border-radius: 0;/.test(css));
check("no inline measured radius in sheet builders", !js.includes("map.w(spec.hero.r)") && !js.includes("map.w(rect.r)"));
check("no measured radius in export slot draws", !js.includes("SW(rect.r)"));
check("generic export radius is 0", js.includes("const radius = 0;"));
check("grid-12 export radius 0", js.includes("drawRoundedImageCover(ctx, loaded12[i], x, y, cellW, photoH, 0, transforms12[i])"));
check("hero-calendar export hero radius 0", js.includes("photoAreaH, 0, transformsHero[0])"));
check("circle window kept (birth-info painted disc)", css.includes(".art-photo-circle {") && css.includes("border-radius: 50%"));

console.log("== Static: hero tap routing (item 1) ==");
check(".artwork-bg pointer-events none", /\.artwork-bg \{[^}]*pointer-events: none;/.test(cssBlock(/\.artwork-bg \{[^}]*\}/)));
check(".brday-cal pointer-events none", /\.brday-cal \{[^}]*pointer-events: none;/.test(cssBlock(/\.brday-cal \{[^}]*\}/)));
check(".pdfa4-name pointer-events none", /\.pdfa4-name \{[^}]*pointer-events: none;/.test(cssBlock(/\.pdfa4-name \{[^}]*\}/)));
check(".brday-name/.brday-message pointer-events none", /\.brday-name,\s*\.brday-message \{[^}]*pointer-events: none;/.test(css));

console.log("== Static: fit default (item 3) ==");
check("PHOTO_MIN_ZOOM = 0.1", js.includes("const PHOTO_MIN_ZOOM = 0.1;"));
check("photoFitZoom defined", js.includes("function photoFitZoom("));
check("defaultPhotoTransform defined", js.includes("function defaultPhotoTransform("));
check("upload handler probes image size", js.includes("defaultPhotoTransform(probe.naturalWidth"));
check("zoom clamps use PHOTO_MIN_ZOOM", (js.match(/Math\.max\(PHOTO_MIN_ZOOM, Math\.min\(3/g) || []).length >= 2);
check("slider min is 0.1", html.includes('id="photoZoomSlider" min="0.1"'));

console.log("== Fit-zoom math (extracted from app.js) ==");
{
  const minM = js.match(/const PHOTO_MIN_ZOOM = ([\d.]+);/);
  const fnM = js.match(/function photoFitZoom[\s\S]*?\n  \}/);
  check("fit sources extractable", Boolean(minM && fnM));
  if (minM && fnM) {
    const photoFitZoom = new Function("PHOTO_MIN_ZOOM", `${fnM[0]}; return photoFitZoom;`)(parseFloat(minM[1]));
    const near = (a, b) => Math.abs(a - b) < 0.001;
    check("landscape photo in portrait slot fits by width", near(photoFitZoom(4000, 3000, 300, 400), 0.5625));
    check("portrait photo in landscape slot fits by height", near(photoFitZoom(3000, 4000, 400, 300), 0.5625));
    check("same aspect stays at cover 1", photoFitZoom(1000, 1000, 500, 500) === 1);
    check("panorama fits (below old min 1)", near(photoFitZoom(6000, 1000, 100, 100), 1 / 6));
    check("missing dims fall back to 1", photoFitZoom(0, 100, 100, 100) === 1);
  }
}

console.log("== Static: design popup (item 5) ==");
check("edit button in popup HTML", html.includes('id="designViewEditBtn"') && html.includes("ছবি এডিট করুন"));
check("actions wrap in popup HTML", html.includes('id="designViewActions"'));
check("stage touch-action none", /\.design-view-stage \{\s*touch-action: none;/.test(css));
check("modal overscroll contained", /#designViewModal \{[^}]*overscroll-behavior: contain;/.test(css));
check("gesturestart guard wired", js.includes('"gesturestart"'));
check("body scroll locked from popup too", (js.match(/lockBodyScroll\(\);/g) || []).length >= 2);
check("clone boxes wired to openPhotoEditor", js.includes('clone.querySelectorAll(".photo-slot-box")'));

function makeDom(seedUser) {
  const dom = new JSDOM(html, {
    url: "https://smritighor.test/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
  });
  const { window } = dom;
  window.HTMLElement.prototype.scrollIntoView = function () {};
  if (seedUser) {
    window.localStorage.setItem("smritighor-user", JSON.stringify(seedUser));
  }
  const script = window.document.createElement("script");
  script.textContent = js;
  window.document.body.appendChild(script);
  return dom;
}
const click = (el) =>
  el.dispatchEvent(new el.ownerDocument.defaultView.MouseEvent("click", { bubbles: true }));
function tap(window, el) {
  const opts = { bubbles: true, clientX: 40, clientY: 40 };
  el.dispatchEvent(new window.MouseEvent("pointerdown", opts));
  el.dispatchEvent(new window.MouseEvent("pointerup", opts));
}
const editorSheetOutside = (d, cls) =>
  [...d.querySelectorAll(`.artwork-sheet.${cls}`)].find((s) => !s.closest("#frameGalleryGrid"));
async function openCard(dom, sizeCode, id) {
  const d = dom.window.document;
  const btn = [...d.querySelectorAll("#frameSizePicker .tab-btn")].find((b) => b.textContent === sizeCode);
  if (btn) click(btn);
  await until(() => d.querySelector(`#frameGalleryGrid .template-card[data-template-id="${id}"]`));
  const card = d.querySelector(`#frameGalleryGrid .template-card[data-template-id="${id}"]`);
  if (card) click(card);
  return card;
}

(async () => {
  console.log("== DOM public mode: PDF A4 hero + windows tappable ==");
  {
    const dom = makeDom(null);
    const d = dom.window.document;
    const w = dom.window;
    check("public mode body class", d.body.classList.contains("mode-view"));
    await openCard(dom, "A4", "frame-a4-pdf-fullpage");
    const sheet = await until(() => editorSheetOutside(d, "is-pdf-fullpage")) ? editorSheetOutside(d, "is-pdf-fullpage") : null;
    check("editor sheet renders (public)", Boolean(sheet));
    if (sheet) {
      const boxes = sheet.querySelectorAll(".photo-slot-box");
      check("4 slot boxes", boxes.length === 4);
      check("hero box is tappable", boxes[0].classList.contains("is-tappable") && boxes[0].classList.contains("pdfa4-hero"));
      tap(w, boxes[0]);
      const opened = await until(() => !d.querySelector("#photoEditModal").classList.contains("hidden"));
      check("hero tap opens photo editor (public)", opened);
      check("editor targets slot 1", d.querySelector("#photoEditTitle").textContent.includes("ছবি ১"));
      click(d.querySelector("#photoDoneBtn"));
      tap(w, boxes[2]);
      const opened3 = await until(() => !d.querySelector("#photoEditModal").classList.contains("hidden"));
      check("window tap opens photo editor (public)", opened3);
      check("editor targets slot 3", d.querySelector("#photoEditTitle").textContent.includes("ছবি ৩"));
      click(d.querySelector("#photoDoneBtn"));
    }

    console.log("== DOM public mode: editor completeness + admin-only stays hidden ==");
    check("name input enabled (public)", Boolean(d.querySelector("#inputName")) && !d.querySelector("#inputName").disabled);
    check("print size group visible for frames (public)", !d.querySelector("#printSizeControlGroup").classList.contains("hidden"));
    check("download button present (public)", Boolean(d.querySelector("#downloadPdfBtn")));
    check("font-role group hidden (public, admin-only)", d.querySelector("#fontRoleControlGroup").classList.contains("hidden"));
    check("design upload group hidden (public, admin-only)", d.querySelector("#designUploadGroup").classList.contains("hidden"));
    check("preview label is the new text", d.querySelector("#previewModeLabel").textContent === "ছবি দেখতে এখানে ক্লিক করুন");

    console.log("== DOM public mode: design popup editing ==");
    click(d.querySelector("#designViewToggle"));
    const dvOpen = await until(() => !d.querySelector("#designViewModal").classList.contains("hidden"));
    check("design popup opens (public)", dvOpen);
    const cloneBoxes = d.querySelectorAll("#designViewStage .photo-slot-box");
    check("popup clone has 4 photo boxes", cloneBoxes.length === 4);
    check("popup actions visible for frame template", !d.querySelector("#designViewActions").classList.contains("hidden"));
    check("popup title is the new label", d.querySelector("#designViewTitle").textContent === "ছবি দেখতে এখানে ক্লিক করুন");
    if (cloneBoxes.length) {
      click(cloneBoxes[1]);
      const swapped = await until(() =>
        d.querySelector("#designViewModal").classList.contains("hidden") &&
        !d.querySelector("#photoEditModal").classList.contains("hidden"));
      check("tapping popup photo opens its editor", swapped);
      check("editor targets slot 2", d.querySelector("#photoEditTitle").textContent.includes("ছবি ২"));
      click(d.querySelector("#photoDoneBtn"));
    }
    click(d.querySelector("#designViewToggle"));
    await until(() => !d.querySelector("#designViewModal").classList.contains("hidden"));
    click(d.querySelector("#designViewEditBtn"));
    const viaBtn = await until(() => !d.querySelector("#photoEditModal").classList.contains("hidden"));
    check("popup edit button opens photo editor", viaBtn);
    click(d.querySelector("#photoDoneBtn"));
  }

  console.log("== DOM admin mode: BR DAY hero tappable ==");
  {
    const dom = makeDom({ name: "Nur", email: "nurmohammod346@gmail.com" });
    const d = dom.window.document;
    const w = dom.window;
    check("admin mode body class", d.body.classList.contains("mode-arrange"));
    await openCard(dom, "A4", "frame-a4-brday-calendar");
    const sheet = await until(() => editorSheetOutside(d, "is-brday-calendar")) ? editorSheetOutside(d, "is-brday-calendar") : null;
    check("editor sheet renders (admin)", Boolean(sheet));
    if (sheet) {
      const boxes = sheet.querySelectorAll(".photo-slot-box");
      check("5 slot boxes", boxes.length === 5);
      check("hero box is tappable", boxes[0].classList.contains("is-tappable") && boxes[0].classList.contains("brday-hero"));
      check("hero box square corners inline", boxes[0].style.borderRadius === "0px" || boxes[0].style.borderRadius === "0");
      check("window box square corners inline", boxes[1].style.borderRadius === "0px" || boxes[1].style.borderRadius === "0");
      tap(w, boxes[0]);
      const opened = await until(() => !d.querySelector("#photoEditModal").classList.contains("hidden"));
      check("hero tap opens photo editor (admin)", opened);
      check("editor targets slot 1", d.querySelector("#photoEditTitle").textContent.includes("ছবি ১"));
      click(d.querySelector("#photoDoneBtn"));
      tap(w, boxes[3]);
      const opened4 = await until(() => !d.querySelector("#photoEditModal").classList.contains("hidden"));
      check("window tap opens photo editor (admin)", opened4);
      check("editor targets slot 4", d.querySelector("#photoEditTitle").textContent.includes("ছবি ৪"));
      click(d.querySelector("#photoDoneBtn"));
    }
    check("font-role group visible (admin)", !d.querySelector("#fontRoleControlGroup").classList.contains("hidden"));
    check("design upload group visible (admin)", !d.querySelector("#designUploadGroup").classList.contains("hidden"));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.error("ERROR", e);
  process.exit(1);
});
