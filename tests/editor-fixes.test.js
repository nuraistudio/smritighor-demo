/* Smritighor — editor fix batch (owner feedback, 2026-12-03) checks.
   Run: NODE_PATH=/tmp/smriti-test/node_modules node tests/editor-fixes.test.js
   Covers: (1) back/hero photo tappable in BR DAY + PDF A4 (overlay and
   text layers no longer swallow taps), (2) square corners on photo slots
   in preview CSS + canvas export, (3) uploaded photos default to FIT
   (whole photo visible, no auto-crop) with zoom allowed below 1,
   (4) tap-to-edit on slot types generally, (5) design popup: edit from
   inside + zoom/scroll isolation, (6) the two preview buttons
   "ছবি দেখুন" / "এখানে এডিট করুন" (split, owner 2026-12-03), and the
   mode rule: the full template editor + all photo editing work in
   PUBLIC mode too, while the design upload panel and per-template
   font replacement stay admin-only. The editor has NO step boxes
   anymore — editing is direct on the design. */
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

console.log("== Static: two preview buttons (item 6, split) ==");
check("view button in HTML", html.includes('id="viewDesignBtn"') && html.includes("<span>ছবি দেখুন</span>"));
check("edit button in HTML", html.includes('id="editDesignBtn"') && html.includes("<span>ঠিক আছে</span>"));
check("old single button gone", !html.includes('id="designViewToggle"') && !html.includes('id="previewModeLabel"') && !html.includes("ছবি দেখতে এখানে ক্লিক করুন"));
check("popup title in HTML (feedback round: tap-to-edit line, plain small <p> since 2026-12-03)", html.includes('<p id="designViewTitle">যেকোনো ছবিতে বা লেখায় ট্যাপ করলে সেই ছবি ও লেখা এডিট বা বদলানো যাবে</p>'));
check("pure view modal in HTML", html.includes('id="pureViewModal"') && html.includes('id="pureViewStage"') && html.includes('id="closePureViewBtn"'));
check("pure view has no instruction line", !html.slice(html.indexOf('id="pureViewModal"'), html.indexOf('id="textEditModal"')).includes("যেকোনো ছবিতে"));

console.log("== Static: square corners (item 2) ==");
check(".photo-slot-box radius 0", /\.photo-slot-box \{[^}]*border-radius: 0;/.test(cssBlock(/(^|\n)\.photo-slot-box \{[^}]*\}/)));
check(".is-thumb .photo-slot-box radius 0", /\.is-thumb \.photo-slot-box \{[^}]*border-radius: 0;/.test(css));
check("no inline measured radius in sheet builders", !js.includes("map.w(spec.hero.r)") && !js.includes("map.w(rect.r)"));
check("no measured radius in export slot draws", !js.includes("SW(rect.r)"));
check("generic export radius is 0", js.includes("const radius = 0;"));
check("grid-12 export radius 0", js.includes("drawRoundedImageCover(ctx, loaded12[i], x, y, cellW, photoH, 0, transforms12[i])"));
check("hero-calendar export hero radius 0", js.includes("photoAreaH, 0, transformsHero[0])"));
check("circle window kept (birth-info painted disc)", css.includes(".art-photo-circle {") && css.includes("border-radius: 50%"));

