/* Smritighor — admin photo-placeholder select / resize / rotate
   + no inner shadow (owner, 2026-12-15 22:55): tap a placeholder
   in admin → blue box, corner handles resize to any size,
   rotation arrows at the corners rotate by any amount, drag
   moves; size/rotation/position save with "ঠিক আছে" and survive
   back + reload; HD export mirrors slotStyles; public mode has
   no handles; no inner shadow inside placeholders anywhere.
   Run: node tests/admin-slot.test.js */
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

console.log("== Static ==");
check("no inner shadow CSS in placeholder",
  !css.includes("inset 0 0.45cqw") && !css.includes(".art-slot:not(.brday-hero)"));
check("no inner shadow in HD export", !js.includes("drawWindowInnerShadow"));
check("slot selection box + handles + rotation arrows CSS",
  css.includes(".admin-slot-selection") && css.includes(".admin-slot-handle") &&
  css.includes(".admin-slot-rotate"));
check("rotation arrows created at corners",
  js.includes("admin-slot-rotate rotate-") && js.includes('r.textContent = "↻"'));
check("slotStyles saved with ঠিক আছে",
  js.includes("slotStyles: cloneJson(draft.slotStyles || {})") &&
  js.includes("draft.slotStyles = cloneJson(sv.slotStyles || {})"));
check("HD export mirrors slotStyles",
  js.includes("exportSlotStyleFor(transform)") && js.includes("activeExportSlot = {"));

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

(async () => {
  console.log("== Admin: select / resize / rotate / move placeholder ==");
  const dom = makeDom({ "smritighor-user": JSON.stringify(OWNER) });
  const d = dom.window.document;
  const w = dom.window;
  await openEditor(dom, TPL);
  const slot = d.querySelector("#previewStage .photo-slot-box");
  check("placeholder tagged with slot index", Boolean(slot) && slot.dataset.adminSlotIndex === "0");

  pointer(w, slot, "pointerdown", 200, 200);
  pointer(w, d, "pointerup", 200, 200);
  const selBox = d.querySelector(".admin-slot-selection");
  check("tap selects placeholder (blue box)", Boolean(selBox));
  check("four corner resize handles",
    selBox && selBox.querySelectorAll(".admin-slot-handle").length === 4);
  check("four corner rotation arrows",
    selBox && selBox.querySelectorAll(".admin-slot-rotate").length === 4 &&
    [...selBox.querySelectorAll(".admin-slot-rotate")].every((a) => a.textContent === "↻"));

  const slotStyle = () =>
    JSON.parse(w.localStorage.getItem("smritighor_state_v2")).drafts[TPL].slotStyles[0];

  // Resize: drag the SE handle away from the centre.
  // jsdom rects are 0-sized, so centre = (0,0): start (100,100),
  // move to (150,150) => scale 1.5.
  const se = selBox.querySelector(".admin-slot-handle.handle-se");
  pointer(w, se, "pointerdown", 100, 100);
  pointer(w, d, "pointermove", 150, 150);
  pointer(w, d, "pointerup", 150, 150);
  check("corner handle resizes placeholder", Math.abs(slotStyle().scale - 1.5) < 0.01);
  check("resized transform on placeholder",
    slot.style.transform.includes("scale(1.5)"));

  // Rotate: drag the SE rotation arrow around the centre by 90°.
  const arrow = d.querySelector(".admin-slot-rotate.rotate-se");
  pointer(w, arrow, "pointerdown", 100, 0);
  pointer(w, d, "pointermove", 0, 100);
  pointer(w, d, "pointerup", 0, 100);
  check("rotation arrow rotates by the dragged amount",
    Math.abs(slotStyle().rotate - 90) < 0.2);
  check("rotated transform on placeholder",
    slot.style.transform.includes("rotate(90deg)"));

  // Move: drag the placeholder itself.
  pointer(w, slot, "pointerdown", 200, 200);
  pointer(w, d, "pointermove", 240, 220);
  pointer(w, d, "pointerup", 240, 220);
  check("drag moves placeholder", slotStyle().dx > 0 && slotStyle().dy > 0);
  check("ঠিক আছে active after slot edits", !d.querySelector("#editDesignBtn").disabled);

  click(d.querySelector("#editDesignBtn"));
  await sleep(30);
  const store = JSON.parse(w.localStorage.getItem("smritighor_admin_saved_v1") || "{}");
  const snap = store[TPL] && store[TPL].slotStyles && store[TPL].slotStyles[0];
  check("slot size/rotation/position in ঠিক আছে snapshot",
    Boolean(snap) && Math.abs(snap.scale - 1.5) < 0.01 &&
    Math.abs(snap.rotate - 90) < 0.2 && snap.dx > 0 && snap.dy > 0);

  console.log("== Back -> re-enter + reload keep saved slot ==");
  click(d.querySelector("#backToGalleryBtn"));
  await sleep(150);
  await openEditor(dom, TPL);
  let slot2 = d.querySelector("#previewStage .photo-slot-box");
  check("re-enter shows saved size/rotation",
    slot2.style.transform.includes("scale(1.5)") &&
    slot2.style.transform.includes("rotate(90deg)"));

  const seed = {};
  for (let i = 0; i < w.localStorage.length; i++) {
    const k = w.localStorage.key(i);
    seed[k] = w.localStorage.getItem(k);
  }
  delete seed["smritighor_state_v2"];
  const dom2 = makeDom(seed);
  await openEditor(dom2, TPL);
  slot2 = dom2.window.document.querySelector("#previewStage .photo-slot-box");
  check("after reload saved size/rotation still there",
    slot2.style.transform.includes("scale(1.5)") &&
    slot2.style.transform.includes("rotate(90deg)"));

  console.log("== Public: no handles, tap still opens photo editor ==");
  const dom3 = makeDom(null);
  const d3 = dom3.window.document;
  const w3 = dom3.window;
  await openEditor(dom3, TPL);
  const slot3 = d3.querySelector("#previewStage .photo-slot-box");
  pointer(w3, slot3, "pointerdown", 200, 200);
  pointer(w3, d3, "pointerup", 200, 200);
  await sleep(50);
  check("no slot selection box in public", !d3.querySelector(".admin-slot-selection"));
  check("no rotation arrows in public", !d3.querySelector(".admin-slot-rotate"));

  console.log(`admin-slot: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
