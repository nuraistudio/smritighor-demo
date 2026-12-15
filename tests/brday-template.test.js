/* Smritighor — BR DAY template (owner's own design file) checks.
   Run: NODE_PATH=/tmp/smriti-test/node_modules node tests/brday-template.test.js
   Covers: registration in the birthday section for all 7 print sizes,
   the artwork-layer sheet structure (hero + 4 window photos behind
   the overlay → English calendar with heart-marked 17th → name/message),
   the design's own fonts record, and the neutral default photo
   transforms (owner 2026-12-15 evening: the design-file crops cut
   the four window photos) reaching the editor draft. */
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
check("BRDAY_ARTWORK spec present", js.includes("const BRDAY_ARTWORK = {"));
check("overlay asset path (transparent windows)", js.includes('src: "assets/artwork-brday-windows-overlay.webp"'));
check("layout id brday-calendar", js.includes('layout: "brday-calendar"'));
check("registered inside PRINT_SIZES loop", js.includes("frame-${sizeKey}-brday-calendar"));
check("birthday frameCategory", /frameCategory: "birthday",\s*\n\s*sizeId: size\.id,\s*\n\s*title: "BR Day/.test(js));
check("default name from design", js.includes('name: "Rubel Ahmed"'));
check("default date ১৭ অক্টোবর ২০২৫", js.includes('date: "১৭ অক্টোবর ২০২৫"'));
check("default message from design", js.includes("Born to shine, made to inspire — keep glowing and growing! Happy Birthday!"));
check("calendarDefault Oct 2025 day 17", js.includes("calendarDefault: { year: 2025, month: 9, day: 17 }"));
check("fontRoles Great Vibes + Poppins", js.includes('fontRoles: { script: "Great Vibes", info: "Poppins" }'));
check("canvas artwork gate includes brday", js.includes('tpl.layout === "brday-calendar"'));
check("English month names array", js.includes("const ENGLISH_MONTH_NAMES = ["));
check("CSS .brday-cal present", css.includes(".brday-cal {"));
check("CSS .brday-name present", css.includes(".brday-name,"));
check("CSS .brday-cal-heart present", css.includes(".brday-cal-heart {"));

const overlayPath = path.join(root, "assets", "artwork-brday-windows-overlay.webp");
check("overlay asset exists", fs.existsSync(overlayPath));
if (fs.existsSync(overlayPath)) {
  const buf = fs.readFileSync(overlayPath);
  check("overlay is WebP", buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP");
  // VP8X header: canvas width/height are 24-bit LE fields at +12/+15.
  const v = buf.indexOf("VP8X");
  if (v >= 0) {
    const w = buf.readUIntLE(v + 12, 3) + 1;
    const h = buf.readUIntLE(v + 15, 3) + 1;
    check(`overlay is 2480x3508 (got ${w}x${h})`, w === 2480 && h === 3508);
  } else {
    check("overlay VP8X chunk found", false);
  }
}
["GreatVibes-Regular.ttf", "Poppins-Medium.ttf", "Poppins-SemiBold.ttf", "FONTS.md"].forEach((f) => {
  check(`assets/fonts/${f} exists`, fs.existsSync(path.join(root, "assets", "fonts", f)));
});
const fontsDoc = fs.readFileSync(path.join(root, "assets", "fonts", "FONTS.md"), "utf8");
check("FONTS.md records OFL licence", fontsDoc.includes("SIL Open Font License 1.1"));
check("FONTS.md records Google Fonts source", fontsDoc.includes("Google Fonts"));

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

  console.log("== Gallery: all 7 sizes in the mosaic set (gallery-first, 2026-12-15) ==");
  check("no size picker in the frame bar", !d.querySelector("#frameSizePicker"));
  check("ছবি gallery mosaic is the section view (128 designs)",
    d.querySelector("#galleryMosaic").dataset.mode === "frame" &&
    d.querySelector("#galleryMosaic").dataset.totalTemplates === "128" &&
    !d.querySelector("#galleryMosaic").classList.contains("hidden"));
  const mosaicIds = () =>
    (d.querySelector("#galleryMosaic").dataset.templateIds || "").split(",");
  const SIZES = ["3R", "4R", "5R", "6R", "8R", "10R", "A4"];
  for (const code of SIZES) {
    const id = `frame-${code.toLowerCase()}-brday-calendar`;
    check(`mosaic set includes ${id}`, mosaicIds().includes(id));
  }

  console.log("== A4 design structure (editor, native size) ==");
  dom.window.location.hash = "#editor/frame-a4-brday-calendar";
  dom.window.dispatchEvent(new dom.window.HashChangeEvent("hashchange"));
  await until(() => !d.querySelector("#editorView").classList.contains("hidden"));
  check("editor title", d.querySelector("#editorTemplateTitle").textContent === "BR Day জন্মদিন ক্যালেন্ডার ফ্রেম");
  check("editor price ৳২০ (owner price table)", d.querySelector("#checkoutPrice").textContent.includes("৳২০"));
  const sheet = [...d.querySelectorAll(".artwork-sheet.is-brday-calendar")]
    .find((el) => el.closest("#editorView"));
  check("sheet has-artwork + is-brday-calendar", sheet.classList.contains("has-artwork") && sheet.classList.contains("is-brday-calendar"));
  check("sheet aspect A4", (sheet.style.getPropertyValue("--frame-aspect") || "").includes("8.2677 / 11.6929"));
  const bg = sheet.querySelector("img.artwork-bg");
  check("overlay img present", Boolean(bg) && bg.getAttribute("src") === "assets/artwork-brday-windows-overlay.webp");
  {
    const kids = [...sheet.children];
    const oi = kids.findIndex((el) => el.classList.contains("artwork-overlay"));
    const boxIdx = kids.map((el, i) => (el.classList.contains("photo-slot-box") ? i : -1)).filter((i) => i > -1);
    check("all 5 photos behind overlay", oi > -1 && boxIdx.length === 5 && boxIdx.every((i) => i < oi));
    const ci = kids.findIndex((el) => el.classList.contains("brday-cal"));
    check("calendar above overlay", ci > oi);
  }
  check("5 photo boxes (hero + 4 windows)", sheet.querySelectorAll(".photo-slot-box").length === 5);
  check("hero box first + full-bleed class", sheet.querySelector(".photo-slot-box").classList.contains("brday-hero"));
  const cal = sheet.querySelector(".brday-cal");
  check("calendar present", Boolean(cal));
  if (cal) {
    check("calendar title October (no year)", cal.querySelector(".brday-cal-title").textContent === "October");
    const wds = [...cal.querySelectorAll(".brday-cal-wd")].map((e) => e.textContent);
    check("weekdays Sun..Sat", JSON.stringify(wds) === JSON.stringify(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]));
    const days = [...cal.querySelectorAll(".brday-cal-day .brday-cal-num")].map((e) => e.textContent);
    check("31 day cells", days.length === 31 && days[0] === "1" && days[30] === "31");
    const marked = cal.querySelector(".brday-cal-day.is-marked");
    check("17th is marked", Boolean(marked) && marked.querySelector(".brday-cal-num").textContent === "17");
    const heart = marked && marked.querySelector(".brday-cal-heart");
    check("heart on 17th in design red", Boolean(heart) && heart.style.color === "rgb(158, 32, 36)");
  }
  check("name element = Rubel Ahmed", sheet.querySelector(".brday-name") && sheet.querySelector(".brday-name").textContent === "Rubel Ahmed");
  check("name font Great Vibes stack", sheet.querySelector(".brday-name").style.fontFamily.includes("Great Vibes"));
  check("message element from design", sheet.querySelector(".brday-message") && sheet.querySelector(".brday-message").textContent.includes("Born to shine, made to inspire"));

  console.log("== 4R design aspect ==");
  dom.window.location.hash = "#editor/frame-4r-brday-calendar";
  dom.window.dispatchEvent(new dom.window.HashChangeEvent("hashchange"));
  await until(() => d.querySelector("#editorTemplateTitle").textContent.includes("BR Day"));
  const sheet4r = [...d.querySelectorAll(".artwork-sheet.is-brday-calendar")]
    .find((el) => el.closest("#editorView"));
  check("4R sheet aspect 4 / 6", (sheet4r.style.getPropertyValue("--frame-aspect") || "").includes("4 / 6"));

  console.log("== Editor: draft seeding ==");
  // 4R editor already open from the aspect check above.
  const findEditorSheet = () =>
    [...d.querySelectorAll(".artwork-sheet.is-brday-calendar")].find((s) => s.closest("#editorView"));
  const opened = await until(() => Boolean(findEditorSheet()));
  const editorSheet = findEditorSheet();
  check("editor sheet renders brday layout", opened && Boolean(editorSheet));
  if (editorSheet) {
    const imgs = editorSheet.querySelectorAll(".photo-slot-box img");
    check("editor has 5 slot images", imgs.length === 5);
    check("hero transform neutral (no cut / white strip)", (imgs[0].style.transform || "").includes("translate(0%, 0%) scale(1)"));
    check("window 1 transform neutral", (imgs[1].style.transform || "").includes("translate(0%, 0%) scale(1)"));
    check("window 4 transform neutral", (imgs[4].style.transform || "").includes("translate(0%, 0%) scale(1)"));
    check("editor calendar October", editorSheet.querySelector(".brday-cal-title") && editorSheet.querySelector(".brday-cal-title").textContent === "October");
  }

  console.log("== Window fix: placeholders, safe map, name/message (2026-12-15 evening) ==");
  check("safe rect in spec", js.includes("safe: { x0: 0.03, y0: 0.025, x1: 0.99, y1: 0.985 }"));
  check("artworkSafeMap used by builder", js.includes("artworkSafeMap(sizeObj.widthIn, sizeObj.heightIn, spec.iw, spec.ih, spec.safe)"));
  check("export safe-rect cap", js.includes("width / ((artSpec.safe.x1 - artSpec.safe.x0) * iw)"));
  check("hero fills whole sheet (no side bands)",
    js.includes('heroBox.style.width = "100%"') &&
    js.includes("const boxRatio = width / height;"));
  check("CSS name nowrap", /\.brday-name \{[^}]*white-space: nowrap/.test(css));
  check("CSS local Great Vibes @font-face", css.includes('url("assets/fonts/GreatVibes-Regular.ttf")'));
  {
    // Every size: all 5 photo boxes fully inside the sheet (no cut
    // window at wider sizes), name/message boxes separated.
    for (const code of SIZES) {
      dom.window.location.hash = `#editor/frame-${code.toLowerCase()}-brday-calendar`;
      dom.window.dispatchEvent(new dom.window.HashChangeEvent("hashchange"));
      await sleep(120);
      const sh = [...d.querySelectorAll(".artwork-sheet.is-brday-calendar")]
        .find((el) => el.closest("#editorView"));
      const boxes = [...sh.querySelectorAll(".photo-slot-box")];
      // Hero is the full-bleed background (clipped by the sheet);
      // the four windows must be fully inside at every size.
      const inside = boxes.length === 5 && boxes.slice(1).every((b) => {
        const l = parseFloat(b.style.left), t = parseFloat(b.style.top);
        const w = parseFloat(b.style.width), h = parseFloat(b.style.height);
        return l >= -0.01 && t >= -0.01 && l + w <= 100.01 && t + h <= 100.01;
      });
      check(`${code}: 4 windows fully inside sheet`, inside);
      const nm = sh.querySelector(".brday-name");
      const ms = sh.querySelector(".brday-message");
      check(`${code}: name box above message box (no overlap)`,
        parseFloat(nm.style.top) < parseFloat(ms.style.top) &&
        parseFloat(ms.style.width) > parseFloat(nm.style.width) * 0.9);
    }
    const sh = [...d.querySelectorAll(".artwork-sheet.is-brday-calendar")]
      .find((el) => el.closest("#editorView"));
    const srcs = [...sh.querySelectorAll(".photo-slot-box img")].map((i) => decodeURIComponent(i.getAttribute("src")));
    check("hero placeholder has no label text", !srcs[0].includes("<text"));
    check("window placeholders short labels ছবি ১-৪",
      ["ছবি ১", "ছবি ২", "ছবি ৩", "ছবি ৪"].every((t, i) => srcs[i + 1].includes(t)));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.error("ERROR", e);
  process.exit(1);
});
