/* Smritighor — direct preview editing + admin text system
   (owner, 2026-12-15 night): no "এখানে এডিট করুন" button in
   public mode, tap photo/text directly on the preview; admin
   text tap = blue selection box + corner handles, drag moves,
   handle/toolbar scales, font + colour change, reset needs
   হ্যাঁ/না. Overrides live on draft.textStyles and apply to
   mosaic, preview, popups and the HD canvas export.
   Run: node tests/admin-edit.test.js */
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
  while (Date.now() - start < timeout) { if (fn()) return true; await sleep(50); }
  return fn();
}

console.log("== Static ==");
check("selection box + handles CSS", css.includes(".admin-text-selection") && css.includes(".admin-text-handle"));
check("toolbar CSS", css.includes(".admin-text-toolbar"));
check("preview texts receive taps", css.includes("#previewStage .preview-text-tap"));
check("public edit button hidden wiring", js.includes('editDesignBtn.classList.toggle("hidden", isView)') &&
  js.includes('editDesignBtn.classList.toggle("hidden", !isAdminMode())'));
check("direct preview wiring", js.includes("wirePreviewDirectEdit(sheet, tpl, draft)"));
check("export mirrors textStyles", js.includes("data.textStyles") && js.includes("origFillText"));
check("mosaic thumbs carry textStyles", js.includes("thumbDataFor(template)"));
check("reset asks হ্যাঁ/না", js.includes('data-att="reset-yes"') && js.includes("মুছবেন?"));