console.log("== Static: all photo templates behind the design (owner, 2026-12-15 evening) ==");
{
  const boyBlock = js.slice(js.indexOf("boy: {"), js.indexOf("girl: {"));
  const girlBlock = js.slice(js.indexOf("girl: {"), js.indexOf("const BDAY_ARTWORK"));
  check("boy artwork has overlay asset", boyBlock.includes('overlaySrc: "assets/artwork-birth-boy-overlay.webp"'));
  check("overlay asset file exists", fs.existsSync(path.join(root, "assets/artwork-birth-boy-overlay.webp")));
  check("boy photo disc enlarged behind wreath (0.29W)", boyBlock.includes("rx: 0.29, ry: 0.232"));
  check("girl artwork has overlay asset", girlBlock.includes('overlaySrc: "assets/artwork-birth-girl-overlay.webp"'));
  check("girl overlay asset file exists", fs.existsSync(path.join(root, "assets/artwork-birth-girl-overlay.webp")));
  check("girl photo disc enlarged behind wreath (0.245W)", girlBlock.includes("rx: 0.245, ry: 0.196"));
  check("birthday artwork has overlay asset", js.includes('overlaySrc: "assets/artwork-birthday-overlay.webp"'));
  check("birthday overlay asset file exists", fs.existsSync(path.join(root, "assets/artwork-birthday-overlay.webp")));
  check("brday windows overlay asset", js.includes('src: "assets/artwork-brday-windows-overlay.webp"') &&
    fs.existsSync(path.join(root, "assets/artwork-brday-windows-overlay.webp")));
  check("pdfa4 windows overlay asset", js.includes('src: "assets/artwork-pdfa4-windows-overlay.webp"') &&
    fs.existsSync(path.join(root, "assets/artwork-pdfa4-windows-overlay.webp")));
  check("window photos expanded behind frame", js.includes("expandedArtRect(rect, 0.004, 0.003)") &&
    js.includes("expandedArtRect(spec.hero, 0.008, 0.006)"));
  check("export: frame borders drawn after window photos",
    js.includes("Frame borders over the window photos' edges") &&
    js.includes("Painted outline + leaves over the photos' edges"));
  check(".artwork-overlay pointer-events none", /\.artwork-overlay \{[^}]*pointer-events: none;/.test(cssBlock(/\.artwork-overlay \{[^}]*\}/)));
  check("DOM builder: photo first, overlay over it", js.includes('overlay.classList.add("artwork-overlay")') &&
    js.indexOf("sheet.appendChild(circle);\n      const overlay") > -1);
  check("export loads overlay asset", js.includes("loadImage(artSpec.overlaySrc || artSpec.src)"));
  check("export does not pre-draw photo-behind artwork", js.includes("photoBehindArtwork") && js.includes("if (!photoBehindArtwork)"));
  const ellipseAt = js.indexOf("await drawEllipsePhoto(artPhotos[0]");
  const overlayDrawAt = js.indexOf("Wreath/petals over the photo's edge");
  check("export draws photo, then overlay over it", ellipseAt > -1 && overlayDrawAt > ellipseAt);
}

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
// Owner, 2026-12-15 evening: ছবি বসালে কাটা পড়বে না — whole photo
// visible (contain) in mosaic thumb, preview, popup and export alike;
// empty bands blend with the design background.
check("thumb slots apply photo transform (no cover crop in mosaic)",
  !/if \(!isThumb\) \{\s*img\.style\.transform = photoTransformCss/.test(js));
check("wish slides apply transform in thumb/print too",
  !js.includes("if (!isThumb && !isPrint) {\n          const transforms"));
check("slot bands transparent (design background shows)",
  /\.photo-slot-box \{[^}]*background: transparent;/.test(css));
check("photo edit box white bands", /\.photo-edit-box \{[^}]*background: #ffffff;/.test(css));
check("round birth-info slot fits inscribed rectangle",
  js.includes('tpl.layout === "birth-info" && idx === 0') && js.includes("zoom *= Math.SQRT1_2;"));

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
check("no edit button in popup HTML (feedback round)", !html.includes('id="designViewEditBtn"') && !html.includes('id="designViewActions"'));
check("no edit-button wiring left in JS (feedback round)", !js.includes("designViewEditBtn") && !js.includes("designViewActions"));
check("stage touch-action none", /\.design-view-stage \{\s*touch-action: none;/.test(css));
check("modal overscroll contained", /#designViewModal \{[^}]*overscroll-behavior: contain;/.test(css));
check("gesturestart guard wired", js.includes('"gesturestart"'));
check("body scroll locked from popup too", (js.match(/lockBodyScroll\(\);/g) || []).length >= 2);
check("clone boxes wired to openPhotoEditor", js.includes('clone.querySelectorAll(".photo-slot-box")'));

function makeDom(seedUser, seedState) {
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
  if (seedState) {
    window.localStorage.setItem("smritighor_state_v2", JSON.stringify(seedState));
  }
  const script = window.document.createElement("script");
  script.textContent = js;
  window.document.body.appendChild(script);
  return dom;
}
const click = (el) =>
  el.dispatchEvent(new el.ownerDocument.defaultView.MouseEvent("click", { bubbles: true, cancelable: true }));
function tap(window, el) {
  const opts = { bubbles: true, clientX: 40, clientY: 40 };
  el.dispatchEvent(new window.MouseEvent("pointerdown", opts));
  el.dispatchEvent(new window.MouseEvent("pointerup", opts));
}
const editorSheetOutside = (d, cls) =>
  [...d.querySelectorAll(`.artwork-sheet.${cls}`)].find((s) => s.closest("#editorView"));
async function openCard(dom, sizeCode, id) {
  // Gallery-first (2026-12-15 afternoon): no grid cards — open
  // the template through its #editor/<id> deep link instead.
  const w = dom.window;
  w.location.hash = `#editor/${id}`;
  w.dispatchEvent(new w.HashChangeEvent("hashchange"));
  await until(() => !w.document.querySelector("#editorView").classList.contains("hidden"));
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
    check("editor step boxes all gone (public)", !d.querySelector("#inputName") && !d.querySelector("#inputDate") && !d.querySelector("#inputMessage") && !d.querySelector("#themeSwatches") && !d.querySelector("#fontControlGroup") && !d.querySelector("#printSizeControlGroup") && !d.querySelector("#previewSizeTag"));
    check("download button present (public)", Boolean(d.querySelector("#downloadPdfBtn")));
    check("font-role group hidden (public, admin-only)", d.querySelector("#fontRoleControlGroup").classList.contains("hidden"));
    check("design upload group hidden (public, admin-only)", d.querySelector("#designUploadGroup").classList.contains("hidden"));
    check("two preview buttons present and apart", d.querySelector("#viewDesignBtn").textContent.includes("ছবি দেখুন") && d.querySelector("#editDesignBtn").textContent.includes("ঠিক আছে") && d.querySelector("#viewDesignBtn") !== d.querySelector("#editDesignBtn"));

    console.log("== DOM public mode: design popup editing ==");
    d.querySelector("#previewStage").dispatchEvent(new dom.window.MouseEvent("dblclick",{bubbles:true}));
    const dvOpen = await until(() => !d.querySelector("#designViewModal").classList.contains("hidden"));
    check("design popup opens (public)", dvOpen);
    const cloneBoxes = d.querySelectorAll("#designViewStage .photo-slot-box");
    check("popup clone has 4 photo boxes", cloneBoxes.length === 4);
    check("no edit button inside popup (feedback round)", !d.querySelector("#designViewEditBtn"));
    check("popup header is the tap-to-edit line", d.querySelector("#designViewTitle").textContent === "যেকোনো ছবিতে বা লেখায় ট্যাপ করলে সেই ছবি ও লেখা এডিট বা বদলানো যাবে");
    if (cloneBoxes.length) {
      click(cloneBoxes[1]);
      const swapped = await until(() =>
        d.querySelector("#designViewModal").classList.contains("hidden") &&
        !d.querySelector("#photoEditModal").classList.contains("hidden"));
      check("tapping popup photo opens its editor", swapped);
      check("editor targets slot 2", d.querySelector("#photoEditTitle").textContent.includes("ছবি ২"));
      click(d.querySelector("#photoDoneBtn"));
      const backInPopup = await until(() =>
        !d.querySelector("#designViewModal").classList.contains("hidden") &&
        d.querySelector("#photoEditModal").classList.contains("hidden"));
      check("finishing the photo edit returns to the popup", backInPopup);
    }
    click(d.querySelector("#closeDesignViewBtn"));
    check("popup closes with the ✕ button", d.querySelector("#designViewModal").classList.contains("hidden"));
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
      // Admin tap now selects the placeholder (owner 22:55);
      // double-tap opens the photo editor.
      tap(w, boxes[0]);
      check("hero tap selects placeholder (admin)", Boolean(d.querySelector(".admin-slot-selection")));
      boxes[0].dispatchEvent(new w.MouseEvent("dblclick", { bubbles: true }));
      const opened = await until(() => !d.querySelector("#photoEditModal").classList.contains("hidden"));
      check("hero double-tap opens photo editor (admin)", opened);
      check("editor targets slot 1", d.querySelector("#photoEditTitle").textContent.includes("ছবি ১"));
      click(d.querySelector("#photoDoneBtn"));
      tap(w, boxes[3]);
      check("window tap selects placeholder (admin)", Boolean(d.querySelector(".admin-slot-selection")));
      boxes[3].dispatchEvent(new w.MouseEvent("dblclick", { bubbles: true }));
      const opened4 = await until(() => !d.querySelector("#photoEditModal").classList.contains("hidden"));
      check("window double-tap opens photo editor (admin)", opened4);
      check("editor targets slot 4", d.querySelector("#photoEditTitle").textContent.includes("ছবি ৪"));
      click(d.querySelector("#photoDoneBtn"));
    }
    check("font-role group visible (admin)", !d.querySelector("#fontRoleControlGroup").classList.contains("hidden"));
    check("design upload group visible (admin)", !d.querySelector("#designUploadGroup").classList.contains("hidden"));
  }

  console.log("== DOM: boy birth-info photo behind wreath, taps intact ==");
  {
    const dom = makeDom(null);
    const d = dom.window.document;
    const w = dom.window;
    // Mosaic tile (same builder) already carries the layer order.
    const tileSheet = await until(() =>
      [...d.querySelectorAll(".artwork-sheet.art-variant-boy")].some((sh) => sh.querySelector(".artwork-overlay")))
      ? [...d.querySelectorAll(".artwork-sheet.art-variant-boy")].find((sh) => sh.querySelector(".artwork-overlay"))
      : null;
    check("mosaic tile boy sheet has overlay", Boolean(tileSheet));
    if (tileSheet) {
      const kids = [...tileSheet.children];
      const ci = kids.findIndex((el) => el.classList.contains("art-photo-circle"));
      const oi = kids.findIndex((el) => el.classList.contains("artwork-overlay"));
      check("tile: photo disc behind overlay", ci > -1 && oi > ci);
    }
    await openCard(dom, "A4", "frame-a4-birth-info");
    const sheet = await until(() => editorSheetOutside(d, "art-variant-boy"))
      ? editorSheetOutside(d, "art-variant-boy") : null;
    check("editor boy sheet renders", Boolean(sheet));
    if (sheet) {
      const kids = [...sheet.children];
      const ci = kids.findIndex((el) => el.classList.contains("art-photo-circle"));
      const oi = kids.findIndex((el) => el.classList.contains("artwork-overlay"));
      const bi = kids.findIndex((el) => el.classList.contains("art-band"));
      check("editor: photo < overlay < text band", ci > -1 && oi > ci && bi > oi);
      check("overlay img is the boy overlay asset",
        (kids[oi].getAttribute("src") || "").includes("artwork-birth-boy-overlay.webp"));
      check("placeholder/photo disc present behind overlay", Boolean(kids[ci].querySelector("img")));
      tap(w, kids[ci]);
      const opened = await until(() => !d.querySelector("#photoEditModal").classList.contains("hidden"));
      check("circle tap opens photo editor through overlay", opened);
      check("editor targets slot 1", d.querySelector("#photoEditTitle").textContent.includes("ছবি ১"));
      click(d.querySelector("#photoDoneBtn"));
      // Text tap inside the edit popup still opens the text editor.
      d.querySelector("#previewStage").dispatchEvent(new dom.window.MouseEvent("dblclick",{bubbles:true}));
      const dvOpen = await until(() => !d.querySelector("#designViewModal").classList.contains("hidden"));
      check("edit popup opens for boy sheet", dvOpen);
      const cloneSheet = d.querySelector("#designViewStage .artwork-sheet.art-variant-boy");
      check("popup clone keeps overlay layer", Boolean(cloneSheet && cloneSheet.querySelector(".artwork-overlay")));
      const nameEl = cloneSheet && cloneSheet.querySelector(".art-name");
      if (nameEl) {
        click(nameEl);
        const textOpen = await until(() => !d.querySelector("#textEditModal").classList.contains("hidden"));
        check("name text tap opens text editor", textOpen);
      }
    }
  }


  console.log("== DOM: girl birth-info + birthday calendar photos behind design ==");
  {
    const dom = makeDom(null, {
      drafts: {
        "frame-a4-birth-info": {
          name: "Ariyan Rahman", date: "২৩ অক্টোবর ২০২৫", message: "", headline: "OUR LIL PRINCESS",
          details: {}, theme: "baby-pink", font: "hind", printSize: "A4", orientation: "vertical",
          photos: ["data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'/>"],
          photoNames: ["স্যাম্পল ছবি"],
          photoTransforms: [{ zoom: 1, offsetX: 0, offsetY: 0, rotation: 0 }],
          touched: false,
        },
      },
    });
    const d = dom.window.document;
    const w = dom.window;
    await openCard(dom, "A4", "frame-a4-birth-info");
    const girl = await until(() => editorSheetOutside(d, "art-variant-girl"))
      ? editorSheetOutside(d, "art-variant-girl") : null;
    check("editor girl sheet renders", Boolean(girl));
    if (girl) {
      const kids = [...girl.children];
      const ci = kids.findIndex((el) => el.classList.contains("art-photo-circle"));
      const oi = kids.findIndex((el) => el.classList.contains("artwork-overlay"));
      const bi = kids.findIndex((el) => el.classList.contains("art-band"));
      check("girl: photo < overlay < text band", ci > -1 && oi > ci && bi > oi);
      check("girl overlay img is the girl overlay asset",
        (kids[oi].getAttribute("src") || "").includes("artwork-birth-girl-overlay.webp"));
      tap(w, kids[ci]);
      const opened = await until(() => !d.querySelector("#photoEditModal").classList.contains("hidden"));
      check("girl circle tap opens photo editor through overlay", opened);
      click(d.querySelector("#photoDoneBtn"));
    }

    await openCard(dom, "A4", "frame-a4-birthday-calendar");
    const bday = await until(() => editorSheetOutside(d, "is-bday-calendar"))
      ? editorSheetOutside(d, "is-bday-calendar") : null;
    check("editor birthday-calendar sheet renders", Boolean(bday));
    if (bday) {
      const kids = [...bday.children];
      const oi = kids.findIndex((el) => el.classList.contains("artwork-overlay"));
      const boxIdx = kids.map((el, i) => (el.classList.contains("photo-slot-box") ? i : -1)).filter((i) => i > -1);
      check("birthday: all 5 photos behind overlay", oi > -1 && boxIdx.length === 5 && boxIdx.every((i) => i < oi));
      check("birthday overlay img is the birthday overlay asset",
        (kids[oi].getAttribute("src") || "").includes("artwork-birthday-overlay.webp"));
      const bi = kids.findIndex((el) => el.classList.contains("art-band"));
      check("birthday: text band above overlay", bi > oi);
      const boxes = bday.querySelectorAll(".photo-slot-box");
      tap(w, boxes[0]);
      const openedHero = await until(() => !d.querySelector("#photoEditModal").classList.contains("hidden"));
      check("birthday hero tap opens photo editor through overlay", openedHero);
      check("editor targets slot 1", d.querySelector("#photoEditTitle").textContent.includes("ছবি ১"));
      click(d.querySelector("#photoDoneBtn"));
      tap(w, boxes[3]);
      const openedSmall = await until(() => !d.querySelector("#photoEditModal").classList.contains("hidden"));
      check("birthday small tap opens photo editor through overlay", openedSmall);
      check("editor targets slot 4", d.querySelector("#photoEditTitle").textContent.includes("ছবি ৪"));
      click(d.querySelector("#photoDoneBtn"));
    }
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.error("ERROR", e);
  process.exit(1);
});
