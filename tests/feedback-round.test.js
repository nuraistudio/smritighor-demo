/* Smritighor — feedback round (owner voice calls, 2026-12-03) checks.
   Run: NODE_PATH=/tmp/smriti-test/node_modules node tests/feedback-round.test.js
   Covers: (1) the two preview buttons "ছবি দেখুন" / "এখানে এডিট করুন"
   — apart on two sides, small, NOT bold, brand-blue text, eye icon
   colour unchanged; (2) back-to-templates as a plain text link (no
   button chrome); (3) the editor has NO step boxes at all (text/info
   form, বাংলা ফন্ট, প্রিন্ট সাইজ, ফ্রেম রঙ/থিম all removed, both
   modes) — editing is direct on the design; (4) smaller field fonts
   in the small Bangla font (text popup fields); (5) edit popup — the
   tap-to-edit header line opposite the ✕, no edit button inside, text
   tap opens its own popup and returns, zoom buttons work; (6) "ছবি
   দেখুন" pure view popup — design only, no text/instruction, fixed
   glossy ✕ outside the stage, wheel zoom + drag pan; (7) date wheel
   picker INSIDE the text popup — দিন/মাস/বছর wheels feed draft.date
   (BR Day calendar follows), the year grid jumps far back (1997) in
   one tap; (8) photo-edit double-tap upload + slot-ratio edit box. */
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
const cssBlock = (re) => {
  const m = css.match(re);
  return m ? m[0] : "";
};

console.log("== Static: two buttons + back link + field fonts ==");
{
  const li = cssBlock(/\.live-indicator \{[^}]*\}/);
  check("buttons not bold", /font-weight: 400;/.test(li));
  check("buttons text brand blue", /color: var\(--primary\);/.test(li));
  check("buttons small (0.8rem)", /font-size: 0\.8rem;/.test(li));
  check("eye icon keeps its colour", /\.eye-icon \{[^}]*color: var\(--text\);/.test(css));
  check("view button markup", html.includes('id="viewDesignBtn"') && html.includes("<span>ছবি দেখুন</span>"));
  check("edit button markup", html.includes('id="editDesignBtn"') && html.includes("<span>এখানে এডিট করুন</span>"));
  check("old single button gone", !html.includes('id="designViewToggle"') && !html.includes("ছবি দেখতে এখানে ক্লিক করুন"));
  check("header spreads the buttons apart", /\.preview-header \{[^}]*justify-content: space-between;/.test(css));
  const back = cssBlock(/\.btn-back \{[^}]*\}/);
  check("back link has no border", /border: none;/.test(back));
  check("back link has no filled background", /background: transparent;/.test(back));
  check("back link has no shadow", /box-shadow: none;/.test(back));
  check("back link keeps padding (tap target)", /padding: 7px 13px;/.test(back));
  check("field label smaller", /\.field label \{[^}]*font-size: 0\.8rem;/.test(css));
  const fi = cssBlock(/\.field input,\s*\.field textarea \{[^}]*\}/);
  check("field inputs smaller", /font-size: 0\.88rem;/.test(fi));
  check("field inputs use small Bangla font", /font-family: "Noto Sans Bengali"/.test(fi));
}

console.log("== Static: no editor steps; popups + wheels markup ==");
check("no step markup left in HTML",
  !html.includes('id="textControlHeading"') && !html.includes('id="inputName"') &&
  !html.includes('id="inputDate"') && !html.includes('id="inputMessage"') &&
  !html.includes('id="fontControlGroup"') && !html.includes('id="printSizeControlGroup"') &&
  !html.includes('id="themeSwatches"') && !html.includes('id="previewSizeTag"') &&
  !html.includes('id="presetMessageChips"') && !html.includes('id="detailFieldsContainer"'));
check("no step wiring left in JS",
  !js.includes("inputName") && !js.includes("themeSwatches") && !js.includes("presetMessageChips"));