function makeDom(seedUser, seedState) {
  const dom = new JSDOM(html, {
    url: "https://smritighor.test/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
  });
  const { window } = dom;
  window.HTMLElement.prototype.scrollIntoView = function () {};
  if (seedUser) window.localStorage.setItem("smritighor-user", JSON.stringify(seedUser));
  if (seedState) window.localStorage.setItem("smritighor_state_v2", JSON.stringify(seedState));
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
async function openEditor(dom, id) {
  const w = dom.window;
  w.location.hash = `#editor/${id}`;
  w.dispatchEvent(new w.HashChangeEvent("hashchange"));
  await until(() => !w.document.querySelector("#editorView").classList.contains("hidden"));
  await sleep(80);
}
const OWNER = { name: "Nur Mohammod", email: "nurmohammod346@gmail.com" };
const TPL = "frame-a4-anniversary-hero-vertical";

(async () => {
  console.log("== Public: no edit button, direct text tap ==");
  {
    const dom = makeDom(null);
    const d = dom.window.document;
    await openEditor(dom, TPL);
    check("edit button hidden in public", d.querySelector("#editDesignBtn").classList.contains("hidden"));
    check("view button still there", !d.querySelector("#viewDesignBtn").classList.contains("hidden"));
    const nameEl = d.querySelector("#previewStage .four-name");
    check("name text tagged", Boolean(nameEl && nameEl.dataset.adminTextKey === "four-name"));
    click(nameEl);
    const opened = await until(() => !d.querySelector("#textEditModal").classList.contains("hidden"));
    check("public text tap opens text editor directly", opened);
    check("no admin selection in public", !d.querySelector(".admin-text-selection"));
  }

  console.log("== Admin: selection, drag, scale, font, colour, reset ==");
  {
    const dom = makeDom(OWNER);
    const d = dom.window.document;
    const w = dom.window;
    await openEditor(dom, TPL);
    check("admin mode", d.body.classList.contains("mode-arrange"));
    check("edit button visible in admin", !d.querySelector("#editDesignBtn").classList.contains("hidden"));
    check("ঠিক আছে button idle before edit", d.querySelector("#editDesignBtn").disabled && d.querySelector("#editDesignBtn").classList.contains("is-idle"));
    let nameEl = d.querySelector("#previewStage .four-name");
    pointer(w, nameEl, "pointerdown", 100, 100);
    check("selection box appears", Boolean(d.querySelector("#previewStage .admin-text-selection")));
    check("four corner + two side width handles", d.querySelectorAll(".admin-text-handle").length === 6);
    check("toolbar shows", Boolean(d.querySelector("#adminTextToolbar")) &&
      !d.querySelector("#adminTextToolbar").classList.contains("hidden"));
    // Drag right/down: sheet width falls back to 400 in jsdom.
    pointer(w, d, "pointermove", 140, 120);
    pointer(w, d, "pointerup", 140, 120);
    check("drag moves text (transform)", /translate\(10(\.0+)?cqw, 5(\.0+)?cqw\)/.test(nameEl.style.transform));
    let saved = JSON.parse(w.localStorage.getItem("smritighor_state_v2"));
    let st = saved.drafts[TPL].textStyles["four-name"];
    check("draft saves dx/dy", Math.abs(st.dx - 0.1) < 0.001 && Math.abs(st.dy - 0.05) < 0.001);
    check("ঠিক আছে active after edit", !d.querySelector("#editDesignBtn").disabled && d.querySelector("#editDesignBtn").classList.contains("is-active"));
    // Arrow buttons removed (owner, 2026-12-15 23:30); keyboard
    // arrows still nudge the selected text.
    check("arrow buttons gone from panel", !d.querySelector('[data-att="right"]'));
    nameEl.dispatchEvent(new w.KeyboardEvent("keydown",
      { key: "ArrowRight", bubbles: true, cancelable: true }));
    saved = JSON.parse(w.localStorage.getItem("smritighor_state_v2"));
    check("keyboard arrow nudges text", Math.abs(saved.drafts[TPL].textStyles["four-name"].dx - 0.105) < 0.001);
    const side = d.querySelector(".handle-e");
    pointer(w, side, "pointerdown", 200, 100);
    pointer(w, d, "pointermove", 240, 100);
    pointer(w, d, "pointerup", 240, 100);
    saved = JSON.parse(w.localStorage.getItem("smritighor_state_v2"));
    check("side handle sets box width", saved.drafts[TPL].textStyles["four-name"].width > 0);
    click(d.querySelector("#editDesignBtn"));
    saved = JSON.parse(w.localStorage.getItem("smritighor_state_v2"));
    check("ঠিক আছে saves design snapshot", Boolean(saved.drafts[TPL].adminSaved) && !saved.drafts[TPL].adminDirty);
    check("ঠিক আছে idle after save", d.querySelector("#editDesignBtn").disabled && d.querySelector("#editDesignBtn").classList.contains("is-idle"));
    nameEl = d.querySelector("#previewStage .four-name");
    pointer(w, nameEl, "pointerdown", 100, 100);
    pointer(w, d, "pointerup", 100, 100);
    // A−/A+ removed (owner, 2026-12-15 23:30); size is by the
    // corner handle (checked below).
    check("A−/A+ gone from panel",
      !d.querySelector('[data-att="bigger"]') && !d.querySelector('[data-att="smaller"]'));
    saved = JSON.parse(w.localStorage.getItem("smritighor_state_v2"));
    st = saved.drafts[TPL].textStyles["four-name"];
    // Font change.
    // Custom font dropdown (23:27): open Aa list, pick Pacifico
    // (its name written in Pacifico itself).
    click(d.querySelector('[data-att="font"]'));
    const fontItem = d.querySelector('.font-dd-item[data-font-name="Pacifico"]');
    check("font name in its own style in list",
      Boolean(fontItem) && fontItem.querySelector(".font-dd-name").style.fontFamily.includes("Pacifico"));
    click(fontItem);
    check("font applied", nameEl.style.fontFamily.includes("Pacifico"));
    saved = JSON.parse(w.localStorage.getItem("smritighor_state_v2"));
    check("font saved", saved.drafts[TPL].textStyles["four-name"].font === "Pacifico");
    // Colour change.
    const colorIn = d.querySelector('[data-att="color"]');
    colorIn.value = "#123456";
    colorIn.dispatchEvent(new w.Event("input", { bubbles: true }));
    check("colour applied", nameEl.style.color === "rgb(18, 52, 86)");
    // Handle drag scales (jsdom rects are 0 -> movement fallback).
    const handle = d.querySelector(".handle-se");
    pointer(w, handle, "pointerdown", 200, 200);
    pointer(w, d, "pointermove", 220, 220);
    pointer(w, d, "pointerup", 220, 220);
    saved = JSON.parse(w.localStorage.getItem("smritighor_state_v2"));
    check("handle drag scales", saved.drafts[TPL].textStyles["four-name"].scale > 1);
    // Reset needs confirmation: না keeps, হ্যাঁ removes.
    click(d.querySelector('[data-att="reset"]'));
    check("reset asks হ্যাঁ/না", !d.querySelector('[data-att="confirm"]').classList.contains("hidden"));
    click(d.querySelector('[data-att="reset-no"]'));
    saved = JSON.parse(w.localStorage.getItem("smritighor_state_v2"));
    check("না keeps the style", Boolean(saved.drafts[TPL].textStyles["four-name"]));
    click(d.querySelector('[data-att="reset"]'));
    click(d.querySelector('[data-att="reset-yes"]'));
    await sleep(80);
    saved = JSON.parse(w.localStorage.getItem("smritighor_state_v2"));
    check("হ্যাঁ removes the style", !saved.drafts[TPL].textStyles["four-name"]);
    const name2 = d.querySelector("#previewStage .four-name");
    check("text back to design look", !name2.style.transform);
  }

  console.log("== Admin style shows in mosaic thumb ==");
  {
    const dom = makeDom(OWNER, { activeFrameOccasion: "anniversary" });
    const d = dom.window.document;
    const w = dom.window;
    await openEditor(dom, TPL);
    const nameEl = d.querySelector("#previewStage .four-name");
    pointer(w, nameEl, "pointerdown", 100, 100);
    pointer(w, d, "pointermove", 140, 100);
    pointer(w, d, "pointerup", 140, 100);
    // Back to gallery: mosaic tile for this template carries it.
    w.location.hash = "#gallery-frame";
    w.dispatchEvent(new w.HashChangeEvent("hashchange"));
    await sleep(300);
    const thumbs = [...d.querySelectorAll(".gallery-mosaic-tile .four-name")];
    check("mosaic name carries admin move",
      thumbs.some((el) => /translate\(10(\.0+)?cqw/.test(el.style.transform)));
  }

  console.log("== Inline typing in the box + Enter line break ==");
  {
    const dom = makeDom(OWNER);
    const d = dom.window.document;
    const w = dom.window;
    await openEditor(dom, TPL);
    const nameEl = d.querySelector("#previewStage .four-name");
    pointer(w, nameEl, "pointerdown", 100, 100);
    pointer(w, d, "pointerup", 100, 100);
    check("first tap only selects", nameEl.contentEditable !== "true");
    // Second tap on the boxed text: type right there.
    pointer(w, nameEl, "pointerdown", 100, 100);
    pointer(w, d, "pointerup", 100, 100);
    check("second tap starts inline typing", nameEl.contentEditable === "true");
    check("inline editing class", nameEl.classList.contains("admin-inline-editing"));
    // Enter inserts a line break, does not finish editing.
    let inserted = null;
    d.execCommand = (cmd) => { inserted = cmd; return true; };
    nameEl.dispatchEvent(new w.KeyboardEvent("keydown",
      { key: "Enter", bubbles: true, cancelable: true }));
    check("Enter = line break", inserted === "insertLineBreak");
    check("still editing after Enter", nameEl.contentEditable === "true");
    nameEl.textContent = "Shakib\n& Farhana";
    nameEl.dispatchEvent(new w.Event("blur", { bubbles: true }));
    check("blur ends inline typing", nameEl.contentEditable !== "true");
    const saved = JSON.parse(w.localStorage.getItem("smritighor_state_v2"));
    check("multiline name saved to draft",
      saved.drafts[TPL].name === "Shakib\n& Farhana");
    check("line breaks render (has-line-breaks)",
      nameEl.classList.contains("has-line-breaks"));
    // লেখা বদল button removed (owner, 2026-12-15 23:30);
    // inline typing is by tapping the boxed text again.
    check("লেখা বদল button gone", !d.querySelector('[data-att="edit"]'));
    pointer(w, nameEl, "pointerdown", 100, 100);
    pointer(w, d, "pointerup", 100, 100);
    check("tap boxed text again = inline", nameEl.contentEditable === "true");
    check("no popup for inline edit",
      d.querySelector("#textEditModal").classList.contains("hidden"));
    nameEl.dispatchEvent(new w.KeyboardEvent("keydown",
      { key: "Escape", bubbles: true, cancelable: true }));
  }

  console.log("== Public popup: Enter line break in name ==");
  {
    const dom = makeDom(null);
    const d = dom.window.document;
    const w = dom.window;
    await openEditor(dom, TPL);
    click(d.querySelector("#previewStage .four-name"));
    await until(() => !d.querySelector("#textEditModal").classList.contains("hidden"));
    const area = d.querySelector("#textEditArea");
    check("name uses multiline textarea", !area.classList.contains("hidden"));
    area.value = "Nur\n& Naima";
    click(d.querySelector("#textEditDoneBtn"));
    await sleep(80);
    const saved = JSON.parse(w.localStorage.getItem("smritighor_state_v2"));
    check("public multiline name saved", saved.drafts[TPL].name === "Nur\n& Naima");
    const nameEl = d.querySelector("#previewStage .four-name");
    check("preview renders line break",
      nameEl.classList.contains("has-line-breaks") &&
      nameEl.textContent.includes("\n"));
  }

  check("canvas export splits line breaks", js.includes('String(text).split("\\n")'));
  check("wrap respects line breaks", js.includes("wrapCanvasParagraph"));

  console.log(`\nadmin-edit: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
