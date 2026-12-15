/* Smritighor — BR DAY template (owner's own design file) checks.
   Run: NODE_PATH=/tmp/smriti-test/node_modules node tests/brday-template.test.js
   Covers: registration in the birthday section for all 7 print sizes,
   the artwork-layer sheet structure (hero photo → overlay → 4 window
   photos → English calendar with heart-marked 17th → name/message),
   the design's own fonts record, and the designer-crop default
   photo transforms reaching the editor draft. */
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
check("overlay asset path", js.includes('src: "assets/artwork-brday-overlay.webp"'));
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

const overlayPath = path.join(root, "assets", "artwork-brday-overlay.webp");
check("overlay asset exists", fs.existsSync(overlayPath));
if (fs.existsSync(overlayPath)) {
  const buf = fs.readFileSync(overlayPath);
  check("overlay is WebP", buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP");
  // VP8L lossless header: width/height are 14-bit fields after the 0x2f signature.
  const v = buf.indexOf("VP8L");
  if (v >= 0) {
    const b = buf.readUInt32LE(v + 9);
    const w = (b & 0x3fff) + 1;
    const h = ((b >> 14) & 0x3fff) + 1;
    check(`overlay is 2480x3508 (got ${w}x${h})`, w === 2480 && h === 3508);
  } else {
    check("overlay VP8L chunk found", false);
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
  check("ছবি gallery mosaic is the section view (75 designs)",
    d.querySelector("#galleryMosaic").dataset.mode === "frame" &&
    d.querySelector("#galleryMosaic").dataset.totalTemplates === "75" &&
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
  check("overlay img present", Boolean(bg) && bg.getAttribute("src") === "assets/artwork-brday-overlay.webp");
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
    check("hero transform = designer crop", (imgs[0].style.transform || "").includes("scale(1.0045"));
    check("hero offsetX sign accounts for design's mirrored placement", (imgs[0].style.transform || "").includes("translate(-15.19%"));
    check("window 1 transform = designer crop", (imgs[1].style.transform || "").includes("scale(2.7471"));
    check("window 4 transform = designer crop", (imgs[4].style.transform || "").includes("scale(1.4979"));
    check("editor calendar October", editorSheet.querySelector(".brday-cal-title") && editorSheet.querySelector(".brday-cal-title").textContent === "October");
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.error("ERROR", e);
  process.exit(1);
});
