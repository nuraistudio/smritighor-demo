/* Smritighor — one-line admin text panel (owner, 2026-12-15
   22:44-23:32): Aa font, colour wheel, three alignment icons
   (বাম/মাঝ/ডান), boxed-Aa background, stroke amount + stroke
   colour, shadow amount — all on ONE line (sideways scroll,
   never wrapping). Classic/Deco/Bubble, লেখা বদল, arrows and
   A−/A+ removed on his word. Align/bg/stroke/shadow save with
   "ঠিক আছে", show in thumbs and mirror in the HD export.
   Also pins the catalog/mosaic counts; the infinite mosaic
   fills the viewport with more tile slots than designs, so
   tiles repeat by design.
   Run: node tests/facebook-panel.test.js */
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

console.log("== Static: one-line Facebook panel ==");
check("removed buttons gone (Classic/Deco/Bubble/লেখা বদল/arrows/A−A+)",
  !js.includes('data-style="classic"') && !js.includes('data-att="edit"') &&
  !js.includes('data-att="left"') && !js.includes('data-att="smaller"') &&
  !js.includes('data-att="bigger"'));
check("Aa font + colour wheel + boxed Aa + ডিলিট/রিসেট kept",
  js.includes('buttonClass: "att-aa"') && js.includes('data-att="bg"') &&
  js.includes('data-att="delete"') && js.includes('data-att="reset">রিসেট') &&
  css.includes("conic-gradient"));
check("three alignment icons (বাম/মাঝ/ডান)",
  js.includes('data-align="left"') && js.includes('data-align="center"') &&
  js.includes('data-align="right"') && js.includes('aria-label="বামে"') &&
  js.includes('aria-label="মাঝখানে"') && js.includes('aria-label="ডানে"'));
check("stroke + shadow sliders and stroke colour in panel",
  js.includes('data-att="stroke"') && js.includes('data-att="shadow"') &&
  js.includes('data-att="stroke-color"') && js.includes('aria-label="স্ট্রোকের রঙ"'));
check("one line, sideways scroll, no wrap",
  /\.admin-text-toolbar \{\n  flex-wrap: nowrap;\n  overflow-x: auto;/.test(css) &&
  css.includes(".admin-text-toolbar::-webkit-scrollbar { display: none; }"));
check("selected align icon = white pill",
  css.includes(".admin-text-toolbar .att-btn.is-on { background: #ffffff;"));
check("align/bg/stroke/shadow apply in DOM",
  js.includes("el.style.textAlign = st.align") &&
  js.includes('st.bg || st.style === "bubble"') &&
  js.includes("el.style.webkitTextStroke") && js.includes("st.strokeColor") &&
  js.includes("el.style.textShadow"));
check("align/bg/stroke/shadow mirror in HD export",
  js.includes("drawBoxedLine") && js.includes("ctx.shadowColor") &&
  js.includes("ctx.strokeText") && js.includes("st.strokeColor || ctx.fillStyle") &&
  js.includes("ctx.textAlign = st.align"));
check("catalog is A4-only gate", js.includes('TEMPLATES[i].sizeId !== "A4"'));
check("mosaic cycles templates into viewport slots (repeat by design)",
  js.includes("return use[((seq % n) + n) % n];") &&
  js.includes("galleryMosaic.root.dataset.totalTemplates = String(matches.length);"));

function makeDom(seedUser) {
  const dom = new JSDOM(html, {
    url: "https://smritighor.test/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
  });
  const { window } = dom;
  window.HTMLElement.prototype.scrollIntoView = function () {};
  if (seedUser) window.localStorage.setItem("smritighor-user", JSON.stringify(seedUser));
  const script = window.document.createElement("script");
  script.textContent = js;
  window.document.body.appendChild(script);
  return dom;
}
const click = (el) =>
  el.dispatchEvent(new el.ownerDocument.defaultView.MouseEvent("click", { bubbles: true, cancelable: true }));
function pointer(window, el, type, x, y) {
  el.dispatchEvent(new window.MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y }));
}
const OWNER = { name: "Nur Mohammod", email: "nurmohammod346@gmail.com" };
const TPL = "frame-a4-anniversary-hero-vertical";

