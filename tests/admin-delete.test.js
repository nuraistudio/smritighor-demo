/* Smritighor — admin delete element (owner, 2026-12-15 23:12):
   any selectable element (text, placeholder) can be deleted,
   হ্যাঁ/না confirmation first (standing rule), delete saves with
   "ঠিক আছে" and survives back + reload, thumbs/public/HD export
   hide it, রিসেট brings it back, public has no delete.
   Run: node tests/admin-delete.test.js */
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
check("delete button in text toolbar", js.includes('data-att="delete">ডিলিট'));
check("delete/reset in slot tools", js.includes("ast-delete") && js.includes("ast-reset"));
check("ghost CSS admin-only restore path", css.includes(".admin-deleted-ghost"));
check("export skips deleted text", js.includes("if (st.deleted) return;"));
check("export skips deleted slot", js.includes("if (slotSt && slotSt.deleted) return;"));

function makeDom(seed) {
  const dom = new JSDOM(html, { url: "https://smritighor.test/", runScripts: "dangerously", pretendToBeVisual: true });
  dom.window.HTMLElement.prototype.scrollIntoView = function () {};
  Object.entries(seed || {}).forEach(([k, v]) => dom.window.localStorage.setItem(k, v));
  const script = dom.window.document.createElement("script");
  script.textContent = js;
  dom.window.document.body.appendChild(script);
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
  const dom = makeDom({ "smritighor-user": JSON.stringify(OWNER) });
  const d = dom.window.document;
  const w = dom.window;
  await openEditor(dom, TPL);
  const draft = () => (JSON.parse(w.localStorage.getItem("smritighor_state_v2") || "{}").drafts || {})[TPL] || {};

  // --- delete a text, with confirmation ---
  let nameEl = d.querySelector("#previewStage .four-name");
  pointer(w, nameEl, "pointerdown", 200, 200);
  pointer(w, d, "pointerup", 200, 200);
  const bar = d.querySelector("#adminTextToolbar");
  check("toolbar shows ডিলিট", Boolean(bar && bar.querySelector('[data-att="delete"]')));
  click(bar.querySelector('[data-att="delete"]'));
  const conf = bar.querySelector('[data-att="confirm"]');
  check("হ্যাঁ/না confirmation before delete", !conf.classList.contains("hidden"));
  click(bar.querySelector('[data-att="reset-no"]'));
  check("না cancels delete", !(draft().textStyles || {})["four-name"]?.deleted);
  click(bar.querySelector('[data-att="delete"]'));
  click(bar.querySelector('[data-att="reset-yes"]'));
  await sleep(50);
  check("text deleted in draft", draft().textStyles["four-name"].deleted === true);
  nameEl = d.querySelector("#previewStage .four-name");
  check("deleted text ghost only in admin preview",
    nameEl.classList.contains("admin-deleted-ghost"));

  // --- delete the placeholder, with confirmation ---
  let slot = d.querySelector("#previewStage .photo-slot-box");
  pointer(w, slot, "pointerdown", 200, 200);
  pointer(w, d, "pointerup", 200, 200);
  let tools = d.querySelector(".admin-slot-tools");
  check("slot tools show ডিলিট/রিসেট", Boolean(tools));
  click(tools.querySelector(".ast-delete"));
  check("slot হ্যাঁ/না confirmation",
    !tools.querySelector(".ast-confirm").classList.contains("hidden"));
  click(tools.querySelector(".ast-yes"));
  await sleep(50);
  check("slot deleted in draft", draft().slotStyles[0].deleted === true);
  slot = d.querySelector("#previewStage .photo-slot-box");
  check("deleted slot ghost only in admin preview",
    slot.classList.contains("admin-deleted-ghost"));
  check("ঠিক আছে active after deletes", !d.querySelector("#editDesignBtn").disabled);

  click(d.querySelector("#editDesignBtn"));
  await sleep(30);
  const store = JSON.parse(w.localStorage.getItem("smritighor_admin_saved_v1") || "{}");
  check("deletes in ঠিক আছে snapshot",
    store[TPL].textStyles["four-name"].deleted === true &&
    store[TPL].slotStyles[0].deleted === true);

  // back -> re-enter keeps deletes (ghost in admin)
  click(d.querySelector("#backToGalleryBtn"));
  await sleep(150);
  await openEditor(dom, TPL);
  check("back/re-enter keeps deleted text+slot",
    d.querySelector("#previewStage .four-name").classList.contains("admin-deleted-ghost") &&
    d.querySelector("#previewStage .photo-slot-box").classList.contains("admin-deleted-ghost"));

  // public (seeded with saved store): hidden, no delete UI
  const seed = {};
  for (let i = 0; i < w.localStorage.length; i++) {
    const k = w.localStorage.key(i);
    seed[k] = w.localStorage.getItem(k);
  }
  delete seed["smritighor-user"];
  delete seed["smritighor_state_v2"];
  const dom2 = makeDom(seed);
  await openEditor(dom2, TPL);
  const d2 = dom2.window.document;
  check("public: deleted text hidden",
    d2.querySelector("#previewStage .four-name").style.display === "none");
  check("public: deleted slot hidden",
    d2.querySelector("#previewStage .photo-slot-box").style.display === "none");
  check("public: no delete tools",
    !d2.querySelector(".admin-slot-tools") &&
    !(d2.querySelector("#adminTextToolbar") &&
      !d2.querySelector("#adminTextToolbar").classList.contains("hidden")));

  // --- রিসেট brings them back (admin ghost selectable) ---
  nameEl = d.querySelector("#previewStage .four-name");
  pointer(w, nameEl, "pointerdown", 200, 200);
  pointer(w, d, "pointerup", 200, 200);
  const bar2 = d.querySelector("#adminTextToolbar");
  click(bar2.querySelector('[data-att="reset"]'));
  click(bar2.querySelector('[data-att="reset-yes"]'));
  await sleep(50);
  check("রিসেট restores deleted text",
    !d.querySelector("#previewStage .four-name").classList.contains("admin-deleted-ghost") &&
    !(draft().textStyles || {})["four-name"]);
  slot = d.querySelector("#previewStage .photo-slot-box");
  pointer(w, slot, "pointerdown", 200, 200);
  pointer(w, d, "pointerup", 200, 200);
  tools = d.querySelector(".admin-slot-tools");
  click(tools.querySelector(".ast-reset"));
  click(tools.querySelector(".ast-yes"));
  await sleep(50);
  check("রিসেট restores deleted slot",
    !d.querySelector("#previewStage .photo-slot-box").classList.contains("admin-deleted-ghost") &&
    !(draft().slotStyles || {})[0]);

  console.log(`admin-delete: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
