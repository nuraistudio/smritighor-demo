/* Smritighor — Facebook-style one-line admin text panel
   (owner, 2026-12-15 22:44-22:47): Classic / Deco / Bubble style
   chips, Aa font, colour wheel, alignment, boxed-Aa text
   background — all tools on ONE line (sideways scroll on a
   phone, never wrapping), keeping লেখা বদল / arrows / A− A+ /
   রিসেট. Style/align/bg save with "ঠিক আছে" and mirror in the
   HD export. Also pins the catalog/mosaic counts: 34 A4 frame
   designs; the infinite mosaic fills the viewport with more
   tile slots than designs, so tiles repeat by design.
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
check("style chips Classic/Deco/Bubble",
  js.includes('data-style="classic">Classic') &&
  js.includes('data-style="deco">Deco') &&
  js.includes('data-style="bubble">Bubble'));
check("Aa font + colour wheel + align + boxed Aa",
  js.includes('buttonClass: "att-aa"') && js.includes('data-att="align"') &&
  js.includes('data-att="bg"') && css.includes("conic-gradient"));
check("existing tools kept",
  js.includes('data-att="edit">লেখা বদল') && js.includes('data-att="left"') &&
  js.includes('data-att="smaller"') && js.includes('data-att="reset">রিসেট'));
check("one line, sideways scroll, no wrap",
  /\.admin-text-toolbar \{\n  flex-wrap: nowrap;\n  overflow-x: auto;/.test(css) &&
  css.includes(".admin-text-toolbar::-webkit-scrollbar { display: none; }"));
check("chip active = white pill", css.includes(".att-chip.is-on { background: #ffffff;"));
check("style/align/bg apply in DOM",
  js.includes('st.style === "deco"') && js.includes("el.style.textAlign = st.align") &&
  js.includes('st.bg || st.style === "bubble"'));
check("style/align/bg mirror in HD export",
  js.includes("drawBoxedLine") && js.includes("ctx.shadowColor") &&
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
    check("34 A4 frame designs in catalog (সব)",
      mosaic && mosaic.dataset.totalTemplates === "34");
    const ids = (mosaic.dataset.templateIds || "").split(",").filter(Boolean);
    check("34 unique design ids", new Set(ids).size === 34);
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
    check("three style chips, Classic on by default",
      bar.querySelectorAll('[data-att="style"]').length === 3 &&
      bar.querySelector('[data-style="classic"]').classList.contains("is-on"));
    const stOf = () =>
      JSON.parse(w.localStorage.getItem("smritighor_state_v2")).drafts[TPL].textStyles["four-name"];

    click(bar.querySelector('[data-style="deco"]'));
    check("Deco chip saves style + shadow on text",
      stOf().style === "deco" && nameEl.style.textShadow.includes("rgba") &&
      bar.querySelector('[data-style="deco"]').classList.contains("is-on"));
    check("ঠিক আছে active after style edit",
      !d.querySelector("#editDesignBtn").disabled);

    click(bar.querySelector('[data-style="bubble"]'));
    check("Bubble chip = rounded background box, white text",
      stOf().style === "bubble" && nameEl.style.borderRadius !== "" &&
      nameEl.style.backgroundColor !== "");

    click(bar.querySelector('[data-att="align"]'));
    check("alignment cycles center -> left",
      stOf().align === "left" && nameEl.style.textAlign === "left" &&
      bar.querySelector('[data-att="align"]').dataset.align === "left");
    click(bar.querySelector('[data-att="align"]'));
    check("alignment cycles left -> right", stOf().align === "right");

    click(bar.querySelector('[data-style="classic"]'));
    check("Classic clears bubble box",
      stOf().style === "classic" && nameEl.style.backgroundColor === "");
    click(bar.querySelector('[data-att="bg"]'));
    check("boxed-Aa toggles text background on",
      stOf().bg === true && nameEl.style.backgroundColor !== "" &&
      bar.querySelector('[data-att="bg"]').classList.contains("is-on"));
    click(bar.querySelector('[data-att="bg"]'));
    check("boxed-Aa toggles off", stOf().bg === false && nameEl.style.backgroundColor === "");

    click(d.querySelector("#editDesignBtn"));
    const saved = JSON.parse(w.localStorage.getItem("smritighor_state_v2"));
    const snap = saved.drafts[TPL].adminSaved.textStyles["four-name"];
    check("ঠিক আছে snapshot keeps style/align",
      snap.style === "classic" && snap.align === "right" && !saved.drafts[TPL].adminDirty);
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
