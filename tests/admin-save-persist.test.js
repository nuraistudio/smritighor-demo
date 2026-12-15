/* Smritighor — admin "ঠিক আছে" save must stick (owner,
   2026-12-15 22:53): edit → ঠিক আছে → back to gallery → re-enter
   shows exactly the saved design; same after a page reload; the
   gallery thumbnail shows the saved text/style too. The snapshot
   lives in its own localStorage key (smritighor_admin_saved_v1),
   applied on every editor entry.
   Run: node tests/admin-save-persist.test.js */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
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

console.log("== Static ==");
check("dedicated saved-store key", js.includes('ADMIN_SAVED_STORAGE_KEY = "smritighor_admin_saved_v1"'));
check("verified persist before going idle",
  js.includes("if (!persistAdminSaved(templateId, snapshot))"));
check("applied on every editor entry, not once per session",
  js.includes("applyAdminSavedSnapshot(tpl.id, draft)") &&
  !js.includes("applyAdminSavedOnce"));
check("thumb draws saved snapshot", js.includes("const sv = adminSavedFor(template.id, draft);"));
check("popup text edit marks ঠিক আছে dirty",
  js.includes("if (isAdminMode()) markAdminDirty(draft);"));

function makeDom(seed) {
  const dom = new JSDOM(html, {
    url: "https://smritighor.test/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
  });
  const { window } = dom;
  window.HTMLElement.prototype.scrollIntoView = function () {};
  Object.entries(seed || {}).forEach(([k, v]) => window.localStorage.setItem(k, v));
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
const SAVED_NAME = "Rahim & Karim";

(async () => {
  console.log("== Edit -> ঠিক আছে -> back -> re-enter ==");
  const dom = makeDom({ "smritighor-user": JSON.stringify(OWNER) });
  const d = dom.window.document;
  const w = dom.window;
  await openEditor(dom, TPL);

  // Select the name text, restyle it (stroke + shadow + align
  // left), then rename it through the inline editor.
  let nameEl = d.querySelector("#previewStage .four-name");
  pointer(w, nameEl, "pointerdown", 100, 100);
  pointer(w, d, "pointerup", 100, 100);
  const bar = d.querySelector("#adminTextToolbar");
  const setRange = (fx, v) => {
    const inp = bar.querySelector(`[data-att="${fx}"]`);
    inp.value = String(v);
    inp.dispatchEvent(new w.Event("input", { bubbles: true }));
  };
  setRange("stroke", 50);
  const scIn = bar.querySelector('[data-att="stroke-color"]');
  scIn.value = "#123456";
  scIn.dispatchEvent(new w.Event("input", { bubbles: true }));
  setRange("shadow", 60);
  click(bar.querySelector('[data-att="align"][data-align="left"]'));
  nameEl.dispatchEvent(new w.KeyboardEvent("keydown",
    { key: "ArrowRight", bubbles: true, cancelable: true }));
  pointer(w, nameEl, "pointerdown", 100, 100);
  pointer(w, d, "pointerup", 100, 100);
  nameEl = d.querySelector("#previewStage .four-name");
  nameEl.textContent = SAVED_NAME;
  nameEl.dispatchEvent(new w.Event("blur", { bubbles: true }));
  await sleep(30);
  check("ঠিক আছে active after edits", !d.querySelector("#editDesignBtn").disabled);

  click(d.querySelector("#editDesignBtn"));
  await sleep(30);
  const store = JSON.parse(w.localStorage.getItem("smritighor_admin_saved_v1") || "{}");
  const snap = store[TPL];
  check("snapshot in dedicated store", Boolean(snap));
  check("snapshot keeps text", snap && snap.name === SAVED_NAME);
  check("snapshot keeps stroke/colour/shadow/align/move",
    snap && snap.textStyles["four-name"].stroke === 50 &&
    snap.textStyles["four-name"].strokeColor === "#123456" &&
    snap.textStyles["four-name"].shadow === 60 &&
    snap.textStyles["four-name"].align === "left" &&
    snap.textStyles["four-name"].dx > 0);
  check("ঠিক আছে idle after save", d.querySelector("#editDesignBtn").disabled);
  nameEl = d.querySelector("#previewStage .four-name");
  check("saved look stays right after ঠিক আছে (no revert)",
    nameEl.textContent.trim() === SAVED_NAME && nameEl.style.textAlign === "left");

  // Unsaved change after the save, then back + re-enter: the
  // saved design wins, exactly as he asked.
  pointer(w, nameEl, "pointerdown", 100, 100);
  pointer(w, d, "pointerup", 100, 100);
  click(d.querySelector('#adminTextToolbar [data-att="bg"]'));
  check("unsaved boxed bg applied before back",
    d.querySelector("#previewStage .four-name").style.borderRadius !== "");
  click(d.querySelector("#backToGalleryBtn"));
  await sleep(120);
  await openEditor(dom, TPL);
  nameEl = d.querySelector("#previewStage .four-name");
  check("re-enter shows saved text", nameEl.textContent.trim() === SAVED_NAME);
  check("re-enter shows saved style, unsaved bg gone",
    nameEl.style.textAlign === "left" && nameEl.style.borderRadius === "" &&
    nameEl.style.textShadow.includes("rgba") &&
    nameEl.style.webkitTextStroke.includes("rgb(18, 52, 86)"));
  check("ঠিক আছে idle on re-enter", d.querySelector("#editDesignBtn").disabled);

  console.log("== Gallery thumbnail shows saved design ==");
  click(d.querySelector("#backToGalleryBtn"));
  await sleep(200);
  // Narrow to বিবাহবার্ষিকী so this design's tile is on screen.
  click(d.querySelector("#framePhotoTabs .category-select-btn"));
  click([...d.querySelectorAll("#framePhotoTabs .category-select-option")][3]);
  await sleep(250);
  const tiles = [...d.querySelectorAll(`.gallery-mosaic-tile[data-template-id="${TPL}"] .four-name`)];
  check("mosaic thumb carries saved name",
    tiles.length > 0 && tiles.every((el) => el.textContent.trim() === SAVED_NAME));

  console.log("== Reload: fresh page, same localStorage ==");
  const seed = {};
  for (let i = 0; i < w.localStorage.length; i++) {
    const k = w.localStorage.key(i);
    seed[k] = w.localStorage.getItem(k);
  }
  // Even if the big drafts state were lost (quota), the saved
  // design must survive on its own key.
  delete seed["smritighor_state_v2"];
  const dom2 = makeDom(seed);
  const d2 = dom2.window.document;
  await openEditor(dom2, TPL);
  const name2 = d2.querySelector("#previewStage .four-name");
  check("after reload editor shows saved text", name2.textContent.trim() === SAVED_NAME);
  check("after reload editor shows saved style",
    name2.style.textAlign === "left" && name2.style.textShadow.includes("rgba") &&
    name2.style.webkitTextStroke.includes("rgb(18, 52, 86)"));

  console.log("== Popup text edit activates ঠিক আছে ==");
  const dom3 = makeDom({ "smritighor-user": JSON.stringify(OWNER) });
  const d3 = dom3.window.document;
  const w3 = dom3.window;
  await openEditor(dom3, TPL);
  const dateEl = d3.querySelector("#previewStage .four-date");
  pointer(w3, dateEl, "pointerdown", 100, 100);
  pointer(w3, d3, "pointerup", 100, 100);
  pointer(w3, dateEl, "pointerdown", 100, 100);
  pointer(w3, d3, "pointerup", 100, 100);
  await until(() => !d3.querySelector("#textEditModal").classList.contains("hidden"));
  click(d3.querySelector("#textEditDoneBtn"));
  await sleep(30);
  check("date popup সম্পন্ন marks ঠিক আছে active",
    !d3.querySelector("#editDesignBtn").disabled);

  console.log(`admin-save-persist: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