(async () => {
  console.log("== Catalog / mosaic counts ==");
  {
    const dom = makeDom(null);
    const d = dom.window.document;
    await until(() => d.querySelector("#galleryMosaic"));
    await sleep(150);
    const mosaic = d.querySelector("#galleryMosaic");
    check("35 A4 frame designs in catalog (সব)",
      mosaic && mosaic.dataset.totalTemplates === "35");
    const ids = (mosaic.dataset.templateIds || "").split(",").filter(Boolean);
    check("35 unique design ids", new Set(ids).size === 35);
    const tiles = [...d.querySelectorAll(".gallery-mosaic-tile")];
    const tileIds = tiles.map((t) => t.dataset.templateId).filter(Boolean);
    console.log(`  (viewport tile slots: ${tiles.length}, filled: ${tileIds.length}, unique shown: ${new Set(tileIds).size})`);
    check("mosaic tile slots fill viewport (repeat when slots > designs)",
      tiles.length > 0);
  }

  console.log("== Admin: Facebook panel tools ==");
  {
    const dom = makeDom(OWNER);
    const d = dom.window.document;
    const w = dom.window;
    w.location.hash = `#editor/${TPL}`;
    w.dispatchEvent(new w.HashChangeEvent("hashchange"));
    await until(() => !d.querySelector("#editorView").classList.contains("hidden"));
    await sleep(80);
    const nameEl = d.querySelector("#previewStage .four-name");
    pointer(w, nameEl, "pointerdown", 100, 100);
    pointer(w, d, "pointerup", 100, 100);
    const bar = d.querySelector("#adminTextToolbar");
    check("panel shows in admin", Boolean(bar) && !bar.classList.contains("hidden"));
    check("removed buttons absent in panel",
      !bar.querySelector('[data-att="style"]') && !bar.querySelector('[data-att="edit"]') &&
      !bar.querySelector('[data-att="left"]') && !bar.querySelector('[data-att="smaller"]') &&
      !bar.querySelector('[data-att="bigger"]'));
    const alignBtns = [...bar.querySelectorAll('[data-att="align"]')];
    check("three alignment icons, মাঝখানে on by default",
      alignBtns.length === 3 &&
      alignBtns.map((b) => b.dataset.align).join(",") === "left,center,right" &&
      alignBtns[1].classList.contains("is-on") &&
      alignBtns[1].getAttribute("aria-pressed") === "true");
    const stOf = () =>
      JSON.parse(w.localStorage.getItem("smritighor_state_v2")).drafts[TPL].textStyles["four-name"];

    click(alignBtns[0]);
    check("বাম icon sets align left",
      stOf().align === "left" && nameEl.style.textAlign === "left" &&
      alignBtns[0].classList.contains("is-on") && !alignBtns[1].classList.contains("is-on"));
    click(alignBtns[2]);
    check("ডান icon sets align right", stOf().align === "right" &&
      alignBtns[2].classList.contains("is-on"));
    check("ঠিক আছে active after align edit",
      !d.querySelector("#editDesignBtn").disabled);

    const setRange = (fx, v) => {
      const inp = bar.querySelector(`[data-att="${fx}"]`);
      inp.value = String(v);
      inp.dispatchEvent(new w.Event("input", { bubbles: true }));
    };
    setRange("stroke", 50);
    check("stroke slider saves amount + applies",
      stOf().stroke === 50 && nameEl.style.webkitTextStroke.includes("0.04em") &&
      bar.querySelector('[data-att-val="stroke"]').textContent === "50");
    const scIn = bar.querySelector('[data-att="stroke-color"]');
    scIn.value = "#123456";
    scIn.dispatchEvent(new w.Event("input", { bubbles: true }));
    check("stroke colour saves + applies",
      stOf().strokeColor === "#123456" &&
      nameEl.style.webkitTextStroke.includes("rgb(18, 52, 86)"));
    setRange("shadow", 60);
    check("shadow slider saves amount + applies",
      stOf().shadow === 60 && nameEl.style.textShadow.includes("rgba(0, 0, 0, 0.27)") &&
      bar.querySelector('[data-att-val="shadow"]').textContent === "60");
    setRange("stroke", 0);
    check("stroke 0 = none", stOf().stroke === 0 && nameEl.style.webkitTextStroke === "");
    setRange("stroke", 50);
    setRange("shadow", 0);
    check("shadow 0 = none", stOf().shadow === 0 && nameEl.style.textShadow === "");
    setRange("shadow", 60);

    click(bar.querySelector('[data-att="bg"]'));
    check("boxed-Aa toggles text background on",
      stOf().bg === true && nameEl.style.backgroundColor !== "" &&
      bar.querySelector('[data-att="bg"]').classList.contains("is-on"));
    click(bar.querySelector('[data-att="bg"]'));
    check("boxed-Aa toggles off", stOf().bg === false && nameEl.style.backgroundColor === "");

    click(d.querySelector("#editDesignBtn"));
    const saved = JSON.parse(w.localStorage.getItem("smritighor_state_v2"));
    const snap = saved.drafts[TPL].adminSaved.textStyles["four-name"];
    check("ঠিক আছে snapshot keeps align/stroke/stroke colour/shadow",
      snap.align === "right" && snap.stroke === 50 &&
      snap.strokeColor === "#123456" && snap.shadow === 60 &&
      !saved.drafts[TPL].adminDirty);
  }

  console.log("== Public: no panel ==");
  {
    const dom = makeDom(null);
    const d = dom.window.document;
    const w = dom.window;
    w.location.hash = `#editor/${TPL}`;
    w.dispatchEvent(new w.HashChangeEvent("hashchange"));
    await until(() => !d.querySelector("#editorView").classList.contains("hidden"));
    await sleep(80);
    const bar = d.querySelector("#adminTextToolbar");
    check("panel absent/hidden in public",
      !bar || bar.classList.contains("hidden"));
  }

  console.log(`facebook-panel: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
