/* Smritighor — "PDF-ই টেমপ্লেট" add-design form (ছবির ফ্রেম যোগ / শুভেচ্ছা যোগ).
   Run: NODE_PATH=/tmp/smriti-test2/node_modules node tests/pdf-design-upload.test.js
   Covers the owner's 2026-12-02 decision: the form takes the design PDF
   plus MULTIPLE font files, print sizes (multi-select, bottom-bar style)
   and দিক chosen BEFORE saving; the PDF's own page 1 is rendered by
   pdf.js as the preview (stubbed pdf.js + canvas ctx here — jsdom has no
   real canvas/pdf.js); the saved record persists sizes + orientation in
   the same IndexedDB store, and the saved list shows a thumbnail rendered
   from the stored PDF plus the size/orientation metadata. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const { IDBFactory } = require("fake-indexeddb");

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
  while (Date.now() - start < timeout) {
    if (fn()) return true;
    await sleep(50);
  }
  return fn();
}

console.log("== Static checks ==");
check("preview canvas exists", html.includes('id="templatePdfPreviewCanvas"'));
check("preview wrap exists", html.includes('id="templatePdfPreviewWrap"'));
check("font list exists", html.includes('id="templateFontList"'));
check("size picker exists", html.includes('id="templateSizePicker"'));
check("orientation picker exists", html.includes('id="templateOrientationPicker"'));
check("size picker reuses frame-size-tabs look",
  /class="frame-size-tabs template-size-tabs" id="templateSizePicker"/.test(html));
check("saved list heading updated", html.includes("সেভ করা ডিজাইন:"));

function makeDom(seedUser) {
  const factory = new IDBFactory();
  const dom = new JSDOM(html, {
    url: "https://smritighor.test/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
  });
  const { window } = dom;
  window.HTMLElement.prototype.scrollIntoView = function () {};
  window.indexedDB = factory;
  // Stub pdf.js: a 595x842pt page whose render() calls are recorded.
  window.__pdfRenderCalls = [];
  window.pdfjsLib = {
    GlobalWorkerOptions: {},
    getDocument: () => ({
      promise: Promise.resolve({
        getPage: () =>
          Promise.resolve({
            getViewport: ({ scale }) => ({ width: 595 * scale, height: 842 * scale }),
            render: (args) => {
              window.__pdfRenderCalls.push(args);
              return { promise: Promise.resolve() };
            },
          }),
      }),
    }),
  };
  // jsdom has no canvas: give ONLY this feature's canvases a fake 2d ctx,
  // everything else keeps jsdom's default (null) behaviour.
  const origGetContext = window.HTMLCanvasElement.prototype.getContext;
  window.HTMLCanvasElement.prototype.getContext = function (type) {
    if (
      this.id === "templatePdfPreviewCanvas" ||
      this.classList.contains("template-upload-thumb")
    ) {
      return { canvas: this };
    }
    return origGetContext.call(this, type);
  };
  if (seedUser) {
    window.localStorage.setItem("smritighor-user", JSON.stringify(seedUser));
  }
  const script = window.document.createElement("script");
  script.textContent = js;
  window.document.body.appendChild(script);
  return { dom, factory };
}

const click = (el) =>
  el.dispatchEvent(new el.ownerDocument.defaultView.MouseEvent("click", { bubbles: true, cancelable: true }));
function setFiles(window, input, files) {
  Object.defineProperty(input, "files", { configurable: true, value: files });
}
function fireChange(window, input) {
  input.dispatchEvent(new window.Event("change", { bubbles: true }));
}

(async () => {
  console.log("== DOM: owner — PDF-ই টেমপ্লেট form ==");
  {
    const { dom, factory } = makeDom({ email: "nurmohammod346@gmail.com", name: "Nur" });
    const { window } = dom;
    const d = window.document;

    click(d.getElementById("profileBtn"));
    click(d.getElementById("menuAddFrame"));
    check("frame add view opens", !d.getElementById("templateUploadModal").classList.contains("hidden"));

    // Size picker: all 7 sizes, bottom-bar tab style, multi-select
    const sizeBtns = () => Array.from(d.querySelectorAll("#templateSizePicker .tab-btn"));
    check("size picker has 7 options", sizeBtns().length === 7);
    check("size codes in order",
      sizeBtns().map((b) => b.textContent).join(",") === "3R,4R,5R,6R,8R,10R,A4");
    const byCode = (code) => sizeBtns().find((b) => b.textContent === code);
    click(byCode("3R"));
    check("3R toggles on", byCode("3R").classList.contains("active"));
    click(byCode("3R"));
    check("3R toggles off (multi-select)", !byCode("3R").classList.contains("active"));
    click(byCode("4R"));
    click(byCode("6R"));
    check("4R + 6R both selected",
      byCode("4R").classList.contains("active") && byCode("6R").classList.contains("active"));

    // Orientation: two bare icon buttons, landscape selectable
    const orientBtns = () => Array.from(d.querySelectorAll("#templateOrientationPicker .bare-orientation-btn"));
    check("orientation picker has 2 options", orientBtns().length === 2);
    check("vertical active by default", orientBtns()[0].classList.contains("active"));
    click(orientBtns()[1]);
    check("landscape selectable", orientBtns()[1].classList.contains("active"));

    // Design PDF chosen -> the PDF's own page renders as the preview
    const pdf = new File(["%PDF-1.4 fake"], "my-design.pdf", { type: "application/pdf" });
    const designInput = d.getElementById("templateDesignInput");
    setFiles(window, designInput, [pdf]);
    fireChange(window, designInput);
    const previewReady = await until(() => d.getElementById("templatePdfPreviewCanvas").width === 660);
    check("preview shows the PDF itself (canvas 660 wide)", previewReady);
    check("preview canvas height follows the PDF page (934)",
      d.getElementById("templatePdfPreviewCanvas").height === 934);
    check("preview wrap visible", !d.getElementById("templatePdfPreviewWrap").classList.contains("hidden"));
    check("pdf.js render called for the preview", window.__pdfRenderCalls.length >= 1);

    // Fonts: multiple files listed by name
    const fonts = [
      new File(["f1"], "GreatVibes-Regular.ttf", { type: "font/ttf" }),
      new File(["f2"], "Poppins-Bold.ttf", { type: "font/ttf" }),
      new File(["f3"], "HindSiliguri.otf", { type: "font/otf" }),
    ];
    const fontInput = d.getElementById("templateFontInput");
    setFiles(window, fontInput, fonts);
    fireChange(window, fontInput);
    const fontListed = await until(() => d.querySelectorAll("#templateFontList li").length === 3);
    check("3 chosen fonts listed", fontListed);
    check("font names shown",
      d.getElementById("templateFontList").textContent.includes("GreatVibes-Regular.ttf") &&
      d.getElementById("templateFontList").textContent.includes("Poppins-Bold.ttf") &&
      d.getElementById("templateFontList").textContent.includes("HindSiliguri.otf"));

    // Save -> record persists sizes + orientation + fonts
    click(d.getElementById("templateUploadSaveBtn"));
    const listed = await until(() => d.querySelectorAll("#templateUploadList li").length === 1);
    check("saved list shows the design", listed);
    const li = d.querySelector("#templateUploadList li");
    check("list shows file name", li && li.textContent.includes("my-design.pdf"));
    check("list shows chosen sizes", li && li.textContent.includes("4R") && li.textContent.includes("6R"));
    check("list shows orientation ল্যান্ডস্কেপ", li && li.textContent.includes("ল্যান্ডস্কেপ"));
    const thumbReady = await until(() => {
      const c = li && li.querySelector("canvas.template-upload-thumb");
      return c && c.width === 132;
    });
    check("list thumbnail rendered from the stored PDF (132 wide)", thumbReady);

    const db = await new Promise((resolve, reject) => {
      const req = factory.open("smritighor-design-uploads", 2);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    const records = await new Promise((resolve, reject) => {
      const req = db.transaction("templateUploads", "readonly").objectStore("templateUploads").getAll();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    const rec = records.find((r) => r.fileName === "my-design.pdf");
    check("record sizes persisted [4R, 6R]",
      rec && JSON.stringify(rec.sizes) === JSON.stringify(["4R", "6R"]));
    check("record orientation persisted", rec && rec.orientation === "landscape");
    check("record keeps all 3 fonts", rec && rec.fontFiles.length === 3);
    check("record keeps the PDF blob", rec && rec.designBlob && rec.designBlob.size === pdf.size);
    db.close();

    // Form reset after save: no size active, vertical back on
    check("form reset: no size selected after save",
      sizeBtns().every((b) => !b.classList.contains("active")));
    check("form reset: vertical active after save", orientBtns()[0].classList.contains("active"));

    // Wish flow shares the same form: A4 + default vertical
    click(d.getElementById("closeTemplateUploadBtn"));
    click(d.getElementById("menuAddWish"));
    check("wish title", d.getElementById("templateUploadTitle").textContent === "নতুন শুভেচ্ছা ডিজাইন");
    click(byCode("A4"));
    const ai = new File(["%PDF-1.7 fake ai"], "invite.ai", { type: "application/octet-stream" });
    setFiles(window, designInput, [ai]);
    fireChange(window, designInput);
    click(d.getElementById("templateUploadSaveBtn"));
    const listed2 = await until(() => d.querySelectorAll("#templateUploadList li").length === 2);
    check("wish design saved too", listed2);
    const db2 = await new Promise((resolve, reject) => {
      const req = factory.open("smritighor-design-uploads", 2);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    const records2 = await new Promise((resolve, reject) => {
      const req = db2.transaction("templateUploads", "readonly").objectStore("templateUploads").getAll();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    const wishRec = records2.find((r) => r.fileName === "invite.ai");
    check("wish record kind/sizes/orientation",
      wishRec && wishRec.kind === "wish" &&
      JSON.stringify(wishRec.sizes) === JSON.stringify(["A4"]) &&
      wishRec.orientation === "vertical");
    db2.close();

    // Regression spot-checks
    check("frame gallery mosaic still rendered",
      d.querySelector("#galleryMosaic").dataset.totalTemplates === "129" &&
      d.querySelectorAll("#galleryMosaic .gallery-mosaic-tile").length > 0);
    check("editor design-upload panel still present", !!d.getElementById("designUploadGroup"));
    dom.window.close();
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.error("TEST ERROR", e);
  process.exit(1);
});
