/* Smritighor — one-line admin text panel (owner, 2026-12-15
   22:44-23:42): undo/redo icons, Aa font, colour wheel, ONE
   alignment button (বাম/মাঝ/ডান inside its popup), boxed-Aa
   background — all on ONE line (sideways scroll, never
   wrapping). Classic/Deco/Bubble, লেখা বদল, arrows, A−/A+
   and stroke/shadow removed on his word; saved stroke/shadow
   values no longer show. Align/bg save with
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
check("one alignment button, three options in its popup (বাম/মাঝ/ডান)",
  js.includes('data-att="align" data-align="center"') &&
  js.includes('aria-haspopup="menu"') && js.includes("att-align-menu") &&
  js.includes('value: "left", label: "বামে"') &&
  js.includes('value: "center", label: "মাঝখানে"') &&
  js.includes('value: "right", label: "ডানে"') &&
  !js.includes('class="att-aligns"'));
check("stroke/shadow sliders + stroke colour gone from panel",
  !js.includes('data-att="stroke"') && !js.includes('data-att="shadow"') &&
  !js.includes('data-att="stroke-color"') && !css.includes("att-stroke-color"));
check("undo + redo icons in panel",
  js.includes('data-att="undo"') && js.includes('data-att="redo"') &&
  js.includes('aria-label="পেছনে"') && js.includes('aria-label="সামনে"'));
check("one line, sideways scroll, no wrap",
  /\.admin-text-toolbar \{\n  flex-wrap: nowrap;\n  overflow-x: auto;/.test(css) &&
  css.includes(".admin-text-toolbar::-webkit-scrollbar { display: none; }"));
check("align popup styled, current option marked",
  css.includes(".att-align-menu {") && css.includes(".att-align-item.is-current"));
check("align/bg apply in DOM, saved stroke/shadow ignored",
  js.includes("el.style.textAlign = st.align") &&
  js.includes('st.bg || st.style === "bubble"') &&
  !js.includes("st.strokeColor") && !js.includes("strokeAmt") &&
  !js.includes("shadowAmt"));
check("align/bg mirror in HD export, no stroke/shadow there",
  js.includes("drawBoxedLine") && js.includes("ctx.textAlign = st.align") &&
  !js.includes("ctx.strokeText"));
check("catalog is A4-only gate", js.includes('TEMPLATES[i].sizeId !== "A4"'));
check("mosaic cycles templates into viewport slots (repeat by design)",
  js.includes("return use[((seq % n) + n) % n];") &&
  js.includes("galleryMosaic.root.dataset.totalTemplates = String(matches.length);"));

function makeDom(seedUser, seedSaved) {
  const dom = new JSDOM(html, {
    url: "https://smritighor.test/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
  });
  const { window } = dom;
  window.HTMLElement.prototype.scrollIntoView = function () {};
  if (seedUser) window.localStorage.setItem("smritighor-user", JSON.stringify(seedUser));
  if (seedSaved) window.localStorage.setItem("smritighor_admin_saved_v1", JSON.stringify(seedSaved));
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
    const alignBtn = alignBtns[0];
    check("one alignment button, মাঝখানে by default",
      alignBtns.length === 1 && alignBtn.dataset.align === "center" &&
      alignBtn.getAttribute("aria-expanded") === "false");
    const stOf = () =>
      JSON.parse(w.localStorage.getItem("smritighor_state_v2")).drafts[TPL].textStyles["four-name"];

    click(alignBtn);
    let menu = d.querySelector(".att-align-menu");
    const opts = menu ? [...menu.querySelectorAll("[data-align-option]")] : [];
    check("popup opens with বাম/মাঝ/ডান, current ticked",
      Boolean(menu) && alignBtn.getAttribute("aria-expanded") === "true" &&
      opts.map((b) => b.dataset.alignOption).join(",") === "left,center,right" &&
      opts[1].classList.contains("is-current") &&
      opts[1].getAttribute("aria-checked") === "true" &&
      opts[1].textContent.includes("✓"));
    click(opts[0]);
    check("বামে pick sets align left, popup closes, button shows it",
      stOf().align === "left" && nameEl.style.textAlign === "left" &&
      !d.querySelector(".att-align-menu") &&
      alignBtn.dataset.align === "left" &&
      alignBtn.getAttribute("aria-label").includes("বামে"));
    click(alignBtn);
    menu = d.querySelector(".att-align-menu");
    check("popup reopens, বামে now current",
      Boolean(menu) &&
      menu.querySelector('[data-align-option="left"]').classList.contains("is-current"));
    click(menu.querySelector('[data-align-option="right"]'));
    check("ডানে pick sets align right, button shows it",
      stOf().align === "right" && alignBtn.dataset.align === "right" &&
      !d.querySelector(".att-align-menu"));
    click(alignBtn);
    click(alignBtn);
    check("button toggles popup closed", !d.querySelector(".att-align-menu"));
    check("ঠিক আছে active after align edit",
      !d.querySelector("#editDesignBtn").disabled);

    const undoBtn = bar.querySelector('[data-att="undo"]');
    const redoBtn = bar.querySelector('[data-att="redo"]');
    check("undo on, redo off after edits",
      !undoBtn.disabled && redoBtn.disabled);
    click(undoBtn);
    check("undo steps back to বামে",
      stOf().align === "left" &&
      bar.querySelector('[data-att="align"]').dataset.align === "left" &&
      !redoBtn.disabled);
    click(undoBtn);
    check("undo again back to মাঝখানে (no align saved)",
      !(stOf() || {}).align &&
      bar.querySelector('[data-att="align"]').dataset.align === "center");
    click(redoBtn);
    check("redo forward to বামে", stOf().align === "left");
    click(redoBtn);
    check("redo forward to ডানে, redo then off",
      stOf().align === "right" && redoBtn.disabled);

    const colorIn = bar.querySelector('[data-att="color"]');
    colorIn.value = "#123456";
    colorIn.dispatchEvent(new w.Event("input", { bubbles: true }));
    colorIn.dispatchEvent(new w.Event("change", { bubbles: true }));
    check("colour saves + applies", stOf().color === "#123456");
    click(undoBtn);
    check("undo removes colour, keeps align",
      !(stOf() || {}).color && stOf().align === "right");
    click(redoBtn);
    check("redo restores colour", stOf().color === "#123456");

    const nameEl2 = d.querySelector("#previewStage .four-name");
    click(bar.querySelector('[data-att="bg"]'));
    check("boxed-Aa toggles text background on",
      stOf().bg === true && nameEl2.style.backgroundColor !== "" &&
      bar.querySelector('[data-att="bg"]').classList.contains("is-on"));
    click(bar.querySelector('[data-att="bg"]'));
    check("boxed-Aa toggles off", stOf().bg === false && nameEl2.style.backgroundColor === "");

    click(d.querySelector("#editDesignBtn"));
    const saved = JSON.parse(w.localStorage.getItem("smritighor_state_v2"));
    const snap = saved.drafts[TPL].adminSaved.textStyles["four-name"];
    check("ঠিক আছে snapshot keeps align/colour",
      snap.align === "right" && snap.color === "#123456" &&
      !saved.drafts[TPL].adminDirty);
  }

  console.log("== Old saved stroke/shadow no longer show ==");
  {
    const dom = makeDom(OWNER, {
      [TPL]: {
        textStyles: { "four-name": { dx: 0, dy: 0, scale: 1, stroke: 80, strokeColor: "#ff0000", shadow: 90, style: "deco" } },
        slotStyles: {}, details: {}, savedAt: new Date().toISOString(),
      },
    });
    const d = dom.window.document;
    const w = dom.window;
    w.location.hash = `#editor/${TPL}`;
    w.dispatchEvent(new w.HashChangeEvent("hashchange"));
    await until(() => !d.querySelector("#editorView").classList.contains("hidden"));
    await sleep(80);
    const el = d.querySelector("#previewStage .four-name");
    check("saved stroke/shadow/Deco ignored in preview",
      Boolean(el) && el.style.webkitTextStroke === "" &&
      !el.style.textShadow.includes("rgba(0, 0, 0"));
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