check("edit popup header line in HTML", html.includes('<h3 id="designViewTitle">যেকোনো ছবিতে বা লেখায় ট্যাপ করলে সেই ছবি ও লেখা এডিট বা বদলানো যাবে</h3>'));
check("zoom controls in edit popup", html.includes('id="designViewZoomIn"') && html.includes('id="designViewZoomOut"') && html.includes('id="designViewZoomReset"'));
check("text edit popup in HTML", html.includes('id="textEditModal"') && html.includes('id="textEditInput"') && html.includes('id="textEditDoneBtn"'));
check("popup text layers receive taps", /\.design-view-stage \.pdfa4-name,\s*\.design-view-stage \.brday-name,\s*\.design-view-stage \.brday-message \{\s*pointer-events: auto;/.test(css));
check("missing-field chips container in edit popup", html.includes('id="designViewMissing"'));
check("black palette kept in JS (designs untouched)", /black: \{ bg: "#101010"/.test(js));
check("wheels markup in HTML", html.includes('id="wheelDay"') && html.includes('id="wheelMonth"') && html.includes('id="wheelYear"') && html.includes('id="yearJumpBtn"') && html.includes('id="yearGrid"'));
check("wheels live inside the text popup",
  html.indexOf('id="textEditModal"') < html.indexOf('id="wheelDay"') &&
  html.indexOf('id="wheelDay"') < html.indexOf('id="textEditDoneBtn"'));
check("wheel geometry in CSS", /\.wheel-item \{[^}]*height: 34px;/.test(css) && /\.wheel \{[^}]*padding: 68px 0;/.test(css));
check("wheel JS constants", js.includes("const DATE_WHEEL_ITEM_H = 34;") && js.includes("const DATE_WHEEL_YEAR_MIN = 1950;") && js.includes("const DATE_WHEEL_YEAR_MAX = 2030;"));
check("wheel + text-popup functions wired", js.includes("function initDateWheelPicker(") && js.includes("function syncDateWheelPicker(") && js.includes("function composeWheelDate(") && js.includes("function openTextEditPopup("));
check("photo-edit box takes the slot ratio", js.includes("photoEditBox.style.aspectRatio") && js.includes("measureSlotBox(slotIndex)"));

console.log("== Static: pure view popup ==");
check("pure view markup", html.includes('id="pureViewModal"') && html.includes('id="pureViewStage"') && html.includes('id="closePureViewBtn"'));
check("pure view JS wired", js.includes("function openPureView(") && js.includes("function renderPureViewClone(") && js.includes("function setPureViewZoom("));
check("pure view ✕ fixed on the modal (absolute, outside stage)", /\.pure-view-close \{[^}]*position: absolute;/.test(css));
check("pure view light shade backdrop", /\.pure-view-backdrop \{[^}]*background: rgba\(226, 232, 240/.test(css));
check("pure view stage gesture-isolated", /\.pure-view-stage \{[^}]*touch-action: none;/.test(css));

console.log("== Static: editor heading, preview surround, square frame ==");
check("editor title smaller", /\.editor-title \{[^}]*font-size: 1\.12rem;/.test(css));
{
  const ps = cssBlock(/\.preview-stage \{[^}]*\}/);
  check("preview surround is white", /background: #ffffff;/.test(ps));
  check("preview surround padding equal", /padding: 18px;/.test(ps));
}
check("preview + popup sheets square-cornered",
  /\.preview-stage \.artwork-sheet,\s*\.design-view-stage \.artwork-sheet \{\s*border-radius: 0;/.test(css));
check("double-tap upload wired in photo editor",
  js.includes('photoEditBox.addEventListener("dblclick"') && js.includes("triggerPhotoUpload"));

function makeDom(seedUser) {
  const dom = new JSDOM(html, {
    url: "https://smritighor.test/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
  });
  const { window } = dom;
  window.HTMLElement.prototype.scrollIntoView = function () {};
  if (seedUser) {
    window.localStorage.setItem("smritighor-user", JSON.stringify(seedUser));
  }
  const script = window.document.createElement("script");
  script.textContent = js;
  window.document.body.appendChild(script);
  return dom;
}
const click = (el) =>
  el.dispatchEvent(new el.ownerDocument.defaultView.MouseEvent("click", { bubbles: true }));
function tap(window, el) {
  const opts = { bubbles: true, clientX: 40, clientY: 40 };
  el.dispatchEvent(new window.MouseEvent("pointerdown", opts));
  el.dispatchEvent(new window.MouseEvent("pointerup", opts));
}
function ptr(window, el, type, x, y) {
  el.dispatchEvent(new window.MouseEvent(type, { bubbles: true, clientX: x, clientY: y }));
}
const editorSheetOutside = (d, cls) =>
  [...d.querySelectorAll(`.artwork-sheet.${cls}`)].find((s) => !s.closest("#frameGalleryGrid"));
async function openCard(dom, sizeCode, id) {
  const d = dom.window.document;
  const btn = [...d.querySelectorAll("#frameSizePicker .tab-btn")].find((b) => b.textContent === sizeCode);
  if (btn) click(btn);
  await until(() => d.querySelector(`#frameGalleryGrid .template-card[data-template-id="${id}"]`));
  const card = d.querySelector(`#frameGalleryGrid .template-card[data-template-id="${id}"]`);
  if (card) click(card);
}
const ITEM_H = 34;
function setWheel(w, idx) {
  w.scrollTop = idx * ITEM_H;
  w.dispatchEvent(new w.ownerDocument.defaultView.Event("scroll", { bubbles: true }));
}
const persistedDraft = (dom, id) => {
  const st = JSON.parse(dom.window.localStorage.getItem("smritighor_state_v2") || "{}");
  return st.drafts && st.drafts[id];
};
// A date inside the edit popup is reachable through its own element,
// its details cell, or the missing-field chip — whichever this design
// renders.
function findDateEntry(d) {
  return (
    d.querySelector('#designViewMissing .dv-missing-chip[data-field="date"]') ||
    d.querySelector('#designViewStage [data-detail-key="date"] .details-icon-value') ||
    d.querySelector('#designViewStage [data-detail-key="date"]') ||
    d.querySelector('#designViewStage .artwork-date')
  );
}
async function openDatePopup(dom) {
  const d = dom.window.document;
  const entry = findDateEntry(d);
  if (!entry) return false;
  click(entry);
  return until(() => !d.querySelector("#textEditModal").classList.contains("hidden"));
}

(async () => {
  console.log("== DOM public mode: no steps; wheels live in the text popup ==");
  {
    const dom = makeDom(null);
    const d = dom.window.document;
    await openCard(dom, "A4", "frame-a4-pdf-fullpage");
    await until(() => editorSheetOutside(d, "is-pdf-fullpage"));
    check("no form fields in the editor (public)",
      !d.querySelector("#inputName") && !d.querySelector("#inputDate") && !d.querySelector("#inputMessage"));
    check("no font/print/theme steps (public)",
      !d.querySelector("#fontControlGroup") && !d.querySelector("#printSizeControlGroup") && !d.querySelector("#themeSwatches"));
    check("no size tag next to the buttons", !d.querySelector("#previewSizeTag"));

    // Open the EDIT popup and reach the date through the design.
    click(d.querySelector("#editDesignBtn"));
    await until(() => !d.querySelector("#designViewModal").classList.contains("hidden"));
    const dateOk = await openDatePopup(dom);
    check("date entry exists in the edit popup", dateOk);
    if (dateOk) {
      check("wheels visible for a date", !d.querySelector("#textEditWheels").classList.contains("hidden"));
      check("typed input hidden for a date", d.querySelector("#textEditInput").classList.contains("hidden"));
      const wheelDay = d.querySelector("#wheelDay");
      const wheelMonth = d.querySelector("#wheelMonth");
      const wheelYear = d.querySelector("#wheelYear");
      check("wheels built (31/12/81 items)",
        wheelDay.children.length === 31 && wheelMonth.children.length === 12 && wheelYear.children.length === 81);
      setWheel(wheelDay, 14 - 1);
      setWheel(wheelMonth, 1); // ফেব্রুয়ারি
      setWheel(wheelYear, 2027 - 1950);
      const readout = await until(() => d.querySelector("#textEditDatePreview").textContent === "১৪ ফেব্রুয়ারি ২০২৭", 3000);
      check("wheels compose the date readout", readout);
      click(d.querySelector("#textEditDoneBtn"));
      const saved = await until(() =>
        d.querySelector("#textEditModal").classList.contains("hidden") &&
        !d.querySelector("#designViewModal").classList.contains("hidden") &&
        persistedDraft(dom, "frame-a4-pdf-fullpage") &&
        persistedDraft(dom, "frame-a4-pdf-fullpage").date === "১৪ ফেব্রুয়ারি ২০২৭", 3000);
      check("সম্পন্ন saves the wheel date and returns to the edit popup", saved);

      // Year grid: one tap jumps far back.
      const again = await openDatePopup(dom);
      check("date popup reopens", again);
      if (again) {
        click(d.querySelector("#yearJumpBtn"));
        check("year grid opens", !d.querySelector("#yearGrid").classList.contains("hidden"));
        check("year grid covers 1950–2030", d.querySelectorAll("#yearGridList .year-grid-btn").length === 81);
        click(d.querySelector('.year-grid-btn[data-year="1997"]'));
        check("year grid closes on pick", d.querySelector("#yearGrid").classList.contains("hidden"));
        const jumped = await until(() => d.querySelector("#textEditDatePreview").textContent === "১৪ ফেব্রুয়ারি ১৯৯৭", 3000);
        check("year grid pick composes 1997", jumped);
        click(d.querySelector("#textEditDoneBtn"));
        const saved2 = await until(() =>
          persistedDraft(dom, "frame-a4-pdf-fullpage") &&
          persistedDraft(dom, "frame-a4-pdf-fullpage").date === "১৪ ফেব্রুয়ারি ১৯৯৭", 3000);
        check("1997 saved into draft.date", saved2);
      }
    }
    click(d.querySelector("#closeDesignViewBtn"));
  }

  console.log("== DOM public mode: edit popup zoom + text editing ==");
  {
    const dom = makeDom(null);
    const d = dom.window.document;
    await openCard(dom, "A4", "frame-a4-pdf-fullpage");
    await until(() => editorSheetOutside(d, "is-pdf-fullpage"));
    click(d.querySelector("#editDesignBtn"));
    await until(() => !d.querySelector("#designViewModal").classList.contains("hidden"));
    check("edit popup header is the instruction line",
      d.querySelector("#designViewTitle").textContent === "যেকোনো ছবিতে বা লেখায় ট্যাপ করলে সেই ছবি ও লেখা এডিট বা বদলানো যাবে");
    check("pure view stays closed", d.querySelector("#pureViewModal").classList.contains("hidden"));
    const wrap1 = d.querySelector("#designViewStage .design-view-scale");
    const w1 = parseInt(wrap1.style.width, 10);
    click(d.querySelector("#designViewZoomIn"));
    const wrap2 = d.querySelector("#designViewStage .design-view-scale");
    check("zoom-in grows the design", parseInt(wrap2.style.width, 10) > w1);
    check("zoom label shows ১২৫%", d.querySelector("#designViewZoomLabel").textContent === "১২৫%");
    click(d.querySelector("#designViewZoomReset"));
    check("zoom reset back to ১০০%", d.querySelector("#designViewZoomLabel").textContent === "১০০%");

    const nameEl = d.querySelector("#designViewStage .pdfa4-name");
    check("popup clone has the name text", Boolean(nameEl));
    if (nameEl) {
      // Seed a known name first so the prefill check is deterministic.
      click(nameEl);
      await until(() => !d.querySelector("#textEditModal").classList.contains("hidden"));
      check("wheels hidden for a name", d.querySelector("#textEditWheels").classList.contains("hidden"));
      d.querySelector("#textEditInput").value = "আগের নাম";
      click(d.querySelector("#textEditDoneBtn"));
      await until(() => d.querySelector("#textEditModal").classList.contains("hidden"));
      const nameEl2 = d.querySelector("#designViewStage .pdfa4-name");
      click(nameEl2);
      const tOpen = await until(() => !d.querySelector("#textEditModal").classList.contains("hidden"));
      check("text tap opens its own popup", tOpen);
      check("text popup prefilled with current name", d.querySelector("#textEditInput").value === "আগের নাম");
      d.querySelector("#textEditInput").value = "টেস্ট নাম";
      click(d.querySelector("#textEditDoneBtn"));
      const tDone = await until(() =>
        d.querySelector("#textEditModal").classList.contains("hidden") &&
        !d.querySelector("#designViewModal").classList.contains("hidden"));
      check("saving returns to the edit popup", tDone);
      check("draft name updated", persistedDraft(dom, "frame-a4-pdf-fullpage").name === "টেস্ট নাম");
      check("popup clone shows the new name",
        d.querySelector("#designViewStage .pdfa4-name").textContent.includes("টেস্ট নাম"));
    }
    click(d.querySelector("#closeDesignViewBtn"));
  }

  console.log("== DOM public mode: pure view popup ==");
  {
    const dom = makeDom(null);
    const d = dom.window.document;
    const w = dom.window;
    await openCard(dom, "A4", "frame-a4-pdf-fullpage");
    await until(() => editorSheetOutside(d, "is-pdf-fullpage"));
    const viewBtn = d.querySelector("#viewDesignBtn");
    const editBtn = d.querySelector("#editDesignBtn");
    check("two separate buttons, view first / edit second",
      viewBtn && editBtn && viewBtn !== editBtn &&
      viewBtn.compareDocumentPosition(editBtn) & w.Node.DOCUMENT_POSITION_FOLLOWING);
    click(viewBtn);
    const pvOpen = await until(() => !d.querySelector("#pureViewModal").classList.contains("hidden"));
    check("ছবি দেখুন opens the pure view", pvOpen);
    check("edit popup stays closed", d.querySelector("#designViewModal").classList.contains("hidden"));
    check("pure view shows the design", Boolean(d.querySelector("#pureViewStage .pure-view-scale")));
    check("pure view has NO instruction text",
      !d.querySelector("#pureViewModal").textContent.includes("যেকোনো ছবিতে") &&
      !d.querySelector("#pureViewModal h3"));
    const closeBtn = d.querySelector("#closePureViewBtn");
    check("✕ is a direct child of the modal (fixed, not in the stage)",
      closeBtn.parentElement === d.querySelector("#pureViewModal") &&
      !d.querySelector("#pureViewStage").contains(closeBtn));
    check("body scroll locked behind pure view", d.body.style.position === "fixed");
    // Wheel zoom grows the design generously.
    const stage = d.querySelector("#pureViewStage");
    const wrapA = d.querySelector("#pureViewStage .pure-view-scale");
    const wA = parseInt(wrapA.style.width, 10);
    const wheelEv = new w.Event("wheel", { bubbles: true, cancelable: true });
    wheelEv.deltaY = -240;
    stage.dispatchEvent(wheelEv);
    const wrapB = d.querySelector("#pureViewStage .pure-view-scale");
    check("wheel zoom grows the design", parseInt(wrapB.style.width, 10) > wA);
    // Drag pans through the stage's own scrolling.
    ptr(w, stage, "pointerdown", 200, 100);
    ptr(w, stage, "pointermove", 150, 100);
    check("drag pans the zoomed design", stage.scrollLeft === 50);
    ptr(w, stage, "pointerup", 150, 100);
    click(closeBtn);
    check("✕ closes the pure view", d.querySelector("#pureViewModal").classList.contains("hidden"));
    check("body scroll unlocked after close", d.body.style.position === "");
  }

  console.log("== DOM public mode: BR Day calendar follows the popup wheels ==");
  {
    const dom = makeDom(null);
    const d = dom.window.document;
    await openCard(dom, "A4", "frame-a4-brday-calendar");
    await until(() => editorSheetOutside(d, "is-brday-calendar"));
    click(d.querySelector("#editDesignBtn"));
    await until(() => !d.querySelector("#designViewModal").classList.contains("hidden"));
    const dateOk = await openDatePopup(dom);
    check("BR Day date entry exists in the edit popup", dateOk);
    if (dateOk) {
      setWheel(d.querySelector("#wheelDay"), 23 - 1);
      setWheel(d.querySelector("#wheelMonth"), 9); // অক্টোবর
      setWheel(d.querySelector("#wheelYear"), 1997 - 1950);
      const readout = await until(() => d.querySelector("#textEditDatePreview").textContent === "২৩ অক্টোবর ১৯৯৭", 3000);
      check("wheels compose ২৩ অক্টোবর ১৯৯৭", readout);
      click(d.querySelector("#textEditDoneBtn"));
      await until(() => d.querySelector("#textEditModal").classList.contains("hidden"));
    }
    click(d.querySelector("#closeDesignViewBtn"));
    const calOk = await until(() => {
      const t = editorSheetOutside(d, "is-brday-calendar");
      const marked = t && t.querySelector(".brday-cal-day.is-marked");
      // The owner's artwork design prints the day in Latin numerals.
      return marked && marked.textContent.includes("23") && marked.querySelector(".brday-cal-heart");
    }, 3000);
    check("calendar birth day follows the wheels (২৩, heart-marked)", Boolean(calOk));
  }

  console.log("== DOM public mode: photo editor double-tap opens upload ==");
  {
    const dom = makeDom(null);
    const d = dom.window.document;
    const w = dom.window;
    await openCard(dom, "A4", "frame-a4-pdf-fullpage");
    const sheet = await until(() => editorSheetOutside(d, "is-pdf-fullpage")) ? editorSheetOutside(d, "is-pdf-fullpage") : null;
    check("editor sheet renders", Boolean(sheet));
    if (sheet) {
      tap(w, sheet.querySelectorAll(".photo-slot-box")[0]);
      const opened = await until(() => !d.querySelector("#photoEditModal").classList.contains("hidden"));
      check("photo editor opens", opened);
      let uploadClicks = 0;
      d.querySelector("#photoEditFileInput").addEventListener("click", () => { uploadClicks += 1; });
      const box = d.querySelector("#photoEditBox");
      tap(w, box);
      await sleep(80);
      check("single tap does not open upload", uploadClicks === 0);
      tap(w, box);
      const up = await until(() => uploadClicks >= 1, 2000);
      check("double-tap opens change/upload", up);
      click(d.querySelector("#photoDoneBtn"));
    }
  }

  console.log("== DOM public mode: photo-edit box follows the slot ratio ==");
  {
    const dom = makeDom(null);
    const d = dom.window.document;
    const w = dom.window;
    await openCard(dom, "A4", "frame-a4-pdf-fullpage");
    const sheet = await until(() => editorSheetOutside(d, "is-pdf-fullpage")) ? editorSheetOutside(d, "is-pdf-fullpage") : null;
    check("editor sheet renders (ratio)", Boolean(sheet));
    if (sheet) {
      // jsdom has no layout: stub the live slots' measured sizes —
      // hero = full-page portrait, window slot = the design's 82x96.
      const stubSize = (el, sw, sh) => {
        Object.defineProperty(el, "clientWidth", { configurable: true, get: () => sw });
        Object.defineProperty(el, "clientHeight", { configurable: true, get: () => sh });
      };
      const ratioOf = () =>
        (d.querySelector("#photoEditBox").style.aspectRatio || "").replace(/\s/g, "");
      let boxes = sheet.querySelectorAll(".photo-slot-box");
      stubSize(boxes[1], 82, 96);
      tap(w, boxes[1]);
      const opened1 = await until(() => !d.querySelector("#photoEditModal").classList.contains("hidden"));
      check("window slot editor opens", opened1);
      check("edit box ratio = window slot ratio (82/96)", ratioOf() === "82/96");
      click(d.querySelector("#photoDoneBtn"));
      await until(() => d.querySelector("#photoEditModal").classList.contains("hidden"));
      boxes = editorSheetOutside(d, "is-pdf-fullpage").querySelectorAll(".photo-slot-box");
      stubSize(boxes[0], 100, 141);
      tap(w, boxes[0]);
      const opened0 = await until(() => !d.querySelector("#photoEditModal").classList.contains("hidden"));
      check("hero slot editor opens", opened0);
      check("edit box ratio = hero slot ratio (100/141)", ratioOf() === "100/141");
      click(d.querySelector("#photoDoneBtn"));
    }
  }

  console.log("== DOM admin mode: steps gone there too; admin tools stay ==");
  {
    const dom = makeDom({ name: "Nur", email: "nurmohammod346@gmail.com" });
    const d = dom.window.document;
    await openCard(dom, "A4", "frame-a4-pdf-fullpage");
    await until(() => editorSheetOutside(d, "is-pdf-fullpage"));
    check("no step boxes in সাজানো mode either",
      !d.querySelector("#fontControlGroup") && !d.querySelector("#printSizeControlGroup") &&
      !d.querySelector("#themeSwatches") && !d.querySelector("#inputName"));
    check("design upload group visible (admin)", !d.querySelector("#designUploadGroup").classList.contains("hidden"));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.error("ERROR", e);
  process.exit(1);
});
