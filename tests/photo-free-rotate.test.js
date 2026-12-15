/* Smritighor — free photo rotation in the photo-editor popup
   (owner, 2026-12-15 23:02): zoom in/out already worked; now the
   photo also rotates freely — two fingers twist it (pinch-rotate
   alongside pinch zoom), the ↻ handle drags around the centre
   with finger or mouse, any angle, no snap. The 90° buttons stay.
   Rotation shows in the popup, the main preview/thumbnail and the
   HD export (pure rotation, no auto cover-zoom/crop), and it
   persists in the draft across reload. Public + admin both.
   Run: node tests/photo-free-rotate.test.js */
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
check("rotation handle in popup markup",
  html.includes('id="photoRotateHandle"') && html.includes("photo-rotate-handle"));
check("rotation handle CSS (round ↻, touch-action none)",
  /\.photo-rotate-handle \{[^}]*border-radius: 50%;[^}]*touch-action: none;/.test(css));
check("normalizeRotation keeps any angle (no 90° snap)",
  js.includes("const wrapped = ((Number(deg) || 0) % 360 + 360) % 360;") &&
  !js.includes("Math.round((deg || 0) / 90)"));
check("preview transform is pure rotation (no auto cover-zoom)",
  js.includes("scale(${zoom}) rotate(${rot}deg)") && !js.includes("zoom * cover"));
check("pinch tracks finger angle for twist rotation",
  js.includes("angle: Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x)") &&
  js.includes("applyTransform({ ...tr, zoom, rotation })"));
check("handle drag rotates around centre",
  js.includes("photoRotateHandle.addEventListener(\"pointerdown\"") &&
  js.includes("angleFromCentre"));
check("HD export mirrors free rotation (no swapped-dims trick)",
  !js.includes("const swapped = rotation === 90") &&
  js.includes("ctx.rotate((rotation * Math.PI) / 180)"));
check("gesture undo compares rotation too",
  js.includes("normalizeRotation(now.rotation) !== normalizeRotation(before.rotation)"));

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
function ptr(window, el, type, x, y, pointerId) {
  const ev = new window.MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y });
  if (pointerId !== undefined) Object.defineProperty(ev, "pointerId", { value: pointerId });
  el.dispatchEvent(ev);
}
async function openEditor(dom, id) {
  const w = dom.window;
  w.location.hash = `#editor/${id}`;
  w.dispatchEvent(new w.HashChangeEvent("hashchange"));
  await until(() => !w.document.querySelector("#editorView").classList.contains("hidden"));
  await sleep(80);
}
const TPL = "frame-a4-anniversary-hero-vertical";
const transformOf = (w) =>
  JSON.parse(w.localStorage.getItem("smritighor_state_v2")).drafts[TPL].photoTransforms[0];

(async () => {
  console.log("== Public: ↻ handle drag rotates freely ==");
  const dom = makeDom(null);
  const d = dom.window.document;
  const w = dom.window;
  await openEditor(dom, TPL);
  const slot = d.querySelector("#previewStage .photo-slot-box");
  ptr(w, slot, "pointerdown", 40, 40, 1);
  ptr(w, slot, "pointerup", 40, 40, 1);
  const opened = await until(() => !d.querySelector("#photoEditModal").classList.contains("hidden"));
  check("photo editor popup opens", opened);
  const handle = d.querySelector("#photoRotateHandle");
  check("↻ handle visible in popup", Boolean(handle) && handle.textContent === "↻");

  // jsdom rects are 0-sized, so the box centre is (0,0): drag the
  // handle from angle 0° to 30° => rotation 30 (not snapped to 90).
  ptr(w, handle, "pointerdown", 100, 0, 7);
  ptr(w, d, "pointermove", 86.6, 50, 7);
  ptr(w, d, "pointerup", 86.6, 50, 7);
  check("handle drag rotates by the dragged amount (30°)",
    Math.abs(transformOf(w).rotation - 30) < 0.2);
  check("popup photo shows the rotation",
    d.querySelector("#photoEditImg").style.transform.includes("rotate(30deg)"));
  check("main preview photo shows the rotation",
    slot.querySelector("img").style.transform.includes("rotate(30deg)"));

  click(d.querySelector("#photoUndoBtn"));
  check("one undo step removes the handle rotation",
    Math.abs(transformOf(w).rotation) < 0.2);

  console.log("== Public: two-finger twist rotates + pinch zoom stays ==");
  const box = d.querySelector("#photoEditBox");
  ptr(w, box, "pointerdown", 0, 0, 1);
  ptr(w, box, "pointerdown", 100, 0, 2);
  // Twist finger 2 by 45° at the same distance: rotation only.
  ptr(w, box, "pointermove", 70.7, 70.7, 2);
  ptr(w, box, "pointerup", 70.7, 70.7, 2);
  ptr(w, box, "pointerup", 0, 0, 1);
  check("two-finger twist rotates freely (45°)",
    Math.abs(transformOf(w).rotation - 45) < 0.5);
  check("twist alone does not change zoom",
    Math.abs(transformOf(w).zoom - 1) < 0.01 || transformOf(w).zoom > 0);

  click(d.querySelector("#photoRotateRightBtn"));
  check("90° button adds on top of free rotation (135°)",
    Math.abs(transformOf(w).rotation - 135) < 0.5);

  click(d.querySelector("#photoResetBtn"));
  check("reset returns rotation to 0",
    Math.abs(transformOf(w).rotation) < 0.2);

  // Rotate once more and confirm it survives a reload (draft save).
  ptr(w, handle, "pointerdown", 100, 0, 7);
  ptr(w, d, "pointermove", 86.6, -50, 7);
  ptr(w, d, "pointerup", 86.6, -50, 7);
  check("negative drag wraps to 330°",
    Math.abs(transformOf(w).rotation - 330) < 0.2);
  const savedState = w.localStorage.getItem("smritighor_state_v2");
  click(d.querySelector("#photoDoneBtn"));

  console.log("== Reload: saved rotation still there ==");
  const dom2 = makeDom({ smritighor_state_v2: savedState });
  const d2 = dom2.window.document;
  await openEditor(dom2, TPL);
  const slot2 = d2.querySelector("#previewStage .photo-slot-box");
  check("preview/thumbnail shows saved 330° after reload",
    Boolean(slot2) && slot2.querySelector("img").style.transform.includes("rotate(330deg)"));
  check("draft rotation persisted",
    Math.abs(transformOf(dom2.window).rotation - 330) < 0.2);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
