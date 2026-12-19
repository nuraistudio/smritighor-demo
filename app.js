(() => {
  "use strict";

  // ===== Owner config (review fix, 2026-12-03) =====
  // Payment / order contact — the owner's real number; the SAME number is
  // used for bKash and WhatsApp. Change here only — every screen, the
  // checkout box, the footer values in index.html and the WhatsApp order
  // message all read from these constants.
  const BKASH_NUMBER = "01739172291";
  const WHATSAPP_NUMBER = "01739172291";
  const WHATSAPP_WA_NUMBER = "8801739172291"; // wa.me format: country code + number

  // ===== Prices — ONE place (review fix, 2026-12-03) =====
  // Initial prices set by the owner: ছবির ফ্রেম ৳২০ per template at EVERY
  // size; শুভেচ্ছা (slideshow) ৳৫০ per template (wishes have no print
  // size, only direction). To change prices later, edit ONLY this table —
  // cards, selection totals, the checkout box and the download modal all
  // read from here.
  const PRICE_TABLE = {
    "3R": 20,
    "4R": 20,
    "5R": 20,
    "6R": 20,
    "8R": 20,
    "10R": 20,
    A4: 20,
    wish: 50,
  };
  const UNIT_PRICE = PRICE_TABLE.wish; // legacy fallback only; prefer the helpers below
  const PRINT_DPI = 300;

  function priceForSize(sizeId) {
    return Object.prototype.hasOwnProperty.call(PRICE_TABLE, sizeId)
      ? PRICE_TABLE[sizeId]
      : PRICE_TABLE.wish;
  }
  function priceForTemplate(tpl) {
    if (!tpl) return PRICE_TABLE.wish;
    if (tpl.category === "wish") return PRICE_TABLE.wish;
    return priceForSize(tpl.sizeId);
  }
  function formatPrice(amount) {
    return `৳${toBanglaNumber(amount)}`;
  }
  function totalPriceForIds(ids) {
    return (ids || []).reduce((sum, id) => sum + priceForTemplate(getTemplateById(id)), 0);
  }

  const USER_STORAGE_KEY = "smritighor-user";
  const VIEW_MODE_STORAGE_KEY = "smritighor-view-mode"; // owner দেখা/সাজানো choice (review fix)
  const OWNER_EMAIL = "nurmohammod346@gmail.com";
  const GOOGLE_CLIENT_ID = "535218206264-900q4pui6fvjhd98tg6se2ahqhuuml8d.apps.googleusercontent.com";
  const STATE_STORAGE_KEY = "smritighor_state_v2";
  const ADMIN_SAVED_STORAGE_KEY = "smritighor_admin_saved_v1";
  const GUEST_WISHES_STORAGE_KEY = "smritighor_guest_wishes_v1";

  const PRINT_SIZES = [
    { id: "3R", code: "3R", label: "3R (৩.৫×৫ ইঞ্চি)", dimLabel: "৩.৫×৫ ইঞ্চি", widthIn: 3.5, heightIn: 5 },
    { id: "4R", code: "4R", label: "4R (৪×৬ ইঞ্চি)", dimLabel: "৪×৬ ইঞ্চি", widthIn: 4, heightIn: 6 },
    { id: "5R", code: "5R", label: "5R (৫×৭ ইঞ্চি)", dimLabel: "৫×৭ ইঞ্চি", widthIn: 5, heightIn: 7 },
    { id: "6R", code: "6R", label: "6R (৬×৮ ইঞ্চি)", dimLabel: "৬×৮ ইঞ্চি", widthIn: 6, heightIn: 8 },
    { id: "8R", code: "8R", label: "8R (৮×১০ ইঞ্চি)", dimLabel: "৮×১০ ইঞ্চি", widthIn: 8, heightIn: 10 },
    { id: "10R", code: "10R", label: "10R (১০×১২ ইঞ্চি)", dimLabel: "১০×১২ ইঞ্চি", widthIn: 10, heightIn: 12 },
    { id: "A4", code: "A4", label: "A4 (৮.২৭×১১.৬৯ ইঞ্চি)", dimLabel: "৮.২৭×১১.৬৯ ইঞ্চি", widthIn: 8.2677, heightIn: 11.6929 },
  ];

  const FONT_CHOICES = {
    hind: { id: "hind", cssClass: "font-hind", canvasFamily: '"Hind Siliguri", "Noto Sans Bengali", sans-serif' },
    "noto-sans": { id: "noto-sans", cssClass: "font-noto-sans", canvasFamily: '"Noto Sans Bengali", "Hind Siliguri", sans-serif' },
    "noto-serif": { id: "noto-serif", cssClass: "font-noto-serif", canvasFamily: '"Noto Serif Bengali", "Hind Siliguri", serif' },
  };

  // Small Bangla text (captions, dates, small labels/notes, small values)
  // is set in Noto Sans Bengali site-wide; headings and larger text keep
  // Hind Siliguri. Used by the canvas exporter for its small elements —
  // the DOM side is handled by matching rules in styles.css and by the
  // Bengali fallback order inside the role stacks above (Latin small text
  // still renders in Poppins/Quicksand first).
  const SMALL_FONT_STACK = '"Noto Sans Bengali", "Hind Siliguri", sans-serif';

  const THEME_PALETTES = {
    classic: { bg: "#ffffff", border: "#cbd5e1", accent: "#2563eb", text: "#0f172a", sub: "#475569" },
    warm: { bg: "#fffaf2", border: "#e2cbb0", accent: "#b45309", text: "#292524", sub: "#57534e" },
    pastel: { bg: "#f5f8ff", border: "#c7d2fe", accent: "#4f46e5", text: "#1e1b4b", sub: "#475569" },
    mint: { bg: "#f0fdf4", border: "#bbf7d0", accent: "#059669", text: "#064e3b", sub: "#334155" },
    rose: { bg: "#fff1f2", border: "#fecdd3", accent: "#be123c", text: "#4c0519", sub: "#57534e" },
    gold: { bg: "#fefce8", border: "#eab308", accent: "#a16207", text: "#422006", sub: "#57534e" },
    navy: { bg: "#0f172a", border: "#334155", accent: "#f59e0b", text: "#f8fafc", sub: "#cbd5e1" },
    black: { bg: "#101010", border: "#000000", accent: "#f59e0b", text: "#fafafa", sub: "#a3a3a3" },
    "baby-blue": { bg: "#eef6ff", border: "#bfdbfe", accent: "#3b82f6", text: "#1e3a5f", sub: "#52677d" },
    "baby-pink": { bg: "#fff5f8", border: "#fbcfe8", accent: "#db2777", text: "#571233", sub: "#6d5462" },
  };

  // Font roles for the new design families. All fonts are Google Fonts
  // (SIL Open Font License 1.1 — free for commercial use), chosen to match
  // the reference frames' lettering: flowing calligraphy for the big names,
  // soft rounded caps for headlines ("OUR LIL PRINCE"), clean light text
  // for info/icon rows, and a playful script for the birthday frame.
  // Templates declare per-role defaults (fontRoles); in admin (সাজানো)
  // mode the owner can replace a role font per template — the choice is
  // saved (localStorage) as that template's default look and is used by
  // both the on-screen artwork and the HD export. Bangla glyphs keep
  // falling back to the Bengali fonts inside each stack.
  const FONT_ROLE_STACKS = {
    "Great Vibes": '"Great Vibes", "Noto Serif Bengali", "Hind Siliguri", cursive',
    Italianno: '"Italianno", "Noto Serif Bengali", "Hind Siliguri", cursive',
    Allura: '"Allura", "Noto Serif Bengali", "Hind Siliguri", cursive',
    "Dancing Script": '"Dancing Script", "Noto Serif Bengali", "Hind Siliguri", cursive',
    Pacifico: '"Pacifico", "Noto Serif Bengali", "Hind Siliguri", cursive',
    Fredoka: '"Fredoka", "Quicksand", "Hind Siliguri", sans-serif',
    "Baloo 2": '"Baloo 2", "Quicksand", "Hind Siliguri", sans-serif',
    Poppins: '"Poppins", "Quicksand", "Noto Sans Bengali", "Hind Siliguri", sans-serif',
    Quicksand: '"Quicksand", "Noto Sans Bengali", "Hind Siliguri", sans-serif',
    "Playfair Display": '"Playfair Display", "Noto Serif Bengali", "Hind Siliguri", serif',
    "Hind Siliguri": '"Hind Siliguri", "Noto Sans Bengali", sans-serif',
  };
  const FONT_ROLE_CHOICES = {
    script: ["Great Vibes", "Italianno", "Allura", "Dancing Script", "Pacifico"],
    display: ["Fredoka", "Baloo 2", "Quicksand", "Poppins"],
    info: ["Poppins", "Quicksand", "Playfair Display", "Hind Siliguri"],
  };
  const DEFAULT_FONT_ROLES = { script: "Great Vibes", display: "Fredoka", info: "Poppins" };
  const FONT_OVERRIDES_STORAGE_KEY = "smritighor_font_overrides";

  function loadFontOverrides() {
    try {
      const raw = localStorage.getItem(FONT_OVERRIDES_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
      return {};
    }
  }
  const fontOverrides = loadFontOverrides();

  function saveFontOverrides() {
    try {
      localStorage.setItem(FONT_OVERRIDES_STORAGE_KEY, JSON.stringify(fontOverrides));
    } catch (e) {
      // Overrides simply will not persist in this browser.
    }
  }

  // Admin "ঠিক আছে" saved designs (owner, 2026-12-15 22:53:
  // "ঠিক আছে দিলে যেন ওই টেমপ্লেটটা ওইভাবেই থাকে, ব্যাক দিলেও
  // ফিরে এসে ঠিক ওইটাই দেখতে পারি"). The snapshot lives in its
  // OWN small localStorage key — never only inside the big drafts
  // state, whose save can silently fail on quota (uploaded photos)
  // and take the saved design down with it. It is applied on EVERY
  // editor entry (back → re-enter, reload), and gallery thumbs
  // draw it too, so the saved look is what he always comes back to.
  function loadAdminSavedStore() {
    try {
      const raw = localStorage.getItem(ADMIN_SAVED_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
      return {};
    }
  }
  const adminSavedStore = loadAdminSavedStore();

  function cloneJson(value) {
    return JSON.parse(JSON.stringify(value));
  }

  // Saved snapshot for a template: the dedicated store wins, the
  // legacy draft.adminSaved (pre-22:53 saves) is the fallback.
  function adminSavedFor(templateId, draft) {
    if (templateId && adminSavedStore[templateId]) return adminSavedStore[templateId];
    if (draft && draft.adminSaved) return draft.adminSaved;
    return null;
  }

  function persistAdminSaved(templateId, snapshot) {
    adminSavedStore[templateId] = snapshot;
    try {
      localStorage.setItem(ADMIN_SAVED_STORAGE_KEY, JSON.stringify(adminSavedStore));
      // Read back: only a verified write counts as saved.
      const raw = localStorage.getItem(ADMIN_SAVED_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return Boolean(parsed && parsed[templateId] &&
        parsed[templateId].savedAt === snapshot.savedAt);
    } catch (e) {
      return false;
    }
  }

  const ADMIN_SAVED_TEXT_FIELDS = [
    "name", "date", "message", "headline", "venue", "mapUrl", "eventDateTime",
  ];

  // Put the saved design back onto a draft exactly as it was when
  // "ঠিক আছে" was pressed: text, details, every textStyle (move /
  // size / font / colour / align / style / background / box width)
  // and font-role choices. Unsaved edits made since are replaced —
  // that is the save gate he asked for.
  function applyAdminSavedSnapshot(templateId, draft) {
    const sv = adminSavedFor(templateId, draft);
    if (!sv || !draft) return false;
    draft.textStyles = cloneJson(sv.textStyles || {});
    draft.slotStyles = cloneJson(sv.slotStyles || {});
    ADMIN_SAVED_TEXT_FIELDS.forEach((k) => {
      if (sv[k] !== undefined) draft[k] = sv[k];
    });
    if (sv.details) draft.details = cloneJson(sv.details);
    if (sv.fontRoles && typeof sv.fontRoles === "object") {
      fontOverrides[templateId] = { ...sv.fontRoles };
      saveFontOverrides();
    }
    draft.adminSaved = cloneJson(sv);
    draft.adminDirty = false;
    return true;
  }

  // Resolved font family name for one role of one template:
  // admin override → template-declared default → global default.
  function resolveFontRoleName(template, role) {
    const override = template ? fontOverrides[template.id] : null;
    if (override && override[role] && FONT_ROLE_STACKS[override[role]]) return override[role];
    const declared = template && template.fontRoles ? template.fontRoles[role] : null;
    if (declared && FONT_ROLE_STACKS[declared]) return declared;
    return DEFAULT_FONT_ROLES[role];
  }

  function fontRoleStack(template, role) {
    return FONT_ROLE_STACKS[resolveFontRoleName(template, role)] || FONT_ROLE_STACKS["Hind Siliguri"];
  }

  // Custom font dropdown (owner, 2026-12-15 23:27): every font
  // name in the list is written IN ITS OWN font style, so he can
  // see the style before picking. A native <select> cannot do
  // this on his iPhone (option styling is ignored there), so the
  // list is our own menu: each row's name uses that font's stack,
  // the chosen one carries a ✓. The menu is position:fixed on
  // <body> so the one-line admin panel's sideways scroll never
  // clips it. Used by the admin Aa panel and the font-role rows.
  let openFontMenu = null;
  function closeFontMenu() {
    if (openFontMenu) { openFontMenu.remove(); openFontMenu = null; }
  }
  document.addEventListener("pointerdown", (e) => {
    if (openFontMenu && !openFontMenu.contains(e.target) &&
        !(e.target.closest && e.target.closest(".font-dd-btn"))) closeFontMenu();
  }, true);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeFontMenu();
  });
  function preloadFontNames(names) {
    if (!document.fonts || !document.fonts.load) return;
    names.forEach((name) => {
      try { document.fonts.load(`20px "${name}"`, name); } catch (err) { /* fallback stack shows */ }
    });
  }
  // opts: { buttonClass, ariaLabel, buttonHtml(value), options(),
  //         value(), onPick(name) } → { el, refresh() }
  function createFontDropdown(opts) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `font-dd-btn ${opts.buttonClass || ""}`.trim();
    btn.setAttribute("aria-label", opts.ariaLabel || "ফন্ট");
    btn.setAttribute("aria-haspopup", "listbox");
    if (opts.dataAtt) btn.dataset.att = opts.dataAtt;
    function refresh() {
      const v = opts.value();
      btn.innerHTML = opts.buttonHtml(v);
      btn.title = v || "";
      btn.dataset.fontValue = v || "";
    }
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const wasOpen = Boolean(openFontMenu && openFontMenu.dataset.forBtn === (opts.id || ""));
      closeFontMenu();
      if (wasOpen) return;
      const names = opts.options();
      preloadFontNames(names);
      const menu = document.createElement("div");
      menu.className = "font-dd-menu";
      menu.setAttribute("role", "listbox");
      menu.dataset.forBtn = opts.id || "";
      const current = opts.value();
      names.forEach((name) => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "font-dd-item" + (name === current ? " is-current" : "");
        item.setAttribute("role", "option");
        item.setAttribute("aria-selected", name === current ? "true" : "false");
        item.dataset.fontName = name;
        const check = document.createElement("span");
        check.className = "font-dd-check";
        check.textContent = name === current ? "✓" : "";
        const label = document.createElement("span");
        label.className = "font-dd-name";
        label.textContent = name;
        // The name itself in its own font style — the whole point.
        label.style.fontFamily = FONT_ROLE_STACKS[name] || name;
        item.append(check, label);
        item.addEventListener("click", () => {
          closeFontMenu();
          opts.onPick(name);
          refresh();
        });
        menu.appendChild(item);
      });
      document.body.appendChild(menu);
      openFontMenu = menu;
      const r = btn.getBoundingClientRect();
      const mw = Math.max(220, r.width);
      menu.style.minWidth = `${mw}px`;
      menu.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - mw - 8))}px`;
      const mh = menu.offsetHeight;
      // Open upward when there is not room below (admin panel sits low).
      menu.style.top = (r.bottom + mh + 8 <= window.innerHeight)
        ? `${r.bottom + 6}px`
        : `${Math.max(8, r.top - mh - 6)}px`;
    });
    refresh();
    return { el: btn, refresh };
  }

  // Sheet text elements a tap can edit (preview direct edit, admin
  // selection, design popup), mapped to the draft field they feed, mapped to the
  // draft field they feed. The details icon row carries its key on the
  // cell (data-detail-key) and is wired separately below.
  const ADMIN_TEXT_FIELDS = [
    { cls: "artwork-name", field: "name" },
    { cls: "art-name", field: "name" },
    { cls: "pdfa4-name", field: "name" },
    { cls: "brday-name", field: "name" },
    { cls: "birth-name", field: "name" },
    { cls: "art-nameline", field: "name" },
    { cls: "art-parents", field: "detail:parents" },
    { cls: "artwork-headline", field: "headline" },
    { cls: "artwork-date", field: "date" },
    { cls: "artwork-message", field: "message" },
    { cls: "art-message", field: "message" },
    { cls: "brday-message", field: "message" },
    { cls: "leaf-headline", field: "headline" },
    { cls: "leaf-name", field: "name" },
    { cls: "leaf-parents", field: "detail:parents" },
    { cls: "leaf-day", field: "detail:birthDay" },
    { cls: "leaf-time", field: "detail:birthTime" },
    { cls: "leaf-date", field: "date" },
    { cls: "leaf-weight", field: "detail:weight" },
    { cls: "leaf-height", field: "detail:height" },
    { cls: "leaf-hospital", field: "detail:hospital" },
    { cls: "scrap-quote", field: "headline" },
    { cls: "scrap-name1", field: "detail:photoName1" },
    { cls: "scrap-name2", field: "detail:photoName2" },
    { cls: "scrap-name3", field: "detail:photoName3" },
    { cls: "scrap-letter", field: "message" },
    { cls: "scrap-title", field: "name" },
    { cls: "scrap-cal", field: "date" },
    { cls: "princess-headline", field: "headline" },
    { cls: "princess-name", field: "name" },
    { cls: "princess-parents", field: "detail:parents" },
    { cls: "princess-month", field: "date" },
    { cls: "princess-date", field: "date" },
    { cls: "princess-time", field: "detail:birthTime" },
    { cls: "princess-hospital", field: "detail:hospital" },
    { cls: "princess-weight", field: "detail:weight" },
    { cls: "four-headline", field: "headline" },
    { cls: "four-name", field: "name" },
    { cls: "four-date", field: "date" },
    { cls: "four-caption", field: "message" },
  ];

  // Admin text styling (owner, 2026-12-15 night): in admin (সাজানো)
  // mode every text on the design can be grabbed and moved, scaled
  // from its corner handles, re-fonted and re-coloured, directly on
  // the editor preview — no "এখানে এডিট করুন" popup needed, and that
  // button no longer shows in public mode at all. The override lives
  // on the draft as textStyles[key] = {dx, dy, scale, font, color};
  // dx/dy are fractions of the sheet WIDTH (so cqw in the DOM and
  // px in the canvas export agree at every size). It is applied in
  // buildArtworkElement, so mosaic, preview, popups and print share
  // it, and the canvas exporter mirrors it (see renderArtworkToCanvas).
  function adminTextStyleOf(data, key) {
    const all = data && data.textStyles;
    const st = all && typeof all === "object" ? all[key] : null;
    return st && typeof st === "object" ? st : null;
  }

  function applyAdminTextStyle(el, st) {
    if (!st) return;
    // Admin delete (owner, 2026-12-15 23:12): any selectable
    // element can be deleted; hidden everywhere (thumb, popup,
    // export), restored by রিসেট, saved with "ঠিক আছে".
    if (st.deleted) { el.style.display = "none"; el.classList.add("admin-deleted"); return; }
    const dx = Number(st.dx) || 0;
    const dy = Number(st.dy) || 0;
    const scale = Number(st.scale) || 1;
    if (dx || dy || scale !== 1) {
      el.style.transform =
        `translate(${(dx * 100).toFixed(3)}cqw, ${(dy * 100).toFixed(3)}cqw) scale(${scale})`;
      el.style.transformOrigin = "center center";
    }
    if (st.font && FONT_ROLE_STACKS[st.font]) el.style.fontFamily = FONT_ROLE_STACKS[st.font];
    if (st.color) el.style.color = st.color;
    // Text panel (owner, 2026-12-15 22:44-23:48): alignment.
    // Stroke/shadow (23:42) and the boxed-Aa text background
    // (23:48) were removed on his word — saved stroke/shadow/
    // Deco/bg/Bubble values in old drafts are ignored, so
    // they no longer show anywhere.
    if (["left", "center", "right"].includes(st.align)) el.style.textAlign = st.align;
    // Box width (owner, 2026-12-15 22:34): dragging the box wider
    // puts the text on one line, narrower wraps it to two — normal
    // text wrap. width = fraction of sheet width (cqw, like dx/dy).
    if (Number(st.width) > 0) {
      el.style.width = `${(Number(st.width) * 100).toFixed(3)}cqw`;
      el.style.maxWidth = "none";
      el.style.whiteSpace = "normal";
      el.style.overflowWrap = "break-word";
    }
  }

  // Admin photo-placeholder styling (owner, 2026-12-15 22:55):
  // every placeholder can be selected in admin, resized from its
  // corner handles, rotated from the corner rotation arrows, and
  // dragged — saved with "ঠিক আছে" like the text styles, shown in
  // gallery thumbs, and mirrored in the HD export. The override
  // lives on the draft as slotStyles[idx] = {dx, dy, scale,
  // rotate}; dx/dy are fractions of the sheet WIDTH (cqw in the
  // DOM, px in the canvas), rotate is degrees (any amount).
  function adminSlotStyleOf(data, idx) {
    const all = data && data.slotStyles;
    const st = all && typeof all === "object" ? all[idx] : null;
    return st && typeof st === "object" ? st : null;
  }

  function slotStyleTransform(st) {
    if (!st) return "";
    const dx = Number(st.dx) || 0;
    const dy = Number(st.dy) || 0;
    const scale = Number(st.scale) || 1;
    const rotate = Number(st.rotate) || 0;
    if (!dx && !dy && scale === 1 && !rotate) return "";
    return `translate(${(dx * 100).toFixed(3)}cqw, ${(dy * 100).toFixed(3)}cqw) rotate(${rotate}deg) scale(${scale})`;
  }

  function applyAdminSlotStyle(box, st) {
    if (st && st.deleted) { box.style.display = "none"; box.classList.add("admin-deleted"); return; }
    const t = slotStyleTransform(st);
    if (t) {
      box.style.transform = t;
      box.style.transformOrigin = "center center";
    }
  }

  // Tag every editable text on a freshly built sheet with its key +
  // field and apply any admin override. Details cells carry their
  // key on data-detail-key; their value span is the text.
  function tagSheetTexts(sheet, data) {
    ADMIN_TEXT_FIELDS.forEach(({ cls, field }) => {
      sheet.querySelectorAll(`.${cls}`).forEach((el) => {
        el.dataset.adminTextKey = cls;
        el.dataset.adminTextField = field;
        el.dataset.origFont = el.style.fontFamily || "";
        el.dataset.origColor = el.style.color || "";
        el.dataset.origWidth = el.style.width || "";
        if (el.textContent.includes("\n")) el.classList.add("has-line-breaks");
        applyAdminTextStyle(el, adminTextStyleOf(data, cls));
      });
    });
    sheet.querySelectorAll("[data-detail-key]").forEach((cell) => {
      const key = `detail:${cell.dataset.detailKey}`;
      const target = cell.querySelector(".details-icon-value") || cell;
      target.dataset.adminTextKey = key;
      target.dataset.adminTextField = key === "detail:date" ? "date" : key;
      target.dataset.origFont = target.style.fontFamily || "";
      target.dataset.origColor = target.style.color || "";
      target.dataset.origWidth = target.style.width || "";
      if (target.textContent.includes("\n")) target.classList.add("has-line-breaks");
      applyAdminTextStyle(target, adminTextStyleOf(data, key));
    });
    // Photo placeholders in DOM order = slot order in every
    // builder; tag + apply the admin slot style (size/rotation/
    // position) so preview, mosaic and popups agree.
    sheet.querySelectorAll(".photo-slot-box").forEach((box, idx) => {
      box.dataset.adminSlotIndex = String(idx);
      applyAdminSlotStyle(box, adminSlotStyleOf(data, idx));
    });
    return sheet;
  }

  // ---------------------------------------------------------------------
  // Artwork-layer designs (birth-info / hero-calendar): the decoration is
  // a finished high-resolution artwork image with blank photo windows and
  // a blank text band; the customer's photo and text are composed over it
  // at artwork-relative fractions. The artwork is cover-fit (centred,
  // never stretched) onto any print size, and every slot position below
  // is mapped through that cover transform, so the print size math stays
  // exact at 300 DPI for all 7 sizes. Geometry was measured by pixel
  // analysis of the artwork files (1408×1760):
  //  - boy window: white disc centre (0.501, 0.373), radius 0.269W.
  //    Owner (2026-12-15 evening): the photo shape sits BEHIND the
  //    design, so the wreath petals/ribbon fall over the photo's edge
  //    like a real frame. The boy artwork therefore ships as an
  //    overlay (assets/artwork-birth-boy-overlay.webp — same artwork,
  //    the white disc flood-filled transparent so every petal/leaf
  //    intruding into the disc stays painted) drawn OVER a slightly
  //    larger photo disc (0.290W; the excess hides under the overlay).
  //  - girl window: white disc centre (0.501, 0.374), radius 0.227W.
  //    Owner (2026-12-15 evening, after approving the boy preview):
  //    EVERY photo template puts the photo behind the design — so the
  //    girl disc is the same overlay treatment (transparent disc,
  //    wreath intact) over a larger photo disc (0.245W).
  //  - birthday windows: the painted white rounded rectangles (hero +
  //    four small). Same rule: overlay artwork with the five windows
  //    flood-filled transparent (painted outline + leaves intact),
  //    photo boxes slightly larger than the windows behind it.
  // Text colours are sampled from the approved demo composites.
  // ---------------------------------------------------------------------
  const ARTWORK_IW = 1245;
  const ARTWORK_IH = 1760;
  // A4 contain-pad (owner, 2026-12-15 22:33: remake at A4 ratio
  // so nothing is cut or shifted): designs whose artwork was not
  // A-ratio are placed whole inside an A4 canvas with a safe
  // margin; pad = design rect as canvas fractions, and every
  // spec coordinate is mapped through it (DOM + export).
  const PAD_08 = { x0: 0.0201, y0: 0.0756, w: 0.9598, h: 0.8489 };
  const BIRTH_ARTWORK = {
    boy: {
      pad: PAD_08,
      src: "assets/artwork-birth-boy.webp",
      overlaySrc: "assets/artwork-birth-boy-overlay.webp",
      photo: { cx: 0.501, cy: 0.373, rx: 0.29, ry: 0.232 },
      bandTop: 0.688,
      colors: { headline: "#46618c", name: "#2f4e79", sub: "#55708f", ink: "#2f4e79" },
    },
    girl: {
      pad: PAD_08,
      src: "assets/artwork-birth-girl.webp",
      overlaySrc: "assets/artwork-birth-girl-overlay.webp",
      photo: { cx: 0.501, cy: 0.374, rx: 0.245, ry: 0.196 },
      bandTop: 0.676,
      colors: { headline: "#9e5870", name: "#7a3a54", sub: "#926676", ink: "#7a3a54" },
    },
  };
  const BDAY_ARTWORK = {
    pad: PAD_08,
    src: "assets/artwork-birthday.webp",
    overlaySrc: "assets/artwork-birthday-overlay.webp",
    hero: { x0: 0.268, y0: 0.134, x1: 0.738, y1: 0.43, r: 0.04 },
    smalls: [
      { x0: 0.079, y0: 0.49, x1: 0.244, y1: 0.64, r: 0.016 },
      { x0: 0.302, y0: 0.488, x1: 0.468, y1: 0.638, r: 0.016 },
      { x0: 0.528, y0: 0.488, x1: 0.698, y1: 0.634, r: 0.016 },
      { x0: 0.755, y0: 0.488, x1: 0.92, y1: 0.637, r: 0.016 },
    ],
    scriptTop: 0.628,
    colors: { script: "#c46054", teal: "#2b6c76", slate: "#545c6c", weekday: "#96786e", heart: "#f6a5b2", marked: "#961e32" },
  };

  // ---------------------------------------------------------------------
  // BR DAY design (owner's own Illustrator file, "BR DAY CARD DESIGN.ai",
  // A4 595.276×841.89pt, analysed with PyMuPDF — see NOTES.md): a birthday
  // calendar frame that must stay EXACTLY as designed, so it is built as
  // three layers: (1) the full-bleed hero photo (photo slot 0) and the
  // four window photos (slots 1–4, slightly larger than their windows),
  // (2) the overlay artwork below — the four white photo frames, the
  // "Happy Birthday" lettering and the dark bottom gradient, captured
  // from the design itself with the sample photos/text cleaned out
  // (2480×3508 = A4 at 300 DPI) and the window interiors cut
  // transparent, so every photo sits BEHIND the design and the white
  // frame borders fall over the photos' edges (owner, 2026-12-15
  // evening: all photo templates, photo behind the design), then the
  // calendar, name and message drawn in
  // the design's own fonts (Poppins / Great Vibes — assets/fonts/FONTS.md).
  // Every fraction below was measured from the file: window rects are the
  // photos' visible (clipped) rects, text sizes/baselines are the live
  // text spans' values, the heart colour is the vector fill (0.621,
  // 0.127, 0.142) ≈ #9e2024. The calendar shows the English month name
  // only (no year), as in the design.
  // ---------------------------------------------------------------------
  const BRDAY_ARTWORK = {
    src: "assets/artwork-brday-windows-overlay.webp",
    iw: 2480,
    ih: 3508,
    windows: [
      { x0: 0.170554, y0: 0.041969, x1: 0.381924, y1: 0.240704, r: 0.01149 },
      { x0: 0.062391, y0: 0.207212, x1: 0.273762, y1: 0.405946, r: 0.01149 },
      { x0: 0.170554, y0: 0.365302, x1: 0.381924, y1: 0.564036, r: 0.01149 },
      { x0: 0.062391, y0: 0.528223, x1: 0.273762, y1: 0.726957, r: 0.01149 },
    ],
    calendar: {
      titleX: 0.236016, titleBase: 0.811766, titleSize: 0.033917,
      wdBase: 0.837345, wdSize: 0.022544,
      col0: 0.07452, pitch: 0.056344,
      dateBase0: 0.860403, rowPitch: 0.026572, dateSize: 0.022544,
      heartSize: 0.017682,
    },
    name: { x: 0.688932, base: 0.882462, size: 0.068422 },
    message: { x: 0.707408, base0: 0.914028, linePitch: 0.0296, size: 0.034891, wrapW: 0.49 },
    colors: { ink: "#ffffff", message: "#fffdfd", heart: "#9e2024" },
    // Artwork fraction rect that must stay fully inside the sheet at
    // every print size (window frames + calendar + name/message).
    // Wider sizes (8R/10R) would cover-crop the top window and the
    // message away, so the BR Day map scales down to fit this rect
    // instead (owner, 2026-12-15 evening: windows were cut).
    safe: { x0: 0.03, y0: 0.025, x1: 0.99, y1: 0.985 },
  };
  // Default photo transforms: NEUTRAL (owner, 2026-12-15 evening).
  // These used to reproduce the design file's own sample-photo crops
  // (zoom up to 2.75×, big offsets); applied to the placeholder
  // samples — and to a customer's own photo — they cut the four
  // window photos and left a white strip beside the hero. Photos now
  // start cover-fitted and centred in their window; the customer
  // adjusts from there in the photo editor.
  const BRDAY_DEFAULT_TRANSFORMS = Array.from({ length: 5 }, () => ({
    zoom: 1, offsetX: 0, offsetY: 0, rotation: 0,
  }));
  // ---------------------------------------------------------------------
  // PDF A4 design (owner's own Figma-exported PDF, "A4.pdf", 368×521pt =
  // A4 ratio, portrait; analysed with PyMuPDF — capture in
  // design-uploads/a4-capture.json): the "PDF-ই টেমপ্লেট" method — the
  // PDF page IS the design, nothing is redrawn in code. Layers: (1) the
  // full-page hero photo (slot 0) and the three window photos (slots
  // 1–3, slightly larger than their windows), (2) the overlay artwork
  // below — the design's own black page border (10pt ring), its black
  // bottom gradient and the three black-bordered photo frames, captured
  // from the design itself with the sample photos/text removed
  // (2480×3512 = the PDF page rendered at 300 DPI) and the frames'
  // white interiors cut transparent, so every photo sits BEHIND the
  // design and the black frame borders fall over the photos' edges
  // (owner, 2026-12-15 evening), (3) the name in the
  // design's own font (Italianno, owner's file — assets/fonts/FONTS.md),
  // white, centred, on the captured baseline. Every fraction below was
  // measured from the file: window rects are the frames' visible white
  // interiors (pixel-measured), the name's size/baseline are the live
  // text span's values (70pt, baseline 376pt), its glyph box matched
  // Italianno's own rendering of the sample word to <0.2pt.
  // ---------------------------------------------------------------------
  const PDFA4_ARTWORK = {
    src: "assets/artwork-pdfa4-windows-overlay.webp",
    iw: 2480,
    ih: 3512,
    windows: [
      { x0: 0.116848, y0: 0.652591, x1: 0.339674, y1: 0.836852 },
      { x0: 0.388587, y0: 0.75048, x1: 0.611413, y1: 0.934741 },
      { x0: 0.660326, y0: 0.652591, x1: 0.883152, y1: 0.836852 },
    ],
    // top = baseline − 0.725em (Italianno hhea ascent 0.80 / descent
    // 0.45 at the CSS line-height 1.1 used by .pdfa4-name).
    name: { cx: 0.5, base: 0.721689, size: 0.190217, top: 0.62428 },
    colors: { name: "#ffffff" },
  };
  // Default photo crops reproducing the design's own photo placements
  // (same transform model as BR DAY: each embedded photo's placement
  // rect vs its window, computed from the capture).
  const PDFA4_DEFAULT_TRANSFORMS = [
    { zoom: 1.8952, offsetX: 20.24, offsetY: 31.77, rotation: 0 },
    { zoom: 1.0625, offsetX: 9.76, offsetY: 1.56, rotation: 0 },
    { zoom: 1.0638, offsetX: 0.61, offsetY: 2.6, rotation: 0 },
    { zoom: 0.7813, offsetX: -0.61, offsetY: -0.52, rotation: 0 },
  ];
  // ---------------------------------------------------------------------
  // Birth-details leaf design (owner's photo of a printed frame,
  // 2026-12-15 evening; flat design extracted from the photo, then the
  // sample texts cleaned out — assets/artwork-birth-leaf.webp,
  // 1023×1499): leaf borders top/bottom, a hanger with dress/basket/
  // shoes, and NO photo shape — every line of text is live editable
  // text over the artwork (Say Alhamdulillah headline, script name,
  // parents line, day/time, date, weight/height, hospital), with the
  // divider line + heart and column rules drawn in code at the
  // measured positions. Fractions measured by pixel analysis of the
  // extracted design. Vertical only (artwork rule); the safe-rect map
  // letterboxes wider sizes slightly on white instead of cropping
  // the leaf borders, so all 7 sizes are offered.
  // ---------------------------------------------------------------------
  const LEAF_ARTWORK = {
    src: "assets/artwork-birth-leaf.webp",
    pad: { x0: 0.0368, y0: 0.02, w: 0.9264, h: 0.96 },
    iw: 1060,
    ih: 1499,
    safe: { x0: 0.04, y0: 0.03, x1: 0.96, y1: 0.97 },
    colors: { name: "#77442c", ink: "#4a3226", line: "#6e4230", heart: "#7a3b2e" },
  };
  // ---------------------------------------------------------------------
  // Pink birthday scrapbook design (owner's photo of a printed frame,
  // 2026-12-15 evening; flat design extracted, sample photos/texts
  // cleaned out — assets/artwork-birthday-scrapbook-overlay.webp,
  // 1296×1616, polaroid window interiors transparent): pink ground,
  // quote card, three polaroid photo shapes with script names, a
  // letter, a ribbon and a birthday calendar. Photos sit BEHIND the
  // overlay (white polaroid borders over their edges); every text is
  // live editable over the artwork. Window rects are the inscribed
  // rectangles of the tilted polaroid windows, so a contain-fit photo
  // shows whole inside the window. All 7 sizes via the safe-rect map
  // (wider sizes letterbox on the design's pink).
  // ---------------------------------------------------------------------
  const SCRAPBOOK_ARTWORK = {
    src: "assets/artwork-birthday-scrapbook-overlay.webp",
    pad: { x0: 0.0201, y0: 0.0767, w: 0.9598, h: 0.8465 },
    overlaySrc: "assets/artwork-birthday-scrapbook-overlay.webp",
    iw: 1143,
    ih: 1616,
    // Content safe rect (owner, 2026-12-15 night: no empty bands —
    // the design fills the sheet at every size; only decorative
    // ground crops, windows/text/calendar stay inside).
    safe: { x0: 0.07, y0: 0.03, x1: 0.94, y1: 0.97 },
    windows: [
      { x0: 0.585, y0: 0.045, x1: 0.83, y1: 0.265 },
      { x0: 0.095, y0: 0.295, x1: 0.39, y1: 0.535 },
      { x0: 0.62, y0: 0.69, x1: 0.885, y1: 0.905 },
    ],
    colors: { ink: "#2b2b2b", title: "#a4133c", cal: "#b3123f", heart: "#e75480" },
  };
  // ---------------------------------------------------------------------
  // OUR LIL PRINCESS birth-details design (owner's photo of a printed
  // frame, 2026-12-15 evening; flat design extracted, sample photo/
  // texts cleaned out — assets/artwork-birth-princess-overlay.webp,
  // 1296×1616, brush-stroke photo shape transparent): stars on white,
  // brush-shape photo, script name, parents line and the icon row
  // (date / time / hospital / weight) whose icons stay in the artwork
  // while every value is live editable text. Photo behind the overlay,
  // contain-fit inside the brush shape. All 7 sizes via safe-rect map.
  // ---------------------------------------------------------------------
  const PRINCESS_ARTWORK = {
    src: "assets/artwork-birth-princess-overlay.webp",
    pad: { x0: 0.0201, y0: 0.0767, w: 0.9598, h: 0.8465 },
    overlaySrc: "assets/artwork-birth-princess-overlay.webp",
    iw: 1143,
    ih: 1616,
    safe: { x0: 0.2, y0: 0.08, x1: 0.8, y1: 0.92 },
    windows: [{ x0: 0.325, y0: 0.26, x1: 0.675, y1: 0.475 }],
    colors: { ink: "#6b4a3f", name: "#6b4a3f" },
  };
  // ---------------------------------------------------------------------
  // Four owner-approved designs (2026-12-15 evening, Mini's own
  // designs in A4 ratio, HD): birthday balloon-cake (vertical),
  // anniversary red-gold (landscape — the first বিবাহবার্ষিকী design),
  // family tree (vertical, three hanging frames) and nikah mehndi
  // (landscape, arch window). Sample texts cleaned out of the overlay
  // assets (window interiors transparent); fictional names/dates sit
  // as live editable text, dark with a light shadow so they stay
  // clearly visible (owner). Photos behind the overlay, contain-fit.
  // All 7 sizes via the safe-rect map; landscape designs keep their
  // landscape sheet at every size (artworkOrientation).
  // ---------------------------------------------------------------------
  const BALLOON_ARTWORK = {
    src: "assets/artwork-birthday-balloon-overlay.webp",
    overlaySrc: "assets/artwork-birthday-balloon-overlay.webp",
    iw: 1312, ih: 1856,
    // Content safe rects for all four (owner, 2026-12-15 night):
    // the design fills the whole sheet at every print size, no
    // letterbox bands; only decorative edges crop, the photo
    // windows and live texts stay inside at all 7 sizes.
    safe: { x0: 0.08, y0: 0.1, x1: 0.92, y1: 0.9 },
    windows: [{ x0: 0.228, y0: 0.298, x1: 0.772, y1: 0.676 }],
    circle: true,
    ground: "#f7ead9",
    colors: { ink: "#7a4a12", headline: "#9a6b1f", shadow: "rgba(255,250,238,0.85)" },
  };
  const ANNIVERSARY_ARTWORK = {
    src: "assets/artwork-anniversary-red-overlay.webp",
    overlaySrc: "assets/artwork-anniversary-red-overlay.webp",
    // Asset cropped from 1920×1280 (3:2) to 1809×1280 = A4
    // landscape ratio (owner screenshot: red bands top/bottom at
    // A4); window/text fractions remapped for the crop.
    iw: 1809, ih: 1280,
    safe: { x0: 0.08, y0: 0.03, x1: 0.92, y1: 0.97 },
    windows: [{ x0: 0.0863, y0: 0.182, x1: 0.409, y1: 0.818 }],
    ground: "#5e0a14",
    colors: { ink: "#f7e3b0", headline: "#f3d189", shadow: "rgba(40,0,6,0.75)" },
  };
  const FAMILY_TREE_ARTWORK = {
    src: "assets/artwork-family-tree-overlay.webp",
    overlaySrc: "assets/artwork-family-tree-overlay.webp",
    iw: 1312, ih: 1856,
    safe: { x0: 0.08, y0: 0.1, x1: 0.92, y1: 0.9 },
    windows: [
      { x0: 0.103, y0: 0.41, x1: 0.292, y1: 0.638 },
      { x0: 0.407, y0: 0.41, x1: 0.609, y1: 0.638 },
      { x0: 0.712, y0: 0.41, x1: 0.901, y1: 0.638 },
    ],
    ground: "#f3ead9",
    colors: { ink: "#3d2a1a", headline: "#3d2a1a", shadow: "rgba(255,252,244,0.85)" },
  };
  const NIKAH_ARTWORK = {
    src: "assets/artwork-nikah-mehndi-overlay.webp",
    pad: { x0: 0.0249, y0: 0.0195, w: 0.9503, h: 0.9602 },
    overlaySrc: "assets/artwork-nikah-mehndi-overlay.webp",
    iw: 1810, ih: 1280,
    safe: { x0: 0.27, y0: 0.06, x1: 0.73, y1: 0.94 },
    windows: [{ x0: 0.322, y0: 0.225, x1: 0.678, y1: 0.795 }],
    ground: "#efe4d2",
    colors: { ink: "#6e4d0d", headline: "#6e4d0d", shadow: "rgba(255,250,238,0.85)" },
  };
  // Two NEW anniversary designs (owner, 2026-12-15 night: do not
  // edit the old ones, add two fresh ones — one vertical, one
  // landscape — with every earlier rule kept). Generated text-free
  // (his new method: blank text space in the image, editable text
  // placed on the website, no blur patch), cropped only (never
  // squished) to exact A4 ratio, window interior transparent so
  // the photo/placeholder always sits BEHIND the design/background
  // and the gold frame paints over its edge. A4 ONLY (vertical A4
  // / landscape A4) so the ratio can never flip or distort.
  const ANNIVERSARY_GOLD_VERTICAL_ARTWORK = {
    src: "assets/artwork-anniversary-gold-vertical-overlay.webp",
    overlaySrc: "assets/artwork-anniversary-gold-vertical-overlay.webp",
    iw: 1120, ih: 1584,
    safe: { x0: 0, y0: 0, x1: 1, y1: 1 },
    windows: [{ x0: 0.3241, y0: 0.164, x1: 0.6723, y1: 0.524 }],
    ground: "#6d0f1c",
    colors: { ink: "#f7e3b0", headline: "#f3d189", shadow: "rgba(40,0,6,0.75)" },
  };
  const ANNIVERSARY_GOLD_LANDSCAPE_ARTWORK = {
    src: "assets/artwork-anniversary-gold-landscape-overlay.webp",
    overlaySrc: "assets/artwork-anniversary-gold-landscape-overlay.webp",
    iw: 1810, ih: 1280,
    safe: { x0: 0, y0: 0, x1: 1, y1: 1 },
    windows: [{ x0: 0.1785, y0: 0.2188, x1: 0.4265, y1: 0.725 }],
    ground: "#6d0f1c",
    colors: { ink: "#f7e3b0", headline: "#f3d189", shadow: "rgba(40,0,6,0.75)" },
  };
  // Third NEW anniversary design (owner, 2026-12-15 night: photo
  // highlighted big, fewer elements, no empty space around the
  // text). Text-free generated image cropped to exact A4, window
  // interior fully transparent (no colour background inside the
  // frame — only frame/leaves paint over the photo), text sits in
  // the ornament-ringed cream space below in dark red.
  const ANNIVERSARY_HERO_ARTWORK = {
    src: "assets/artwork-anniversary-hero-vertical-overlay.webp",
    overlaySrc: "assets/artwork-anniversary-hero-vertical-overlay.webp",
    iw: 1280, ih: 1810,
    safe: { x0: 0, y0: 0, x1: 1, y1: 1 },
    windows: [{ x0: 0.2102, y0: 0.1105, x1: 0.7992, y1: 0.6619 }],
    ground: "#6d0f1c",
    colors: { ink: "#7a1020", headline: "#8a1224", shadow: "rgba(255,250,238,0.85)" },
  };
  const ANNIVERSARY_HERO_LANDSCAPE_ARTWORK = {
    src: "assets/artwork-anniversary-hero-landscape-overlay.webp",
    overlaySrc: "assets/artwork-anniversary-hero-landscape-overlay.webp",
    iw: 1810, ih: 1280,
    safe: { x0: 0, y0: 0, x1: 1, y1: 1 },
    windows: [{ x0: 0.0967, y0: 0.1961, x1: 0.4055, y1: 0.8062 }],
    ground: "#6d0f1c",
    colors: { ink: "#7a1020", headline: "#8a1224", shadow: "rgba(255,250,238,0.85)" },
  };
  // Birthday three-photo design (owner, 2026-12-15 21:32: two-three
  // photos for birthday; frames/photos BIG, little wasted space).
  // Text-free generated image cropped tight (y 400..1984) to exact
  // A4 so the frames fill the sheet; side windows enlarged a little
  // with a repainted gold border. Windows fully transparent, photos
  // behind the design, contain-fit; text in the balloon/cake-ringed
  // plaque below. A4 vertical only.
  const BIRTHDAY_THREE_ARTWORK = {
    src: "assets/artwork-birthday-three-overlay.webp",
    overlaySrc: "assets/artwork-birthday-three-overlay.webp",
    iw: 1120, ih: 1584,
    safe: { x0: 0, y0: 0, x1: 1, y1: 1 },
    windows: [
      { x0: 0.3152, y0: 0.0915, x1: 0.6866, y1: 0.4874 },
      { x0: 0.0625, y0: 0.2273, x1: 0.2589, y1: 0.4135 },
      { x0: 0.75, y0: 0.2178, x1: 0.9598, y1: 0.4072 },
    ],
    ground: "#b794c9",
    colors: { ink: "#6d1a5e", headline: "#8a1c6e", shadow: "rgba(255,244,250,0.9)" },
  };

  // Pinterest-idea designs (owner, 2026-12-15 22:22-22:23: only 5
  // for now, one per category, to see how the work looks). Text-free
  // generated artwork, exact A4 ratio, magenta windows made
  // transparent with feathered edges, photos behind the design,
  // editable fictional-name text on top. A4 ONLY, direction fixed.
  const PIN_BIRTHDAY_ARTWORK = {
    src: "assets/artwork-pin-birthday-polaroid-overlay.webp",
    overlaySrc: "assets/artwork-pin-birthday-polaroid-overlay.webp",
    iw: 1280, ih: 1810, safe: { x0: 0, y0: 0, x1: 1, y1: 1 },
    windows: [
      { x0: 0.3352, y0: 0.0646, x1: 0.682, y1: 0.2906 },
      { x0: 0.2758, y0: 0.3188, x1: 0.6273, y1: 0.5414 },
      { x0: 0.3609, y0: 0.5691, x1: 0.7086, y1: 0.7939 },
    ],
    ground: "#f6e3da",
    colors: { ink: "#8a2a4a", headline: "#a4133c", shadow: "rgba(255,250,246,0.9)" },
  };
  const PIN_WEDDING_ARTWORK = {
    src: "assets/artwork-pin-wedding-arch-overlay.webp",
    overlaySrc: "assets/artwork-pin-wedding-arch-overlay.webp",
    iw: 1810, ih: 1280, safe: { x0: 0, y0: 0, x1: 1, y1: 1 },
    windows: [{ x0: 0.0724, y0: 0.1453, x1: 0.4337, y1: 0.8719 }],
    ground: "#f3ead9",
    colors: { ink: "#6e4d0d", headline: "#7a5a12", shadow: "rgba(255,250,238,0.9)" },
  };
  const PIN_FAMILY_ARTWORK = {
    src: "assets/artwork-pin-family-collage-overlay.webp",
    overlaySrc: "assets/artwork-pin-family-collage-overlay.webp",
    iw: 1810, ih: 1280, safe: { x0: 0, y0: 0, x1: 1, y1: 1 },
    windows: [
      { x0: 0.2928, y0: 0.2352, x1: 0.7061, y1: 0.6469 },
      { x0: 0.089, y0: 0.1016, x1: 0.2448, y1: 0.3984 },
      { x0: 0.7453, y0: 0.0922, x1: 0.9072, y1: 0.4117 },
      { x0: 0.0552, y0: 0.5516, x1: 0.258, y1: 0.7508 },
      { x0: 0.7337, y0: 0.5414, x1: 0.9448, y1: 0.7453 },
    ],
    ground: "#f3ead9",
    colors: { ink: "#3d2a1a", headline: "#3d2a1a", shadow: "rgba(255,252,244,0.9)" },
  };
  const PIN_ANNIVERSARY_ARTWORK = {
    src: "assets/artwork-pin-anniversary-timeline-overlay.webp",
    overlaySrc: "assets/artwork-pin-anniversary-timeline-overlay.webp",
    iw: 1810, ih: 1280, safe: { x0: 0, y0: 0, x1: 1, y1: 1 },
    windows: [
      { x0: 0.0436, y0: 0.482, x1: 0.2779, y1: 0.7562 },
      { x0: 0.3884, y0: 0.482, x1: 0.6138, y1: 0.7562 },
      { x0: 0.7221, y0: 0.482, x1: 0.9558, y1: 0.7562 },
    ],
    ground: "#f3ead9",
    colors: { ink: "#7a1020", headline: "#8a1224", shadow: "rgba(255,250,238,0.9)" },
  };
  const PIN_BABY_ARTWORK = {
    src: "assets/artwork-pin-baby-year-overlay.webp",
    overlaySrc: "assets/artwork-pin-baby-year-overlay.webp",
    iw: 1280, ih: 1810, safe: { x0: 0, y0: 0, x1: 1, y1: 1 },
    windows: [
      { x0: 0.1641, y0: 0.3127, x1: 0.3398, y1: 0.4331 },
      { x0: 0.4117, y0: 0.3127, x1: 0.5883, y1: 0.4337 },
      { x0: 0.6594, y0: 0.3127, x1: 0.8352, y1: 0.4337 },
      { x0: 0.1641, y0: 0.4652, x1: 0.3398, y1: 0.5856 },
      { x0: 0.4117, y0: 0.4652, x1: 0.5883, y1: 0.5856 },
      { x0: 0.6594, y0: 0.4652, x1: 0.8352, y1: 0.5856 },
      { x0: 0.1641, y0: 0.6171, x1: 0.3398, y1: 0.7381 },
      { x0: 0.4117, y0: 0.6171, x1: 0.5883, y1: 0.7376 },
      { x0: 0.6594, y0: 0.6171, x1: 0.8352, y1: 0.7381 },
      { x0: 0.1641, y0: 0.7696, x1: 0.3398, y1: 0.8901 },
      { x0: 0.4117, y0: 0.7696, x1: 0.5883, y1: 0.8901 },
      { x0: 0.6594, y0: 0.7696, x1: 0.8352, y1: 0.8901 },
    ],
    ground: "#e8f2f8",
    colors: { ink: "#24506e", headline: "#24506e", shadow: "rgba(255,252,246,0.9)" },
  };
  // Wedding reception album page (owner idea image, 2026-12-15
  // 23:04: "এটা বানাও তো" — layout/style followed, people/photos
  // not copied). Exact A4 landscape (1.4142:1): big photo right,
  // two smaller photos below (diagonal cuts painted by the
  // overlay over the photo behind), floral corners, pale-yellow
  // top-left panel, RECEPTION + date editable bottom-left.
  // Windows transparent/feathered, no shadow inside placeholders,
  // text space blank in the artwork (no blur patch). White
  // separator frame painted in the overlay around photo 2 (and
  // top/left of photo 3, bottom of the big photo) so the photos
  // never merge into each other (owner, 2026-12-15 23:09).
  const WEDDING_RECEPTION_ARTWORK = {
    src: "assets/artwork-wedding-reception-overlay.webp",
    overlaySrc: "assets/artwork-wedding-reception-overlay.webp",
    iw: 1810, ih: 1280, safe: { x0: 0, y0: 0, x1: 1, y1: 1 },
    windows: [
      { x0: 0.302, y0: 0, x1: 1, y1: 0.662 },
      { x0: 0.018, y0: 0.528, x1: 0.424, y1: 0.842 },
      { x0: 0.442, y0: 0.688, x1: 0.888, y1: 1 },
    ],
    ground: "#ffffff",
    colors: { ink: "#5a5a5a", headline: "#6f6f6f", shadow: "rgba(255,255,255,0.9)" },
  };
  // Pinterest samples round 2 (owner, 2026-12-15 23:11: "সবগুলোই
  // তুলো কিন্তু A4 সাইজের যেন হয়"). Four NEW layouts, distinct
  // from the first Pinterest five: 5 tilted polaroids (birthday,
  // vertical), filmstrip (wedding, landscape), cream 12-month
  // grid (baby, vertical), 11-photo collage (family, landscape).
  // NO extra text from the samples (no "Save", "Wedding
  // Highlights", month labels — owner 23:11): only editable
  // name + date. Exact A4, windows transparent, photos behind.
  const PIN2_BIRTHDAY_ARTWORK = {
    src: "assets/artwork-pin2-birthday-polaroid5-overlay.webp",
    overlaySrc: "assets/artwork-pin2-birthday-polaroid5-overlay.webp",
    iw: 1280, ih: 1810, safe: { x0: 0, y0: 0, x1: 1, y1: 1 },
    windows: [
      { x0: 0.1452, y0: 0.0316, x1: 0.5948, y1: 0.2624 },
      { x0: 0.4875, y0: 0.1942, x1: 0.9325, y1: 0.4198 },
      { x0: 0.1075, y0: 0.2942, x1: 0.5525, y1: 0.5198 },
      { x0: 0.4452, y0: 0.4716, x1: 0.8948, y1: 0.7024 },
      { x0: 0.1252, y0: 0.6116, x1: 0.5748, y1: 0.8424 },
    ],
    ground: "#faf7f2",
    colors: { ink: "#4a3a32", headline: "#4a3a32", shadow: "rgba(255,252,246,0.9)" },
  };
  const PIN2_WEDDING_ARTWORK = {
    src: "assets/artwork-pin2-wedding-film-overlay.webp",
    overlaySrc: "assets/artwork-pin2-wedding-film-overlay.webp",
    iw: 1810, ih: 1280, safe: { x0: 0, y0: 0, x1: 1, y1: 1 },
    windows: [
      { x0: 0.04, y0: 0.12, x1: 0.6, y1: 0.7 },
      { x0: 0.712, y0: 0.16, x1: 0.908, y1: 0.38 },
      { x0: 0.712, y0: 0.42, x1: 0.908, y1: 0.64 },
      { x0: 0.712, y0: 0.68, x1: 0.908, y1: 0.9 },
    ],
    ground: "#f6f0e6",
    colors: { ink: "#5a4632", headline: "#5a4632", shadow: "rgba(255,252,246,0.9)" },
  };
  const PIN2_BABY_ARTWORK = {
    src: "assets/artwork-pin2-baby-months-overlay.webp",
    overlaySrc: "assets/artwork-pin2-baby-months-overlay.webp",
    iw: 1280, ih: 1810, safe: { x0: 0, y0: 0, x1: 1, y1: 1 },
    windows: [0.16, 0.37, 0.58, 0.79].flatMap((y0) =>
      [0.06, 0.36, 0.66].map((x0) => ({ x0, y0, x1: x0 + 0.28, y1: y0 + 0.18 }))),
    ground: "#faf6ef",
    colors: { ink: "#6b7a68", headline: "#6b7a68", shadow: "rgba(255,252,246,0.9)" },
  };
  const PIN2_FAMILY_ARTWORK = {
    src: "assets/artwork-pin2-family-nine-overlay.webp",
    overlaySrc: "assets/artwork-pin2-family-nine-overlay.webp",
    iw: 1810, ih: 1280, safe: { x0: 0, y0: 0, x1: 1, y1: 1 },
    windows: [
      { x0: 0.27, y0: 0.29, x1: 0.74, y1: 0.7 },
      { x0: 0.22, y0: 0.08, x1: 0.39, y1: 0.26 },
      { x0: 0.41, y0: 0.08, x1: 0.58, y1: 0.26 },
      { x0: 0.61, y0: 0.08, x1: 0.78, y1: 0.26 },
      { x0: 0.07, y0: 0.29, x1: 0.24, y1: 0.49 },
      { x0: 0.76, y0: 0.29, x1: 0.93, y1: 0.49 },
      { x0: 0.07, y0: 0.51, x1: 0.24, y1: 0.7 },
      { x0: 0.76, y0: 0.51, x1: 0.93, y1: 0.7 },
      { x0: 0.21, y0: 0.72, x1: 0.38, y1: 0.9 },
      { x0: 0.4, y0: 0.72, x1: 0.58, y1: 0.9 },
      { x0: 0.6, y0: 0.72, x1: 0.78, y1: 0.9 },
    ],
    ground: "#ffffff",
    colors: { ink: "#555555", headline: "#555555", shadow: "rgba(255,255,255,0.9)" },
  };
  // My Family collage (owner idea image, 2026-12-15 23:14:
  // "এমন একটা টেমপ্লেট বানাবে") — inner design only, no black
  // frame/wall. A4 vertical, 5 white-border tilted photos,
  // sage leaves + soft daisies, pink-white watercolour ground,
  // editable "My Family" headline, no extra text.
  const MY_FAMILY_ARTWORK = {
    src: "assets/artwork-my-family-overlay.webp",
    overlaySrc: "assets/artwork-my-family-overlay.webp",
    iw: 1280, ih: 1810, safe: { x0: 0, y0: 0, x1: 1, y1: 1 },
    windows: [
      { x0: 0.4974, y0: 0.1342, x1: 0.9026, y1: 0.3558 },
      { x0: 0.0904, y0: 0.2357, x1: 0.6296, y1: 0.4143 },
      { x0: 0.2325, y0: 0.414, x1: 0.8075, y1: 0.606 },
      { x0: 0.1015, y0: 0.6, x1: 0.4985, y1: 0.85 },
      { x0: 0.3604, y0: 0.6235, x1: 0.8996, y1: 0.8665 },
    ],
    ground: "#fdf9f6",
    colors: { ink: "#3c3230", headline: "#3c3230", shadow: "rgba(255,252,248,0.9)" },
  };
  // Emma Rose polaroid birthday (owner reference, 2026-12-15
  // 23:29: "এমন স্টাইলে দাও"). White ground, 5 tilted polaroids
  // with tape, script name + small date line at the bottom.
  // A4 vertical, birthday category, no extra text.
  const BIRTHDAY_POLAROID_TAPE_ARTWORK = {
    src: "assets/artwork-birthday-polaroid-tape-overlay.webp",
    overlaySrc: "assets/artwork-birthday-polaroid-tape-overlay.webp",
    iw: 1280, ih: 1810, safe: { x0: 0, y0: 0, x1: 1, y1: 1 },
    windows: [
      { x0: 0.1626, y0: 0.0184, x1: 0.5376, y1: 0.2956 },
      { x0: 0.4774, y0: 0.1488, x1: 0.8379, y1: 0.4153 },
      { x0: 0.106, y0: 0.2503, x1: 0.4761, y1: 0.5234 },
      { x0: 0.4373, y0: 0.4241, x1: 0.799, y1: 0.6918 },
      { x0: 0.1056, y0: 0.5562, x1: 0.4697, y1: 0.8253 },
    ],
    ground: "#fcfbf9",
    colors: { ink: "#3a3230", headline: "#3a3230", shadow: "rgba(255,252,248,0.9)" },
  };

  // Polaroid scrapbook set (owner, 2026-12-19: "এইরকম কয়েকটা
  // আরো বানাও... লাইভে তুলো"). Fewer elements, no top title box.
  const BIRTHDAY_POLAROID4_ARTWORK = {
    src: "assets/artwork-birthday-polaroid4-overlay.svg",
    overlaySrc: "assets/artwork-birthday-polaroid4-overlay.svg",
    iw: 1280, ih: 1810, safe: { x0: 0, y0: 0, x1: 1, y1: 1 },
    windows: [
      { x0: 0.1072, y0: 0.1795, x1: 0.4404, y1: 0.426 },
      { x0: 0.5767, y0: 0.1905, x1: 0.899, y1: 0.4382 },
      { x0: 0.1103, y0: 0.6126, x1: 0.4397, y1: 0.8697 },
      { x0: 0.5728, y0: 0.6226, x1: 0.899, y1: 0.8835 },
    ],
    ground: "#fbf3e2",
    colors: { ink: "#4a3428", headline: "#4a3428", shadow: "rgba(255,250,238,0.9)" },
  };
  const WEDDING_POLAROID3_ARTWORK = {
    src: "assets/artwork-wedding-polaroid3-overlay.svg",
    overlaySrc: "assets/artwork-wedding-polaroid3-overlay.svg",
    iw: 1280, ih: 1810, safe: { x0: 0, y0: 0, x1: 1, y1: 1 },
    windows: [
      { x0: 0.09, y0: 0.1391, x1: 0.4951, y1: 0.4636 },
      { x0: 0.5307, y0: 0.1447, x1: 0.9068, y1: 0.4609 },
      { x0: 0.3228, y0: 0.5513, x1: 0.7404, y1: 0.862 },
    ],
    ground: "#fdf8f2",
    colors: { ink: "#5a4038", headline: "#5a4038", shadow: "rgba(255,252,248,0.9)" },
  };
  const FAMILY_POLAROID5_ARTWORK = {
    src: "assets/artwork-family-polaroid5-overlay.svg",
    overlaySrc: "assets/artwork-family-polaroid5-overlay.svg",
    iw: 1810, ih: 1280, safe: { x0: 0, y0: 0, x1: 1, y1: 1 },
    windows: [
      { x0: 0.0782, y0: 0.2162, x1: 0.3185, y1: 0.5393 },
      { x0: 0.392, y0: 0.2443, x1: 0.6257, y1: 0.5792 },
      { x0: 0.7047, y0: 0.2333, x1: 0.9368, y1: 0.551 },
      { x0: 0.1798, y0: 0.6248, x1: 0.4064, y1: 0.9377 },
      { x0: 0.5815, y0: 0.6068, x1: 0.8484, y1: 0.9526 },
    ],
    ground: "#fbf5ea",
    colors: { ink: "#40503c", headline: "#40503c", shadow: "rgba(255,252,244,0.9)" },
  };
  const ANNIVERSARY_POLAROID4_ARTWORK = {
    src: "assets/artwork-anniversary-polaroid4-overlay.svg",
    overlaySrc: "assets/artwork-anniversary-polaroid4-overlay.svg",
    iw: 1280, ih: 1810, safe: { x0: 0, y0: 0, x1: 1, y1: 1 },
    windows: [
      { x0: 0.1041, y0: 0.1706, x1: 0.4412, y1: 0.436 },
      { x0: 0.5603, y0: 0.1916, x1: 0.8982, y1: 0.4542 },
      { x0: 0.1041, y0: 0.6016, x1: 0.4428, y1: 0.8631 },
      { x0: 0.5564, y0: 0.6204, x1: 0.8982, y1: 0.8774 },
    ],
    ground: "#fdf6f2",
    colors: { ink: "#6a3d44", headline: "#6a3d44", shadow: "rgba(255,250,246,0.9)" },
  };

  // Rich-fresh set (owner, 2026-12-19): rich outside, fresh solid
  // photo windows, no extra border inside the window.
  const BIRTHDAY_RICH_ARTWORK = { src:"assets/artwork-birthday-rich-fresh-overlay.webp", overlaySrc:"assets/artwork-birthday-rich-fresh-overlay.webp", iw:1280, ih:1810, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.1186,y0:0.1205,x1:0.4824,y1:0.4261},{x0:0.5264,y0:0.121,x1:0.8894,y1:0.425},{x0:0.1186,y0:0.4665,x1:0.4824,y1:0.7631},{x0:0.5272,y0:0.467,y1:0.7636,x1:0.8838}], ground:"#102a5c", colors:{ink:"#ffffff",headline:"#ffffff",shadow:"rgba(8,20,50,0.55)"} };
  const WEDDING_RICH_ARTWORK = { src:"assets/artwork-wedding-rich-fresh-overlay.webp", overlaySrc:"assets/artwork-wedding-rich-fresh-overlay.webp", iw:1280, ih:1810, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.2196,y0:0.1273,x1:0.7813,y1:0.7051}], ground:"#064e42", colors:{ink:"#e8c98a",headline:"#e8c98a",shadow:"rgba(0,40,32,0.55)"} };
  const ANNIVERSARY_RICH_ARTWORK = { src:"assets/artwork-anniversary-rich-fresh-overlay.webp", overlaySrc:"assets/artwork-anniversary-rich-fresh-overlay.webp", iw:1810, ih:1280, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.108,y0:0.1659,x1:0.4903,y1:0.7516},{x0:0.5159,y0:0.1659,x1:0.8977,y1:0.7524}], ground:"#5c0a1e", colors:{ink:"#f3c6a5",headline:"#f3c6a5",shadow:"rgba(50,0,12,0.55)"} };
  const FAMILY_RICH_ARTWORK = { src:"assets/artwork-family-rich-fresh-overlay.webp", overlaySrc:"assets/artwork-family-rich-fresh-overlay.webp", iw:1810, ih:1280, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.1278,y0:0.1715,x1:0.55,y1:0.7732},{x0:0.5886,y0:0.1707,x1:0.8693,y1:0.4519},{x0:0.5892,y0:0.4968,x1:0.8693,y1:0.7764}], ground:"#f7ead9", colors:{ink:"#9a4a1f",headline:"#9a4a1f",shadow:"rgba(255,248,238,0.9)"} };
  const BABY_RICH_ARTWORK = { src:"assets/artwork-baby-rich-fresh-overlay.webp", overlaySrc:"assets/artwork-baby-rich-fresh-overlay.webp", iw:1280, ih:1810, safe:{x0:0,y0:0,x1:1,y1:1}, circle:true, windows:[{x0:0.1747,y0:0.1045,x1:0.8261,y1:0.5767},{x0:0.1691,y0:0.5909,x1:0.4431,y1:0.7869},{x0:0.5601,y0:0.5909,x1:0.8333,y1:0.7869}], ground:"#fdf3ec", colors:{ink:"#b06a2c",headline:"#5f8f7b",shadow:"rgba(255,250,244,0.9)"} };
  // Batch3 set (owner approved 2026-12-19): rich outside, fresh
  // solid windows, editable name + caption. Baby only in সব.
  const BIRTHDAY_TEAL_ARTWORK = { src:"assets/artwork-birthday-teal-gold-overlay.webp", overlaySrc:"assets/artwork-birthday-teal-gold-overlay.webp", iw:1280, ih:1810, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.0913,y0:0.0915,x1:0.9087,y1:0.4926},{x0:0.0913,y0:0.5102,x1:0.488,y1:0.8744},{x0:0.512,y0:0.5102,x1:0.9087,y1:0.8744}], ground:"#04333a", colors:{ink:"#e8c98a",headline:"#e8c98a",shadow:"rgba(0,30,35,0.55)"} };
  const WEDDING_ROSE_ARCH_ARTWORK = { src:"assets/artwork-wedding-rose-arch-overlay.webp", overlaySrc:"assets/artwork-wedding-rose-arch-overlay.webp", iw:1810, ih:1280, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.1159,y0:0.1747,x1:0.4866,y1:0.8638},{x0:0.5146,y0:0.1747,x1:0.8857,y1:0.8638}], ground:"#f7efe4", colors:{ink:"#a67c2e",headline:"#a67c2e",shadow:"rgba(255,250,240,0.9)"} };
  const ANNIVERSARY_BURGUNDY_ARTWORK = { src:"assets/artwork-anniversary-burgundy-overlay.webp", overlaySrc:"assets/artwork-anniversary-burgundy-overlay.webp", iw:1280, ih:1810, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.1098,y0:0.0773,x1:0.891,y1:0.4523},{x0:0.1098,y0:0.5551,x1:0.891,y1:0.9256}], ground:"#4a0208", colors:{ink:"#f0c297",headline:"#f0c297",shadow:"rgba(40,0,5,0.55)"} };
  const FAMILY_TERRACOTTA_GRID_ARTWORK = { src:"assets/artwork-family-terracotta-grid-overlay.webp", overlaySrc:"assets/artwork-family-terracotta-grid-overlay.webp", iw:1810, ih:1280, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.0978,y0:0.108,x1:0.4889,y1:0.4865},{x0:0.5096,y0:0.108,x1:0.9002,y1:0.4865},{x0:0.0978,y0:0.5156,x1:0.4884,y1:0.8736},{x0:0.5096,y0:0.5156,x1:0.9002,y1:0.8736}], ground:"#c65a35", colors:{ink:"#fff3e2",headline:"#fff3e2",shadow:"rgba(120,40,15,0.45)"} };
  const BABY_LAVENDER_ARTWORK = { src:"assets/artwork-baby-lavender-overlay.webp", overlaySrc:"assets/artwork-baby-lavender-overlay.webp", iw:1280, ih:1810, safe:{x0:0,y0:0,x1:1,y1:1}, circle:true, windows:[{x0:0.2564,y0:0.2114,x1:0.7612,y1:0.567},{x0:0.0489,y0:0.5551,x1:0.4792,y1:0.875},{x0:0.5401,y0:0.5676,x1:0.9583,y1:0.8778}], ground:"#e3d0f2", colors:{ink:"#7b2d9e",headline:"#7b2d9e",shadow:"rgba(255,248,255,0.9)"} };
  // Batch4 first three (owner approved 2026-12-19); last two dropped.
  const BIRTHDAY_CORAL_ARTWORK = { src:"assets/artwork-birthday-coral-overlay.webp", overlaySrc:"assets/artwork-birthday-coral-overlay.webp", iw:1810, ih:1280, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.0702,y0:0.1953,x1:0.5983,y1:0.7469},{x0:0.616,y0:0.1953,x1:0.9309,y1:0.4633},{x0:0.616,y0:0.4852,x1:0.9298,y1:0.7477}], ground:"#fdf0dd", colors:{ink:"#e0523d",headline:"#e0523d",shadow:"rgba(255,248,238,0.9)"} };
  const WEDDING_EMERALD_ARTWORK = { src:"assets/artwork-wedding-emerald-overlay.webp", overlaySrc:"assets/artwork-wedding-emerald-overlay.webp", iw:1280, ih:1810, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.1672,y0:0.1215,x1:0.832,y1:0.8287}], ground:"#02332a", colors:{ink:"#e8c98a",headline:"#e8c98a",shadow:"rgba(0,35,28,0.55)"} };
  const ANNIVERSARY_NAVY_ARTWORK = { src:"assets/artwork-anniversary-navy-overlay.webp", overlaySrc:"assets/artwork-anniversary-navy-overlay.webp", iw:1810, ih:1280, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.0414,y0:0.1156,x1:0.3376,y1:0.8422},{x0:0.3503,y0:0.1156,x1:0.6492,y1:0.8422},{x0:0.6624,y0:0.1156,x1:0.9608,y1:0.8422}], ground:"#041631", colors:{ink:"#e6c79a",headline:"#e6c79a",shadow:"rgba(2,12,35,0.55)"} };
  // Batch7 classic PNG set (owner approved 2026-12-19): transparent
  // photo windows in the PNG, baked name/caption erased, editable
  // name + caption on top. Baby only in সব.
  const BIRTHDAY_NAVY_CLASSIC_ARTWORK = { src:"assets/artwork-birthday-navy-classic-overlay.webp", overlaySrc:"assets/artwork-birthday-navy-classic-overlay.webp", iw:1280, ih:1810, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.043,y0:0.1177,x1:0.957,y1:0.5641},{x0:0.043,y0:0.5785,x1:0.4898,y1:0.9105},{x0:0.5102,y0:0.5785,x1:0.957,y1:0.9105}], ground:"#041535", colors:{ink:"#d9a84e",headline:"#d9a84e",shadow:"rgba(0,10,30,0.55)"} };
  const WEDDING_IVORY_CLASSIC_ARTWORK = { src:"assets/artwork-wedding-ivory-classic-overlay.webp", overlaySrc:"assets/artwork-wedding-ivory-classic-overlay.webp", iw:1810, ih:1280, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.0376,y0:0.0516,x1:0.4906,y1:0.8359},{x0:0.5094,y0:0.0516,x1:0.9624,y1:0.8359}], ground:"#fcf4ec", colors:{ink:"#a67c2e",headline:"#a67c2e",shadow:"rgba(255,250,240,0.9)"} };
  const ANNIVERSARY_CREAM_CLASSIC_ARTWORK = { src:"assets/artwork-anniversary-cream-classic-overlay.webp", overlaySrc:"assets/artwork-anniversary-cream-classic-overlay.webp", iw:1280, ih:1810, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.0602,y0:0.0392,x1:0.9406,y1:0.4436},{x0:0.0602,y0:0.4514,x1:0.9406,y1:0.8475}], ground:"#f8ece0", colors:{ink:"#4a2020",headline:"#4a2020",shadow:"rgba(255,248,240,0.9)"} };
  const FAMILY_BEIGE_CLASSIC_ARTWORK = { src:"assets/artwork-family-beige-classic-overlay.webp", overlaySrc:"assets/artwork-family-beige-classic-overlay.webp", iw:1810, ih:1280, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.0337,y0:0.0312,x1:0.4945,y1:0.4367},{x0:0.5055,y0:0.0312,x1:0.9669,y1:0.4367},{x0:0.0337,y0:0.4516,x1:0.4945,y1:0.8445},{x0:0.5055,y0:0.4516,x1:0.9669,y1:0.8445}], ground:"#eeddc8", colors:{ink:"#5a4632",headline:"#5a4632",shadow:"rgba(255,248,238,0.9)"} };
  const BABY_CREAM_CLASSIC_ARTWORK = { src:"assets/artwork-baby-cream-classic-overlay.webp", overlaySrc:"assets/artwork-baby-cream-classic-overlay.webp", iw:1280, ih:1810, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.0227,y0:0.137,x1:0.9773,y1:0.5392},{x0:0.0227,y0:0.5459,x1:0.4953,y1:0.984},{x0:0.5055,y0:0.5459,x1:0.9773,y1:0.984}], ground:"#f9f1e8", colors:{ink:"#5a4632",headline:"#5a4632",shadow:"rgba(255,250,244,0.9)"} };
  // Batch8 classic PNG set (owner approved 2026-12-19): transparent
  // photo windows in the PNG, baked name/caption erased, editable
  // name + caption on top. Baby only in সব.
  const BIRTHDAY_IVORY_CORAL_CLASSIC_ARTWORK = { src:"assets/artwork-birthday-ivory-coral-classic-overlay.webp", overlaySrc:"assets/artwork-birthday-ivory-coral-classic-overlay.webp", iw:1810, ih:1280, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.0392,y0:0.0641,x1:0.505,y1:0.8773},{x0:0.5293,y0:0.0633,x1:0.9696,y1:0.4648},{x0:0.5287,y0:0.4844,x1:0.9702,y1:0.8773}], ground:"#fdf6ec", colors:{ink:"#d95f43",headline:"#d95f43",shadow:"rgba(255,248,238,0.9)"} };
  const WEDDING_ROSE_GOLD_CLASSIC_ARTWORK = { src:"assets/artwork-wedding-rose-gold-classic-overlay.webp", overlaySrc:"assets/artwork-wedding-rose-gold-classic-overlay.webp", iw:1280, ih:1810, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.0297,y0:0.016,x1:0.9703,y1:0.5182},{x0:0.0297,y0:0.6122,x1:0.9711,y1:0.9586}], ground:"#fdf8f2", colors:{ink:"#b76e79",headline:"#b76e79",shadow:"rgba(255,248,244,0.9)"} };
  const ANNIVERSARY_BURGUNDY_CLASSIC_ARTWORK = { src:"assets/artwork-anniversary-burgundy-classic-overlay.webp", overlaySrc:"assets/artwork-anniversary-burgundy-classic-overlay.webp", iw:1810, ih:1280, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.0083,y0:0.0477,x1:0.2564,y1:0.8578},{x0:0.2906,y0:0.0156,x1:0.7083,y1:0.8578},{x0:0.7459,y0:0.0578,x1:0.9912,y1:0.8578}], ground:"#43091a", colors:{ink:"#e8c98a",headline:"#e8c98a",shadow:"rgba(40,0,10,0.55)"} };
  const FAMILY_OLIVE_CLASSIC_ARTWORK = { src:"assets/artwork-family-olive-classic-overlay.webp", overlaySrc:"assets/artwork-family-olive-classic-overlay.webp", iw:1280, ih:1810, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.0859,y0:0.1044,x1:0.4961,y1:0.5116},{x0:0.5047,y0:0.1044,x1:0.9148,y1:0.5116},{x0:0.0859,y0:0.5177,x1:0.4961,y1:0.9166},{x0:0.5047,y0:0.5177,x1:0.9148,y1:0.9166}], ground:"#f3e9d7", colors:{ink:"#5c6238",headline:"#5c6238",shadow:"rgba(255,250,240,0.9)"} };
  const BABY_SKY_CLASSIC_ARTWORK = { src:"assets/artwork-baby-sky-classic-overlay.webp", overlaySrc:"assets/artwork-baby-sky-classic-overlay.webp", iw:1810, ih:1280, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.0414,y0:0.0437,x1:0.4978,y1:0.8602},{x0:0.5133,y0:0.0437,x1:0.958,y1:0.468},{x0:0.5133,y0:0.4844,x1:0.958,y1:0.8602}], ground:"#eef6fb", colors:{ink:"#a67c2e",headline:"#a67c2e",shadow:"rgba(255,250,244,0.9)"} };

  // Batch27 Pinterest-save style set (owner approved 2026-12-19):
  // transparent photo windows, editable name + caption on top.
  // Baby only in সব.
  const WEDDING_FLORAL_BURST_ARTWORK = { src:"assets/artwork-wedding-floral-burst-overlay.webp", overlaySrc:"assets/artwork-wedding-floral-burst-overlay.webp", iw:1280, ih:1810, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.2273,y0:0.1442,x1:0.7727,y1:0.8116}], ground:"#eef3e6", colors:{ink:"#7a4a72",headline:"#7a4a72",shadow:"rgba(255,250,240,0.9)"} };
  const WEDDING_OLIVE_PANEL_ARTWORK = { src:"assets/artwork-wedding-olive-panel-overlay.webp", overlaySrc:"assets/artwork-wedding-olive-panel-overlay.webp", iw:1280, ih:1810, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0,y0:0,x1:1,y1:0.5575},{x0:0.0828,y0:0.4122,x1:0.4562,y1:0.7646},{x0:0.5438,y0:0.4122,x1:0.9172,y1:0.7646}], ground:"#453d28", colors:{ink:"#f3ead8",headline:"#f3ead8",shadow:"rgba(30,25,10,0.55)"} };
  const WEDDING_FILMSTRIP_ARTWORK = { src:"assets/artwork-wedding-filmstrip-overlay.webp", overlaySrc:"assets/artwork-wedding-filmstrip-overlay.webp", iw:1280, ih:1810, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.0742,y0:0.1055,x1:0.2258,y1:0.6348},{x0:0.2492,y0:0.0669,x1:0.4008,y1:0.6348},{x0:0.4242,y0:0.1166,x1:0.5758,y1:0.6348},{x0:0.5992,y0:0.0779,x1:0.7508,y1:0.6348},{x0:0.7742,y0:0.1276,x1:0.9258,y1:0.6348}], ground:"#f3e7cf", colors:{ink:"#4a3421",headline:"#4a3421",shadow:"rgba(255,250,240,0.9)"} };
  const WEDDING_MUSTARD_BARS_ARTWORK = { src:"assets/artwork-wedding-mustard-bars-overlay.webp", overlaySrc:"assets/artwork-wedding-mustard-bars-overlay.webp", iw:1280, ih:1810, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.0883,y0:0,x1:0.9117,y1:1},{x0:0.282,y0:0.2768,x1:0.718,y1:0.6624},{x0:0.1297,y0:0.6801,x1:0.4484,y1:0.9552},{x0:0.5516,y0:0.6801,x1:0.8703,y1:0.9552}], ground:"#d9a521", colors:{ink:"#ffffff",headline:"#ffffff",shadow:"rgba(60,40,0,0.55)"} };
  const BABY_NEWBORN_SCATTERED_ARTWORK = { src:"assets/artwork-baby-newborn-scattered-overlay.webp", overlaySrc:"assets/artwork-baby-newborn-scattered-overlay.webp", iw:1280, ih:1810, safe:{x0:0,y0:0,x1:1,y1:1}, windows:[{x0:0.0945,y0:0.0945,x1:0.4289,y1:0.3917},{x0:0.5008,y0:0.0724,x1:0.8742,y1:0.2757},{x0:0.5516,y0:0.3099,x1:0.882,y1:0.6072},{x0:0.118,y0:0.437,x1:0.4328,y1:0.6597},{x0:0.0711,y0:0.7077,x1:0.5148,y1:0.9276},{x0:0.5672,y0:0.658,x1:0.9055,y1:0.9055}], ground:"#f3e7cf", colors:{ink:"#5a4632",headline:"#5a4632",shadow:"rgba(255,250,240,0.9)"} };
  const FOUR_NEW_ARTWORK = {
    "birthday-balloon": BALLOON_ARTWORK,
    "anniversary-red": ANNIVERSARY_ARTWORK,
    "family-tree": FAMILY_TREE_ARTWORK,
    "nikah-mehndi": NIKAH_ARTWORK,
    "anniversary-gold-vertical": ANNIVERSARY_GOLD_VERTICAL_ARTWORK,
    "anniversary-gold-landscape": ANNIVERSARY_GOLD_LANDSCAPE_ARTWORK,
    "anniversary-hero-vertical": ANNIVERSARY_HERO_ARTWORK,
    "anniversary-hero-landscape": ANNIVERSARY_HERO_LANDSCAPE_ARTWORK,
    "birthday-three": BIRTHDAY_THREE_ARTWORK,
    "pin-birthday-polaroid": PIN_BIRTHDAY_ARTWORK,
    "pin-wedding-arch": PIN_WEDDING_ARTWORK,
    "pin-family-collage": PIN_FAMILY_ARTWORK,
    "pin-anniversary-timeline": PIN_ANNIVERSARY_ARTWORK,
    "pin-baby-year": PIN_BABY_ARTWORK,
    "wedding-reception": WEDDING_RECEPTION_ARTWORK,
    "pin2-birthday-polaroid5": PIN2_BIRTHDAY_ARTWORK,
    "pin2-wedding-film": PIN2_WEDDING_ARTWORK,
    "pin2-baby-months": PIN2_BABY_ARTWORK,
    "pin2-family-nine": PIN2_FAMILY_ARTWORK,
    "my-family": MY_FAMILY_ARTWORK,
    "birthday-polaroid-tape": BIRTHDAY_POLAROID_TAPE_ARTWORK,
    "birthday-polaroid4": BIRTHDAY_POLAROID4_ARTWORK,
    "wedding-polaroid3": WEDDING_POLAROID3_ARTWORK,
    "family-polaroid5": FAMILY_POLAROID5_ARTWORK,
    "anniversary-polaroid4": ANNIVERSARY_POLAROID4_ARTWORK,
    "birthday-rich-fresh": BIRTHDAY_RICH_ARTWORK,
    "wedding-rich-fresh": WEDDING_RICH_ARTWORK,
    "anniversary-rich-fresh": ANNIVERSARY_RICH_ARTWORK,
    "family-rich-fresh": FAMILY_RICH_ARTWORK,
    "baby-rich-fresh": BABY_RICH_ARTWORK,
    "birthday-teal-gold": BIRTHDAY_TEAL_ARTWORK,
    "wedding-rose-arch": WEDDING_ROSE_ARCH_ARTWORK,
    "anniversary-burgundy": ANNIVERSARY_BURGUNDY_ARTWORK,
    "family-terracotta-grid": FAMILY_TERRACOTTA_GRID_ARTWORK,
    "baby-lavender": BABY_LAVENDER_ARTWORK,
    "birthday-coral": BIRTHDAY_CORAL_ARTWORK,
    "wedding-emerald": WEDDING_EMERALD_ARTWORK,
    "anniversary-navy": ANNIVERSARY_NAVY_ARTWORK,
    "birthday-navy-classic": BIRTHDAY_NAVY_CLASSIC_ARTWORK,
    "wedding-ivory-classic": WEDDING_IVORY_CLASSIC_ARTWORK,
    "anniversary-cream-classic": ANNIVERSARY_CREAM_CLASSIC_ARTWORK,
    "family-beige-classic": FAMILY_BEIGE_CLASSIC_ARTWORK,
    "baby-cream-classic": BABY_CREAM_CLASSIC_ARTWORK,
    "birthday-ivory-coral-classic": BIRTHDAY_IVORY_CORAL_CLASSIC_ARTWORK,
    "wedding-rose-gold-classic": WEDDING_ROSE_GOLD_CLASSIC_ARTWORK,
    "anniversary-burgundy-classic": ANNIVERSARY_BURGUNDY_CLASSIC_ARTWORK,
    "family-olive-classic": FAMILY_OLIVE_CLASSIC_ARTWORK,
    "baby-sky-classic": BABY_SKY_CLASSIC_ARTWORK,
    "wedding-floral-burst": WEDDING_FLORAL_BURST_ARTWORK,
    "wedding-olive-panel": WEDDING_OLIVE_PANEL_ARTWORK,
    "wedding-filmstrip": WEDDING_FILMSTRIP_ARTWORK,
    "wedding-mustard-bars": WEDDING_MUSTARD_BARS_ARTWORK,
    "baby-newborn-scattered": BABY_NEWBORN_SCATTERED_ARTWORK,
  };
  const ENGLISH_MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  const ENGLISH_WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Maps artwork fractions to sheet percentages for a sheet of the given
  // aspect (width/height in any unit), following the same centred
  // cover-fit the canvas exporter applies to the artwork image itself.
  function artworkCoverMap(aspectW, aspectH, iw = ARTWORK_IW, ih = ARTWORK_IH, pad = null) {
    const s = Math.max(aspectW / iw, aspectH / ih);
    const rw = iw * s;
    const rh = ih * s;
    const ox = (aspectW - rw) / 2;
    const oy = (aspectH - rh) / 2;
    const px = pad ? pad.x0 : 0;
    const py = pad ? pad.y0 : 0;
    const pw = pad ? pad.w : 1;
    const ph = pad ? pad.h : 1;
    return {
      x: (fx) => ((ox + (px + fx * pw) * rw) / aspectW) * 100,
      y: (fy) => ((oy + (py + fy * ph) * rh) / aspectH) * 100,
      w: (f) => ((f * pw * rw) / aspectW) * 100,
      h: (f) => ((f * ph * rh) / aspectH) * 100,
    };
  }

  // Like artworkCoverMap, but the scale is capped so the artwork's
  // safe rect always fits inside the sheet — at wider print sizes the
  // design letterboxes slightly instead of cover-cropping its windows
  // / text away. Returns the same x/y/w/h mapping plus rect(), the
  // artwork image's own box in sheet percentages (for positioning the
  // overlay <img> exactly, instead of object-fit: cover).
  function artworkSafeMap(aspectW, aspectH, iw, ih, safe, pad = null) {
    const px = pad ? pad.x0 : 0;
    const py = pad ? pad.y0 : 0;
    const pw = pad ? pad.w : 1;
    const ph = pad ? pad.h : 1;
    const safeW = (safe.x1 - safe.x0) * pw;
    const safeH = (safe.y1 - safe.y0) * ph;
    const cover = Math.max(aspectW / iw, aspectH / ih);
    const fit = Math.min(aspectW / (safeW * iw), aspectH / (safeH * ih));
    const sc = Math.min(cover, fit);
    const rw = iw * sc;
    const rh = ih * sc;
    const ox = (aspectW - rw) / 2;
    const oy = (aspectH - rh) / 2;
    return {
      x: (fx) => ((ox + (px + fx * pw) * rw) / aspectW) * 100,
      y: (fy) => ((oy + (py + fy * ph) * rh) / aspectH) * 100,
      w: (f) => ((f * pw * rw) / aspectW) * 100,
      h: (f) => ((f * ph * rh) / aspectH) * 100,
      rect: () => ({
        left: (ox / aspectW) * 100,
        top: (oy / aspectH) * 100,
        width: (rw / aspectW) * 100,
        height: (rh / aspectH) * 100,
      }),
    };
  }

  function positionArtBox(el, map, fx0, fy0, fx1, fy1) {
    el.style.position = "absolute";
    el.style.left = `${map.x(fx0)}%`;
    el.style.top = `${map.y(fy0)}%`;
    el.style.width = `${map.x(fx1) - map.x(fx0)}%`;
    el.style.height = `${map.y(fy1) - map.y(fy0)}%`;
    el.style.margin = "0";
  }

  // Photo-behind-design (owner, 2026-12-15 evening): a window photo box
  // is drawn slightly larger than its window so the design's frame /
  // outline (the overlay artwork painted over it) covers the photo's
  // edge with no pale gap. dx/dy are artwork fractions.
  function expandedArtRect(rect, dx, dy) {
    return {
      x0: rect.x0 - dx,
      y0: rect.y0 - dy,
      x1: rect.x1 + dx,
      y1: rect.y1 + dy,
    };
  }

  // ---------------------------------------------------------------------
  // Details (তথ্য সারি) system: optional extra editable fields a template
  // can declare via `detailsFields`. Values live in data.details and render
  // as an icon row along the bottom of the artwork. The key "date" is
  // special: it puts the main date field into the icon row (calendar icon)
  // and has no separate editor input. "parents" has no icon — templates
  // render it as a text line.
  // ---------------------------------------------------------------------
  const DETAIL_FIELD_DEFS = {
    birthTime: { label: "জন্ম সময়", icon: "clock", placeholder: "যেমন: রাত ৯:৩০" },
    birthDay: { label: "জন্মের দিন", icon: null, placeholder: "যেমন: Sunday" },
    weight: { label: "ওজন", icon: "scale", placeholder: "যেমন: ৩.২ কেজি" },
    height: { label: "উচ্চতা", icon: "ruler", placeholder: "যেমন: ৫০ সেমি" },
    bloodGroup: { label: "রক্তের গ্রুপ", icon: "blood", placeholder: "যেমন: B+" },
    hospital: { label: "হাসপাতাল", icon: "hospital", placeholder: "যেমন: ঢাকা মেডিকেল কলেজ হাসপাতাল" },
    doctor: { label: "ডাক্তার", icon: "doctor", placeholder: "যেমন: ডা. ফারহানা আহমেদ" },
    parents: { label: "বাবা-মায়ের নাম", icon: null, placeholder: "যেমন: বাবা মোঃ রফিকুল ইসলাম ও মা শারমিন আক্তার" },
    photoName1: { label: "প্রথম ছবির নাম", icon: null, placeholder: "যেমন: Tania ♡" },
    photoName2: { label: "দ্বিতীয় ছবির নাম", icon: null, placeholder: "যেমন: Afrin ♡" },
    photoName3: { label: "তৃতীয় ছবির নাম", icon: null, placeholder: "যেমন: Zoty ♡" },
  };

  const DETAIL_ICON_PATHS = {
    calendar:
      '<rect x="3" y="4.5" width="18" height="17" rx="2"/><line x1="16" y1="2.5" x2="16" y2="6.5"/><line x1="8" y1="2.5" x2="8" y2="6.5"/><line x1="3" y1="10" x2="21" y2="10"/>',
    clock: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',
    scale:
      '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8.5 10a3.5 3.5 0 0 1 7 0"/><line x1="12" y1="10" x2="13.8" y2="7.6"/>',
    ruler:
      '<rect x="2" y="9" width="20" height="6.5" rx="1.5"/><line x1="6.5" y1="9" x2="6.5" y2="12.5"/><line x1="11" y1="9" x2="11" y2="12.5"/><line x1="15.5" y1="9" x2="15.5" y2="12.5"/>',
    blood: '<path d="M12 3s6.6 6.8 6.6 11a6.6 6.6 0 0 1-13.2 0C5.4 9.8 12 3 12 3z"/>',
    hospital:
      '<rect x="4" y="4" width="16" height="17" rx="1.5"/><path d="M12 8v6M9 11h6"/><line x1="10" y1="21" x2="10" y2="17.5"/><line x1="14" y1="21" x2="14" y2="17.5"/>',
    doctor:
      '<path d="M5.5 3v5a4 4 0 0 0 8 0V3"/><path d="M9.5 15.5v1a5 5 0 0 0 10 0V13"/><circle cx="19.5" cy="10" r="2.4"/><line x1="3.5" y1="3" x2="7" y2="3"/><line x1="12" y1="3" x2="15.5" y2="3"/>',
  };

  function detailIconSvg(icon, color) {
    const inner = DETAIL_ICON_PATHS[icon];
    if (!inner) return "";
    const stroke = color || "currentColor";
    return `<svg viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  }

  // Ordered items for the artwork icon row: the main date first (when the
  // template declares "date"), then the declared detail fields in def order.
  function collectDetailItems(template, data) {
    const declared = Array.isArray(template.detailsFields) ? template.detailsFields : [];
    const items = [];
    if (declared.includes("date")) {
      const v = (data.date || "").trim();
      if (v) items.push({ key: "date", icon: "calendar", value: v });
    }
    const det = data.details || {};
    Object.keys(DETAIL_FIELD_DEFS).forEach((key) => {
      if (key === "parents" || key === "birthDay" || key.startsWith("photoName") || !declared.includes(key)) return;
      const v = (det[key] || "").trim();
      if (v) items.push({ key, icon: DETAIL_FIELD_DEFS[key].icon, value: v });
    });
    return items;
  }

  const MONTH_LABELS_12 = [
    "১ম মাস", "২য় মাস", "৩য় মাস", "৪র্থ মাস", "৫ম মাস", "৬ষ্ঠ মাস",
    "৭ম মাস", "৮ম মাস", "৯ম মাস", "১০ম মাস", "১১শ মাস", "১২শ মাস",
  ];

  const BANGLA_MONTHS = [
    "জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন",
    "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর",
  ];
  const ENGLISH_MONTHS = [
    "january", "february", "march", "april", "may", "june",
    "july", "august", "september", "october", "november", "december",
  ];
  const BANGLA_WEEKDAYS_SHORT = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"];

  function banglaDigitsToEnglish(str) {
    const bn = "০১২৩৪৫৬৭৮৯";
    return String(str).replace(/[০-৯]/g, (d) => String(bn.indexOf(d)));
  }

  // Parse a free-text Bangla/English date ("২১ এপ্রিল ২০২৬", "21 April 2026")
  // into { year, month (0-based), day } for the calendar templates. Returns
  // null when the text has no recognisable month name + year.
  function parseDateParts(text) {
    if (!text) return null;
    const t = banglaDigitsToEnglish(String(text)).toLowerCase();
    let month = -1;
    BANGLA_MONTHS.forEach((m, i) => {
      if (month < 0 && t.includes(banglaDigitsToEnglish(m))) month = i;
    });
    if (month < 0) {
      ENGLISH_MONTHS.forEach((m, i) => {
        if (month < 0 && t.includes(m)) month = i;
      });
    }
    let year = null;
    let day = null;
    (t.match(/\d+/g) || []).forEach((n) => {
      const v = parseInt(n, 10);
      if (v >= 1900 && v <= 2100) year = v;
      else if (v >= 1 && v <= 31 && day === null) day = v;
    });
    if (month < 0 || !year) return null;
    return { year, month, day };
  }

  const FRAME_MESSAGE_PRESETS = [
    "আমাদের প্রিয় মুহূর্তের অমূল্য স্মৃতি।",
    "সময়ের ফ্রেমে বাঁধা একটি সুন্দর গল্প।",
    "ছোট্ট হাসি, বড় ভালোবাসা ও অফুরন্ত আনন্দ।",
    "একসাথে কাটানো সুন্দর দিনের চিরস্মরণীয় স্মৃতি।",
  ];

  const WISH_MESSAGE_PRESETS = {
    birthday: [
      "তোমার প্রতিটি দিন ভরে উঠুক হাসি, সুস্থতা ও ভালোবাসায়।",
      "জন্মদিনের শুভেচ্ছা ও দোয়া — সামনের প্রতিটি বছর হোক আরও উজ্জ্বল।",
      "আমাদের আয়োজনে আপনার সপরিবার উপস্থিতি আনন্দ বাড়িয়ে দেবে।",
    ],
    akika: [
      "আমাদের সন্তানের আকিকা ও দোয়া মাহফিলে আপনার সপরিবার উপস্থিতি একান্ত কাম্য।",
      "নবজাতকের জন্য দোয়া ও ভালোবাসা জানাতে আমাদের অনুষ্ঠানে আমন্ত্রণ রইল।",
      "সবার দোয়া ও উপস্থিতিতে অনুষ্ঠানটি সুন্দর হয়ে উঠুক।",
    ],
    anniversary: [
      "একসাথে পথচলার আরও একটি সুন্দর বছর পূর্ণ হলো ভালোবাসা ও বিশ্বাসে।",
      "সারাজীবন হাতে হাত রেখে সুস্থ ও সুন্দর থাকার শুভকামনা।",
      "আমাদের বিশেষ দিনটি আপনাদের সবার দোয়া ও ভালোবাসায় উদ্‌যাপন করতে চাই।",
    ],
    wedding: [
      "আমাদের শুভ বিবাহ ও ওয়ালিমা অনুষ্ঠানে আপনার সানন্দ উপস্থিতি কামনা করছি।",
      "নতুন জীবনের শুভ সূচনায় আপনার দোয়া ও আন্তরিক উপস্থিতি আমাদের পাথেয়।",
      "সপরিবারে উপস্থিত থেকে আমাদের আনন্দ ভাগ করে নেওয়ার সাদর আমন্ত্রণ।",
    ],
    "mukhe-bhaat": [
      "আমাদের সোনামণির শুভ অন্নপ্রাশন ও মুখে ভাত অনুষ্ঠানে আপনার সপরিবার উপস্থিতি কাম্য।",
      "প্রিয় ছোট্ট অতিথিকে আশীর্বাদ ও দোয়া জানাতে আমাদের ঘরোয়া আয়োজনে সাদর আমন্ত্রণ।",
    ],
    eid: [
      "ঈদের পবিত্র আনন্দ আপনার ও আপনার পরিবারের সবার জীবনে বয়ে আনুক শান্তি ও সমৃদ্ধি।",
      "তাক্বাব্বালাল্লাহু মিন্না ওয়া মিনকুম — পরিবার ও প্রিয়জনদের নিয়ে কাটুক আনন্দময় ঈদ।",
    ],
    "shop-opening": [
      "আমাদের নতুন প্রতিষ্ঠানের শুভ উদ্বোধনী অনুষ্ঠানে আপনার সাদর আমন্ত্রণ রইল।",
      "দোয়া ও ভালোবাসা নিয়ে নতুন পথচলার আনন্দময় শুরুতে সাথে থাকার অনুরোধ।",
    ],
    congratulations: [
      "আপনার এই অসাধারণ সাফল্যে জানাই আন্তরিক অভিনন্দন ও শুভকামনা।",
      "কঠোর পরিশ্রম ও মেধার এই সুন্দর অর্জনে সামনের পথ আরও উজ্জ্বল হোক।",
    ],
    "thank-you": [
      "আপনার আন্তরিক সহযোগিতা, সময় ও ভালোবাসার জন্য রইল অসংখ্য ধন্যবাদ।",
      "সবসময় পাশে থাকার জন্য আমাদের পক্ষ থেকে আন্তরিক কৃতজ্ঞতা ও শুভকামনা।",
    ],
  };

  function getPrintSizeById(sizeId) {
    return PRINT_SIZES.find((s) => s.id === sizeId) || PRINT_SIZES[PRINT_SIZES.length - 1];
  }

  function getOrientedFrameSize(sizeId, orientation) {
    const base = getPrintSizeById(sizeId);
    if (orientation === "landscape") {
      return { ...base, widthIn: base.heightIn, heightIn: base.widthIn };
    }
    return base;
  }

  function loadSavedUser() {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.email === "string" && parsed.email) return parsed;
      return null;
    } catch (e) {
      return null;
    }
  }

  function isOwnerUser(user) {
    return Boolean(
      user && user.email && user.email.trim().toLowerCase() === OWNER_EMAIL
    );
  }

  // The header switch is gone: the mode now comes from who is logged in.
  // Owner email -> admin (সাজানো) mode; anyone else / logged out -> public.
  function loadInitialViewMode() {
    if (!isOwnerUser(loadSavedUser())) return "view";
    try {
      return localStorage.getItem(VIEW_MODE_STORAGE_KEY) === "view" ? "view" : "arrange";
    } catch (e) {
      return "arrange";
    }
  }

  // =========================================================================
  // 1. Inline SVG Sample Placeholders
  // =========================================================================
  function makeSampleSvg(bg1, bg2, iconColor, labelText, motif) {
    let motifMarkup = "";
    if (motif === "baby") {
      motifMarkup = `
        <circle cx="150" cy="122" r="44" fill="${iconColor}" opacity="0.22"/>
        <circle cx="150" cy="112" r="24" fill="${iconColor}" opacity="0.85"/>
        <path d="M108 176c6-24 22-36 42-36s36 12 42 36" fill="${iconColor}" opacity="0.72"/>
        <circle cx="142" cy="109" r="2.8" fill="#ffffff"/>
        <circle cx="158" cy="109" r="2.8" fill="#ffffff"/>
        <path d="M144 119c3.5 3.5 8.5 3.5 12 0" stroke="#ffffff" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      `;
    } else if (motif === "star") {
      motifMarkup = `
        <circle cx="150" cy="130" r="48" fill="${iconColor}" opacity="0.18"/>
        <path d="M150 88l12 26 28 4-20 20 5 28-25-13-25 13 5-28-20-20 28-4z" fill="${iconColor}" opacity="0.82"/>
      `;
    } else if (motif === "heart") {
      motifMarkup = `
        <circle cx="150" cy="130" r="48" fill="${iconColor}" opacity="0.18"/>
        <path d="M150 166s-38-24-38-50c0-13 10-23 22-23 7 0 13 4 16 9 3-5 9-9 16-9 12 0 22 10 22 23 0 26-38 50-38 50z" fill="${iconColor}" opacity="0.84"/>
      `;
    } else if (motif === "cake") {
      motifMarkup = `
        <circle cx="150" cy="132" r="50" fill="${iconColor}" opacity="0.16"/>
        <rect x="112" y="126" width="76" height="40" rx="8" fill="${iconColor}" opacity="0.85"/>
        <rect x="124" y="106" width="52" height="22" rx="6" fill="${iconColor}" opacity="0.65"/>
        <rect x="147" y="88" width="6" height="18" rx="2" fill="${iconColor}"/>
        <circle cx="150" cy="83" r="5" fill="#f59e0b"/>
      `;
    } else {
      motifMarkup = `
        <rect x="96" y="86" width="108" height="84" rx="14" fill="${iconColor}" opacity="0.22"/>
        <circle cx="132" cy="116" r="11" fill="${iconColor}" opacity="0.85"/>
        <path d="M104 160l28-28 20 18 16-14 28 24z" fill="${iconColor}" opacity="0.78"/>
      `;
    }

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${bg1}"/>
            <stop offset="100%" stop-color="${bg2}"/>
          </linearGradient>
        </defs>
        <rect width="300" height="300" fill="url(#g)"/>
        ${motifMarkup}
        <text x="150" y="232" text-anchor="middle" font-family="'Noto Sans Bengali', sans-serif" font-size="17" font-weight="600" fill="${iconColor}" opacity="0.9">
          ${labelText}
        </text>
      </svg>
    `.trim();

    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  const SAMPLES = {
    baby1: makeSampleSvg("#e0f2fe", "#dbeafe", "#0284c7", "মিষ্টি হাসি", "baby"),
    baby2: makeSampleSvg("#fef3c7", "#fde68a", "#d97706", "প্রিয় খেলা", "star"),
    baby3: makeSampleSvg("#fce7f3", "#fbcfe8", "#db2777", "ছোট্ট হাত", "heart"),
    baby4: makeSampleSvg("#dcfce7", "#bbf7d0", "#059669", "প্রথম ধাপ", "photo"),
    family1: makeSampleSvg("#e0e7ff", "#c7d2fe", "#4338ca", "পারিবারিক ছবি", "photo"),
    family2: makeSampleSvg("#fef3c7", "#fed7aa", "#b45309", "পারিবারিক মুহূর্ত", "heart"),
    polaroid1: makeSampleSvg("#f1f5f9", "#e2e8f0", "#334155", "আপনার প্রিয় ছবি", "photo"),
    travel1: makeSampleSvg("#cffafe", "#a5f3fc", "#0e7490", "পাহাড়", "photo"),
    travel2: makeSampleSvg("#fef9c3", "#fef08a", "#a16207", "সূর্যাস্ত", "star"),
    travel3: makeSampleSvg("#dcfce7", "#bbf7d0", "#15803d", "সবুজ বন", "photo"),
    travel4: makeSampleSvg("#e0e7ff", "#c7d2fe", "#4f46e5", "সমুদ্র", "heart"),
    birthday1: makeSampleSvg("#fae8ff", "#f5d0fe", "#a21caf", "জন্মদিনের আনন্দ", "cake"),
    birthday2: makeSampleSvg("#fef3c7", "#fde68a", "#d97706", "জন্মদিনের হাসি", "star"),
    birthday3: makeSampleSvg("#e0f2fe", "#bae6fd", "#0284c7", "জন্মদিনের ভালোবাসা", "heart"),
    invite1: makeSampleSvg("#ecfdf5", "#d1fae5", "#047857", "আকিকা স্মৃতি", "star"),
    invite2: makeSampleSvg("#fef3c7", "#fde68a", "#b45309", "আকিকার আনন্দ", "baby"),
    invite3: makeSampleSvg("#e0e7ff", "#c7d2fe", "#4338ca", "আকিকার দোয়া", "heart"),
    couple1: makeSampleSvg("#ffe4e6", "#fecdd3", "#be123c", "ভালোবাসার মুহূর্ত", "heart"),
    couple2: makeSampleSvg("#fff1f2", "#ffe4e6", "#e11d48", "যুগল মুহূর্ত", "photo"),
    couple3: makeSampleSvg("#fef3c7", "#fde68a", "#b45309", "যুগল হাসি", "star"),
    wedding1: makeSampleSvg("#fef3c7", "#fde68a", "#92400e", "বিয়ের মুহূর্ত", "heart"),
    wedding2: makeSampleSvg("#fce7f3", "#fbcfe8", "#be185d", "বিয়ের আনন্দ", "star"),
    wedding3: makeSampleSvg("#ecfdf5", "#d1fae5", "#047857", "বিয়ের স্মৃতি", "photo"),
    eid1: makeSampleSvg("#ecfdf5", "#d1fae5", "#047857", "ঈদের আনন্দ", "star"),
    eid2: makeSampleSvg("#fefce8", "#fef08a", "#a16207", "ঈদের চাঁদ রাত", "star"),
    shop1: makeSampleSvg("#eff6ff", "#dbeafe", "#1d4ed8", "নতুন শোরুম", "photo"),
    shop2: makeSampleSvg("#fef3c7", "#fde68a", "#b45309", "শুভ উদ্বোধন", "star"),
    congrats1: makeSampleSvg("#fae8ff", "#f3e8ff", "#9333ea", "সাফল্যের মুহূর্ত", "star"),
    thanks1: makeSampleSvg("#fff1f2", "#ffe4e6", "#be123c", "আন্তরিক কৃতজ্ঞতা", "heart"),
  };

  // Plain gradient placeholder (no icon/label) — for full-bleed hero
  // slots where a centred label would sit over the design's own text.
  function makePlainSampleSvg(bg1, bg2) {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${bg1}"/>
            <stop offset="100%" stop-color="${bg2}"/>
          </linearGradient>
        </defs>
        <rect width="300" height="300" fill="url(#g)"/>
      </svg>
    `.trim();
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  // BR Day placeholders (owner, 2026-12-15 evening: the four window
  // photos were cut). The shared samples' long labels ("জন্মদিনের
  // ভালোবাসা", "ভালোবাসার মুহূর্ত") overflow the narrow portrait
  // windows and get cropped; these short labels stay fully inside,
  // and the hero is a plain gradient so no placeholder text sits over
  // the calendar / name / message.
  const BRDAY_SAMPLES = [
    makePlainSampleSvg("#fae8ff", "#f5d0fe"),
    makeSampleSvg("#fef3c7", "#fde68a", "#d97706", "ছবি ১", "star"),
    makeSampleSvg("#e0f2fe", "#bae6fd", "#0284c7", "ছবি ২", "heart"),
    makeSampleSvg("#e0f2fe", "#dbeafe", "#0284c7", "ছবি ৩", "baby"),
    makeSampleSvg("#ffe4e6", "#fecdd3", "#be123c", "ছবি ৪", "heart"),
  ];
  // Short-label placeholders for the scrapbook polaroids / princess
  // brush shape (long shared labels would overflow the windows).
  const SCRAPBOOK_SAMPLES = [
    makeSampleSvg("#fce7f3", "#fbcfe8", "#db2777", "ছবি ১", "heart"),
    makeSampleSvg("#fae8ff", "#f5d0fe", "#a21caf", "ছবি ২", "cake"),
    makeSampleSvg("#fff1f2", "#ffe4e6", "#e11d48", "ছবি ৩", "star"),
  ];
  const PRINCESS_SAMPLES = [
    makeSampleSvg("#fdf2f8", "#fce7f3", "#db2777", "মিষ্টি হাসি", "baby"),
  ];
  const FOUR_NEW_SAMPLES = [
    makeSampleSvg("#fef3c7", "#fde68a", "#d97706", "ছবি ১", "cake"),
    makeSampleSvg("#ffe4e6", "#fecdd3", "#be123c", "ছবি ২", "heart"),
    makeSampleSvg("#ecfccb", "#d9f99d", "#4d7c0f", "ছবি ৩", "star"),
  ];
  // Single-photo designs (anniversary / nikah): unnumbered label —
  // they used to borrow FOUR_NEW_SAMPLES[1] and showed "ছবি ২"
  // while the photo editor title said "ছবি ১" (live check).
  const ANNIVERSARY_SAMPLE = makeSampleSvg("#ffe4e6", "#fecdd3", "#be123c", "ছবি", "heart");
  const NIKAH_SAMPLE = makeSampleSvg("#fef3c7", "#fde68a", "#b45309", "ছবি", "heart");
  const BRDAY_OLD_SAMPLES = [
    SAMPLES.birthday1, SAMPLES.birthday2, SAMPLES.birthday3, SAMPLES.baby1, SAMPLES.couple1,
  ];

  function defineFrameTemplate({
    id,
    frameCategory,
    sizeId,
    title,
    description,
    layout,
    name,
    date,
    message,
    theme,
    font,
    photos,
    labels,
    headline,
    detailsFields,
    detailDefaults,
    calendarDefault,
    fontRoles,
    artwork,
    photoTransforms,
    artworkOrientation,
  }) {
    const sizeObj = getPrintSizeById(sizeId);
    return {
      id,
      category: "frame",
      frameCategory,
      categoryLabel: `ছবির ফ্রেম • ${sizeObj.code}`,
      sizeId: sizeObj.id,
      title,
      description,
      featured: false,
      layout,
      slots: photos.length,
      price: "৳৩০০",
      sizeTag: sizeObj.label,
      labels: labels || { name: "নাম / শিরোনাম", date: "তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      ...(detailsFields ? { detailsFields } : {}),
      ...(calendarDefault ? { calendarDefault } : {}),
      ...(fontRoles ? { fontRoles } : {}),
      ...(artwork ? { artwork } : {}),
      ...(artworkOrientation ? { artworkOrientation } : {}),
      defaults: {
        name,
        date,
        message,
        theme,
        font,
        photos,
        ...(photoTransforms ? { photoTransforms } : {}),
        ...(headline !== undefined ? { headline } : {}),
        ...(detailDefaults ? { details: detailDefaults } : {}),
        ...(artworkOrientation ? { orientation: artworkOrientation } : {}),
      },
    };
  }

  // =========================================================================
  // 2. Template Catalog
  // =========================================================================
  const TEMPLATES = [
    // --- 3R ---
    {
      id: "frame-3r-mini-polaroid",
      category: "frame",
      frameCategory: "family",
      categoryLabel: "ছবির ফ্রেম • 3R",
      sizeId: "3R",
      title: "মিনি পকেট মেমোরি প্রিন্ট",
      description: "৩.৫×৫ ইঞ্চি ওয়ালেট বা ডেস্ক ফ্রেমের জন্য ১ ছবির ক্লাসিক প্রিন্ট।",
      featured: false,
      layout: "single",
      slots: 1,
      price: "৳৩০০",
      sizeTag: "3R (৩.৫×৫ ইঞ্চি)",
      labels: { name: "ছবির শিরোনাম / নাম", date: "তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      defaults: {
        name: "মিষ্টি সকাল",
        date: "০৫ মার্চ ২০২৬",
        message: "ছোট্ট ফ্রেমে ধরে রাখা প্রিয় হাসি।",
        theme: "classic",
        font: "hind",
        photos: [SAMPLES.polaroid1],
      },
    },
    {
      id: "frame-3r-duo",
      category: "frame",
      frameCategory: "couple",
      categoryLabel: "ছবির ফ্রেম • 3R",
      sizeId: "3R",
      title: "মিনি যুগল ২-ছবির ফ্রেম",
      description: "ছোট টেবিল বা গিফট বক্সের জন্য পাশাপাশি ২ ছবির 3R প্রিন্ট।",
      featured: false,
      layout: "grid-2",
      slots: 2,
      price: "৳৩০০",
      sizeTag: "3R (৩.৫×৫ ইঞ্চি)",
      labels: { name: "নাম / শিরোনাম", date: "তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      defaults: {
        name: "প্রিয় দুটি মুহূর্ত",
        date: "১৪ ফেব্রুয়ারি ২০২৬",
        message: "একসাথে কাটানো সুন্দর সময়ের স্মৃতি।",
        theme: "warm",
        font: "hind",
        photos: [SAMPLES.couple1, SAMPLES.couple2],
      },
    },
    defineFrameTemplate({
      id: "frame-3r-baby",
      frameCategory: "baby",
      sizeId: "3R",
      title: "বেবি পকেট ১-ছবির স্মৃতি",
      description: "৩.৫×৫ ইঞ্চি ছোট ফ্রেমে শিশুর প্রথম হাসি ও নাম রাখার ক্লাসিক প্রিন্ট।",
      layout: "single",
      labels: { name: "শিশুর নাম", date: "জন্ম তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      name: "জুনায়েদ আল মাহদী",
      date: "০৪ ডিসেম্বর ২০২৬",
      message: "ছোট্ট ফ্রেমে ধরে রাখা আমাদের সোনামণির মিষ্টি হাসি।",
      theme: "pastel",
      font: "hind",
      photos: [SAMPLES.baby2],
    }),
    defineFrameTemplate({
      id: "frame-3r-travel",
      frameCategory: "travel",
      sizeId: "3R",
      title: "মিনি ভ্রমণ ২-ছবির পোস্টকার্ড",
      description: "৩.৫×৫ ইঞ্চি অ্যালবামের জন্য সফরের সেরা দুটি ছবির কম্প্যাক্ট প্রিন্ট।",
      layout: "grid-2",
      labels: { name: "ভ্রমণের জায়গা", date: "সফরের তারিখ", message: "ভ্রমণের নোট" },
      name: "নীলগিরি ও সাজেক",
      date: "১৮ জানুয়ারি ২০২৬",
      message: "পাহাড় আর মেঘের দেশে কাটানো অবিস্মরণীয় সকাল।",
      theme: "mint",
      font: "hind",
      photos: [SAMPLES.travel1, SAMPLES.travel2],
    }),
    defineFrameTemplate({
      id: "frame-3r-birthday",
      frameCategory: "birthday",
      sizeId: "3R",
      title: "মিনি বার্থডে ১-ছবির উপহার",
      description: "জন্মদিনের উপহার বা গিফট বক্সের সাথে দেওয়ার জন্য ৩.৫×৫ ইঞ্চির বার্থডে প্রিন্ট।",
      layout: "single",
      labels: { name: "যাঁর জন্মদিন", date: "জন্মদিনের তারিখ", message: "শুভেচ্ছা বার্তা" },
      name: "সাবিহা তাসনিম",
      date: "১১ মে ২০২৬",
      message: "শুভ জন্মদিন — প্রিয় মুহূর্তের ছোট্ট রঙিন উপহার।",
      theme: "rose",
      font: "hind",
      photos: [SAMPLES.birthday1],
    }),
    defineFrameTemplate({
      id: "frame-3r-wedding",
      frameCategory: "wedding",
      sizeId: "3R",
      title: "মিনি বিবাহ ২-ছবির কিপসেক",
      description: "বর-কনের দুটি প্রিয় ছবির ৩.৫×৫ ইঞ্চি সোনালী বর্ডার স্মৃতি ফ্রেম।",
      layout: "grid-2",
      labels: { name: "বর ও কনের নাম", date: "বিবাহের তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      name: "আরিফ ও মাহিয়া",
      date: "০৯ অক্টোবর ২০২৬",
      message: "শুভ বিবাহের মধুর দুটি মুহূর্ত চিরসবুজ ফ্রেমে।",
      theme: "gold",
      font: "noto-serif",
      photos: [SAMPLES.wedding1, SAMPLES.wedding2],
    }),

    // --- 4R ---
    {
      id: "frame-4r-single",
      category: "frame",
      frameCategory: "travel",
      categoryLabel: "ছবির ফ্রেম • 4R",
      sizeId: "4R",
      title: "অ্যালবাম ক্লাসিক ১-ছবি ফ্রেম",
      description: "সবচেয়ে জনপ্রিয় ৪×৬ ইঞ্চি স্ট্যান্ডার্ড ফটো প্রিন্ট ও ক্যাপশন।",
      featured: false,
      layout: "single",
      slots: 1,
      price: "৳৩০০",
      sizeTag: "4R (৪×৬ ইঞ্চি)",
      labels: { name: "ছবির শিরোনাম / নাম", date: "তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      defaults: {
        name: "সোনালী বিকেল",
        date: "০৮ জানুয়ারি ২০২৬",
        message: "প্রতিটি ছবির ভেতর লুকিয়ে থাকে সারাজীবনের গল্প।",
        theme: "classic",
        font: "hind",
        photos: [SAMPLES.travel1],
      },
    },
    {
      id: "frame-4r-collage-4",
      category: "frame",
      frameCategory: "baby",
      categoryLabel: "ছবির ফ্রেম • 4R",
      sizeId: "4R",
      title: "মিনি ৪-ছবির কোলাজ ফ্রেম",
      description: "৪×৬ ইঞ্চি প্রিন্টে ৪টি রাউন্ডেড ছবির কম্প্যাক্ট কোলাজ।",
      featured: false,
      layout: "grid-4",
      slots: 4,
      price: "৳৩০০",
      sizeTag: "4R (৪×৬ ইঞ্চি)",
      labels: { name: "নাম / শিরোনাম", date: "তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      defaults: {
        name: "ছোট্ট আনন্দ",
        date: "১৮ এপ্রিল ২০২৬",
        message: "চারটি প্রিয় হাসি একসাথে ৪×৬ ফ্রেমে।",
        theme: "pastel",
        font: "hind",
        photos: [SAMPLES.baby1, SAMPLES.baby2, SAMPLES.baby3, SAMPLES.baby4],
      },
    },
    {
      id: "frame-4r-birthday-2",
      category: "frame",
      frameCategory: "birthday",
      categoryLabel: "ছবির ফ্রেম • 4R",
      sizeId: "4R",
      title: "জন্মদিনের ২-ছবির অ্যালবাম ফ্রেম",
      description: "কেক কাটা ও জন্মদিনের আনন্দের ২টি প্রিয় মুহূর্তের ৪×৬ প্রিন্ট।",
      featured: false,
      layout: "grid-2",
      slots: 2,
      price: "৳৩০০",
      sizeTag: "4R (৪×৬ ইঞ্চি)",
      labels: { name: "যাঁর জন্মদিন", date: "জন্মদিনের তারিখ", message: "শুভেচ্ছা বার্তা" },
      defaults: {
        name: "রাফিদ হাসান",
        date: "১৫ জুলাই ২০২৬",
        message: "শুভ জন্মদিন — প্রিয় দিনটির রঙিন ২টি স্মৃতি।",
        theme: "pastel",
        font: "hind",
        photos: [SAMPLES.birthday1, SAMPLES.birthday2],
      },
    },
    defineFrameTemplate({
      id: "frame-4r-family",
      frameCategory: "family",
      sizeId: "4R",
      title: "অ্যালবাম পারিবারিক ২-ছবির ফ্রেম",
      description: "৪×৬ ইঞ্চি স্ট্যান্ডার্ড অ্যালবাম বা ডেস্কের জন্য পরিবারের ২ ছবির সুন্দর ফ্রেম।",
      layout: "grid-2",
      labels: { name: "পরিবারের নাম", date: "তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      name: "সিকদার পরিবার",
      date: "০৬ ফেব্রুয়ারি ২০২৬",
      message: "একসাথে কাটানো উৎসবমুখর বিকেলের অমূল্য স্মৃতি।",
      theme: "warm",
      font: "noto-serif",
      photos: [SAMPLES.family1, SAMPLES.family2],
    }),
    defineFrameTemplate({
      id: "frame-4r-couple",
      frameCategory: "couple",
      sizeId: "4R",
      title: "যুগল ভালোবাসার ৪×৬ ডুয়াল ফ্রেম",
      description: "উপহার দেওয়ার জন্য ৪×৬ ইঞ্চি রোজ টোনের ২ ছবির দম্পতি ফ্রেম।",
      layout: "grid-2",
      labels: { name: "দম্পতির নাম", date: "বিশেষ তারিখ", message: "ভালোবাসার বার্তা" },
      name: "রায়হান ও তাসফিয়া",
      date: "১৪ ফেব্রুয়ারি ২০২৬",
      message: "ভালোবাসা ও হাসিতে ভরা প্রিয় দুটি ছবির মেলবন্ধন।",
      theme: "rose",
      font: "noto-serif",
      photos: [SAMPLES.couple1, SAMPLES.couple3],
    }),
    defineFrameTemplate({
      id: "frame-4r-wedding",
      frameCategory: "wedding",
      sizeId: "4R",
      title: "বিবাহ স্মৃতি ৪-ছবির ৪×৬ কোলাজ",
      description: "গায়ে হলুদ ও বিয়ের ৪টি প্রিয় মুহূর্ত সাজানোর ৪×৬ ইঞ্চি গোল্ডেন কোলাজ।",
      layout: "grid-4",
      labels: { name: "বর ও কনের নাম", date: "বিবাহের তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      name: "শাওন ও প্রীতি",
      date: "২৮ নভেম্বর ২০২৬",
      message: "বিয়ের উৎসবের সেরা চারটি রঙিন স্মৃতি একসাথে।",
      theme: "gold",
      font: "noto-serif",
      photos: [SAMPLES.wedding1, SAMPLES.wedding2, SAMPLES.wedding3, SAMPLES.couple2],
    }),

    // --- 5R ---
    {
      id: "frame-5r-desk",
      category: "frame",
      frameCategory: "family",
      categoryLabel: "ছবির ফ্রেম • 5R",
      sizeId: "5R",
      title: "ডেস্কটপ ২-ছবির স্মৃতি ফ্রেম",
      description: "স্টাডি বা অফিস ডেস্কের জন্য ৫×৭ ইঞ্চির পরিচ্ছন্ন ডুয়াল ফ্রেম।",
      featured: false,
      layout: "grid-2",
      slots: 2,
      price: "৳৩০০",
      sizeTag: "5R (৫×৭ ইঞ্চি)",
      labels: { name: "পরিবার বা শিরোনাম", date: "তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      defaults: {
        name: "রহমান পরিবার",
        date: "২৫ ডিসেম্বর ২০২৫",
        message: "একসাথে কাটানো সুন্দর বিকেলের অমূল্য স্মৃতি।",
        theme: "warm",
        font: "noto-serif",
        photos: [SAMPLES.family1, SAMPLES.family2],
      },
    },
    {
      id: "frame-5r-baby",
      category: "frame",
      frameCategory: "baby",
      categoryLabel: "ছবির ফ্রেম • 5R",
      sizeId: "5R",
      title: "বেবি মাইলস্টোন ১-ছবি ফ্রেম",
      description: "সন্তানের বিশেষ দিনের স্মৃতি ধরে রাখতে ৫×৭ ইঞ্চির টেবিল ফ্রেম।",
      featured: false,
      layout: "single",
      slots: 1,
      price: "৳৩০০",
      sizeTag: "5R (৫×৭ ইঞ্চি)",
      labels: { name: "শিশুর নাম", date: "বিশেষ তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      defaults: {
        name: "তাশফিয়া তাবাসসুম",
        date: "১২ মার্চ ২০২৬",
        message: "আমাদের ঘরের আলো ও প্রথম জন্মদিনের মিষ্টি স্মৃতি।",
        theme: "mint",
        font: "hind",
        photos: [SAMPLES.baby1],
      },
    },
    {
      id: "frame-5r-wedding",
      category: "frame",
      frameCategory: "wedding",
      categoryLabel: "ছবির ফ্রেম • 5R",
      sizeId: "5R",
      title: "বিবাহ স্মৃতি ১-ছবি টেবিল ফ্রেম",
      description: "বিয়ের সেরা মুহূর্ত সাজিয়ে রাখার ৫×৭ ইঞ্চি সোনালী ফ্রেম।",
      featured: false,
      layout: "single",
      slots: 1,
      price: "৳৩০০",
      sizeTag: "5R (৫×৭ ইঞ্চি)",
      labels: { name: "বর ও কনের নাম", date: "বিবাহের তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      defaults: {
        name: "ইমরান ও নুসরাত",
        date: "২২ নভেম্বর ২০২৬",
        message: "শুভ বিবাহের চিরস্মরণীয় একটি সুন্দর মুহূর্ত।",
        theme: "gold",
        font: "noto-serif",
        photos: [SAMPLES.wedding1],
      },
    },
    defineFrameTemplate({
      id: "frame-5r-couple",
      frameCategory: "couple",
      sizeId: "5R",
      title: "দম্পতি টেবিল ১-ছবির ৫×৭ ফ্রেম",
      description: "স্টাডি বা বেডসাইড টেবিলের জন্য ৫×৭ ইঞ্চি দম্পতি পোর্ট্রেট প্রিন্ট।",
      layout: "single",
      labels: { name: "দম্পতির নাম", date: "বিশেষ তারিখ", message: "ভালোবাসার বার্তা" },
      name: "ফাহিম ও নুসরাত",
      date: "২০ আগস্ট ২০২৬",
      message: "হাতে হাত রেখে পথচলার একটি সুন্দর বিকেলের স্মৃতি।",
      theme: "rose",
      font: "noto-serif",
      photos: [SAMPLES.couple3],
    }),
    defineFrameTemplate({
      id: "frame-5r-travel",
      frameCategory: "travel",
      sizeId: "5R",
      title: "ভ্রমণ স্মৃতি ৫×৭ কোলাজ ফ্রেম",
      description: "৫×৭ ইঞ্চি প্রিন্টে প্রিয় সফরের ৪টি ছবির পরিচ্ছন্ন কোলাজ।",
      layout: "grid-4",
      labels: { name: "ভ্রমণের জায়গা", date: "ভ্রমণের তারিখ", message: "ভ্রমণের গল্প" },
      name: "সেন্টমার্টিন ভ্রমণ",
      date: "০৪ জানুয়ারি ২০২৬",
      message: "নীল জলরাশি আর প্রিয় বন্ধুদের সাথে কাটানো সুন্দর দিনগুলো।",
      theme: "mint",
      font: "hind",
      photos: [SAMPLES.travel1, SAMPLES.travel2, SAMPLES.travel3, SAMPLES.travel4],
    }),
    defineFrameTemplate({
      id: "frame-5r-birthday",
      frameCategory: "birthday",
      sizeId: "5R",
      title: "শুভ জন্মদিন ২-ছবির ৫×৭ ফ্রেম",
      description: "জন্মদিনের সেরা দুটি মুহূর্ত সাজিয়ে রাখার ৫×৭ ইঞ্চি ডুয়াল ফ্রেম।",
      layout: "grid-2",
      labels: { name: "যাঁর জন্মদিন", date: "জন্মদিনের তারিখ", message: "শুভেচ্ছা বার্তা" },
      name: "তানহা তাবাসসুম",
      date: "২৩ সেপ্টেম্বর ২০২৬",
      message: "জন্মদিনের আনন্দ, কেক আর প্রিয় হাসির উজ্জ্বল স্মৃতি।",
      theme: "pastel",
      font: "hind",
      photos: [SAMPLES.birthday2, SAMPLES.birthday3],
    }),

    // --- 6R ---
    {
      id: "frame-6r-family-2",
      category: "frame",
      frameCategory: "family",
      categoryLabel: "ছবির ফ্রেম • 6R",
      sizeId: "6R",
      title: "ফ্যামিলি ২-ছবির গিফট ফ্রেম",
      description: "উপহার বা বসার ঘরের শেলফের জন্য ৬×৮ ইঞ্চি ২-ছবির ফ্রেম।",
      featured: false,
      layout: "grid-2",
      slots: 2,
      price: "৳৩০০",
      sizeTag: "6R (৬×৮ ইঞ্চি)",
      labels: { name: "পরিবার বা শিরোনাম", date: "তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      defaults: {
        name: "বাবা ও মায়ের স্মৃতি",
        date: "১০ মে ২০২৬",
        message: "ভালোবাসা ও কৃতজ্ঞতায় ভরা চিরস্মরণীয় মুহূর্ত।",
        theme: "gold",
        font: "noto-serif",
        photos: [SAMPLES.family1, SAMPLES.family2],
      },
    },
    {
      id: "frame-6r-story-4",
      category: "frame",
      frameCategory: "travel",
      categoryLabel: "ছবির ফ্রেম • 6R",
      sizeId: "6R",
      title: "প্রিয় মুহূর্ত ৪-ছবির কোলাজ",
      description: "৬×৮ ইঞ্চি অনুপাতে ৪টি রাউন্ডেড ছবির সাজানো স্টোরি ফ্রেম।",
      featured: false,
      layout: "grid-4",
      slots: 4,
      price: "৳৩০০",
      sizeTag: "6R (৬×৮ ইঞ্চি)",
      labels: { name: "শিরোনাম / নাম", date: "তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      defaults: {
        name: "বন্ধুত্বের দিনগুলো",
        date: "২২ জুন ২০২৬",
        message: "আড্ডা, হাসি আর একসাথে কাটানো চারটি প্রিয় বিকেল।",
        theme: "classic",
        font: "hind",
        photos: [SAMPLES.travel1, SAMPLES.travel2, SAMPLES.travel3, SAMPLES.travel4],
      },
    },
    defineFrameTemplate({
      id: "frame-6r-baby",
      frameCategory: "baby",
      sizeId: "6R",
      title: "বেবি ৬×৮ ৪-ছবির মাইলস্টোন ফ্রেম",
      description: "শিশুর মিষ্টি শৈশবের ৪টি ছবি সাজানোর ৬×৮ ইঞ্চি ক্লাসিক কোলাজ।",
      layout: "grid-4",
      labels: { name: "শিশুর নাম", date: "জন্ম বা স্মৃতির তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      name: "যাইনা নূর",
      date: "১৭ জুলাই ২০২৬",
      message: "আমাদের ঘরের ছোট্ট আনন্দ ও মিষ্টি হাসির চারটি প্রিয় ছবি।",
      theme: "pastel",
      font: "hind",
      photos: [SAMPLES.baby1, SAMPLES.baby2, SAMPLES.baby3, SAMPLES.baby4],
    }),
    defineFrameTemplate({
      id: "frame-6r-couple",
      frameCategory: "couple",
      sizeId: "6R",
      title: "দম্পতি প্রিয় ২-ছবির ৬×৮ গিফট ফ্রেম",
      description: "বিবাহবার্ষিকী বা বিশেষ উপহারের জন্য ৬×৮ ইঞ্চি ২ ছবির যুগল ফ্রেম।",
      layout: "grid-2",
      labels: { name: "দম্পতির নাম", date: "বিশেষ তারিখ", message: "ভালোবাসার বার্তা" },
      name: "মাহির ও জেবা",
      date: "১২ মার্চ ২০২৬",
      message: "ভালোবাসা ও বিশ্বাসে একসাথে পথচলার প্রিয় দুটি স্মৃতি।",
      theme: "rose",
      font: "noto-serif",
      photos: [SAMPLES.couple2, SAMPLES.couple3],
    }),
    defineFrameTemplate({
      id: "frame-6r-birthday",
      frameCategory: "birthday",
      sizeId: "6R",
      title: "বার্থডে ৬×৮ ১-ছবির স্পেশাল ফ্রেম",
      description: "জন্মদিনের সেরা পোর্ট্রেট ছবি বড় করে সাজানোর ৬×৮ ইঞ্চি ফ্রেম।",
      layout: "single",
      labels: { name: "যাঁর জন্মদিন", date: "জন্মদিনের তারিখ", message: "শুভেচ্ছা বার্তা" },
      name: "নাফিজ ইকবাল",
      date: "০৮ আগস্ট ২০২৬",
      message: "শুভ জন্মদিন — সামনের প্রতিটি বছর হোক আরও উজ্জ্বল ও আনন্দময়।",
      theme: "navy",
      font: "hind",
      photos: [SAMPLES.birthday1],
    }),
    defineFrameTemplate({
      id: "frame-6r-wedding",
      frameCategory: "wedding",
      sizeId: "6R",
      title: "শুভ বিবাহ ৬×৮ ডুয়াল গোল্ডেন ফ্রেম",
      description: "বর-কনের দুটি সুন্দর মুহূর্তের ৬×৮ ইঞ্চি গোল্ডেন প্রিন্ট ফ্রেম।",
      layout: "grid-2",
      labels: { name: "বর ও কনের নাম", date: "বিবাহের তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      name: "তানজিম ও মেহজাবিন",
      date: "০৪ ডিসেম্বর ২০২৬",
      message: "নতুন জীবনের শুভ সূচনা ও ভালোবাসায় ঘেরা বিবাহ স্মৃতি।",
      theme: "gold",
      font: "noto-serif",
      photos: [SAMPLES.wedding1, SAMPLES.wedding3],
    }),

    // --- 8R ---
    {
      id: "baby-collage-4",
      category: "frame",
      frameCategory: "baby",
      categoryLabel: "ছবির ফ্রেম • 8R",
      sizeId: "8R",
      title: "বেবি ৪-ছবির কোলাজ ফ্রেম",
      description: "৮×১০ ইঞ্চি ওয়াল/টেবিল ফ্রেমে রাউন্ডেড ৪ ছবির কোলাজ, নিচে নাম, তারিখ ও বার্তা।",
      featured: true,
      layout: "grid-4",
      slots: 4,
      price: "৳৩০০",
      sizeTag: "8R (৮×১০ ইঞ্চি)",
      labels: {
        name: "শিশুর / প্রিয়জনের নাম",
        date: "জন্ম বা স্মৃতির তারিখ",
        message: "সংক্ষিপ্ত বার্তা",
      },
      defaults: {
        name: "আয়ান আহমেদ",
        date: "১২ নভেম্বর ২০২৫",
        message: "আমাদের ছোট্ট রাজপুত্রের প্রথম হাসি ও মিষ্টি শৈশবের ৪টি প্রিয় মুহূর্ত।",
        theme: "classic",
        font: "hind",
        photos: [SAMPLES.baby1, SAMPLES.baby2, SAMPLES.baby3, SAMPLES.baby4],
      },
    },
    {
      id: "frame-8r-portrait",
      category: "frame",
      frameCategory: "family",
      categoryLabel: "ছবির ফ্রেম • 8R",
      sizeId: "8R",
      title: "ক্লাসিক ১-ছবির দেয়াল ফ্রেম",
      description: "৮×১০ ইঞ্চি প্রিন্টের জন্য সিঙ্গেল পোর্ট্রেট ও মিনিমাল ক্যাপশন।",
      featured: false,
      layout: "single",
      slots: 1,
      price: "৳৩০০",
      sizeTag: "8R (৮×১০ ইঞ্চি)",
      labels: { name: "ছবির শিরোনাম / নাম", date: "তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      defaults: {
        name: "রহমান পরিবার",
        date: "১৯ নভেম্বর ২০২৫",
        message: "সময়ের ফ্রেমে বাঁধা একটি শান্ত পারিবারিক বিকেলের গল্প।",
        theme: "navy",
        font: "noto-serif",
        photos: [SAMPLES.family1],
      },
    },
    {
      id: "frame-8r-couple-2",
      category: "frame",
      frameCategory: "couple",
      categoryLabel: "ছবির ফ্রেম • 8R",
      sizeId: "8R",
      title: "দম্পতি ২-ছবির রোমান্টিক ফ্রেম",
      description: "৮×১০ ইঞ্চি প্রিন্টে যুগলের দুটি প্রিয় ছবি ও ভালোবাসার ক্যাপশন।",
      featured: false,
      layout: "grid-2",
      slots: 2,
      price: "৳৩০০",
      sizeTag: "8R (৮×১০ ইঞ্চি)",
      labels: { name: "দম্পতির নাম", date: "বিশেষ তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      defaults: {
        name: "নাফিস ও মেহরীন",
        date: "১৪ ফেব্রুয়ারি ২০২৬",
        message: "হাতে হাত রেখে পথচলার সুন্দর দুটি প্রিয় মুহূর্ত।",
        theme: "rose",
        font: "noto-serif",
        photos: [SAMPLES.couple1, SAMPLES.couple2],
      },
    },
    {
      id: "frame-8r-travel-4",
      category: "frame",
      frameCategory: "travel",
      categoryLabel: "ছবির ফ্রেম • 8R",
      sizeId: "8R",
      title: "ভ্রমণ ৪-ছবির ডায়েরি ফ্রেম",
      description: "৮×১০ ইঞ্চি ফ্রেমে প্রিয় সফরের ৪টি ছবি ও ভ্রমণের গল্প।",
      featured: false,
      layout: "grid-4",
      slots: 4,
      price: "৳৩০০",
      sizeTag: "8R (৮×১০ ইঞ্চি)",
      labels: { name: "ভ্রমণের জায়গা", date: "ভ্রমণের তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      defaults: {
        name: "বান্দরবান ও কক্সবাজার",
        date: "১০ জানুয়ারি ২০২৬",
        message: "পাহাড় আর সমুদ্রের মাঝে কাটানো রঙিন ভ্রমণের স্মৃতি।",
        theme: "mint",
        font: "hind",
        photos: [SAMPLES.travel1, SAMPLES.travel2, SAMPLES.travel3, SAMPLES.travel4],
      },
    },
    {
      id: "frame-8r-birthday-4",
      category: "frame",
      frameCategory: "birthday",
      categoryLabel: "ছবির ফ্রেম • 8R",
      sizeId: "8R",
      title: "জন্মদিন ৪-ছবির সেলিব্রেশন ফ্রেম",
      description: "৮×১০ ইঞ্চি ওয়াল/টেবিল ফ্রেমে জন্মদিনের সেরা ৪ ছবির কোলাজ।",
      featured: false,
      layout: "grid-4",
      slots: 4,
      price: "৳৩০০",
      sizeTag: "8R (৮×১০ ইঞ্চি)",
      labels: { name: "যাঁর জন্মদিন", date: "জন্মদিনের তারিখ", message: "শুভেচ্ছা বার্তা" },
      defaults: {
        name: "তাশফিয়া তাবাসসুম",
        date: "১৮ ডিসেম্বর ২০২৬",
        message: "কেক, হাসি আর প্রিয়জনদের সাথে জন্মদিনের স্মরণীয় ৪ মুহূর্ত।",
        theme: "pastel",
        font: "hind",
        photos: [SAMPLES.birthday1, SAMPLES.birthday2, SAMPLES.birthday3, SAMPLES.baby1],
      },
    },
    {
      id: "frame-8r-wedding-2",
      category: "frame",
      frameCategory: "wedding",
      categoryLabel: "ছবির ফ্রেম • 8R",
      sizeId: "8R",
      title: "বিবাহ স্মৃতি ২-ছবির গোল্ডেন ফ্রেম",
      description: "৮×১০ ইঞ্চি ফ্রেমে বর-কনের ২টি চমৎকার ছবি ও বিয়ের তারিখ।",
      featured: false,
      layout: "grid-2",
      slots: 2,
      price: "৳৩০০",
      sizeTag: "8R (৮×১০ ইঞ্চি)",
      labels: { name: "বর ও কনের নাম", date: "বিবাহের তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      defaults: {
        name: "তানভীর ও সামিয়া",
        date: "১৮ ডিসেম্বর ২০২৬",
        message: "নতুন জীবনের শুভ সূচনা ও শুভ বিবাহের অমূল্য স্মৃতি।",
        theme: "gold",
        font: "noto-serif",
        photos: [SAMPLES.wedding1, SAMPLES.wedding2],
      },
    },

    // --- 10R ---
    {
      id: "frame-10r-travel-4",
      category: "frame",
      frameCategory: "travel",
      categoryLabel: "ছবির ফ্রেম • 10R",
      sizeId: "10R",
      title: "ভ্রমণ ৪-ছবির বড় দেয়াল কোলাজ",
      description: "১০×১২ ইঞ্চি ওয়াল ফ্রেমের জন্য প্রিয় ৪টি সফরের ছবির বড় কোলাজ।",
      featured: false,
      layout: "grid-4",
      slots: 4,
      price: "৳৩০০",
      sizeTag: "10R (১০×১২ ইঞ্চি)",
      labels: { name: "ভ্রমণের জায়গা / শিরোনাম", date: "ভ্রমণের তারিখ", message: "ভ্রমণের গল্প" },
      defaults: {
        name: "সাজেক ও সিলেট সফর",
        date: "২০ ফেব্রুয়ারি ২০২৬",
        message: "মেঘ, পাহাড় আর প্রিয় মানুষদের সাথে কাটানো অবিস্মরণীয় দিনগুলো।",
        theme: "pastel",
        font: "hind",
        photos: [SAMPLES.travel1, SAMPLES.travel2, SAMPLES.travel3, SAMPLES.travel4],
      },
    },
    {
      id: "frame-10r-family-2",
      category: "frame",
      frameCategory: "family",
      categoryLabel: "ছবির ফ্রেম • 10R",
      sizeId: "10R",
      title: "বড় পারিবারিক ২-ছবির ফ্রেম",
      description: "বসার ঘরের দেয়ালের জন্য ১০×১২ ইঞ্চি ডুয়াল ফ্যামিলি ফ্রেম।",
      featured: false,
      layout: "grid-2",
      slots: 2,
      price: "৳৩০০",
      sizeTag: "10R (১০×১২ ইঞ্চি)",
      labels: { name: "পরিবারের নাম", date: "তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      defaults: {
        name: "চৌধুরী পরিবার",
        date: "১৬ ডিসেম্বর ২০২৫",
        message: "আমাদের একসাথে থাকা আর ভালোবাসার বড় স্মৃতিফলক।",
        theme: "rose",
        font: "noto-sans",
        photos: [SAMPLES.family1, SAMPLES.family2],
      },
    },
    defineFrameTemplate({
      id: "frame-10r-baby",
      frameCategory: "baby",
      sizeId: "10R",
      title: "বড় বেবি ১০×১২ ৪-ছবির কোলাজ",
      description: "নার্সারি বা বসার ঘরের দেয়ালের জন্য ১০×১২ ইঞ্চি শিশুর ৪ ছবির বড় ফ্রেম।",
      layout: "grid-4",
      labels: { name: "শিশুর নাম", date: "জন্ম বা স্মৃতির তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      name: "আরিয়ান করিম",
      date: "১৫ মার্চ ২০২৬",
      message: "প্রথম হাসি, প্রথম পা ফেলা আর মিষ্টি শৈশবের চারটি প্রিয় মুহূর্ত।",
      theme: "mint",
      font: "hind",
      photos: [SAMPLES.baby1, SAMPLES.baby2, SAMPLES.baby3, SAMPLES.baby4],
    }),
    defineFrameTemplate({
      id: "frame-10r-couple",
      frameCategory: "couple",
      sizeId: "10R",
      title: "দম্পতি বড় ওয়াল ২-ছবির ১০×১২ ফ্রেম",
      description: "শোবার ঘর বা লিভিং রুমের দেয়ালের জন্য ১০×১২ ইঞ্চি রোমান্টিক যুগল ফ্রেম।",
      layout: "grid-2",
      labels: { name: "দম্পতির নাম", date: "বিশেষ তারিখ", message: "ভালোবাসার বার্তা" },
      name: "সাদমান ও রাইসা",
      date: "২৮ ডিসেম্বর ২০২৬",
      message: "সারাজীবন হাতে হাত রেখে সুস্থ ও সুন্দর থাকার শুভকামনা।",
      theme: "rose",
      font: "noto-serif",
      photos: [SAMPLES.couple1, SAMPLES.couple3],
    }),
    defineFrameTemplate({
      id: "frame-10r-birthday",
      frameCategory: "birthday",
      sizeId: "10R",
      title: "জন্মদিন উৎসব ১০×১২ কোলাজ ফ্রেম",
      description: "জন্মদিনের সেরা ৪টি ছবি বড় করে প্রিন্ট করার জন্য ১০×১২ ইঞ্চি ওয়াল ফ্রেম।",
      layout: "grid-4",
      labels: { name: "যাঁর জন্মদিন", date: "জন্মদিনের তারিখ", message: "শুভেচ্ছা বার্তা" },
      name: "নুসাইবা নূর",
      date: "১২ ডিসেম্বর ২০২৬",
      message: "উৎসব, হাসি আর প্রিয়জনদের ভালোবাসায় ভরা জন্মদিনের চার মুহূর্ত।",
      theme: "pastel",
      font: "hind",
      photos: [SAMPLES.birthday1, SAMPLES.birthday2, SAMPLES.birthday3, SAMPLES.baby2],
    }),
    defineFrameTemplate({
      id: "frame-10r-wedding",
      frameCategory: "wedding",
      sizeId: "10R",
      title: "রাজকীয় বিবাহ ১০×১২ ৪-ছবির কোলাজ",
      description: "বর-কনের বিবাহ ও ওয়ালিমার ৪টি প্রিয় মুহূর্তের ১০×১২ ইঞ্চি বড় ওয়েডিং ফ্রেম।",
      layout: "grid-4",
      labels: { name: "বর ও কনের নাম", date: "বিবাহের তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      name: "নাফিস ও মেহরীন",
      date: "১৯ নভেম্বর ২০২৬",
      message: "বিবাহের আনন্দঘন দিন ও ভালোবাসায় ঘেরা অমূল্য চারটি স্মৃতি।",
      theme: "gold",
      font: "noto-serif",
      photos: [SAMPLES.wedding1, SAMPLES.wedding2, SAMPLES.wedding3, SAMPLES.couple2],
    }),

    // --- A4 ---
    {
      id: "frame-a4-collage-4",
      category: "frame",
      frameCategory: "baby",
      categoryLabel: "ছবির ফ্রেম • A4",
      sizeId: "A4",
      title: "A4 ৪-ছবির মেমোরি কোলাজ",
      description: "সহজে প্রিন্ট ও ফ্রেম করার জন্য পূর্ণ A4 সাইজের ৪ ছবির কোলাজ।",
      featured: false,
      layout: "grid-4",
      slots: 4,
      price: "৳৩০০",
      sizeTag: "A4 (৮.২৭×১১.৬৯ ইঞ্চি)",
      labels: { name: "শিরোনাম / নাম", date: "তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      defaults: {
        name: "প্রথম বছরের গল্প",
        date: "১২ নভেম্বর ২০২৫",
        message: "১২ মাসের মিষ্টি স্মৃতি থেকে বেছে নেওয়া সেরা ৪টি ছবি।",
        theme: "classic",
        font: "hind",
        photos: [SAMPLES.baby1, SAMPLES.baby2, SAMPLES.baby3, SAMPLES.baby4],
      },
    },
    {
      id: "frame-a4-single",
      category: "frame",
      frameCategory: "couple",
      categoryLabel: "ছবির ফ্রেম • A4",
      sizeId: "A4",
      title: "ক্লাসিক ১-ছবির A4 পোস্টার ফ্রেম",
      description: "হোম বা স্টুডিও প্রিন্টারের জন্য পূর্ণ A4 সিঙ্গেল পোর্ট্রেট ফ্রেম।",
      featured: false,
      layout: "single",
      slots: 1,
      price: "৳৩০০",
      sizeTag: "A4 (৮.২৭×১১.৬৯ ইঞ্চি)",
      labels: { name: "ছবির শিরোনাম / নাম", date: "তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      defaults: {
        name: "অমূল্য স্মৃতি",
        date: "০১ জানুয়ারি ২০২৬",
        message: "A4 ফ্রেমে সাজানো জীবনের একটি বিশেষ মুহূর্ত।",
        theme: "warm",
        font: "noto-serif",
        photos: [SAMPLES.couple1],
      },
    },
    {
      id: "frame-a4-wedding-4",
      category: "frame",
      frameCategory: "wedding",
      categoryLabel: "ছবির ফ্রেম • A4",
      sizeId: "A4",
      title: "A4 বিবাহ ৪-ছবির ওয়েডিং কোলাজ",
      description: "গায়ে হলুদ, বিয়ে ও বৌভাতের ৪টি সেরা মুহূর্তের পূর্ণ A4 ওয়েডিং ফ্রেম।",
      featured: false,
      layout: "grid-4",
      slots: 4,
      price: "৳৩০০",
      sizeTag: "A4 (৮.২৭×১১.৬৯ ইঞ্চি)",
      labels: { name: "বর ও কনের নাম", date: "বিবাহের তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      defaults: {
        name: "ফারহান ও আনিকা",
        date: "২৬ ডিসেম্বর ২০২৬",
        message: "বিবাহ উৎসবের সেরা ৪টি রঙিন স্মৃতি একসাথে।",
        theme: "gold",
        font: "noto-serif",
        photos: [SAMPLES.wedding1, SAMPLES.wedding2, SAMPLES.wedding3, SAMPLES.couple1],
      },
    },
    defineFrameTemplate({
      id: "frame-a4-family",
      frameCategory: "family",
      sizeId: "A4",
      title: "A4 পারিবারিক ২-ছবির ওয়াল ফ্রেম",
      description: "সহজে প্রিন্ট করে দেয়ালে টাঙানোর পূর্ণ A4 সাইজের ২ ছবির ফ্যামিলি ফ্রেম।",
      layout: "grid-2",
      labels: { name: "পরিবারের নাম", date: "তারিখ", message: "সংক্ষিপ্ত বার্তা" },
      name: "হক পরিবার",
      date: "২১ ফেব্রুয়ারি ২০২৬",
      message: "পরিবারের ভালোবাসা, একসাথে থাকা ও আনন্দের সুন্দর স্মৃতিফলক।",
      theme: "warm",
      font: "noto-serif",
      photos: [SAMPLES.family1, SAMPLES.family2],
    }),
    defineFrameTemplate({
      id: "frame-a4-travel",
      frameCategory: "travel",
      sizeId: "A4",
      title: "A4 ভ্রমণ গল্প ৪-ছবির কোলাজ",
      description: "সফরের প্রিয় ৪টি ছবি ও ভ্রমণের তারিখসহ পূর্ণ A4 সাইজের মেমোরি পোস্টার।",
      layout: "grid-4",
      labels: { name: "ভ্রমণের জায়গা", date: "ভ্রমণের তারিখ", message: "ভ্রমণের গল্প" },
      name: "সিলেট ও সুন্দরবন",
      date: "০৩ মার্চ ২০২৬",
      message: "প্রকৃতি, নদী আর প্রিয় মানুষদের সাথে কাটানো অবিস্মরণীয় সফর।",
      theme: "mint",
      font: "hind",
      photos: [SAMPLES.travel1, SAMPLES.travel2, SAMPLES.travel3, SAMPLES.travel4],
    }),
    defineFrameTemplate({
      id: "frame-a4-birthday",
      frameCategory: "birthday",
      sizeId: "A4",
      title: "A4 জন্মদিন স্মৃতি ৪-ছবির ফ্রেম",
      description: "প্রিয়জনের জন্মদিনের রঙিন ৪টি ছবি সাজানোর পূর্ণ A4 সাইজের বার্থডে কোলাজ।",
      layout: "grid-4",
      labels: { name: "যাঁর জন্মদিন", date: "জন্মদিনের তারিখ", message: "শুভেচ্ছা বার্তা" },
      name: "আয়ান আহমেদ",
      date: "০৯ মে ২০২৬",
      message: "কেক, মোমবাতি আর সবার দোয়ায় উজ্জ্বল শুভ জন্মদিনের স্মৃতি।",
      theme: "pastel",
      font: "hind",
      photos: [SAMPLES.birthday1, SAMPLES.birthday2, SAMPLES.birthday3, SAMPLES.baby3],
    }),

    // =========================================================================
    // WISH & INVITATION TEMPLATES (Separated by Occasion, Orientation Only)
    // =========================================================================
    {
      id: "birthday-classic",
      category: "wish",
      categoryLabel: "শুভেচ্ছা • জন্মদিন",
      occasion: "birthday",
      orientation: "vertical",
      lockedHeadline: "শুভ জন্মদিন",
      title: "প্যাস্টেল বার্থডে স্লাইডশো কার্ড",
      description: "ছবি ও ছোট ভিডিও ক্লিপসহ প্যাস্টেল জন্মদিনের কার্ড।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
      videoDuration: "০:৪৫",
      sizeTag: "জন্মদিন",
      labels: { name: "যাঁর জন্মদিন (নাম)", date: "তারিখ ও সময় (টেক্সট)", message: "শুভেচ্ছা বার্তা" },
      defaults: {
        name: "তাশফিয়া তাবাসসুম",
        date: "১৮ ডিসেম্বর ২০২৬ • সন্ধ্যা ৭টা",
        eventDateTime: "2026-12-18T19:00",
        venue: "ধানমন্ডি ২৭, ঢাকা",
        mapUrl: "https://maps.google.com/?q=Dhanmondi+Dhaka",
        message: "তোমার প্রতিটি দিন ভরে উঠুক হাসি, সুস্থতা ও ভালোবাসায়।",
        orientation: "vertical",
        theme: "pastel",
        font: "hind",
        media: [
          { type: "image", src: SAMPLES.birthday1, name: "স্যাম্পল ছবি ১" },
          { type: "image", src: SAMPLES.birthday2, name: "স্যাম্পল ছবি ২" },
          { type: "image", src: SAMPLES.birthday3, name: "স্যাম্পল ছবি ৩" },
        ],
      },
    },
    {
      id: "birthday-modern",
      category: "wish",
      categoryLabel: "শুভেচ্ছা • জন্মদিন",
      occasion: "birthday",
      orientation: "landscape",
      lockedHeadline: "শুভ জন্মদিন",
      title: "মডার্ন বার্থডে পার্টি আমন্ত্রণ",
      description: "জন্মদিনের দাওয়াত, ভেন্যু ম্যাপ ও কাউন্টডাউন কার্ড।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
      videoDuration: "১:০০",
      sizeTag: "জন্মদিন",
      labels: { name: "যাঁর জন্মদিন (নাম)", date: "তারিখ ও সময় (টেক্সট)", message: "দাওয়াত ও শুভেচ্ছা বার্তা" },
      defaults: {
        name: "আরিয়ান করিম",
        date: "২৫ ডিসেম্বর ২০২৬ • সন্ধ্যা ৬:৩০টা",
        eventDateTime: "2026-12-25T18:30",
        venue: "বনানী ১১, ঢাকা",
        mapUrl: "https://maps.google.com/?q=Banani+Dhaka",
        message: "আরিয়ানের জন্মদিনের আনন্দঘন সন্ধ্যায় আপনার সপরিবার উপস্থিতি কাম্য।",
        orientation: "landscape",
        theme: "rose",
        font: "noto-sans",
        media: [
          { type: "image", src: SAMPLES.birthday2, name: "স্যাম্পল ছবি ১" },
          { type: "image", src: SAMPLES.birthday1, name: "স্যাম্পল ছবি ২" },
        ],
      },
    },

    // --- Akika ---
    {
      id: "akika-classic",
      category: "wish",
      categoryLabel: "শুভেচ্ছা • আকিকা",
      occasion: "akika",
      orientation: "vertical",
      lockedHeadline: "আকিকা ও দোয়া মাহফিলের সাদর আমন্ত্রণ",
      title: "ক্লাসিক আকিকা ও দোয়া কার্ড",
      description: "নবজাতকের ছবি/ভিডিও ও দোয়া মাহফিলের তথ্যসহ আমন্ত্রণপত্র।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
      videoDuration: "০:৩০",
      sizeTag: "আকিকা",
      labels: { name: "শিশুর নাম", date: "তারিখ ও সময় (টেক্সট)", message: "আমন্ত্রণ বার্তা" },
      defaults: {
        name: "জুনায়েদ আল মাহদী",
        date: "শুক্রবার • ০৪ ডিসেম্বর ২০২৬ • সন্ধ্যা ৭টা",
        eventDateTime: "2026-12-04T19:00",
        venue: "মিরপুর ডিওএইচএস, ঢাকা",
        mapUrl: "https://maps.google.com/?q=Mirpur+DOHS+Dhaka",
        message: "আমাদের সন্তানের আকিকা ও দোয়া মাহফিলে আপনার সপরিবার উপস্থিতি একান্ত কাম্য।",
        orientation: "vertical",
        theme: "mint",
        font: "noto-serif",
        media: [
          { type: "image", src: SAMPLES.invite1, name: "স্যাম্পল ছবি ১" },
          { type: "image", src: SAMPLES.invite2, name: "স্যাম্পল ছবি ২" },
          { type: "image", src: SAMPLES.invite3, name: "স্যাম্পল ছবি ৩" },
        ],
      },
    },
    {
      id: "akika-modern",
      category: "wish",
      categoryLabel: "শুভেচ্ছা • আকিকা",
      occasion: "akika",
      orientation: "landscape",
      lockedHeadline: "আকিকা ও দোয়া মাহফিলের সাদর আমন্ত্রণ",
      title: "গোল্ডেন আকিকা কার্ড",
      description: "সোনালী ফ্রেমে আকিকা অনুষ্ঠানের ম্যাপ লিংক ও অতিথিদের শুভেচ্ছাসহ আমন্ত্রণ।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
      videoDuration: "১:১৫",
      sizeTag: "আকিকা",
      labels: { name: "শিশুর নাম", date: "তারিখ ও সময় (টেক্সট)", message: "আমন্ত্রণ বার্তা" },
      defaults: {
        name: "নুসাইবা নূর",
        date: "শনিবার • ১২ ডিসেম্বর ২০২৬ • দুপুর ১টা",
        eventDateTime: "2026-12-12T13:00",
        venue: "উত্তরা সেক্টর ৭, ঢাকা",
        mapUrl: "https://maps.google.com/?q=Uttara+Sector+7+Dhaka",
        message: "নুসাইবার জন্য দোয়া ও ভালোবাসা জানাতে আমাদের অনুষ্ঠানে সাদর আমন্ত্রণ।",
        orientation: "landscape",
        theme: "gold",
        font: "hind",
        media: [
          { type: "image", src: SAMPLES.invite2, name: "স্যাম্পল ছবি ১" },
          { type: "image", src: SAMPLES.invite1, name: "স্যাম্পল ছবি ২" },
        ],
      },
    },

    // --- Anniversary ---
    {
      id: "anniversary-classic",
      category: "wish",
      categoryLabel: "শুভেচ্ছা • বিবাহবার্ষিকী",
      occasion: "anniversary",
      orientation: "vertical",
      lockedHeadline: "শুভ বিবাহবার্ষিকী",
      title: "রোজ ব্লাশ অ্যানিভার্সারি কার্ড",
      description: "যুগলের প্রিয় ছবি ও ভিডিও ক্লিপের স্লাইডশোসহ ভালোবাসার কার্ড।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
      videoDuration: "০:৫০",
      sizeTag: "বিবাহবার্ষিকী",
      labels: { name: "যুগলের নাম", date: "বিশেষ তারিখ (টেক্সট)", message: "ভালোবাসার বার্তা" },
      defaults: {
        name: "নাফিস ও মেহরীন",
        date: "১৪ ডিসেম্বর ২০২৬ • রাত ৮টা",
        eventDateTime: "2026-12-14T20:00",
        venue: "গুলশান এভিনিউ, ঢাকা",
        mapUrl: "https://maps.google.com/?q=Gulshan+Dhaka",
        message: "একসাথে পথচলার আরও একটি সুন্দর বছর পূর্ণ হলো ভালোবাসা ও বিশ্বাসে।",
        orientation: "vertical",
        theme: "rose",
        font: "noto-serif",
        media: [
          { type: "image", src: SAMPLES.couple1, name: "স্যাম্পল ছবি ১" },
          { type: "image", src: SAMPLES.couple2, name: "স্যাম্পল ছবি ২" },
          { type: "image", src: SAMPLES.couple3, name: "স্যাম্পল ছবি ৩" },
        ],
      },
    },
    {
      id: "anniversary-modern",
      category: "wish",
      categoryLabel: "শুভেচ্ছা • বিবাহবার্ষিকী",
      occasion: "anniversary",
      orientation: "landscape",
      lockedHeadline: "শুভ বিবাহবার্ষিকী",
      title: "রয়্যাল নেভি অ্যানিভার্সারি স্লাইড",
      description: "ডার্ক নেভি ও সোনালী টোনের প্রিমিয়াম অ্যানিভার্সারি কার্ড।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
      videoDuration: "১:৩০",
      sizeTag: "বিবাহবার্ষিকী",
      labels: { name: "যুগলের নাম", date: "বিশেষ তারিখ (টেক্সট)", message: "ভালোবাসার বার্তা" },
      defaults: {
        name: "সাদমান ও রাইসা",
        date: "২৮ ডিসেম্বর ২০২৬ • সন্ধ্যা ৭:৩০টা",
        eventDateTime: "2026-12-28T19:30",
        venue: "বারিধারা ডিওএইচএস, ঢাকা",
        mapUrl: "https://maps.google.com/?q=Baridhara+Dhaka",
        message: "সারাজীবন হাতে হাত রেখে সুস্থ ও সুন্দর থাকার শুভকামনা।",
        orientation: "landscape",
        theme: "navy",
        font: "hind",
        media: [
          { type: "image", src: SAMPLES.couple2, name: "স্যাম্পল ছবি ১" },
          { type: "image", src: SAMPLES.couple1, name: "স্যাম্পল ছবি ২" },
        ],
      },
    },

    // --- Wedding ---
    {
      id: "wedding-classic",
      category: "wish",
      categoryLabel: "শুভেচ্ছা • বিয়ে ও ওয়ালিমা",
      occasion: "wedding",
      orientation: "vertical",
      lockedHeadline: "শুভ বিবাহ আমন্ত্রণ",
      title: "ওয়ার্ম ওয়েডিং কার্ড",
      description: "বর-কনের নাম, তারিখ, ভেন্যু ম্যাপ ও কাউন্টডাউনসহ বিয়ের কার্ড।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
      videoDuration: "০:৩৫",
      sizeTag: "বিয়ে ও ওয়ালিমা",
      labels: { name: "বর ও কনের নাম", date: "অনুষ্ঠানের তারিখ ও সময়", message: "দাওয়াত বার্তা" },
      defaults: {
        name: "তানভীর ও সামিয়া",
        date: "শুক্রবার • ১৮ ডিসেম্বর ২০২৬ • রাত ৮টা",
        eventDateTime: "2026-12-18T20:00",
        venue: "লেকশোর কনভেনশন হল, গুলশান-২, ঢাকা",
        mapUrl: "https://maps.google.com/?q=Gulshan+2+Dhaka",
        message: "আমাদের শুভ বিবাহ ও ওয়ালিমা অনুষ্ঠানে আপনার সানন্দ উপস্থিতি কামনা করছি।",
        orientation: "vertical",
        theme: "warm",
        font: "noto-serif",
        media: [
          { type: "image", src: SAMPLES.wedding1, name: "স্যাম্পল ছবি ১" },
          { type: "image", src: SAMPLES.wedding2, name: "স্যাম্পল ছবি ২" },
          { type: "image", src: SAMPLES.wedding3, name: "স্যাম্পল ছবি ৩" },
        ],
      },
    },
    {
      id: "wedding-modern",
      category: "wish",
      categoryLabel: "শুভেচ্ছা • বিয়ে ও ওয়ালিমা",
      occasion: "wedding",
      orientation: "landscape",
      lockedHeadline: "শুভ বিবাহ আমন্ত্রণ",
      title: "গোল্ডেন ওয়ালিমা কার্ড",
      description: "সোনালী বর্ডার ও স্লাইডশোসহ ওয়ালিমা ও রিসেপশনের আমন্ত্রণপত্র।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
      videoDuration: "১:১০",
      sizeTag: "বিয়ে ও ওয়ালিমা",
      labels: { name: "বর ও কনের নাম", date: "অনুষ্ঠানের তারিখ ও সময়", message: "দাওয়াত বার্তা" },
      defaults: {
        name: "ফারহান ও আনিকা",
        date: "শনিবার • ২৬ ডিসেম্বর ২০২৬ • দুপুর ১:৩০টা",
        eventDateTime: "2026-12-26T13:30",
        venue: "সেনামালঞ্চ কনভেনশন সেন্টার, ঢাকা",
        mapUrl: "https://maps.google.com/?q=Dhaka+Cantonment",
        message: "নতুন জীবনের শুভ সূচনায় আপনার দোয়া ও আন্তরিক উপস্থিতি আমাদের পাথেয়।",
        orientation: "landscape",
        theme: "gold",
        font: "hind",
        media: [
          { type: "image", src: SAMPLES.wedding2, name: "স্যাম্পল ছবি ১" },
          { type: "image", src: SAMPLES.wedding1, name: "স্যাম্পল ছবি ২" },
        ],
      },
    },

    // --- Mukhe Bhaat (First Rice) ---
    {
      id: "mukhe-bhaat-classic",
      category: "wish",
      categoryLabel: "শুভেচ্ছা • মুখে ভাত",
      occasion: "mukhe-bhaat",
      orientation: "vertical",
      lockedHeadline: "শুভ অন্নপ্রাশন ও মুখে ভাত আমন্ত্রণ",
      title: "সোনামণি অন্নপ্রাশন ও মুখে ভাত কার্ড",
      description: "নবজাতকের প্রথম ভাত খাওয়ার অনুষ্ঠানের ছবি ও ভেন্যু তথ্যসহ আমন্ত্রণপত্র।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
      videoDuration: "০:৪০",
      sizeTag: "মুখে ভাত",
      labels: { name: "শিশুর নাম", date: "অনুষ্ঠানের তারিখ ও সময়", message: "আমন্ত্রণ বার্তা" },
      defaults: {
        name: "আয়ান চৌধুরী",
        date: "শুক্রবার • ০৫ জানুয়ারি ২০২৭ • দুপুর ১টা",
        eventDateTime: "2027-01-05T13:00",
        venue: "উত্তরা সেক্টর ১১, ঢাকা",
        mapUrl: "https://maps.google.com/?q=Uttara+Dhaka",
        message: "আমাদের সোনামণির শুভ অন্নপ্রাশন ও মুখে ভাত অনুষ্ঠানে আপনার সপরিবার উপস্থিতি কাম্য।",
        orientation: "vertical",
        theme: "warm",
        font: "noto-serif",
        media: [
          { type: "image", src: SAMPLES.baby1, name: "স্যাম্পল ছবি ১" },
          { type: "image", src: SAMPLES.baby2, name: "স্যাম্পল ছবি ২" },
        ],
      },
    },

    // --- Eid ---
    {
      id: "eid-classic",
      category: "wish",
      categoryLabel: "শুভেচ্ছা • ঈদ শুভেচ্ছা",
      occasion: "eid",
      orientation: "vertical",
      lockedHeadline: "ঈদ মোবারক",
      title: "মিনারেল গ্রিন ঈদ মোবারক কার্ড",
      description: "পরিবার ও প্রিয়জনদের জন্য ছবি ও ঈদ শুভেচ্ছা বার্তাসহ ডিজিটাল কার্ড।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
      videoDuration: "০:৫৫",
      sizeTag: "ঈদ শুভেচ্ছা",
      labels: { name: "প্রেরকের নাম / পরিবার", date: "ঈদ ও সাল (টেক্সট)", message: "ঈদের শুভেচ্ছা বার্তা" },
      defaults: {
        name: "মাহমুদ ও পরিবার",
        date: "ঈদ-উল-ফিতর ২০২৬",
        eventDateTime: "2026-03-21T09:00",
        venue: "ঢাকা, বাংলাদেশ",
        mapUrl: "",
        message: "ঈদের পবিত্র আনন্দ আপনার ও আপনার পরিবারের সবার জীবনে বয়ে আনুক শান্তি ও সমৃদ্ধি।",
        orientation: "vertical",
        theme: "mint",
        font: "noto-serif",
        media: [
          { type: "image", src: SAMPLES.eid1, name: "স্যাম্পল ছবি ১" },
          { type: "image", src: SAMPLES.eid2, name: "স্যাম্পল ছবি ২" },
        ],
      },
    },
    {
      id: "eid-royal",
      category: "wish",
      categoryLabel: "শুভেচ্ছা • ঈদ শুভেচ্ছা",
      occasion: "eid",
      orientation: "vertical",
      lockedHeadline: "ঈদ মোবারক",
      title: "গোল্ডেন চাঁদ-তারা ঈদ শুভেচ্ছা কার্ড",
      description: "সোনালী টোনে উৎসবমুখর ঈদ শুভেচ্ছা ও প্রিয় ছবি শেয়ারের কার্ড।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
      videoDuration: "১:২০",
      sizeTag: "ঈদ শুভেচ্ছা",
      labels: { name: "প্রেরকের নাম / প্রতিষ্ঠান", date: "ঈদ ও সাল (টেক্সট)", message: "ঈদের শুভেচ্ছা বার্তা" },
      defaults: {
        name: "সাদমান সাকিব",
        date: "ঈদ মোবারক • ২০২৬",
        eventDateTime: "2026-03-21T10:00",
        venue: "গুলশান, ঢাকা",
        mapUrl: "",
        message: "তাক্বাব্বালাল্লাহু মিন্না ওয়া মিনকুম — পরিবার ও প্রিয়জনদের নিয়ে কাটুক আনন্দময় ঈদ।",
        orientation: "vertical",
        theme: "gold",
        font: "hind",
        media: [
          { type: "image", src: SAMPLES.eid2, name: "স্যাম্পল ছবি ১" },
          { type: "image", src: SAMPLES.eid1, name: "স্যাম্পল ছবি ২" },
        ],
      },
    },

    // --- Shop Opening ---
    {
      id: "shop-opening-classic",
      category: "wish",
      categoryLabel: "শুভেচ্ছা • দোকান উদ্বোধন",
      occasion: "shop-opening",
      orientation: "vertical",
      lockedHeadline: "শুভ উদ্বোধন",
      title: "গ্র্যান্ড ওপেনিং ও শোরুম আমন্ত্রণ কার্ড",
      description: "নতুন দোকান, শোরুম বা ব্যবসা উদ্বোধনের তারিখ, লোকেশন ম্যাপ ও আমন্ত্রণ কার্ড।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
      videoDuration: "০:৪৮",
      sizeTag: "দোকান উদ্বোধন",
      labels: { name: "প্রতিষ্ঠানের নাম", date: "উদ্বোধনের তারিখ ও সময়", message: "উদ্বোধনী আমন্ত্রণ বার্তা" },
      defaults: {
        name: "স্বপ্নীল ফ্যাশন হাউস",
        date: "শনিবার • ১০ জানুয়ারি ২০২৭ • বিকেল ৪টা",
        eventDateTime: "2027-01-10T16:00",
        venue: "বসুন্ধরা সিটি, লেভেল ৩, পান্থপথ, ঢাকা",
        mapUrl: "https://maps.google.com/?q=Bashundhara+City+Dhaka",
        message: "আমাদের নতুন প্রতিষ্ঠানের শুভ উদ্বোধনী অনুষ্ঠানে আপনার সাদর আমন্ত্রণ রইল।",
        orientation: "vertical",
        theme: "navy",
        font: "hind",
        media: [
          { type: "image", src: SAMPLES.shop1, name: "স্যাম্পল ছবি ১" },
          { type: "image", src: SAMPLES.shop2, name: "স্যাম্পল ছবি ২" },
        ],
      },
    },

    // --- Congratulations ---
    {
      id: "congratulations-classic",
      category: "wish",
      categoryLabel: "শুভেচ্ছা • অভিনন্দন",
      occasion: "congratulations",
      orientation: "vertical",
      lockedHeadline: "আন্তরিক অভিনন্দন",
      title: "সাফল্য ও সম্মাননা অভিনন্দন কার্ড",
      description: "পরীক্ষায় সাফল্য, প্রমোশন বা বিশেষ অর্জনের জন্য ছবি ও শুভেচ্ছা বার্তার কার্ড।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
      videoDuration: "১:০৫",
      sizeTag: "অভিনন্দন",
      labels: { name: "যাঁকে অভিনন্দন (নাম)", date: "বিশেষ তারিখ / অর্জন", message: "অভিনন্দন বার্তা" },
      defaults: {
        name: "তানজিলা আক্তার",
        date: "নতুন সাফল্যের শুভেচ্ছা • ২০২৬",
        eventDateTime: "2026-12-20T12:00",
        venue: "ঢাকা, বাংলাদেশ",
        mapUrl: "",
        message: "আপনার এই অসাধারণ সাফল্যে জানাই আন্তরিক অভিনন্দন ও শুভকামনা।",
        orientation: "vertical",
        theme: "pastel",
        font: "hind",
        media: [
          { type: "image", src: SAMPLES.congrats1, name: "স্যাম্পল ছবি ১" },
          { type: "image", src: SAMPLES.birthday2, name: "স্যাম্পল ছবি ২" },
        ],
      },
    },

    // --- Thank You ---
    {
      id: "thank-you-classic",
      category: "wish",
      categoryLabel: "শুভেচ্ছা • ধন্যবাদ",
      occasion: "thank-you",
      orientation: "vertical",
      lockedHeadline: "আন্তরিক ধন্যবাদ ও কৃতজ্ঞতা",
      title: "রোজ প্যাস্টেল ধন্যবাদ ও কৃতজ্ঞতা কার্ড",
      description: "অতিথি, গ্রাহক বা প্রিয়জনদের আন্তরিক ধন্যবাদ জানাতে পরিচ্ছন্ন কার্ড।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
      videoDuration: "০:৩৮",
      sizeTag: "ধন্যবাদ",
      labels: { name: "প্রেরকের নাম / পরিবার", date: "তারিখ বা শিরোনাম", message: "কৃতজ্ঞতা বার্তা" },
      defaults: {
        name: "আহমেদ পরিবার",
        date: "সবার প্রতি আন্তরিক কৃতজ্ঞতা",
        eventDateTime: "2026-12-30T18:00",
        venue: "ঢাকা, বাংলাদেশ",
        mapUrl: "",
        message: "আপনার আন্তরিক সহযোগিতা, সময় ও ভালোবাসার জন্য রইল অসংখ্য ধন্যবাদ।",
        orientation: "vertical",
        theme: "rose",
        font: "noto-serif",
        media: [
          { type: "image", src: SAMPLES.thanks1, name: "স্যাম্পল ছবি ১" },
          { type: "image", src: SAMPLES.family1, name: "স্যাম্পল ছবি ২" },
        ],
      },
    },
  ];

  // =========================================================================
  // 2b. New design families (Exposure Art reference) — each design is
  // registered for every print size, like the rest of the catalog.
  // =========================================================================
  const BIRTH_INFO_DETAILS = [
    "date", "birthTime", "weight", "height", "bloodGroup", "hospital", "doctor", "parents",
  ];
  const BIRTH_INFO_DETAIL_DEFAULTS = {
    birthTime: "রাত ৯:৩০",
    weight: "৩.২ কেজি",
    height: "৫০ সেমি",
    bloodGroup: "B+",
    hospital: "ঢাকা মেডিকেল কলেজ হাসপাতাল",
    doctor: "",
    parents: "বাবা মোঃ রফিকুল ইসলাম ও মা শারমিন আক্তার",
  };
  const FIRST_YEAR_PHOTOS = [
    SAMPLES.baby1, SAMPLES.baby2, SAMPLES.baby3, SAMPLES.baby4,
    SAMPLES.family1, SAMPLES.family2, SAMPLES.birthday1, SAMPLES.birthday2,
    SAMPLES.couple1, SAMPLES.couple2, SAMPLES.travel1, SAMPLES.travel2,
  ];

  PRINT_SIZES.forEach((size) => {
    const sizeKey = size.id.toLowerCase();

    TEMPLATES.push(
      defineFrameTemplate({
        id: `frame-${sizeKey}-birth-info`,
        frameCategory: "baby",
        sizeId: size.id,
        title: "জন্ম-তথ্য ফ্রেম",
        description:
          "নবজাতকের গোল ছবি আর জন্মের সব তথ্য আইকন সারিতে।",
        layout: "birth-info",
        labels: { name: "শিশুর নাম", date: "জন্ম তারিখ", message: "সংক্ষিপ্ত বার্তা" },
        headline: "OUR LIL PRINCE",
        detailsFields: BIRTH_INFO_DETAILS,
        detailDefaults: { ...BIRTH_INFO_DETAIL_DEFAULTS },
        name: "Ariyan Rahman",
        date: "২৩ অক্টোবর ২০২৫",
        message: "আলহামদুলিল্লাহ — আমাদের ঘরে এলো নতুন অতিথি।",
        theme: "baby-blue",
        font: "hind",
        fontRoles: { script: "Great Vibes", display: "Fredoka", info: "Poppins" },
        artwork: { boy: BIRTH_ARTWORK.boy.src, girl: BIRTH_ARTWORK.girl.src },
        photos: [SAMPLES.baby1],
      })
    );

    TEMPLATES.push(
      defineFrameTemplate({
        id: `frame-${sizeKey}-first-year`,
        frameCategory: "baby",
        sizeId: size.id,
        title: "প্রথম বছর — ১২ মাসের ফ্রেম",
        description:
          "প্রথম বছরের ১২টি ছবি মাস অনুযায়ী এক ফ্রেমে।",
        layout: "grid-12",
        labels: { name: "শিশুর নাম", date: "জন্ম তারিখ", message: "সংক্ষিপ্ত বার্তা" },
        headline: "FIRST YEAR",
        detailsFields: BIRTH_INFO_DETAILS,
        detailDefaults: { ...BIRTH_INFO_DETAIL_DEFAULTS },
        name: "আরিয়ান রহমান",
        date: "২৩ অক্টোবর ২০২৫",
        message: "প্রথম বছরের বারোটি মিষ্টি মুহূর্ত এক ফ্রেমে।",
        theme: "pastel",
        font: "hind",
        fontRoles: { display: "Fredoka", info: "Poppins" },
        photos: [...FIRST_YEAR_PHOTOS],
      })
    );

    TEMPLATES.push(
      defineFrameTemplate({
        id: `frame-${sizeKey}-birthday-calendar`,
        frameCategory: "birthday",
        sizeId: size.id,
        title: "জন্মদিন ক্যালেন্ডার ফ্রেম",
        description:
          "বড়-ছোট ছবির সাথে জন্মের মাসের ক্যালেন্ডার।",
        layout: "hero-calendar",
        labels: { name: "যাঁর জন্মদিন", date: "জন্মদিনের তারিখ", message: "শুভেচ্ছা বার্তা" },
        name: "সাবিহা তাসনিম",
        date: "২১ এপ্রিল ২০২৬",
        message: "শুভ জন্মদিন! তোমার প্রতিটি দিন ভরে উঠুক হাসি, সুস্থতা আর ভালোবাসায়।",
        theme: "rose",
        font: "hind",
        fontRoles: { script: "Pacifico", info: "Poppins" },
        artwork: { main: BDAY_ARTWORK.src },
        photos: [SAMPLES.birthday1, SAMPLES.birthday2, SAMPLES.birthday3, SAMPLES.baby1, SAMPLES.couple1],
        calendarDefault: { year: 2026, month: 3, day: 21 },
      })
    );

    // Owner's own design ("BR DAY CARD DESIGN.ai") arranged as a template
    // without changing the design: birthday section, artwork-layer layout
    // "brday-calendar" (hero + 4 window photos behind overlay + English
    // calendar + script name/message). Defaults reproduce the design's
    // sample content (name, October 2025 calendar with the 17th marked,
    // message and photo crops).
    TEMPLATES.push(
      defineFrameTemplate({
        id: `frame-${sizeKey}-brday-calendar`,
        frameCategory: "birthday",
        sizeId: size.id,
        title: "BR Day জন্মদিন ক্যালেন্ডার ফ্রেম",
        description:
          "বড় ছবির পাশে চারটি ছোট ছবি, Happy Birthday লেখা আর জন্মের মাসের ক্যালেন্ডার।",
        layout: "brday-calendar",
        labels: { name: "যাঁর জন্মদিন", date: "জন্মদিনের তারিখ", message: "শুভেচ্ছা বার্তা" },
        name: "Rubel Ahmed",
        date: "১৭ অক্টোবর ২০২৫",
        message: "Born to shine, made to inspire — keep glowing and growing! Happy Birthday!",
        theme: "classic",
        font: "hind",
        fontRoles: { script: "Great Vibes", info: "Poppins" },
        artwork: { main: BRDAY_ARTWORK.src },
        photos: [...BRDAY_SAMPLES],
        photoTransforms: BRDAY_DEFAULT_TRANSFORMS.map((t) => ({ ...t })),
        calendarDefault: { year: 2025, month: 9, day: 17 },
      })
    );

    // Owner's own PDF design ("A4.pdf", Figma export) as a template via
    // the "PDF-ই টেমপ্লেট" method — layout "pdf-fullpage": the PDF page
    // itself is the design (hero + 3 window photos behind overlay +
    // Italianno name); nothing is redrawn in code. Registered only for
    // the sizes whose centred cover-fit crop keeps every frame fully
    // inside the print area (safe-zone report in
    // design-uploads/a4-capture.json): at 8R/10R the crop would cut the
    // middle frame's bottom edge, so those sizes are not offered.
    if (["3R", "4R", "5R", "6R", "A4"].includes(size.id)) {
      TEMPLATES.push(
        defineFrameTemplate({
          id: `frame-${sizeKey}-pdf-fullpage`,
          frameCategory: "baby",
          sizeId: size.id,
          title: "বড় ছবি + ৩টি ছোট ফ্রেম",
          description:
            "পুরো পেজ জুড়ে বড় ছবি, নিচে তিনটি ছোট ছবির ফ্রেম আর স্ক্রিপ্টে নাম।",
          layout: "pdf-fullpage",
          labels: { name: "নাম", date: "তারিখ", message: "সংক্ষিপ্ত বার্তা" },
          name: "Ohi",
          date: "২৩ অক্টোবর ২০২৫",
          message: "প্রিয় মুহূর্তগুলো এক ফ্রেমে।",
          theme: "classic",
          font: "hind",
          fontRoles: { script: "Italianno" },
          artwork: { main: PDFA4_ARTWORK.src },
          photos: [
            "assets/sample-pdfa4-hero.jpg",
            "assets/sample-pdfa4-1.jpg",
            "assets/sample-pdfa4-2.jpg",
            "assets/sample-pdfa4-3.jpg",
          ],
          photoTransforms: PDFA4_DEFAULT_TRANSFORMS.map((t) => ({ ...t })),
        })
      );
    }

    // Owner's birth-details leaf design (photo of a printed frame,
    // 2026-12-15 evening): artwork-layer layout "birth-leaf" — leaf
    // borders + hanger artwork, no photo shape, every text line live
    // and editable. Defaults reproduce the design's sample content.
    // All 7 sizes: the safe-rect map letterboxes wider sizes on white
    // instead of cropping the borders.
    TEMPLATES.push(
      defineFrameTemplate({
        id: `frame-${sizeKey}-birth-leaf`,
        frameCategory: "baby",
        sizeId: size.id,
        title: "জন্ম-তথ্য ফ্রেম — পাতা ও হ্যাঙ্গার",
        description:
          "পাতার বর্ডার আর হ্যাঙ্গারে জামা, নামের নিচে জন্মের দিন, তারিখ, ওজন ও হাসপাতাল।",
        layout: "birth-leaf",
        labels: { name: "শিশুর নাম", date: "জন্ম তারিখ", message: "সংক্ষিপ্ত বার্তা" },
        headline: "Say Alhamdulillah",
        detailsFields: ["birthDay", "birthTime", "weight", "height", "hospital", "parents"],
        detailDefaults: {
          parents: "Daughters of Munna & Rakiba",
          birthDay: "Sunday",
          birthTime: "3:30 pm",
          weight: "2.1 kg",
          height: "43 cm",
          hospital: "Hashem Mordern Hospital",
        },
        name: "Maisha Islam Maya",
        date: "13 January 2025",
        message: "",
        theme: "classic",
        font: "hind",
        fontRoles: { script: "Dancing Script", info: "Quicksand" },
        artwork: { main: LEAF_ARTWORK.src },
        photos: [],
      })
    );

    // Owner's pink birthday scrapbook design (photo of a printed
    // frame, 2026-12-15 evening): artwork-layer layout
    // "birthday-scrapbook" — three polaroid photos behind the overlay,
    // quote / polaroid names / letter / birthday title live editable,
    // calendar drawn in code from the date. All 7 sizes (safe-rect
    // letterbox on pink at wider sizes).
    TEMPLATES.push(
      defineFrameTemplate({
        id: `frame-${sizeKey}-birthday-scrapbook`,
        frameCategory: "birthday",
        sizeId: size.id,
        title: "জন্মদিন স্ক্র্যাপবুক ফ্রেম — গোলাপি",
        description:
          "গোলাপি স্ক্র্যাপবুকে তিনটি পোলারয়েড ছবি, চিঠি, ফিতা আর জন্মদিনের ক্যালেন্ডার।",
        layout: "birthday-scrapbook",
        labels: { name: "জন্মদিনের শিরোনাম", date: "জন্মদিনের তারিখ", message: "চিঠির লেখা" },
        headline: "\u201CI would never fall in love again until I found her\u201D",
        detailsFields: ["photoName1", "photoName2", "photoName3"],
        detailDefaults: {
          photoName1: "Tania ♡",
          photoName2: "Afrin ♡",
          photoName3: "Zoty ♡",
        },
        name: "Happy 16th Birthday Zoty Buri ♡",
        date: "23 December 2026",
        message:
          "Krishnachura is no more just a tree name to me. It's the story of my journey, the reason of my smile, the home I found in people I never expected. From the day she walked into my life, everything changed. She brought light where there was darkness, hope where there was despair, and love where there was only fear.\n\nTo my Zoty, happy 16th birthday. May this year bring you everything your heart desires, all the laughter, all the dreams you chase. You deserve the world, and more. I will always be here, cheering for you, supporting you, loving you. Happy birthday to the girl who made me believe in love again. ♡",
        theme: "rose",
        font: "hind",
        fontRoles: { script: "Dancing Script", info: "Quicksand" },
        artwork: { main: SCRAPBOOK_ARTWORK.src },
        photos: [...SCRAPBOOK_SAMPLES],
        calendarDefault: { year: 2026, month: 11, day: 23 },
      })
    );

    // Owner's OUR LIL PRINCESS birth-details design (photo of a
    // printed frame, 2026-12-15 evening): artwork-layer layout
    // "birth-princess" — brush-shape photo behind the overlay, stars
    // and icon row in the artwork, every text live editable. All 7
    // sizes (safe-rect letterbox on white at wider sizes).
    TEMPLATES.push(
      defineFrameTemplate({
        id: `frame-${sizeKey}-birth-princess`,
        frameCategory: "baby",
        sizeId: size.id,
        title: "জন্ম-তথ্য ফ্রেম — Our Lil Princess",
        description:
          "তারা ছড়ানো সাদা ডিজাইনে ব্রাশ শেপে ছবি, নামের নিচে জন্মের তারিখ, সময়, হাসপাতাল ও ওজন।",
        layout: "birth-princess",
        labels: { name: "শিশুর নাম", date: "জন্ম তারিখ", message: "সংক্ষিপ্ত বার্তা" },
        headline: "OUR LIL PRINCESS",
        detailsFields: ["birthTime", "weight", "hospital", "parents"],
        detailDefaults: {
          parents: "D/o Kona Akter & Mir Ashraful",
          birthTime: "10:00 AM",
          weight: "2kg 700",
          hospital: "Al jumira Hospital",
        },
        name: "Ariba Islam",
        date: "24 December 2025",
        message: "",
        theme: "classic",
        font: "hind",
        fontRoles: { script: "Dancing Script", info: "Quicksand" },
        artwork: { main: PRINCESS_ARTWORK.src },
        photos: [...PRINCESS_SAMPLES],
      })
    );

    // Four owner-approved designs (2026-12-15 evening): birthday
    // balloon-cake, anniversary red-gold (first বিবাহবার্ষিকী design),
    // family tree, nikah mehndi. Fictional names/dates as defaults,
    // dark + light shadow, all 7 sizes, ৳20 like every frame.
    TEMPLATES.push(
      defineFrameTemplate({
        id: `frame-${sizeKey}-birthday-balloon`,
        frameCategory: "birthday",
        sizeId: size.id,
        title: "জন্মদিন ফ্রেম — বেলুন ও কেক",
        description: "বেলুন আর কেকের সাজে গোল ফ্রেমে ছবি, উপরে Happy Birthday, নিচে নাম ও তারিখ।",
        layout: "birthday-balloon",
        labels: { name: "নাম", date: "জন্মদিনের তারিখ", message: "সংক্ষিপ্ত বার্তা" },
        headline: "Happy Birthday",
        name: "Tanvir Ahmed",
        date: "5 March 2026",
        message: "",
        theme: "classic",
        font: "hind",
        fontRoles: { script: "Great Vibes", info: "Playfair Display" },
        artwork: { main: BALLOON_ARTWORK.src },
        photos: [FOUR_NEW_SAMPLES[0]],
      })
    );
    TEMPLATES.push(
      defineFrameTemplate({
        id: `frame-${sizeKey}-anniversary-red`,
        frameCategory: "anniversary",
        sizeId: size.id,
        title: "বিবাহবার্ষিকী ফ্রেম — লাল ও সোনালি",
        description: "গভীর লাল-সোনালি ল্যান্ডস্কেপ ডিজাইনে সোনালি ফ্রেমে ছবি, পাশে নাম ও তারিখ।",
        layout: "anniversary-red",
        labels: { name: "দম্পতির নাম", date: "বিবাহবার্ষিকীর তারিখ", message: "সংক্ষিপ্ত বার্তা" },
        headline: "Happy Anniversary",
        name: "Shakib & Farhana",
        date: "20 December 2025",
        message: "",
        theme: "classic",
        font: "hind",
        fontRoles: { script: "Great Vibes", info: "Playfair Display" },
        artwork: { main: ANNIVERSARY_ARTWORK.src },
        artworkOrientation: "landscape",
        photos: [ANNIVERSARY_SAMPLE],
      })
    );
    TEMPLATES.push(
      defineFrameTemplate({
        id: `frame-${sizeKey}-family-tree`,
        frameCategory: "family",
        sizeId: size.id,
        title: "পরিবারের ফ্রেম — গাছের ডালে",
        description: "গাছের ডালে ঝুলন্ত তিনটি কাঠের ফ্রেমে ছবি, নিচে পরিবারের নাম।",
        layout: "family-tree",
        labels: { name: "পরিবারের নাম", date: "তারিখ", message: "সংক্ষিপ্ত বার্তা" },
        headline: "Our Family Tree",
        name: "The Rahman Family",
        date: "",
        message: "",
        theme: "classic",
        font: "hind",
        fontRoles: { script: "Dancing Script", info: "Playfair Display" },
        artwork: { main: FAMILY_TREE_ARTWORK.src },
        photos: [...FOUR_NEW_SAMPLES],
      })
    );
    TEMPLATES.push(
      defineFrameTemplate({
        id: `frame-${sizeKey}-nikah-mehndi`,
        frameCategory: "wedding",
        sizeId: size.id,
        title: "নিকাহ ফ্রেম — মেহেদি ও সোনালি",
        description: "মেহেদি-নকশা আর সোনালি জরির ল্যান্ডস্কেপ ডিজাইনে খিলান শেপে ছবি, নিচে নাম ও তারিখ।",
        layout: "nikah-mehndi",
        labels: { name: "বর-কনের নাম", date: "নিকাহের তারিখ", message: "সংক্ষিপ্ত বার্তা" },
        headline: "Nikah Mubarak",
        name: "Imran & Ayesha",
        date: "10 January 2026",
        message: "",
        theme: "classic",
        font: "hind",
        fontRoles: { script: "Great Vibes", info: "Playfair Display" },
        artwork: { main: NIKAH_ARTWORK.src },
        artworkOrientation: "landscape",
        photos: [NIKAH_SAMPLE],
      })
    );
    // Two NEW anniversary designs (owner, 2026-12-15 night) —
    // A4 ONLY: the vertical design exists only as vertical A4,
    // the landscape only as landscape A4, so size choice can
    // never flip the direction or break the original ratio.
    if (size.id === "A4") {
      TEMPLATES.push(
        defineFrameTemplate({
          id: "frame-a4-anniversary-gold-vertical",
          frameCategory: "anniversary",
          sizeId: size.id,
          title: "বিবাহবার্ষিকী ফ্রেম — লাল-সোনালি (ভার্টিক্যাল)",
          description: "গভীর লাল-সোনালি ভার্টিক্যাল A4 ডিজাইনে সোনালি ফ্রেমে ছবি, নিচে নাম ও তারিখ।",
          layout: "anniversary-gold-vertical",
          labels: { name: "দম্পতির নাম", date: "বিবাহবার্ষিকীর তারিখ", message: "সংক্ষিপ্ত বার্তা" },
          headline: "Happy Anniversary",
          name: "Shakib & Farhana",
          date: "20 December 2025",
          message: "",
          theme: "classic",
          font: "hind",
          fontRoles: { script: "Great Vibes", info: "Playfair Display" },
          artwork: { main: ANNIVERSARY_GOLD_VERTICAL_ARTWORK.src },
          artworkOrientation: "vertical",
          photos: [ANNIVERSARY_SAMPLE],
        })
      );
      TEMPLATES.push(
        defineFrameTemplate({
          id: "frame-a4-anniversary-gold-landscape",
          frameCategory: "anniversary",
          sizeId: size.id,
          title: "বিবাহবার্ষিকী ফ্রেম — লাল-সোনালি (ল্যান্ডস্কেপ)",
          description: "গভীর লাল-সোনালি ল্যান্ডস্কেপ A4 ডিজাইনে সোনালি ফ্রেমে ছবি, পাশে নাম ও তারিখ।",
          layout: "anniversary-gold-landscape",
          labels: { name: "দম্পতির নাম", date: "বিবাহবার্ষিকীর তারিখ", message: "সংক্ষিপ্ত বার্তা" },
          headline: "Happy Anniversary",
          name: "Shakib & Farhana",
          date: "20 December 2025",
          message: "",
          theme: "classic",
          font: "hind",
          fontRoles: { script: "Great Vibes", info: "Playfair Display" },
          artwork: { main: ANNIVERSARY_GOLD_LANDSCAPE_ARTWORK.src },
          artworkOrientation: "landscape",
          photos: [ANNIVERSARY_SAMPLE],
        })
      );
      TEMPLATES.push(
        defineFrameTemplate({
          id: "frame-a4-anniversary-hero-vertical",
          frameCategory: "anniversary",
          sizeId: size.id,
          title: "বিবাহবার্ষিকী ফ্রেম — বড় ছবি সোনালি (ভার্টিক্যাল)",
          description: "বড় সোনালি ফ্রেমে ছবি hero, নিচে গোলাপ-মোমবাতি ঘেরা জায়গায় নাম ও তারিখ।",
          layout: "anniversary-hero-vertical",
          labels: { name: "দম্পতির নাম", date: "বিবাহবার্ষিকীর তারিখ", message: "সংক্ষিপ্ত বার্তা" },
          headline: "Happy Anniversary",
          name: "Shakib & Farhana",
          date: "20 December 2025",
          message: "",
          theme: "classic",
          font: "hind",
          fontRoles: { script: "Great Vibes", info: "Playfair Display" },
          artwork: { main: ANNIVERSARY_HERO_ARTWORK.src },
          artworkOrientation: "vertical",
          photos: [ANNIVERSARY_SAMPLE],
        })
      );
      TEMPLATES.push(
        defineFrameTemplate({
          id: "frame-a4-anniversary-hero-landscape",
          frameCategory: "anniversary",
          sizeId: size.id,
          title: "বিবাহবার্ষিকী ফ্রেম — বড় ছবি সোনালি (ল্যান্ডস্কেপ)",
          description: "বড় সোনালি ফ্রেমে ছবি hero, পাশে গোলাপ-মোমবাতি ঘেরা জায়গায় নাম ও তারিখ।",
          layout: "anniversary-hero-landscape",
          labels: { name: "দম্পতির নাম", date: "বিবাহবার্ষিকীর তারিখ", message: "সংক্ষিপ্ত বার্তা" },
          headline: "Happy Anniversary",
          name: "Shakib & Farhana",
          date: "20 December 2025",
          message: "",
          theme: "classic",
          font: "hind",
          fontRoles: { script: "Great Vibes", info: "Playfair Display" },
          artwork: { main: ANNIVERSARY_HERO_LANDSCAPE_ARTWORK.src },
          artworkOrientation: "landscape",
          photos: [ANNIVERSARY_SAMPLE],
        })
      );
      TEMPLATES.push(
        defineFrameTemplate({
          id: "frame-a4-birthday-three",
          frameCategory: "birthday",
          sizeId: size.id,
          title: "জন্মদিন ফ্রেম — তিন ছবি বেলুন-কেক",
          description: "গোলাপি-বেগুনি-সোনালি ডিজাইনে বড় ফ্রেমসহ তিনটি ছবি, নিচে নাম ও তারিখ।",
          layout: "birthday-three",
          labels: { name: "নাম", date: "জন্মদিনের তারিখ", message: "সংক্ষিপ্ত বার্তা" },
          headline: "Happy Birthday",
          name: "Tanvir Ahmed",
          date: "5 March 2026",
          message: "",
          theme: "classic",
          font: "hind",
          fontRoles: { script: "Great Vibes", info: "Playfair Display" },
          artwork: { main: BIRTHDAY_THREE_ARTWORK.src },
          artworkOrientation: "vertical",
          photos: [...FOUR_NEW_SAMPLES],
        })
      );

      // Pinterest-idea five (owner, 2026-12-15 22:23: only 5 for
      // now, one per category). A4 only, fixed direction.
      const PIN_FIVE = [
        { id: "frame-a4-pin-birthday-polaroid", frameCategory: "birthday", title: "জন্মদিন ফ্রেম — পোলারয়েড", description: "গোলাপি পোলারয়েড ধাঁচে তিনটি ছবি, নিচে নাম ও তারিখ।", layout: "pin-birthday-polaroid", headline: "Happy Birthday", name: "Tanvir Ahmed", date: "5 March 2026", artworkOrientation: "vertical", photos: [...FOUR_NEW_SAMPLES] },
        { id: "frame-a4-pin-wedding-arch", frameCategory: "wedding", title: "বিয়ের ফ্রেম — ফুলের খিলান", description: "খিলান শেপে বড় ছবি, পাশে নাম ও তারিখ।", layout: "pin-wedding-arch", headline: "Our Wedding", name: "Imran & Ayesha", date: "10 January 2026", artworkOrientation: "landscape", photos: [NIKAH_SAMPLE] },
        { id: "frame-a4-pin-family-collage", frameCategory: "family", title: "পরিবারের ফ্রেম — কোলাজ", description: "মাঝে বড় ছবিসহ পাঁচ ছবির কোলাজ, নিচে পরিবারের নাম।", layout: "pin-family-collage", headline: "Our Family", name: "The Rahman Family", date: "", artworkOrientation: "landscape", photos: [...FOUR_NEW_SAMPLES, ...FOUR_NEW_SAMPLES.slice(0, 2)] },
        { id: "frame-a4-pin-anniversary-timeline", frameCategory: "anniversary", title: "বিবাহবার্ষিকী ফ্রেম — তিন ছবি", description: "সোনালি লাইনে তিনটি ছবি, উপরে নাম ও তারিখ।", layout: "pin-anniversary-timeline", headline: "Happy Anniversary", name: "Shakib & Farhana", date: "20 December 2025", artworkOrientation: "landscape", photos: [...FOUR_NEW_SAMPLES] },
        { id: "frame-a4-pin-baby-year", frameCategory: "baby", title: "বেবি ফ্রেম — প্রথম বছর ১২ ছবি", description: "১২টি ছবির গ্রিডে প্রথম বছরের স্মৃতি, উপরে নাম।", layout: "pin-baby-year", headline: "My First Year", name: "Ariba Islam", date: "5 March 2026", artworkOrientation: "vertical", photos: [...FOUR_NEW_SAMPLES, ...FOUR_NEW_SAMPLES, ...FOUR_NEW_SAMPLES, ...FOUR_NEW_SAMPLES] },
      ];
      PIN_FIVE.forEach((d) => {
        TEMPLATES.push(defineFrameTemplate({
          id: d.id, frameCategory: d.frameCategory, sizeId: size.id,
          title: d.title, description: d.description, layout: d.layout,
          labels: { name: "নাম", date: "তারিখ", message: "সংক্ষিপ্ত বার্তা" },
          headline: d.headline, name: d.name, date: d.date, message: "",
          theme: "classic", font: "hind",
          fontRoles: { script: "Great Vibes", info: "Playfair Display" },
          artwork: { main: FOUR_NEW_ARTWORK[d.layout].src },
          artworkOrientation: d.artworkOrientation, photos: d.photos,
        }));
      });

      // Pinterest samples round 2 (owner, 2026-12-15 23:11: all
      // four, A4 size). Only editable name + date, no extra text.
      const PIN_FOUR2 = [
        { id: "frame-a4-pin2-birthday-polaroid5", frameCategory: "birthday", title: "জন্মদিন ফ্রেম — পাঁচ পোলারয়েড", description: "হেলানো পাঁচটি পোলারয়েড ছবি, নিচে নাম ও তারিখ।", layout: "pin2-birthday-polaroid5", name: "Nusrat Jahan", date: "12 September 2026", artworkOrientation: "vertical", photos: [...FOUR_NEW_SAMPLES, ...FOUR_NEW_SAMPLES.slice(0, 2)] },
        { id: "frame-a4-pin2-wedding-film", frameCategory: "wedding", title: "বিয়ের ফ্রেম — ফিল্মস্ট্রিপ", description: "বড় ছবির পাশে ফিল্মস্ট্রিপে তিনটি ছবি, নিচে নাম ও তারিখ।", layout: "pin2-wedding-film", name: "Arif & Priya", date: "21 September 2026", artworkOrientation: "landscape", photos: [...FOUR_NEW_SAMPLES, ...FOUR_NEW_SAMPLES.slice(0, 1)] },
        { id: "frame-a4-pin2-baby-months", frameCategory: "baby", title: "বেবি ফ্রেম — বারো মাসের গ্রিড", description: "ক্রিম পটভূমিতে বারোটি ছবির গ্রিড, উপরে নাম ও তারিখ।", layout: "pin2-baby-months", name: "Zara Rahman", date: "5 March 2026", artworkOrientation: "vertical", photos: [...FOUR_NEW_SAMPLES, ...FOUR_NEW_SAMPLES, ...FOUR_NEW_SAMPLES, ...FOUR_NEW_SAMPLES] },
        { id: "frame-a4-pin2-family-nine", frameCategory: "family", title: "পরিবারের ফ্রেম — এগারো ছবির কোলাজ", description: "মাঝে বড় ছবিসহ এগারোটি ছবির কোলাজ, নিচে পরিবারের নাম।", layout: "pin2-family-nine", name: "The Chowdhury Family", date: "", artworkOrientation: "landscape", photos: [...FOUR_NEW_SAMPLES, ...FOUR_NEW_SAMPLES, ...FOUR_NEW_SAMPLES, ...FOUR_NEW_SAMPLES.slice(0, 2)] },
      ];
      PIN_FOUR2.forEach((d) => {
        TEMPLATES.push(defineFrameTemplate({
          id: d.id, frameCategory: d.frameCategory, sizeId: size.id,
          title: d.title, description: d.description, layout: d.layout,
          labels: { name: "নাম", date: "তারিখ", message: "সংক্ষিপ্ত বার্তা" },
          headline: "", name: d.name, date: d.date, message: "",
          theme: "classic", font: "hind",
          fontRoles: { script: "Great Vibes", info: "Playfair Display" },
          artwork: { main: FOUR_NEW_ARTWORK[d.layout].src },
          artworkOrientation: d.artworkOrientation, photos: d.photos,
        }));
      });

      // My Family collage (owner idea, 2026-12-15 23:14).
      // A4 vertical only, family category, 5 photos.
      TEMPLATES.push(defineFrameTemplate({
        id: "frame-a4-my-family", frameCategory: "family",
        sizeId: size.id,
        title: "পরিবারের ফ্রেম — My Family কোলাজ",
        description: "সাদা বর্ডারের পাঁচটি হেলানো ছবি, পাতা-ফুলের সাজ, উপরে My Family।",
        layout: "my-family",
        labels: { name: "নাম", date: "তারিখ", message: "সংক্ষিপ্ত বার্তা" },
        headline: "My Family", name: "", date: "", message: "",
        theme: "classic", font: "hind",
        fontRoles: { script: "Great Vibes", info: "Playfair Display" },
        artwork: { main: MY_FAMILY_ARTWORK.src },
        artworkOrientation: "vertical",
        photos: [...FOUR_NEW_SAMPLES, ...FOUR_NEW_SAMPLES.slice(0, 2)],
      }));

      // Emma Rose polaroid birthday (owner reference, 2026-12-15
      // 23:29). A4 vertical only, birthday category, 5 photos.
      TEMPLATES.push(defineFrameTemplate({
        id: "frame-a4-birthday-polaroid-tape", frameCategory: "birthday",
        sizeId: size.id,
        title: "জন্মদিন ফ্রেম — পোলারয়েড টেপ কোলাজ",
        description: "সাদা পটভূমিতে টেপসহ পাঁচটি হেলানো পোলারয়েড, নিচে নাম ও তারিখ।",
        layout: "birthday-polaroid-tape",
        labels: { name: "নাম", date: "তারিখ", message: "সংক্ষিপ্ত বার্তা" },
        headline: "", name: "Emma Rose", date: "12 September 2024",
        message: "happy 24th birthday",
        theme: "classic", font: "hind",
        fontRoles: { script: "Great Vibes", info: "Poppins" },
        artwork: { main: BIRTHDAY_POLAROID_TAPE_ARTWORK.src },
        artworkOrientation: "vertical",
        photos: [...FOUR_NEW_SAMPLES, ...FOUR_NEW_SAMPLES.slice(0, 2)],
      }));


      // Polaroid scrapbook set (owner, 2026-12-19). A4 only.
      [
        { id: "frame-a4-birthday-polaroid4", frameCategory: "birthday", title: "জন্মদিন ফ্রেম — পোলারয়েড চার ছবি", description: "বেলুন-কনফেত্তির সাজে টেপসহ চারটি পোলারয়েড।", layout: "birthday-polaroid4", name: "Ayan Rahman", date: "12 September 2026", artworkOrientation: "vertical", photos: [...FOUR_NEW_SAMPLES, FOUR_NEW_SAMPLES[0]] },
        { id: "frame-a4-wedding-polaroid3", frameCategory: "wedding", title: "বিয়ের ফ্রেম — পোলারয়েড তিন ছবি", description: "গোলাপ-পাতার সাজে টেপসহ তিনটি পোলারয়েড।", layout: "wedding-polaroid3", name: "Rafi & Nadia", date: "10 April 2026", artworkOrientation: "vertical", photos: [...FOUR_NEW_SAMPLES] },
        { id: "frame-a4-family-polaroid5", frameCategory: "family", title: "পরিবারের ফ্রেম — পোলারয়েড পাঁচ ছবি", description: "পাতা-ফুলের সাজে টেপসহ পাঁচটি পোলারয়েড।", layout: "family-polaroid5", name: "The Chowdhury Family", date: "20 December 2026", artworkOrientation: "landscape", photos: [...FOUR_NEW_SAMPLES, ...FOUR_NEW_SAMPLES.slice(0, 2)] },
        { id: "frame-a4-anniversary-polaroid4", frameCategory: "anniversary", title: "বিবাহবার্ষিকী ফ্রেম — পোলারয়েড চার ছবি", description: "গোলাপি গোলাপের সাজে টেপসহ চারটি পোলারয়েড।", layout: "anniversary-polaroid4", name: "Hasan & Mim", date: "20 December 2026", artworkOrientation: "vertical", photos: [...FOUR_NEW_SAMPLES, FOUR_NEW_SAMPLES[1]] },
      ].forEach((d) => {
        TEMPLATES.push(defineFrameTemplate({
          id: d.id, frameCategory: d.frameCategory, sizeId: size.id,
          title: d.title, description: d.description, layout: d.layout,
          labels: { name: "নাম", date: "তারিখ", message: "সংক্ষিপ্ত বার্তা" },
          headline: "", name: d.name, date: d.date, message: "",
          theme: "classic", font: "hind",
          fontRoles: { script: "Great Vibes", info: "Poppins" },
          artwork: { main: FOUR_NEW_ARTWORK[d.layout].src },
          artworkOrientation: d.artworkOrientation, photos: d.photos,
        }));
      });

      // Rich-fresh set (owner, 2026-12-19). Baby only in সব.
      [
        { id:"frame-a4-birthday-rich-fresh", frameCategory:"birthday", title:"জন্মদিন ফ্রেম — নীল উৎসব চার ছবি", description:"নীল পটভূমিতে বেলুন-উপহারের সাজে চারটি ছবি।", layout:"birthday-rich-fresh", headline:"Happy Birthday", name:"Ayan", date:"12 September 2026", message:"", artworkOrientation:"vertical", photos:[...FOUR_NEW_SAMPLES, FOUR_NEW_SAMPLES[0]] },
        { id:"frame-a4-wedding-rich-fresh", frameCategory:"wedding", title:"বিয়ের ফ্রেম — সবুজ গোলাপ", description:"গাঢ় সবুজে সাদা গোলাপ আর সোনালি ফ্রেমে একটি বড় ছবি।", layout:"wedding-rich-fresh", headline:"", name:"Rafi & Nadia", date:"14 February 2026", message:"", artworkOrientation:"vertical", photos:[FOUR_NEW_SAMPLES[0]] },
        { id:"frame-a4-anniversary-rich-fresh", frameCategory:"anniversary", title:"বিবাহবার্ষিকী ফ্রেম — মেরুন পিওনি", description:"মেরুন পটভূমিতে পিওনি ফুলের সাজে দুটি ছবি।", layout:"anniversary-rich-fresh", headline:"", name:"Hasan & Mim", date:"", message:"5 Years Together", artworkOrientation:"landscape", photos:[...FOUR_NEW_SAMPLES.slice(0,3)] },
        { id:"frame-a4-family-rich-fresh", frameCategory:"family", title:"পরিবারের ফ্রেম — টেরাকোটা ফুল", description:"ক্রিম পটভূমিতে টেরাকোটা ফুলের সাজে তিনটি ছবি।", layout:"family-rich-fresh", headline:"", name:"The Chowdhury Family", date:"", message:"", artworkOrientation:"landscape", photos:[...FOUR_NEW_SAMPLES.slice(0,4)] },
        { id:"frame-a4-baby-rich-fresh", frameCategory:"baby", title:"বেবি ফ্রেম — গোল তিন ছবি", description:"প্যাস্টেল মেঘ-রংধনুর সাজে তিনটি গোল ছবি।", layout:"baby-rich-fresh", headline:"Welcome Baby", name:"Zara", date:"", message:"", artworkOrientation:"vertical", photos:[...FOUR_NEW_SAMPLES.slice(0,4)] },
      ].forEach((d) => { TEMPLATES.push(defineFrameTemplate({ id:d.id, frameCategory:d.frameCategory, sizeId:size.id, title:d.title, description:d.description, layout:d.layout, labels:{name:"নাম",date:"তারিখ",message:"সংক্ষিপ্ত বার্তা"}, headline:d.headline, name:d.name, date:d.date, message:d.message, theme:"classic", font:"hind", fontRoles:{script:"Great Vibes",info:"Poppins"}, artwork:{main:FOUR_NEW_ARTWORK[d.layout].src}, artworkOrientation:d.artworkOrientation, photos:d.photos })); });


      // Batch3 set (owner approved 2026-12-19). Baby only in সব.
      [
        { id:"frame-a4-birthday-teal-gold", frameCategory:"birthday", title:"জন্মদিন ফ্রেম — টিল সোনালি তিন ছবি", description:"টিল পটভূমিতে বেলুন-কেকের সাজে তিনটি বড় ছবি।", layout:"birthday-teal-gold", headline:"Happy Birthday", name:"Ayan", date:"", message:"A day full of smiles", artworkOrientation:"vertical", photos:[...FOUR_NEW_SAMPLES] },
        { id:"frame-a4-wedding-rose-arch", frameCategory:"wedding", title:"বিয়ের ফ্রেম — গোলাপ খিলান দুই ছবি", description:"ক্রিম পটভূমিতে গোলাপের সাজে খিলান শেপের দুটি ছবি।", layout:"wedding-rose-arch", headline:"", name:"Rafi & Nadia", date:"", message:"Together forever begins", artworkOrientation:"landscape", photos:[...FOUR_NEW_SAMPLES] },
        { id:"frame-a4-anniversary-burgundy", frameCategory:"anniversary", title:"বিবাহবার্ষিকী ফ্রেম — বার্গান্ডি দুই ছবি", description:"বার্গান্ডি ভেলভেটে গোলাপ-আলোর সাজে দুটি বড় ছবি।", layout:"anniversary-burgundy", headline:"", name:"Hasan & Mim", date:"", message:"Another year of us", artworkOrientation:"vertical", photos:[...FOUR_NEW_SAMPLES] },
        { id:"frame-a4-family-terracotta-grid", frameCategory:"family", title:"পরিবারের ফ্রেম — টেরাকোটা চার ছবি", description:"টেরাকোটা পটভূমিতে পাতার সাজে চারটি ছবি।", layout:"family-terracotta-grid", headline:"", name:"The Chowdhury Family", date:"", message:"Home is where we are", artworkOrientation:"landscape", photos:[...FOUR_NEW_SAMPLES] },
        { id:"frame-a4-baby-lavender", frameCategory:"baby", title:"বেবি ফ্রেম — ল্যাভেন্ডার গোল তিন ছবি", description:"ল্যাভেন্ডার মেঘ-তারার সাজে তিনটি গোল ছবি।", layout:"baby-lavender", headline:"Welcome Baby", name:"Zara", date:"", message:"Our little star has arrived", artworkOrientation:"vertical", photos:[...FOUR_NEW_SAMPLES] },
      ].forEach((d) => { TEMPLATES.push(defineFrameTemplate({ id:d.id, frameCategory:d.frameCategory, sizeId:size.id, title:d.title, description:d.description, layout:d.layout, labels:{name:"নাম",date:"তারিখ",message:"সংক্ষিপ্ত বার্তা"}, headline:d.headline, name:d.name, date:d.date, message:d.message, theme:"classic", font:"hind", fontRoles:{script:"Great Vibes",info:"Poppins"}, artwork:{main:FOUR_NEW_ARTWORK[d.layout].src}, artworkOrientation:d.artworkOrientation, photos:d.photos })); });

      // Batch4 first three (owner approved 2026-12-19).
      [
        { id:"frame-a4-birthday-coral", frameCategory:"birthday", title:"জন্মদিন ফ্রেম — কোরাল ঢেউ তিন ছবি", description:"ক্রিম পটভূমিতে কোরাল ঢেউ, বান্টিং আর কেকের সাজে তিনটি ছবি।", layout:"birthday-coral", headline:"Happy Birthday", name:"Ayan", date:"", message:"Make a wish, shine bright", artworkOrientation:"landscape", photos:[...FOUR_NEW_SAMPLES] },
        { id:"frame-a4-wedding-emerald", frameCategory:"wedding", title:"বিয়ের ফ্রেম — এমারল্ড গাঁদা", description:"গাঢ় সবুজ ভেলভেটে গাঁদা-জুঁই মালা আর প্রদীপের সাজে একটি বড় ছবি।", layout:"wedding-emerald", headline:"", name:"Rafi & Nadia", date:"", message:"Two hearts, one journey", artworkOrientation:"vertical", photos:[...FOUR_NEW_SAMPLES] },
        { id:"frame-a4-anniversary-navy", frameCategory:"anniversary", title:"বিবাহবার্ষিকী ফ্রেম — নেভি চাঁদ তিন ছবি", description:"মিডনাইট নেভিতে চাঁদের ধাপের সাজে তিনটি বড় ছবি।", layout:"anniversary-navy", headline:"", name:"Hasan & Mim", date:"", message:"Love grows with every year", artworkOrientation:"landscape", photos:[...FOUR_NEW_SAMPLES] },
      ].forEach((d) => { TEMPLATES.push(defineFrameTemplate({ id:d.id, frameCategory:d.frameCategory, sizeId:size.id, title:d.title, description:d.description, layout:d.layout, labels:{name:"নাম",date:"তারিখ",message:"সংক্ষিপ্ত বার্তা"}, headline:d.headline, name:d.name, date:d.date, message:d.message, theme:"classic", font:"hind", fontRoles:{script:"Great Vibes",info:"Poppins"}, artwork:{main:FOUR_NEW_ARTWORK[d.layout].src}, artworkOrientation:d.artworkOrientation, photos:d.photos })); });


      // Batch7 classic PNG set (owner approved 2026-12-19). Baby only in সব.
      [
        { id:"frame-a4-birthday-navy-classic", frameCategory:"birthday", title:"জন্মদিন ফ্রেম — নেভি ক্লাসিক তিন ছবি", description:"গাঢ় নেভিতে সোনালি বর্ডার, বেলুন আর কেকের সাজে তিনটি বড় ছবি।", layout:"birthday-navy-classic", headline:"Happy Birthday", name:"Ayan", date:"", message:"Wishing you a wonderful year", artworkOrientation:"vertical", photos:[...FOUR_NEW_SAMPLES] },
        { id:"frame-a4-wedding-ivory-classic", frameCategory:"wedding", title:"বিয়ের ফ্রেম — আইভরি ক্লাসিক দুই ছবি", description:"আইভরি পটভূমিতে হালকা গোলাপের সাজে দুটি বড় ছবি।", layout:"wedding-ivory-classic", headline:"", name:"Rafi & Nadia", date:"", message:"The beginning of forever", artworkOrientation:"landscape", photos:[...FOUR_NEW_SAMPLES] },
        { id:"frame-a4-anniversary-cream-classic", frameCategory:"anniversary", title:"বিবাহবার্ষিকী ফ্রেম — ক্রিম লাল গোলাপ দুই ছবি", description:"ক্রিম পটভূমিতে লাল গোলাপের সাজে দুটি বড় ছবি।", layout:"anniversary-cream-classic", headline:"", name:"Hasan & Mim", date:"", message:"Celebrating our love story", artworkOrientation:"vertical", photos:[...FOUR_NEW_SAMPLES] },
        { id:"frame-a4-family-beige-classic", frameCategory:"family", title:"পরিবারের ফ্রেম — বেইজ ক্লাসিক চার ছবি", description:"উষ্ণ বেইজ পটভূমিতে ইউক্যালিপটাসের সাজে চারটি ছবি।", layout:"family-beige-classic", headline:"", name:"The Chowdhury Family", date:"", message:"Memories we treasure", artworkOrientation:"landscape", photos:[...FOUR_NEW_SAMPLES] },
        { id:"frame-a4-baby-cream-classic", frameCategory:"baby", title:"বেবি ফ্রেম — ক্রিম চাঁদ-তারা তিন ছবি", description:"নরম ক্রিম পটভূমিতে চাঁদ-তারার সাজে তিনটি বড় ছবি।", layout:"baby-cream-classic", headline:"Welcome Baby", name:"Zara", date:"", message:"A bundle of joy", artworkOrientation:"vertical", photos:[...FOUR_NEW_SAMPLES] },
      ].forEach((d) => { TEMPLATES.push(defineFrameTemplate({ id:d.id, frameCategory:d.frameCategory, sizeId:size.id, title:d.title, description:d.description, layout:d.layout, labels:{name:"নাম",date:"তারিখ",message:"সংক্ষিপ্ত বার্তা"}, headline:d.headline, name:d.name, date:d.date, message:d.message, theme:"classic", font:"hind", fontRoles:{script:"Great Vibes",info:"Poppins"}, artwork:{main:FOUR_NEW_ARTWORK[d.layout].src}, artworkOrientation:d.artworkOrientation, photos:d.photos })); });


      // Batch8 classic PNG set (owner approved 2026-12-19). Baby only in সব.
      [
        { id:"frame-a4-birthday-ivory-coral-classic", frameCategory:"birthday", title:"জন্মদিন ফ্রেম — আইভরি কোরাল ক্লাসিক তিন ছবি", description:"আইভরি পটভূমিতে কোরাল বেলুন, বান্টিং, কেক আর উপহারের সাজে তিনটি বড় ছবি।", layout:"birthday-ivory-coral-classic", headline:"Happy Birthday", name:"Ayan", date:"", message:"Wishing you a wonderful year", artworkOrientation:"landscape", photos:[...FOUR_NEW_SAMPLES] },
        { id:"frame-a4-wedding-rose-gold-classic", frameCategory:"wedding", title:"বিয়ের ফ্রেম — রোজ গোল্ড ক্লাসিক দুই ছবি", description:"ডাস্টি রোজ গোলাপ, মুক্তোর মালা, লণ্ঠন আর আংটির সাজে দুটি বড় ছবি।", layout:"wedding-rose-gold-classic", headline:"", name:"Rafi & Nadia", date:"", message:"The beginning of forever", artworkOrientation:"vertical", photos:[...FOUR_NEW_SAMPLES] },
        { id:"frame-a4-anniversary-burgundy-classic", frameCategory:"anniversary", title:"বিবাহবার্ষিকী ফ্রেম — বার্গান্ডি ক্লাসিক খিলান তিন ছবি", description:"গাঢ় বার্গান্ডিতে গোলাপ, মোমবাতি আর সোনালি খিলানের সাজে তিনটি বড় ছবি।", layout:"anniversary-burgundy-classic", headline:"", name:"Hasan & Mim", date:"", message:"Celebrating our love story", artworkOrientation:"landscape", photos:[...FOUR_NEW_SAMPLES] },
        { id:"frame-a4-family-olive-classic", frameCategory:"family", title:"পরিবারের ফ্রেম — অলিভ ক্লাসিক চার ছবি", description:"উষ্ণ বেইজে ইউক্যালিপটাস, ছোট বাড়ি আর গাছের সাজে চারটি ছবি।", layout:"family-olive-classic", headline:"", name:"The Chowdhury Family", date:"", message:"Memories we treasure", artworkOrientation:"vertical", photos:[...FOUR_NEW_SAMPLES] },
        { id:"frame-a4-baby-sky-classic", frameCategory:"baby", title:"বেবি ফ্রেম — স্কাই ক্লাসিক তিন ছবি", description:"নরম স্কাই ব্লুতে মেঘ, তারা, চাঁদ, টেডি আর বেলুনের সাজে তিনটি বড় ছবি।", layout:"baby-sky-classic", headline:"Welcome Baby", name:"Zara", date:"", message:"A bundle of joy", artworkOrientation:"landscape", photos:[...FOUR_NEW_SAMPLES] },
      ].forEach((d) => { TEMPLATES.push(defineFrameTemplate({ id:d.id, frameCategory:d.frameCategory, sizeId:size.id, title:d.title, description:d.description, layout:d.layout, labels:{name:"নাম",date:"তারিখ",message:"সংক্ষিপ্ত বার্তা"}, headline:d.headline, name:d.name, date:d.date, message:d.message, theme:"classic", font:"hind", fontRoles:{script:"Great Vibes",info:"Poppins"}, artwork:{main:FOUR_NEW_ARTWORK[d.layout].src}, artworkOrientation:d.artworkOrientation, photos:d.photos })); });


      // Batch27 Pinterest-save style set (owner approved 2026-12-19). Baby only in সব.
      [
        { id:"frame-a4-wedding-floral-burst", frameCategory:"wedding", title:"বিয়ের ফ্রেম — ফুলের বাগান এক ছবি", description:"হালকা মিন্ট পটভূমিতে বড় ওয়াটারকালার ফুলের সাজে একটি বড় ছবি।", layout:"wedding-floral-burst", headline:"", name:"Rafi & Nadia", date:"", message:"The beginning of forever", artworkOrientation:"vertical", photos:[...FOUR_NEW_SAMPLES] },
        { id:"frame-a4-wedding-olive-panel", frameCategory:"wedding", title:"বিয়ের ফ্রেম — অলিভ প্যানেল তিন ছবি", description:"উপরে বড় ছবি, নিচে গাঢ় অলিভ প্যানেলে দুটি ছবি।", layout:"wedding-olive-panel", headline:"", name:"Rafi & Nadia", date:"", message:"Two hearts, one journey", artworkOrientation:"vertical", photos:[...FOUR_NEW_SAMPLES] },
        { id:"frame-a4-wedding-filmstrip", frameCategory:"wedding", title:"বিয়ের ফ্রেম — ফিল্মস্ট্রিপ পাঁচ ছবি", description:"আইভরি পটভূমিতে পাঁচটি সরু ছবির স্ট্রিপ।", layout:"wedding-filmstrip", headline:"", name:"Rafi & Nadia", date:"", message:"Every moment with you", artworkOrientation:"vertical", photos:[...FOUR_NEW_SAMPLES] },
        { id:"frame-a4-wedding-mustard-bars", frameCategory:"wedding", title:"বিয়ের ফ্রেম — মাস্টার্ড বার চার ছবি", description:"দুই পাশে মাস্টার্ড বারে বড় ছবি আর তিনটি ছোট ছবি।", layout:"wedding-mustard-bars", headline:"", name:"Rafi & Nadia", date:"", message:"You look beautiful", artworkOrientation:"vertical", photos:[...FOUR_NEW_SAMPLES] },
        { id:"frame-a4-baby-newborn-scattered", frameCategory:"baby", title:"বেবি ফ্রেম — নবজাতক ছয় ছবি", description:"উষ্ণ আইভরি পটভূমিতে ছড়ানো ছয়টি ছোট ছবি।", layout:"baby-newborn-scattered", headline:"Welcome Baby", name:"Zara", date:"", message:"A bundle of joy", artworkOrientation:"vertical", photos:[...FOUR_NEW_SAMPLES] },
      ].forEach((d) => { TEMPLATES.push(defineFrameTemplate({ id:d.id, frameCategory:d.frameCategory, sizeId:size.id, title:d.title, description:d.description, layout:d.layout, labels:{name:"নাম",date:"তারিখ",message:"সংক্ষিপ্ত বার্তা"}, headline:d.headline, name:d.name, date:d.date, message:d.message, theme:"classic", font:"hind", fontRoles:{script:"Great Vibes",info:"Poppins"}, artwork:{main:FOUR_NEW_ARTWORK[d.layout].src}, artworkOrientation:d.artworkOrientation, photos:d.photos })); });

      // Wedding reception album page (owner idea, 2026-12-15
      // 23:04). A4 landscape only, wedding category, 3 photos.
      TEMPLATES.push(defineFrameTemplate({
        id: "frame-a4-wedding-reception", frameCategory: "wedding",
        sizeId: size.id,
        title: "বিয়ের ফ্রেম — রিসেপশন অ্যালবাম",
        description: "ডানদিকে বড় ছবি, নিচে দুটি ছোট ছবি আর ফুলের সাজ।",
        layout: "wedding-reception",
        labels: { name: "নাম", date: "তারিখ", message: "সংক্ষিপ্ত বার্তা" },
        headline: "RECEPTION", name: "Imran & Ayesha",
        date: "10 April 2026", message: "",
        theme: "classic", font: "hind",
        fontRoles: { script: "Playfair Display", info: "Poppins" },
        artwork: { main: WEDDING_RECEPTION_ARTWORK.src },
        artworkOrientation: "landscape",
        photos: [...FOUR_NEW_SAMPLES],
      }));
    }
  });

  // A4 ONLY (owner, 2026-12-15 22:31-22:32: "অনেক ডিজাইন A4
  // রেশিওতে করো নাই কেন? A4টা তুমি এনশিওর করো"): every frame
  // design exists only at A4 — vertical 1:1.4142, landscape
  // 1.4142:1 — so thumbnail and editor always show the same
  // direction and ratio. The 3R-10R size variants are removed.
  for (let i = TEMPLATES.length - 1; i >= 0; i -= 1) {
    if (TEMPLATES[i].category === "frame" && TEMPLATES[i].sizeId !== "A4") {
      TEMPLATES.splice(i, 1);
    }
  }

  // =========================================================================
  // 3. Application State & LocalStorage Persistence
  // =========================================================================
  const memoryHeavyMedia = {}; // Fallback for large uploaded videos that exceed localStorage quota

  function loadPersistedState() {
    try {
      const raw = localStorage.getItem(STATE_STORAGE_KEY);
      if (!raw) return {};
      return JSON.parse(raw) || {};
    } catch (e) {
      return {};
    }
  }

  const persisted = loadPersistedState();

  // Display prices are derived from PRICE_TABLE only (review fix) — the
  // per-template price literals in the data above are never read directly.
  TEMPLATES.forEach((tpl) => {
    tpl.price = formatPrice(priceForTemplate(tpl));
  });

  // Bottom-bar banner occasions (owner, 2026-12-15 ~16:13): the
  // banner names are occasions now, picked by him — ছবি: সব,
  // জন্মদিন, বিয়ে, বিবাহবার্ষিকী, পরিবার ("বেবি" explicitly not
  // kept); ভিডিও: জন্মদিন, বিয়ে, চিঠি, দাওয়াত. The old selects
  // (রিয়েল ছবি/AI ছবি, ছবি/ভিডিও স্লাইডশো) are gone; the banner
  // filters the mosaic by occasion.
  const FRAME_OCCASIONS = [
    { id: "all", label: "সব", emptyText: "এই ক্যাটাগরিতে এখনো কোনো ডিজাইন নেই।" },
    { id: "birthday", label: "জন্মদিন", emptyText: "জন্মদিনের ডিজাইন শীঘ্রই আসছে।" },
    { id: "wedding", label: "বিয়ে", emptyText: "বিয়ের ডিজাইন শীঘ্রই আসছে।" },
    { id: "anniversary", label: "বিবাহবার্ষিকী", emptyText: "বিবাহবার্ষিকীর ডিজাইন শীঘ্রই আসছে।" },
    { id: "family", label: "পরিবার", emptyText: "পরিবারের ডিজাইন শীঘ্রই আসছে।" },
  ];
  const WISH_OCCASIONS = [
    { id: "birthday", label: "জন্মদিন", emptyText: "জন্মদিনের ডিজাইন শীঘ্রই আসছে।" },
    { id: "wedding", label: "বিয়ে", emptyText: "বিয়ের ডিজাইন শীঘ্রই আসছে।" },
    { id: "letter", label: "চিঠি", emptyText: "চিঠির ডিজাইন শীঘ্রই আসছে।" },
    { id: "invite", label: "দাওয়াত", emptyText: "দাওয়াতের ডিজাইন শীঘ্রই আসছে।" },
  ];
  // ছবি design -> banner occasion, from its frameCategory.
  // baby/couple/travel designs have no listed occasion yet, so
  // they show under সব only; no anniversary frame design exists
  // yet (বিবাহবার্ষিকী shows the শীঘ্রই আসছে line).
  function frameOccasionOf(tpl) {
    if (tpl.frameCategory === "birthday") return "birthday";
    if (tpl.frameCategory === "wedding") return "wedding";
    if (tpl.frameCategory === "family") return "family";
    if (tpl.frameCategory === "anniversary") return "anniversary";
    return null;
  }
  // শুভেচ্ছা design -> banner occasion, from its occasion field:
  // greeting-letter designs (ঈদ, ধন্যবাদ, অভিনন্দন) go to চিঠি;
  // event-invitation designs (আকিকা, মুখে ভাত, দোকান উদ্বোধন,
  // বিবাহবার্ষিকী) go to দাওয়াত. ভিডিও has no সব, so anything
  // unlisted falls to দাওয়াত — no design ever disappears.
  function wishOccasionOf(tpl) {
    if (tpl.occasion === "birthday") return "birthday";
    if (tpl.occasion === "wedding") return "wedding";
    if (["eid", "thank-you", "congratulations"].includes(tpl.occasion)) return "letter";
    return "invite";
  }
  function validOccasionId(options, id, fallback) {
    return options.some((o) => o.id === id) ? id : fallback;
  }

  const state = {
    viewMode: loadInitialViewMode(),
    user: loadSavedUser(),
    activePage: persisted.activePage || "home",
    // Bottom-bar banner occasion (owner, 2026-12-15 ~16:13):
    // ছবি defaults to সব, ভিডিও to জন্মদিন (he gave ভিডিও no সব).
    // Old persisted selects (activeFramePhotoType /
    // activeWishMediaType) are ignored — they fall back safely.
    // The portrait/landscape direction icons at the bar's end stay
    // (restored 2026-12-15 — removing them was never asked for).
    activeFrameOccasion: validOccasionId(FRAME_OCCASIONS, persisted.activeFrameOccasion, "all"),
    activeFrameOrientation: persisted.activeFrameOrientation === "landscape" ? "landscape" : "vertical",
    activeWishOrientation: persisted.activeWishOrientation === "landscape" ? "landscape" : "vertical",
    activeWishOccasion: validOccasionId(WISH_OCCASIONS, persisted.activeWishOccasion, "birthday"),
    selectedIds: Array.isArray(persisted.selectedIds) ? persisted.selectedIds : [],
    editorQueueIds: [],
    activeTemplateId: null,
    drafts: persisted.drafts && typeof persisted.drafts === "object" ? persisted.drafts : {},
  };

  function saveStateToStorage() {
    try {
      const serializableDrafts = {};
      Object.keys(state.drafts).forEach((id) => {
        const d = state.drafts[id];
        if (!d) return;
        const copy = { ...d };
        if (Array.isArray(copy.photos)) {
          copy.photos = copy.photos.map((src, idx) => {
            if (typeof src === "string" && src.length > 750000) {
              memoryHeavyMedia[`${id}_photo_${idx}`] = src;
              return "__MEM__";
            }
            return src;
          });
        }
        if (Array.isArray(copy.media)) {
          copy.media = copy.media.map((item, idx) => {
            if (item && typeof item.src === "string" && (item.type === "video" || item.src.length > 750000)) {
              memoryHeavyMedia[`${id}_media_${idx}`] = item.src;
              return { ...item, src: "__MEM__" };
            }
            return item;
          });
        }
        serializableDrafts[id] = copy;
      });

      localStorage.setItem(
        STATE_STORAGE_KEY,
        JSON.stringify({
          activePage: state.activePage,
          activeFrameOccasion: state.activeFrameOccasion,
          activeFrameOrientation: state.activeFrameOrientation,
          activeWishOrientation: state.activeWishOrientation,
          activeWishOccasion: state.activeWishOccasion,
          selectedIds: state.selectedIds,
          drafts: serializableDrafts,
        })
      );
    } catch (e) {
      // Gracefully ignore storage quota errors
    }
  }

  function getTemplateById(id) {
    return TEMPLATES.find((t) => t.id === id) || null;
  }

  function getOrCreateDraft(templateId) {
    const tpl = getTemplateById(templateId);
    if (!tpl) return null;

    if (!state.drafts[templateId]) {
      if (tpl.category === "frame") {
        state.drafts[templateId] = {
          name: tpl.defaults.name,
          date: tpl.defaults.date,
          message: tpl.defaults.message,
          headline: tpl.defaults.headline || "",
          details: { ...(tpl.defaults.details || {}) },
          theme: tpl.defaults.theme,
          font: tpl.defaults.font || "hind",
          printSize: tpl.sizeId,
          orientation: "vertical",
          photos: [...tpl.defaults.photos],
          photoNames: Array(tpl.slots).fill("স্যাম্পল ছবি"),
          photoTransforms: tpl.defaults.photoTransforms
            ? tpl.defaults.photoTransforms.map((t) => ({ ...t }))
            : Array.from({ length: tpl.slots }, () => ({ zoom: 1, offsetX: 0, offsetY: 0, rotation: 0 })),
          touched: false,
        };
      } else {
        state.drafts[templateId] = {
          name: tpl.defaults.name,
          date: tpl.defaults.date,
          eventDateTime: tpl.defaults.eventDateTime,
          venue: tpl.defaults.venue,
          mapUrl: tpl.defaults.mapUrl || "",
          message: tpl.defaults.message,
          orientation: tpl.defaults.orientation || "vertical",
          theme: tpl.defaults.theme,
          font: tpl.defaults.font || "hind",
          media: tpl.defaults.media.map((m) => ({ ...m })),
          touched: false,
        };
      }
    }

    const d = state.drafts[templateId];
    // Hydrate any in-memory heavy media markers after reload fallback
    if (tpl.category === "frame") {
      if (!Array.isArray(d.photoTransforms) || d.photoTransforms.length !== tpl.slots) {
        d.photoTransforms = Array.from({ length: tpl.slots }, () => ({ zoom: 1, offsetX: 0, offsetY: 0, rotation: 0 }));
      }
      if (!d.font) d.font = tpl.defaults.font || "hind";
      // Older saved drafts predate the headline/details fields — hydrate.
      if (d.headline === undefined) d.headline = tpl.defaults.headline || "";
      if (tpl.defaults.details) {
        d.details = { ...tpl.defaults.details, ...(d.details || {}) };
      } else if (!d.details) {
        d.details = {};
      }
      d.photos = d.photos.map((src, idx) =>
        src === "__MEM__" ? memoryHeavyMedia[`${templateId}_photo_${idx}`] || tpl.defaults.photos[idx] : src
      );
      // BR Day (owner, 2026-12-15 evening): drafts seeded before the
      // window fix still hold the old long-label placeholders with the
      // design-file crop transforms that cut them. Swap those slots
      // (only those — a customer's own photo is never touched) to the
      // new placeholders with a neutral transform.
      // Anniversary / nikah drafts seeded before the label fix hold
      // the "ছবি ২" placeholder — swap only that sample, never a
      // customer's own photo.
      if (
        (tpl.layout === "anniversary-red" || tpl.layout === "nikah-mehndi") &&
        d.photos[0] === FOUR_NEW_SAMPLES[1]
      ) {
        d.photos[0] =
          tpl.layout === "anniversary-red" ? ANNIVERSARY_SAMPLE : NIKAH_SAMPLE;
      }
      if (tpl.layout === "brday-calendar") {
        d.photos = d.photos.map((src, idx) => {
          if (BRDAY_OLD_SAMPLES.includes(src)) {
            d.photoTransforms[idx] = { zoom: 1, offsetX: 0, offsetY: 0, rotation: 0 };
            return BRDAY_SAMPLES[idx];
          }
          return src;
        });
      }
    } else {
      if (!d.font) d.font = tpl.defaults.font || "hind";
      if (!d.orientation) d.orientation = tpl.defaults.orientation || "vertical";
      if (Array.isArray(d.media)) {
        d.media = d.media.map((item, idx) => {
          if (item && item.src === "__MEM__") {
            const mem = memoryHeavyMedia[`${templateId}_media_${idx}`];
            if (mem) return { ...item, src: mem };
            const fallback = tpl.defaults.media[idx] || tpl.defaults.media[0];
            return { ...fallback };
          }
          return item;
        });
      }
      // Wish slides are edited through the same photo editor as frame
      // photos (owner rule: every photo in the design popup is
      // tap-to-edit), so a wish draft needs one transform per slide.
      const mediaCount =
        Array.isArray(d.media) && d.media.length ? d.media.length : tpl.slots;
      if (!Array.isArray(d.photoTransforms) || d.photoTransforms.length !== mediaCount) {
        const prevTransforms = Array.isArray(d.photoTransforms) ? d.photoTransforms : [];
        d.photoTransforms = Array.from({ length: mediaCount }, (_, i) =>
          prevTransforms[i]
            ? { ...prevTransforms[i] }
            : { zoom: 1, offsetX: 0, offsetY: 0, rotation: 0 }
        );
      }
    }
    return d;
  }

  // Guest wishes local storage
  function loadGuestWishesMap() {
    try {
      const raw = localStorage.getItem(GUEST_WISHES_STORAGE_KEY);
      return raw ? JSON.parse(raw) || {} : {};
    } catch (e) {
      return {};
    }
  }

  function getGuestWishes(templateId) {
    const map = loadGuestWishesMap();
    if (Array.isArray(map[templateId])) return map[templateId];
    return [
      { author: "তাসনিম জাহান", message: "অনেক অনেক শুভেচ্ছা ও দোয়া রইল! খুব সুন্দর আয়োজন।" },
      { author: "রাফিউজ্জামান", message: "ইনশাআল্লাহ সময়মতো উপস্থিত থাকব। শুভকামনা!" },
    ];
  }

  function addGuestWish(templateId, author, message) {
    const map = loadGuestWishesMap();
    const list = getGuestWishes(templateId);
    list.unshift({ author, message });
    map[templateId] = list;
    try {
      localStorage.setItem(GUEST_WISHES_STORAGE_KEY, JSON.stringify(map));
    } catch (e) {
      // ignore
    }
    return list;
  }

  function renderGuestWishes(templateId) {
    if (!guestWishesList || !guestWishCountBadge) return;
    const list = getGuestWishes(templateId);
    guestWishCountBadge.textContent = `${toBanglaNumber(list.length)}টি`;
    guestWishesList.innerHTML = "";
    list.forEach((wish) => {
      const item = document.createElement("div");
      item.className = "guest-wish-item";
      const author = document.createElement("span");
      author.className = "guest-wish-author";
      author.textContent = wish.author || "";
      const text = document.createElement("p");
      text.className = "guest-wish-text";
      text.textContent = wish.message || "";
      item.appendChild(author);
      item.appendChild(text);
      guestWishesList.appendChild(item);
    });
  }

  // =========================================================================
  // 4. DOM References
  // =========================================================================
  const homeView = document.getElementById("homeView");
  const editorView = document.getElementById("editorView");
  const profileBtn = document.getElementById("profileBtn");
  const profileBtnIcon = document.getElementById("profileBtnIcon");
  const profileBtnInitial = document.getElementById("profileBtnInitial");
  const profileBtnPhoto = document.getElementById("profileBtnPhoto");
  const googleSignInBtn = document.getElementById("googleSignInBtn");
  const profileMenu = document.getElementById("profileMenu");
  const profileMenuName = document.getElementById("profileMenuName");
  const profileMenuSub = document.getElementById("profileMenuSub");
  const profileAdminBadge = document.getElementById("profileAdminBadge");
  const menuGoFrames = document.getElementById("menuGoFrames");
  const menuGoWishes = document.getElementById("menuGoWishes");
  const menuMyDesigns = document.getElementById("menuMyDesigns");
  const menuLogin = document.getElementById("menuLogin");
  const menuLogout = document.getElementById("menuLogout");
  const menuAddFrame = document.getElementById("menuAddFrame");
  const menuAddWish = document.getElementById("menuAddWish");
  const templateUploadModal = document.getElementById("templateUploadModal");
  const templateUploadTitle = document.getElementById("templateUploadTitle");
  const templateUploadDesc = document.getElementById("templateUploadDesc");
  const templateDesignInput = document.getElementById("templateDesignInput");
  const templateFontInput = document.getElementById("templateFontInput");
  const templateUploadSaveBtn = document.getElementById("templateUploadSaveBtn");
  const templateUploadStatus = document.getElementById("templateUploadStatus");
  const templateUploadListWrap = document.getElementById("templateUploadListWrap");
  const templateUploadList = document.getElementById("templateUploadList");
  const templatePdfPreviewWrap = document.getElementById("templatePdfPreviewWrap");
  const templatePdfPreviewCanvas = document.getElementById("templatePdfPreviewCanvas");
  const templatePdfPreviewNote = document.getElementById("templatePdfPreviewNote");
  const templateFontList = document.getElementById("templateFontList");
  const templateSizePicker = document.getElementById("templateSizePicker");
  const templateOrientationPicker = document.getElementById("templateOrientationPicker");
  const closeTemplateUploadBtn = document.getElementById("closeTemplateUploadBtn");
  const loginModal = document.getElementById("loginModal");
  const loginForm = document.getElementById("loginForm");
  const loginNameInput = document.getElementById("loginName");
  const loginEmailInput = document.getElementById("loginEmail");
  const closeLoginBtn = document.getElementById("closeLoginBtn");
  const siteToast = document.getElementById("siteToast");

  const landingHomeView = document.getElementById("landingHomeView");
  const landingFrameVisual = document.getElementById("landingFrameVisual");
  const landingWishVisual = document.getElementById("landingWishVisual");
  const popularTemplatesGrid = document.getElementById("popularTemplatesGrid");
  const photoFramesSection = document.getElementById("photo-frames");
  const wishesInvitesSection = document.getElementById("wishes-invites");
  const affiliateSection = document.getElementById("affiliate");
  const affiliateFooterLink = document.getElementById("affiliateFooterLink");
  const affiliateJoinForm = document.getElementById("affiliateJoinForm");
  const affName = document.getElementById("affName");
  const affStudio = document.getElementById("affStudio");
  const affPhone = document.getElementById("affPhone");
  const affiliateThankYou = document.getElementById("affiliateThankYou");
  const goPageButtons = document.querySelectorAll("[data-go-page]");

  const framePhotoTabs = document.getElementById("framePhotoTabs");
  const frameOrientationPicker = document.getElementById("frameOrientationPicker");
  const frameMosaicMount = document.getElementById("frameMosaicMount");
  const wishOrientationPicker = document.getElementById("wishOrientationPicker");
  const wishMediaTabs = document.getElementById("wishMediaTabs");
  const wishMosaicMount = document.getElementById("wishMosaicMount");
  const faqFooterLink = document.getElementById("faqFooterLink");
  const profileViewToggle = document.getElementById("profileViewToggle");

  const selectionBar = document.getElementById("selectionBar");
  const selectionCountBadge = document.getElementById("selectionCountBadge");
  const selectionPriceSub = document.getElementById("selectionPriceSub");
  const clearSelectionBtn = document.getElementById("clearSelectionBtn");
  const editSelectedBtn = document.getElementById("editSelectedBtn");

  const brandLink = document.getElementById("brandLink");
  const navLinks = document.querySelectorAll("[data-nav]");
  const backToGalleryBtn = document.getElementById("backToGalleryBtn");
  const editorSelectBtn = document.getElementById("editorSelectBtn");

  const batchNavControls = document.getElementById("batchNavControls");
  const prevTemplateBtn = document.getElementById("prevTemplateBtn");
  const nextTemplateBtn = document.getElementById("nextTemplateBtn");
  const batchStepLabel = document.getElementById("batchStepLabel");
  const batchSwitcherWrap = document.getElementById("batchSwitcherWrap");
  const batchSwitcherList = document.getElementById("batchSwitcherList");

  const editorCategoryBadge = document.getElementById("editorCategoryBadge");
  const editorTemplateTitle = document.getElementById("editorTemplateTitle");

  const lockedHeadlineBox = document.getElementById("lockedHeadlineBox");
  const lockedHeadlineMeta = document.getElementById("lockedHeadlineMeta");
  const lockedHeadlineValue = document.getElementById("lockedHeadlineValue");

  const mediaControlHeading = document.getElementById("mediaControlHeading");
  const mediaControlHint = document.getElementById("mediaControlHint");
  const photoSlotsContainer = document.getElementById("photoSlotsContainer");
  const resetSamplePhotosBtn = document.getElementById("resetSamplePhotosBtn");

  // The editor has NO step boxes anymore (owner, 2026-12-03): the
  // text/info form, font step, print-size step and frame-colour/theme
  // step are all removed — every edit happens directly on the design
  // (tap a photo, tap a text; the date wheels live in the text popup).
  // The wheel elements now live inside the text-edit popup.
  const wheelDay = document.getElementById("wheelDay");
  const wheelMonth = document.getElementById("wheelMonth");
  const wheelYear = document.getElementById("wheelYear");
  const yearJumpBtn = document.getElementById("yearJumpBtn");
  const yearGrid = document.getElementById("yearGrid");
  const yearGridList = document.getElementById("yearGridList");
  const yearGridClose = document.getElementById("yearGridClose");
  const textEditWheels = document.getElementById("textEditWheels");
  const textEditDatePreview = document.getElementById("textEditDatePreview");
  const textEditDateTime = document.getElementById("textEditDateTime");

  const fontRoleControlGroup = document.getElementById("fontRoleControlGroup");
  const fontRoleSelects = Array.from(document.querySelectorAll(".font-role-select")); // custom dropdown hosts

  const previewStage = document.getElementById("previewStage");
  const printOnlyArea = document.getElementById("printOnlyArea");

  const inviteExtrasCard = document.getElementById("inviteExtrasCard");
  const whatsappShareBtn = document.getElementById("whatsappShareBtn");
  const whatsappShareStatus = document.getElementById("whatsappShareStatus");
  const guestWishCountBadge = document.getElementById("guestWishCountBadge");
  const guestWishesList = document.getElementById("guestWishesList");
  const guestWishForm = document.getElementById("guestWishForm");
  const guestNameInput = document.getElementById("guestNameInput");
  const guestMsgInput = document.getElementById("guestMsgInput");

  const checkoutLabel = document.getElementById("checkoutLabel");
  const checkoutPrice = document.getElementById("checkoutPrice");
  const downloadPdfBtn = document.getElementById("downloadPdfBtn");
  const downloadBtnText = document.getElementById("downloadBtnText");
  const downloadCountLine = document.getElementById("downloadCountLine");
  const checkoutDisclaimer = document.getElementById("checkoutDisclaimer");

  const pdfModal = document.getElementById("pdfModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const modalTitle = document.getElementById("modalTitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalTemplateLabel = document.getElementById("modalTemplateLabel");
  const modalTemplateName = document.getElementById("modalTemplateName");
  const modalTotalPrice = document.getElementById("modalTotalPrice");
  const confirmPdfDownloadBtn = document.getElementById("confirmPdfDownloadBtn");
  const printPdfBtn = document.getElementById("printPdfBtn");
  const downloadStatusMsg = document.getElementById("downloadStatusMsg");

  const paymentStep = document.getElementById("paymentStep");
  const paymentStepAmount = document.getElementById("paymentStepAmount");
  const confirmPaymentBtn = document.getElementById("confirmPaymentBtn");
  const bkashTrxInput = document.getElementById("bkashTrxInput");
  const bkashTrxError = document.getElementById("bkashTrxError");
  const whatsappOrderBtn = document.getElementById("whatsappOrderBtn");
  const wishDeliveryActions = document.getElementById("wishDeliveryActions");
  const downloadVideoBtn = document.getElementById("downloadVideoBtn");
  const copySlideshowLinkBtn = document.getElementById("copySlideshowLinkBtn");
  const videoStatus = document.getElementById("videoStatus");
  const slideshowPlayerModal = document.getElementById("slideshowPlayerModal");
  const slideshowPlayerStage = document.getElementById("slideshowPlayerStage");
  const slideshowPlayerClose = document.getElementById("slideshowPlayerClose");
  const slideshowPlayerTitle = document.getElementById("slideshowPlayerTitle");
  const paymentConfirmedMsg = document.getElementById("paymentConfirmedMsg");

  const viewDesignBtn = document.getElementById("viewDesignBtn");
  const editDesignBtn = document.getElementById("editDesignBtn");
  const pureViewModal = document.getElementById("pureViewModal");
  const pureViewStage = document.getElementById("pureViewStage");
  const closePureViewBtn = document.getElementById("closePureViewBtn");
  const pureViewZoomIn = document.getElementById("pureViewZoomIn");
  const pureViewZoomOut = document.getElementById("pureViewZoomOut");
  const designViewModal = document.getElementById("designViewModal");
  const designViewStage = document.getElementById("designViewStage");
  const closeDesignViewBtn = document.getElementById("closeDesignViewBtn");
  const textEditModal = document.getElementById("textEditModal");
  const textEditTitle = document.getElementById("textEditTitle");
  const textEditLabel = document.getElementById("textEditLabel");
  const textEditInput = document.getElementById("textEditInput");
  const textEditArea = document.getElementById("textEditArea");
  const textEditDoneBtn = document.getElementById("textEditDoneBtn");
  const closeTextEditBtn = document.getElementById("closeTextEditBtn");

  const designUploadGroup = document.getElementById("designUploadGroup");
  const designPdfInput = document.getElementById("designPdfInput");
  const designFontInput = document.getElementById("designFontInput");
  const designCaptureWrap = document.getElementById("designCaptureWrap");
  const designPdfCanvas = document.getElementById("designPdfCanvas");
  const designCapturedList = document.getElementById("designCapturedList");
  const designCaptureNote = document.getElementById("designCaptureNote");
  const designUploadStatus = document.getElementById("designUploadStatus");

  const photoEditModal = document.getElementById("photoEditModal");
  const photoEditBox = document.getElementById("photoEditBox");
  const photoEditImg = document.getElementById("photoEditImg");
  const photoEditTitle = document.getElementById("photoEditTitle");
  const closePhotoEditBtn = document.getElementById("closePhotoEditBtn");
  const photoZoomSlider = document.getElementById("photoZoomSlider");
  const photoZoomVal = document.getElementById("photoZoomVal");
  const photoZoomInBtn = document.getElementById("photoZoomInBtn");
  const photoZoomOutBtn = document.getElementById("photoZoomOutBtn");
  const photoRotateLeftBtn = document.getElementById("photoRotateLeftBtn");
  const photoRotateRightBtn = document.getElementById("photoRotateRightBtn");
  const photoRotateHandle = document.getElementById("photoRotateHandle");
  const photoResetBtn = document.getElementById("photoResetBtn");
  const photoUndoBtn = document.getElementById("photoUndoBtn");
  const photoDoneBtn = document.getElementById("photoDoneBtn");
  const photoEditFileInput = document.getElementById("photoEditFileInput");

  // =========================================================================
  // 5. Helpers (Numbers, Safe URLs, Slideshow & Countdown Timers)
  // =========================================================================
  function toBanglaNumber(num) {
    const digits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
    return String(num)
      .split("")
      .map((ch) => (digits[Number(ch)] !== undefined ? digits[Number(ch)] : ch))
      .join("");
  }

  function sanitizeHttpUrl(raw) {
    if (!raw || typeof raw !== "string") return "";
    const trimmed = raw.trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return "";
  }

  let activeSlideshowTimer = null;
  let activeCountdownTimer = null;

  function clearLiveTimers() {
    if (activeSlideshowTimer) {
      clearTimeout(activeSlideshowTimer);
      activeSlideshowTimer = null;
    }
    if (activeCountdownTimer) {
      clearInterval(activeCountdownTimer);
      activeCountdownTimer = null;
    }
  }

  function createPlaceholderQrSvg(size = 56) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("viewBox", "0 0 21 21");

    const pattern = [
      "111111101010101111111",
      "100000100110001000001",
      "101110101011001011101",
      "101110100101101011101",
      "101110101100101011101",
      "100000100010101000001",
      "111111101010101111111",
      "000000001101000000000",
      "101101110110111010110",
      "010110001001010101001",
      "111010110110101110101",
      "001100101001010011010",
      "101011101101101101101",
      "000000001011001010010",
      "111111100101101101101",
      "100000101110000010010",
      "101110101011101110111",
      "101110100100101001001",
      "101110101101011101101",
      "100000100011000100010",
      "111111101010111011101",
    ];

    const bg = document.createElementNS(svgNS, "rect");
    bg.setAttribute("width", "21");
    bg.setAttribute("height", "21");
    bg.setAttribute("fill", "#ffffff");
    svg.appendChild(bg);

    pattern.forEach((row, y) => {
      for (let x = 0; x < row.length; x += 1) {
        if (row[x] === "1") {
          const rect = document.createElementNS(svgNS, "rect");
          rect.setAttribute("x", String(x));
          rect.setAttribute("y", String(y));
          rect.setAttribute("width", "1");
          rect.setAttribute("height", "1");
          rect.setAttribute("fill", "#0f172a");
          svg.appendChild(rect);
        }
      }
    });
    return svg;
  }

  function computeCountdownParts(isoDateStr) {
    const target = Date.parse(isoDateStr || "");
    if (Number.isNaN(target)) return null;
    const diff = target - Date.now();
    if (diff <= 0) return { done: true, days: 0, hours: 0, mins: 0, secs: 0 };
    const totalSecs = Math.floor(diff / 1000);
    const days = Math.floor(totalSecs / 86400);
    const hours = Math.floor((totalSecs % 86400) / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return { done: false, days, hours, mins, secs };
  }

  // =========================================================================
  // 6. Artwork Builder (Frame Templates & Wish/Invite Animated Slideshow)
  // =========================================================================
  function applySheetThemeAndFont(sheet, template, data, isThumb) {
    const theme = data.theme || template.defaults.theme || "classic";
    if (theme !== "classic") sheet.classList.add(`theme-${theme}`);

    const fontId = data.font || template.defaults.font || "hind";
    const fontInfo = FONT_CHOICES[fontId] || FONT_CHOICES.hind;
    sheet.classList.add(fontInfo.cssClass);

    if (isThumb) sheet.classList.add("is-thumb");
  }

  // One photo slot box (image + transform + tap-to-edit), mirroring the
  // per-slot behaviour of the generic frame builder — used by the new
  // design families below.
  function buildPhotoBox(template, data, idx, options = {}) {
    const isThumb = Boolean(options.isThumb);
    const box = document.createElement("div");
    box.className = "photo-slot-box";

    const img = document.createElement("img");
    img.src = (data.photos && data.photos[idx]) || template.defaults.photos[idx];
    img.alt = `${template.title} - ছবি ${idx + 1}`;
    img.draggable = false;

    const transforms = Array.isArray(data.photoTransforms) ? data.photoTransforms : [];
    const tr = transforms[idx] || { zoom: 1, offsetX: 0, offsetY: 0 };
    // Thumbs too (owner, 2026-12-15 evening): a photo placed whole
    // (fit) must show whole in the mosaic tile, not cover-cropped.
    wirePhotoImg(img, tr);
    box.appendChild(img);

    if (options.interactiveDrag && !isThumb) {
      // Tap-only, same as the generic builder: a tap opens the photo editor.
      box.classList.add("is-tappable");
      let startX = 0;
      let startY = 0;
      let maxMove = 0;
      let pressed = false;
      box.addEventListener("pointerdown", (e) => {
        pressed = true;
        maxMove = 0;
        startX = e.clientX;
        startY = e.clientY;
      });
      box.addEventListener("pointermove", (e) => {
        if (!pressed) return;
        maxMove = Math.max(maxMove, Math.abs(e.clientX - startX) + Math.abs(e.clientY - startY));
      });
      box.addEventListener("pointerup", () => {
        if (!pressed) return;
        pressed = false;
        if (maxMove < 6 && typeof options.onPhotoTap === "function") {
          options.onPhotoTap(idx);
        }
      });
      box.addEventListener("pointercancel", () => {
        pressed = false;
      });
    }

    return box;
  }

  function buildHeadlineElement(template, data) {
    const el = document.createElement("div");
    el.className = "artwork-headline";
    el.textContent = (data.headline || "").trim() || template.defaults.headline || "";
    el.style.fontFamily = fontRoleStack(template, "display");
    return el;
  }

  // The তথ্য সারি (details) icon row shared by the new design families.
  function buildDetailsRowElement(template, data) {
    const items = collectDetailItems(template, data);
    if (!items.length) return null;
    const row = document.createElement("div");
    row.className = "details-icon-row";
    items.forEach((item) => {
      const cell = document.createElement("div");
      cell.className = "details-icon-item";
      cell.dataset.detailKey = item.key;
      const iconWrap = document.createElement("span");
      iconWrap.className = "details-icon";
      iconWrap.innerHTML = detailIconSvg(item.icon);
      const val = document.createElement("span");
      val.className = "details-icon-value";
      val.textContent = item.value;
      val.style.fontFamily = fontRoleStack(template, "info");
      cell.appendChild(iconWrap);
      cell.appendChild(val);
      row.appendChild(cell);
    });
    return row;
  }

  // Soft pastel decoration (clouds, stars, balloons) drawn in code — no
  // external images. Colour comes from the sheet accent via currentColor.
  function buildBirthDecorElement() {
    const decor = document.createElement("div");
    decor.className = "birth-decor";
    decor.setAttribute("aria-hidden", "true");
    decor.innerHTML = `
      <svg viewBox="0 0 400 520" preserveAspectRatio="xMidYMid slice">
        <g fill="currentColor">
          <g opacity="0.10">
            <ellipse cx="54" cy="58" rx="48" ry="20"/>
            <ellipse cx="88" cy="46" rx="30" ry="15"/>
            <ellipse cx="338" cy="96" rx="54" ry="22"/>
            <ellipse cx="304" cy="82" rx="28" ry="14"/>
          </g>
          <g opacity="0.08">
            <ellipse cx="58" cy="452" rx="58" ry="24"/>
            <ellipse cx="348" cy="428" rx="50" ry="20"/>
          </g>
          <path opacity="0.4" d="M74 148l3.4 7.4 7.4 3.4-7.4 3.4L74 169.6l-3.4-7.4-7.4-3.4 7.4-3.4z"/>
          <path opacity="0.3" d="M322 190l2.8 6 6 2.8-6 2.8-2.8 6-2.8-6-6-2.8 6-2.8z"/>
          <path opacity="0.3" d="M52 268l2.6 5.6 5.6 2.6-5.6 2.6-2.6 5.6-2.6-5.6-5.6-2.6 5.6-2.6z"/>
          <path opacity="0.35" d="M352 300l2.6 5.6 5.6 2.6-5.6 2.6-2.6 5.6-2.6-5.6-5.6-2.6 5.6-2.6z"/>
          <g opacity="0.20">
            <circle cx="356" cy="34" r="15"/>
            <path d="M356 49l-4 8h8z"/>
            <path d="M356 57c0 10-6 12-6 20" fill="none" stroke="currentColor" stroke-width="1.6"/>
          </g>
          <g opacity="0.16">
            <circle cx="40" cy="330" r="12"/>
            <path d="M40 342l-3.4 6.8h6.8z"/>
            <path d="M40 349c0 8-5 10-5 16" fill="none" stroke="currentColor" stroke-width="1.4"/>
          </g>
        </g>
      </svg>`;
    return decor;
  }

  // --- Artwork-layer variants (birth-info / hero-calendar) -------------
  // The sheet becomes a stage: the artwork image is cover-fitted as the
  // background, photo slots and the text band are positioned over it
  // through the cover map, so gallery, editor and browser print show the
  // same composition the canvas exporter draws. Portrait only — in
  // landscape orientation the caller keeps the code-drawn builders, so
  // no field is ever cropped away by the artwork's text band.
  function buildArtworkBg(src) {
    const bg = document.createElement("img");
    bg.className = "artwork-bg";
    bg.src = src;
    bg.alt = "";
    bg.draggable = false;
    return bg;
  }

  function buildBirthInfoArtworkSheet(sheet, template, data, options = {}) {
    const variant = (data.theme || template.defaults.theme) === "baby-pink" ? "girl" : "boy";
    const spec = BIRTH_ARTWORK[variant];
    sheet.classList.add("has-artwork", "is-birth-info", `art-variant-${variant}`);
    const sizeObj = getOrientedFrameSize(template.sizeId, "vertical");
    // Aspect comes from the parent's --frame-aspect (same oriented size,
    // vertical — this artwork path only runs for vertical sheets).
    const map = artworkCoverMap(sizeObj.widthIn, sizeObj.heightIn, ARTWORK_IW, ARTWORK_IH, spec.pad);

    const p = spec.photo;
    const circle = buildPhotoBox(template, data, 0, options);
    circle.classList.add("art-photo-circle");
    positionArtBox(circle, map, p.cx - p.rx, p.cy - p.ry, p.cx + p.rx, p.cy + p.ry);
    if (spec.overlaySrc) {
      // Photo behind the design (boy): the placeholder/photo disc goes
      // down first, then the overlay artwork (transparent window) over
      // it, so the wreath petals cover the photo's edge. The overlay
      // is pointer-events:none (.artwork-bg), so taps on the circle
      // still reach the photo box and open the photo editor.
      sheet.appendChild(circle);
      const overlay = buildArtworkBg(spec.overlaySrc);
      overlay.classList.add("artwork-overlay");
      sheet.appendChild(overlay);
    } else {
      sheet.appendChild(buildArtworkBg(spec.src));
      sheet.appendChild(circle);
    }

    const band = document.createElement("div");
    band.className = "art-band";
    band.style.top = `${map.y(spec.bandTop)}%`;
    band.style.left = `${map.x(0.03)}%`;
    band.style.right = `${100 - map.x(0.97)}%`;

    const headlineEl = buildHeadlineElement(template, data);
    headlineEl.classList.add("art-headline");
    headlineEl.style.color = spec.colors.headline;
    headlineEl.style.fontSize = `${map.w(0.037)}cqw`;
    band.appendChild(headlineEl);

    const nameEl = document.createElement("h3");
    nameEl.className = "art-name";
    nameEl.textContent = (data.name || "").trim() || "নাম লিখুন";
    nameEl.style.fontFamily = fontRoleStack(template, "script");
    nameEl.style.color = spec.colors.name;
    nameEl.style.fontSize = `${map.w(0.088)}cqw`;
    band.appendChild(nameEl);

    const parents = ((data.details || {}).parents || "").trim();
    if (parents) {
      const parentsEl = document.createElement("p");
      parentsEl.className = "art-parents";
      parentsEl.textContent = parents;
      parentsEl.style.color = spec.colors.sub;
      parentsEl.style.fontSize = `${map.w(0.0235)}cqw`;
      band.appendChild(parentsEl);
    }

    const msg = (data.message || "").trim();
    if (msg) {
      const msgEl = document.createElement("p");
      msgEl.className = "art-message";
      msgEl.textContent = msg;
      msgEl.style.color = spec.colors.sub;
      msgEl.style.fontSize = `${map.w(0.02)}cqw`;
      band.appendChild(msgEl);
    }

    const row = buildDetailsRowElement(template, data);
    if (row) {
      row.classList.add("art-details");
      row.querySelectorAll(".details-icon").forEach((el) => {
        el.style.color = spec.colors.headline;
      });
      row.querySelectorAll(".details-icon-value").forEach((el) => {
        el.style.color = spec.colors.ink;
      });
      band.appendChild(row);
    }

    sheet.appendChild(band);
    return sheet;
  }

  function buildBirthdayArtworkSheet(sheet, template, data, options = {}) {
    const spec = BDAY_ARTWORK;
    sheet.classList.add("has-artwork", "is-bday-calendar");
    const sizeObj = getOrientedFrameSize(template.sizeId, "vertical");
    // Aspect comes from the parent's --frame-aspect (same oriented size,
    // vertical — this artwork path only runs for vertical sheets).
    const map = artworkCoverMap(sizeObj.widthIn, sizeObj.heightIn, ARTWORK_IW, ARTWORK_IH, spec.pad);

    // Photos behind the design: the five window photos (slightly
    // larger than their windows) go down first, then the overlay
    // artwork (transparent windows, painted outline + leaves intact)
    // over them. The overlay is pointer-events:none, so taps on a
    // window still reach its photo box.
    const heroRect = expandedArtRect(spec.hero, 0.008, 0.006);
    const heroBox = buildPhotoBox(template, data, 0, options);
    heroBox.classList.add("art-slot");
    positionArtBox(heroBox, map, heroRect.x0, heroRect.y0, heroRect.x1, heroRect.y1);
    heroBox.style.borderRadius = "0";
    sheet.appendChild(heroBox);

    spec.smalls.forEach((rect, i) => {
      const r = expandedArtRect(rect, 0.008, 0.006);
      const box = buildPhotoBox(template, data, i + 1, options);
      box.classList.add("art-slot");
      positionArtBox(box, map, r.x0, r.y0, r.x1, r.y1);
      box.style.borderRadius = "0";
      sheet.appendChild(box);
    });

    const overlay = buildArtworkBg(spec.overlaySrc);
    overlay.classList.add("artwork-overlay");
    sheet.appendChild(overlay);

    const band = document.createElement("div");
    band.className = "art-band";
    band.style.top = `${map.y(spec.scriptTop)}%`;
    band.style.left = `${map.x(0.03)}%`;
    band.style.right = `${100 - map.x(0.97)}%`;

    const scriptEl = document.createElement("div");
    scriptEl.className = "art-bday-script";
    scriptEl.textContent = "Happy Birthday";
    scriptEl.style.fontFamily = fontRoleStack(template, "script");
    scriptEl.style.color = spec.colors.script;
    scriptEl.style.fontSize = `${map.w(0.054)}cqw`;
    band.appendChild(scriptEl);

    const msg = (data.message || "").trim();
    if (msg) {
      const msgEl = document.createElement("p");
      msgEl.className = "art-message";
      msgEl.textContent = msg;
      msgEl.style.color = spec.colors.slate;
      msgEl.style.fontSize = `${map.w(0.019)}cqw`;
      band.appendChild(msgEl);
    }

    const parts = resolveCalendarParts(template, data);
    if (parts) {
      const cal = buildCalendarElement(template, parts);
      cal.classList.add("art-cal");
      cal.style.width = `${map.w(0.43)}cqw`;
      band.appendChild(cal);
    } else {
      const placeholder = document.createElement("div");
      placeholder.className = "art-cal-empty";
      placeholder.textContent = "তারিখে মাসের নাম ও সাল থাকলে এখানে ক্যালেন্ডার দেখাবে";
      placeholder.style.color = spec.colors.slate;
      placeholder.style.fontSize = `${map.w(0.018)}cqw`;
      band.appendChild(placeholder);
    }

    const nameLine = document.createElement("p");
    nameLine.className = "art-nameline";
    const nm = (data.name || "").trim() || "নাম লিখুন";
    const dt = (data.date || "").trim();
    nameLine.textContent = dt ? `${nm}  •  ${dt}` : nm;
    nameLine.style.fontFamily = fontRoleStack(template, "info");
    nameLine.style.color = spec.colors.teal;
    nameLine.style.fontSize = `${map.w(0.02)}cqw`;
    band.appendChild(nameLine);

    sheet.appendChild(band);
    return sheet;
  }

  // --- PDF A4 design (owner's own PDF): photos → overlay → name -------
  // The "PDF-ই টেমপ্লেট" layer order: the full-page hero photo (slot 0)
  // and the three window photos (slightly larger than their windows)
  // are the background, the overlay artwork (the design's own border,
  // gradient and three photo frames, sample content removed, window
  // interiors transparent) sits over them so the black frame borders
  // fall over the photos' edges, and the name sits on top in the
  // design's own font (Italianno) at the captured size and baseline.
  // Nothing is redrawn in code.
  function buildPdfFullpageArtworkSheet(sheet, template, data, options = {}) {
    const spec = PDFA4_ARTWORK;
    sheet.classList.add("has-artwork", "is-pdf-fullpage");
    const sizeObj = getOrientedFrameSize(template.sizeId, "vertical");
    const map = artworkCoverMap(sizeObj.widthIn, sizeObj.heightIn, spec.iw, spec.ih);

    const heroBox = buildPhotoBox(template, data, 0, options);
    heroBox.classList.add("art-slot", "pdfa4-hero");
    positionArtBox(heroBox, map, 0, 0, 1, 1);
    heroBox.style.borderRadius = "0";
    sheet.appendChild(heroBox);

    spec.windows.forEach((rect, i) => {
      const r = expandedArtRect(rect, 0.004, 0.003);
      const box = buildPhotoBox(template, data, i + 1, options);
      box.classList.add("art-slot");
      positionArtBox(box, map, r.x0, r.y0, r.x1, r.y1);
      box.style.borderRadius = "0";
      sheet.appendChild(box);
    });

    const overlay = buildArtworkBg(spec.src);
    overlay.classList.add("artwork-overlay");
    sheet.appendChild(overlay);

    const nm = (data.name || "").trim();
    if (nm) {
      const nameEl = document.createElement("div");
      nameEl.className = "pdfa4-name";
      nameEl.textContent = nm;
      nameEl.style.fontFamily = fontRoleStack(template, "script");
      nameEl.style.left = `${map.x(spec.name.cx - 0.25)}%`;
      nameEl.style.width = `${map.w(0.5)}%`;
      nameEl.style.top = `${map.y(spec.name.top)}%`;
      nameEl.style.fontSize = `${map.w(spec.name.size)}cqw`;
      sheet.appendChild(nameEl);
    }

    return sheet;
  }

  // --- BR DAY design (owner's own file): photos → overlay → text ------
  // Layer order: the hero photo (slot 0) and the four window photos
  // (slightly larger than their windows) are the background, the overlay
  // artwork (white frames with transparent window interiors, "Happy
  // Birthday" lettering, bottom gradient) sits over them so the white
  // frame borders fall over the photos' edges, and the calendar / name
  // / message sit on top in the design's own fonts and positions.
  function buildBrdayArtworkSheet(sheet, template, data, options = {}) {
    const spec = BRDAY_ARTWORK;
    sheet.classList.add("has-artwork", "is-brday-calendar");
    const sizeObj = getOrientedFrameSize(template.sizeId, "vertical");
    const map = artworkSafeMap(sizeObj.widthIn, sizeObj.heightIn, spec.iw, spec.ih, spec.safe, spec.pad);

    const heroBox = buildPhotoBox(template, data, 0, options);
    heroBox.classList.add("art-slot", "brday-hero");
    // Hero photo fills the WHOLE sheet, not just the safe-mapped
    // artwork rect — at wider sizes (8R/10R) the overlay letterboxes
    // to keep its windows uncut, and the hero behind it fills the
    // side bands instead of leaving them empty white (owner,
    // 2026-12-15 night: no empty bands around the design).
    heroBox.style.position = "absolute";
    heroBox.style.left = "0";
    heroBox.style.top = "0";
    heroBox.style.width = "100%";
    heroBox.style.height = "100%";
    heroBox.style.margin = "0";
    heroBox.style.borderRadius = "0";
    sheet.appendChild(heroBox);

    spec.windows.forEach((rect, i) => {
      const r = expandedArtRect(rect, 0.004, 0.003);
      const box = buildPhotoBox(template, data, i + 1, options);
      box.classList.add("art-slot");
      positionArtBox(box, map, r.x0, r.y0, r.x1, r.y1);
      box.style.borderRadius = "0";
      sheet.appendChild(box);
    });

    const overlay = buildArtworkBg(spec.src);
    overlay.classList.add("artwork-overlay");
    // Position the overlay on the safe-map artwork rect exactly (not
    // object-fit: cover), so frame borders stay over the window
    // photos at every size, letterboxed sizes included.
    const orc = map.rect();
    overlay.style.left = `${orc.left}%`;
    overlay.style.top = `${orc.top}%`;
    overlay.style.width = `${orc.width}%`;
    overlay.style.height = `${orc.height}%`;
    overlay.style.objectFit = "fill";
    sheet.appendChild(overlay);

    const parts = resolveCalendarParts(template, data);
    if (parts) {
      sheet.appendChild(buildBrdayCalendarElement(template, parts, map));
    }

    const nm = (data.name || "").trim();
    if (nm) {
      const nameEl = document.createElement("div");
      nameEl.className = "brday-name";
      nameEl.textContent = nm;
      nameEl.style.fontFamily = fontRoleStack(template, "script");
      // Box wider than the design's glyph box and nowrap (CSS): the
      // name must stay on one line — wrapped to two lines it overlapped
      // the message below (owner screenshot, 2026-12-15 evening).
      nameEl.style.left = `${map.x(spec.name.x - 0.25)}%`;
      nameEl.style.width = `${map.w(0.5)}%`;
      nameEl.style.top = `${map.y(0.8476)}%`;
      nameEl.style.fontSize = `${map.w(spec.name.size)}cqw`;
      sheet.appendChild(nameEl);
    }

    const msg = (data.message || "").trim();
    if (msg) {
      const msgEl = document.createElement("div");
      msgEl.className = "brday-message";
      msgEl.textContent = msg;
      msgEl.style.fontFamily = fontRoleStack(template, "script");
      // Same wrap width the canvas export uses (spec.message.wrapW),
      // centred on the design's message centre — the narrower box
      // wrapped to three lines and ran into the name / sheet edge.
      msgEl.style.left = `${map.x(spec.message.x - spec.message.wrapW / 2)}%`;
      msgEl.style.width = `${map.w(spec.message.wrapW)}%`;
      msgEl.style.top = `${map.y(0.8963)}%`;
      msgEl.style.fontSize = `${map.w(spec.message.size)}cqw`;
      sheet.appendChild(msgEl);
    }

    return sheet;
  }

  // English month calendar exactly as the BR DAY design draws it: month
  // name (Poppins SemiBold), Sun–Sat row and dates (Poppins Medium), all
  // white, the marked day's number over a red heart. No year is shown —
  // the design prints the month name only.
  function buildBrdayCalendarElement(template, parts, map) {
    const spec = BRDAY_ARTWORK;
    const cal = spec.calendar;
    const wrap = document.createElement("div");
    wrap.className = "brday-cal";
    wrap.style.fontFamily = fontRoleStack(template, "info");
    wrap.style.left = `${map.x(cal.col0 - cal.pitch / 2)}%`;
    wrap.style.width = `${map.w(cal.pitch * 7)}%`;
    wrap.style.top = `${map.y(0.7938)}%`;

    const title = document.createElement("div");
    title.className = "brday-cal-title";
    title.textContent = ENGLISH_MONTH_NAMES[parts.month];
    title.style.fontSize = `${map.w(cal.titleSize)}cqw`;
    title.style.lineHeight = `${map.w(0.0361)}cqw`;
    wrap.appendChild(title);

    const grid = document.createElement("div");
    grid.className = "brday-cal-grid";
    ENGLISH_WEEKDAYS_SHORT.forEach((wd) => {
      const c = document.createElement("span");
      c.className = "brday-cal-wd";
      c.textContent = wd;
      c.style.fontSize = `${map.w(cal.wdSize)}cqw`;
      c.style.lineHeight = `${map.w(0.0327)}cqw`;
      grid.appendChild(c);
    });
    const startDay = new Date(parts.year, parts.month, 1).getDay();
    const daysInMonth = new Date(parts.year, parts.month + 1, 0).getDate();
    for (let i = 0; i < startDay; i += 1) {
      const blank = document.createElement("span");
      blank.className = "brday-cal-day is-blank";
      grid.appendChild(blank);
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const c = document.createElement("span");
      c.className = "brday-cal-day" + (parts.day === d ? " is-marked" : "");
      c.style.fontSize = `${map.w(cal.dateSize)}cqw`;
      c.style.lineHeight = `${map.w(0.0376)}cqw`;
      if (parts.day === d) {
        const heart = document.createElement("span");
        heart.className = "brday-cal-heart";
        heart.textContent = "♥";
        heart.style.color = spec.colors.heart;
        heart.style.fontSize = `${map.w(0.048)}cqw`;
        c.appendChild(heart);
      }
      const num = document.createElement("span");
      num.className = "brday-cal-num";
      num.textContent = String(d);
      c.appendChild(num);
      grid.appendChild(c);
    }
    wrap.appendChild(grid);
    return wrap;
  }

  // --- Birth-details leaf design: artwork → divider → live text -----
  // No photo shape in this design: the cleaned artwork (leaf borders,
  // hanger) is the background, the divider/heart/column rules are
  // drawn at the measured positions, and every text line is a live
  // editable element (tap wiring via DESIGN_VIEW_TEXT_FIELDS).
  function buildBirthLeafArtworkSheet(sheet, template, data, options = {}) {
    const spec = LEAF_ARTWORK;
    sheet.classList.add("has-artwork", "is-birth-leaf");
    const sizeObj = getOrientedFrameSize(template.sizeId, "vertical");
    const map = artworkSafeMap(sizeObj.widthIn, sizeObj.heightIn, spec.iw, spec.ih, spec.safe, spec.pad);

    const bg = buildArtworkBg(spec.src);
    const brc = map.rect();
    bg.style.left = `${brc.left}%`;
    bg.style.top = `${brc.top}%`;
    bg.style.width = `${brc.width}%`;
    bg.style.height = `${brc.height}%`;
    bg.style.objectFit = "fill";
    sheet.appendChild(bg);

    const det = data.details || {};
    const addText = (cls, value, cx, top, size, opts = {}) => {
      const v = (value || "").trim();
      if (!v) return;
      const el = document.createElement("div");
      el.className = `leaf-text ${cls}`;
      el.textContent = v;
      el.style.fontFamily = fontRoleStack(template, opts.role || "info");
      if (opts.weight) el.style.fontWeight = String(opts.weight);
      el.style.color = opts.color || spec.colors.ink;
      const w = opts.width || 0.8;
      el.style.left = `${map.x(cx - w / 2)}%`;
      el.style.width = `${map.w(w)}%`;
      el.style.top = `${map.y(top)}%`;
      el.style.fontSize = `${map.w(size)}cqw`;
      sheet.appendChild(el);
    };

    addText("leaf-headline", data.headline, 0.501, 0.2, 0.038, { weight: 600, width: 0.56 });
    addText("leaf-name", data.name, 0.506, 0.588, 0.098, {
      role: "script", weight: 700, color: spec.colors.name, width: 0.94,
    });
    addText("leaf-parents", det.parents, 0.506, 0.66, 0.032, { weight: 500, width: 0.84 });

    // Divider line with the heart at its centre, column rules below.
    const divider = document.createElement("div");
    divider.className = "leaf-divider";
    divider.style.left = `${map.x(0.179)}%`;
    divider.style.width = `${map.w(0.654)}%`;
    divider.style.top = `${map.y(0.712)}%`;
    divider.style.borderTop = `${Math.max(0.15, map.w(0.0022))}cqw solid ${spec.colors.line}`;
    sheet.appendChild(divider);
    const heart = document.createElement("div");
    heart.className = "leaf-heart";
    heart.textContent = "♥";
    heart.style.left = `${map.x(0.506 - 0.03)}%`;
    heart.style.width = `${map.w(0.06)}%`;
    heart.style.top = `${map.y(0.696)}%`;
    heart.style.fontSize = `${map.w(0.028)}cqw`;
    heart.style.color = spec.colors.heart;
    sheet.appendChild(heart);
    [0.383, 0.645].forEach((fx) => {
      const vline = document.createElement("div");
      vline.className = "leaf-vline";
      vline.style.left = `${map.x(fx)}%`;
      vline.style.top = `${map.y(0.72)}%`;
      vline.style.height = `${map.h(0.073)}%`;
      vline.style.borderLeft = `${Math.max(0.15, map.w(0.0022))}cqw solid ${spec.colors.line}`;
      sheet.appendChild(vline);
    });

    const parts = parseDateParts(data.date);
    const dateLine1 = parts ? `${parts.day} ${ENGLISH_MONTH_NAMES[parts.month]}` : (data.date || "").trim();
    const dateLine2 = parts ? String(parts.year) : "";
    addText("leaf-day", det.birthDay, 0.282, 0.726, 0.04, { weight: 500, width: 0.2 });
    addText("leaf-time", det.birthTime, 0.282, 0.758, 0.04, { weight: 500, width: 0.2 });
    addText("leaf-date", dateLine1, 0.514, 0.726, 0.04, { weight: 500, width: 0.26 });
    addText("leaf-date", dateLine2, 0.514, 0.758, 0.04, { weight: 500, width: 0.26 });
    addText("leaf-weight", det.weight, 0.739, 0.726, 0.04, { weight: 500, width: 0.19 });
    addText("leaf-height", det.height, 0.739, 0.758, 0.04, { weight: 500, width: 0.19 });
    addText("leaf-hospital", det.hospital, 0.514, 0.828, 0.036, { weight: 500, width: 0.84 });

    return sheet;
  }


  // --- Pink birthday scrapbook: photos → overlay → live text --------
  // Layer order: the three polaroid photos (inscribed rects of the
  // tilted windows, contain-fit shows whole) → overlay artwork (pink
  // ground, quote card, white polaroid borders, letter paper, ribbon,
  // calendar card; window interiors transparent) → live texts and the
  // code-drawn calendar on top.
  function buildScrapbookArtworkSheet(sheet, template, data, options = {}) {
    const spec = SCRAPBOOK_ARTWORK;
    sheet.classList.add("has-artwork", "is-birthday-scrapbook");
    const sizeObj = getOrientedFrameSize(template.sizeId, "vertical");
    const map = artworkSafeMap(sizeObj.widthIn, sizeObj.heightIn, spec.iw, spec.ih, spec.safe, spec.pad);

    spec.windows.forEach((rect, i) => {
      const box = buildPhotoBox(template, data, i, options);
      box.classList.add("art-slot");
      positionArtBox(box, map, rect.x0, rect.y0, rect.x1, rect.y1);
      box.style.borderRadius = "0";
      sheet.appendChild(box);
    });

    const overlay = buildArtworkBg(spec.overlaySrc);
    overlay.classList.add("artwork-overlay");
    const orc = map.rect();
    overlay.style.left = `${orc.left}%`;
    overlay.style.top = `${orc.top}%`;
    overlay.style.width = `${orc.width}%`;
    overlay.style.height = `${orc.height}%`;
    overlay.style.objectFit = "fill";
    sheet.appendChild(overlay);

    const det = data.details || {};
    const addText = (cls, value, cx, top, size, opts = {}) => {
      const v = (value || "").trim();
      if (!v) return;
      const el = document.createElement("div");
      el.className = `scrap-text ${cls}`;
      el.textContent = v;
      el.style.fontFamily = fontRoleStack(template, opts.role || "info");
      if (opts.weight) el.style.fontWeight = String(opts.weight);
      el.style.color = opts.color || spec.colors.ink;
      const w = opts.width || 0.8;
      el.style.left = `${map.x(cx - w / 2)}%`;
      el.style.width = `${map.w(w)}%`;
      el.style.top = `${map.y(top)}%`;
      el.style.fontSize = `${map.w(size)}cqw`;
      if (opts.rotate) el.style.transform = `rotate(${opts.rotate}deg)`;
      if (opts.align) el.style.textAlign = opts.align;
      if (opts.lineHeight) el.style.lineHeight = String(opts.lineHeight);
      sheet.appendChild(el);
    };

    addText("scrap-quote", data.headline, 0.265, 0.048, 0.037, {
      weight: 600, width: 0.31, rotate: -2, lineHeight: 1.3,
    });
    addText("scrap-name1", det.photoName1, 0.715, 0.283, 0.036, {
      role: "script", weight: 700, width: 0.3, rotate: 3,
    });
    addText("scrap-name2", det.photoName2, 0.24, 0.555, 0.036, {
      role: "script", weight: 700, width: 0.3, rotate: -2,
    });
    addText("scrap-name3", det.photoName3, 0.75, 0.923, 0.036, {
      role: "script", weight: 700, width: 0.3, rotate: 3,
    });
    addText("scrap-letter", data.message, 0.71, 0.332, 0.0165, {
      weight: 500, width: 0.43, align: "left", lineHeight: 1.38,
    });
    addText("scrap-title", data.name, 0.285, 0.726, 0.037, {
      role: "script", weight: 700, color: spec.colors.title, width: 0.52, rotate: -2,
    });

    const parts = resolveCalendarParts(template, data);
    if (parts) sheet.appendChild(buildScrapbookCalendarElement(template, parts, map));
    return sheet;
  }

  // English month calendar on the scrapbook's calendar card: month +
  // year title, SUN–SAT row, dates, the marked day over a pink heart.
  function buildScrapbookCalendarElement(template, parts, map) {
    const spec = SCRAPBOOK_ARTWORK;
    const wrap = document.createElement("div");
    wrap.className = "scrap-cal";
    wrap.style.fontFamily = fontRoleStack(template, "info");
    wrap.style.color = spec.colors.cal;
    wrap.style.left = `${map.x(0.075)}%`;
    wrap.style.width = `${map.w(0.355)}%`;
    wrap.style.top = `${map.y(0.772)}%`;
    wrap.style.transform = "rotate(-2deg)";

    const title = document.createElement("div");
    title.className = "scrap-cal-title";
    title.textContent = `${ENGLISH_MONTH_NAMES[parts.month].toUpperCase()}  ${parts.year}`;
    title.style.fontSize = `${map.w(0.027)}cqw`;
    wrap.appendChild(title);

    const grid = document.createElement("div");
    grid.className = "scrap-cal-grid";
    ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].forEach((wd) => {
      const c = document.createElement("span");
      c.className = "scrap-cal-wd";
      c.textContent = wd;
      c.style.fontSize = `${map.w(0.017)}cqw`;
      c.style.lineHeight = `${map.w(0.03)}cqw`;
      grid.appendChild(c);
    });
    const startDay = new Date(parts.year, parts.month, 1).getDay();
    const daysInMonth = new Date(parts.year, parts.month + 1, 0).getDate();
    for (let i = 0; i < startDay; i += 1) {
      const blank = document.createElement("span");
      blank.className = "scrap-cal-day is-blank";
      grid.appendChild(blank);
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const c = document.createElement("span");
      c.className = "scrap-cal-day" + (parts.day === d ? " is-marked" : "");
      c.style.fontSize = `${map.w(0.019)}cqw`;
      c.style.lineHeight = `${map.w(0.032)}cqw`;
      if (parts.day === d) {
        const heart = document.createElement("span");
        heart.className = "scrap-cal-heart";
        heart.textContent = "♥";
        heart.style.color = spec.colors.heart;
        heart.style.fontSize = `${map.w(0.034)}cqw`;
        c.appendChild(heart);
      }
      const num = document.createElement("span");
      num.className = "scrap-cal-num";
      num.textContent = String(d);
      c.appendChild(num);
      grid.appendChild(c);
    }
    wrap.appendChild(grid);
    return wrap;
  }

  // --- OUR LIL PRINCESS: photo → overlay → live text -----------------
  // Layer order: brush-shape photo (inscribed rect, contain-fit) →
  // overlay artwork (stars, divider, icon row; brush shape
  // transparent) → live texts on top.
  function buildPrincessArtworkSheet(sheet, template, data, options = {}) {
    const spec = PRINCESS_ARTWORK;
    sheet.classList.add("has-artwork", "is-birth-princess");
    const sizeObj = getOrientedFrameSize(template.sizeId, "vertical");
    const map = artworkSafeMap(sizeObj.widthIn, sizeObj.heightIn, spec.iw, spec.ih, spec.safe, spec.pad);

    spec.windows.forEach((rect, i) => {
      const box = buildPhotoBox(template, data, i, options);
      box.classList.add("art-slot");
      positionArtBox(box, map, rect.x0, rect.y0, rect.x1, rect.y1);
      box.style.borderRadius = "0";
      sheet.appendChild(box);
    });

    const overlay = buildArtworkBg(spec.overlaySrc);
    overlay.classList.add("artwork-overlay");
    const orc = map.rect();
    overlay.style.left = `${orc.left}%`;
    overlay.style.top = `${orc.top}%`;
    overlay.style.width = `${orc.width}%`;
    overlay.style.height = `${orc.height}%`;
    overlay.style.objectFit = "fill";
    sheet.appendChild(overlay);

    const det = data.details || {};
    const addText = (cls, value, cx, top, size, opts = {}) => {
      const v = (value || "").trim();
      if (!v) return;
      const el = document.createElement("div");
      el.className = `princess-text ${cls}`;
      el.textContent = v;
      el.style.fontFamily = fontRoleStack(template, opts.role || "info");
      if (opts.weight) el.style.fontWeight = String(opts.weight);
      el.style.color = opts.color || spec.colors.ink;
      const w = opts.width || 0.8;
      el.style.left = `${map.x(cx - w / 2)}%`;
      el.style.width = `${map.w(w)}%`;
      el.style.top = `${map.y(top)}%`;
      el.style.fontSize = `${map.w(size)}cqw`;
      if (opts.rotate) el.style.transform = `rotate(${opts.rotate}deg)`;
      sheet.appendChild(el);
    };

    addText("princess-headline", data.headline, 0.5, 0.112, 0.042, {
      weight: 600, width: 0.6, rotate: -3,
    });
    addText("princess-name", data.name, 0.5, 0.553, 0.098, {
      role: "script", weight: 700, color: spec.colors.name, width: 0.94,
    });
    addText("princess-parents", det.parents, 0.5, 0.645, 0.031, {
      weight: 500, width: 0.84,
    });
    const parts = parseDateParts(data.date);
    addText("princess-month", parts ? ENGLISH_MONTH_NAMES[parts.month] : "", 0.313, 0.794, 0.024, {
      weight: 600, width: 0.13,
    });
    addText(
      "princess-date",
      parts ? `${parts.day}.${parts.year}` : (data.date || "").trim(),
      0.313, 0.838, 0.029, { weight: 600, width: 0.16 }
    );
    addText("princess-time", det.birthTime, 0.465, 0.838, 0.029, {
      weight: 600, width: 0.16,
    });
    addText("princess-hospital", det.hospital, 0.61, 0.842, 0.019, {
      weight: 600, width: 0.21,
    });
    addText("princess-weight", det.weight, 0.745, 0.838, 0.029, {
      weight: 600, width: 0.14,
    });
    return sheet;
  }

  // --- Four new designs: photos → overlay → live text ----------------
  // Shared builder/export text table. Headline/name/date are live
  // editable, dark with a light shadow (owner: names must stay
  // clearly visible; a light shadow is allowed). Two-word headlines
  // stack on two lines like the designs.
  function fourNewTexts(template, data) {
    const spec = FOUR_NEW_ARTWORK[template.layout];
    const parts = parseDateParts(data.date);
    const dateText = parts
      ? `${parts.day} ${ENGLISH_MONTH_NAMES[parts.month]} ${parts.year}`
      : (data.date || "").trim();
    const headline = (data.headline || "").trim();
    const stacked = headline.includes(" ") ? headline.replace(" ", "\n") : headline;
    const C = spec.colors;
    if (template.layout === "birthday-balloon") {
      return [
        { cls: "four-headline", value: stacked, cx: 0.5, top: 0.1, size: 0.104, role: "script", weight: 400, color: C.headline, width: 0.62, lineHeight: 1.02 },
        { cls: "four-name", value: data.name, cx: 0.5, top: 0.825, size: 0.052, role: "info", weight: 600, color: C.ink, width: 0.8 },
        { cls: "four-date", value: dateText, cx: 0.5, top: 0.878, size: 0.027, role: "info", weight: 500, color: C.ink, width: 0.5 },
      ];
    }
    if (template.layout === "anniversary-red") {
      return [
        { cls: "four-headline", value: stacked, cx: 0.6859, top: 0.125, size: 0.0807, role: "script", weight: 400, color: C.headline, width: 0.467, lineHeight: 1.05 },
        { cls: "four-name", value: data.name, cx: 0.6859, top: 0.498, size: 0.0425, role: "info", weight: 600, color: C.ink, width: 0.467 },
        { cls: "four-date", value: dateText, cx: 0.6859, top: 0.59, size: 0.0223, role: "info", weight: 500, color: C.ink, width: 0.4245 },
      ];
    }
    if (template.layout === "anniversary-gold-vertical") {
      return [
        { cls: "four-headline", value: stacked, cx: 0.5, top: 0.615, size: 0.11, role: "script", weight: 400, color: C.headline, width: 0.82, lineHeight: 1.05 },
        { cls: "four-name", value: data.name, cx: 0.5, top: 0.8, size: 0.052, role: "info", weight: 600, color: C.ink, width: 0.84 },
        { cls: "four-date", value: dateText, cx: 0.5, top: 0.872, size: 0.03, role: "info", weight: 500, color: C.ink, width: 0.6 },
      ];
    }
    if (template.layout === "anniversary-gold-landscape") {
      return [
        { cls: "four-headline", value: stacked, cx: 0.74, top: 0.17, size: 0.072, role: "script", weight: 400, color: C.headline, width: 0.46, lineHeight: 1.05 },
        { cls: "four-name", value: data.name, cx: 0.74, top: 0.475, size: 0.04, role: "info", weight: 600, color: C.ink, width: 0.46 },
        { cls: "four-date", value: dateText, cx: 0.74, top: 0.565, size: 0.021, role: "info", weight: 500, color: C.ink, width: 0.42 },
      ];
    }
    if (template.layout === "anniversary-hero-vertical") {
      return [
        { cls: "four-headline", value: headline, cx: 0.5, top: 0.795, size: 0.072, role: "script", weight: 400, color: C.headline, width: 0.62, lineHeight: 1.05 },
        { cls: "four-name", value: data.name, cx: 0.5, top: 0.872, size: 0.04, role: "info", weight: 600, color: C.ink, width: 0.56 },
        { cls: "four-date", value: dateText, cx: 0.5, top: 0.918, size: 0.024, role: "info", weight: 500, color: C.ink, width: 0.44 },
      ];
    }
    if (template.layout === "anniversary-hero-landscape") {
      // Text block shifted right + slightly smaller (2026-12-15
      // night): the frame ornament overlapped the first letter
      // of the name/date at cx 0.655.
      return [
        { cls: "four-headline", value: stacked, cx: 0.685, top: 0.3, size: 0.064, role: "script", weight: 400, color: C.headline, width: 0.38, lineHeight: 1.05 },
        { cls: "four-name", value: data.name, cx: 0.685, top: 0.545, size: 0.032, role: "info", weight: 600, color: C.ink, width: 0.37 },
        { cls: "four-date", value: dateText, cx: 0.685, top: 0.6, size: 0.02, role: "info", weight: 500, color: C.ink, width: 0.34 },
      ];
    }
    if (template.layout === "birthday-three") {
      return [
        { cls: "four-headline", value: headline, cx: 0.5, top: 0.828, size: 0.068, role: "script", weight: 400, color: C.headline, width: 0.66, lineHeight: 1.05 },
        { cls: "four-name", value: data.name, cx: 0.5, top: 0.902, size: 0.04, role: "info", weight: 600, color: C.ink, width: 0.6 },
        { cls: "four-date", value: dateText, cx: 0.5, top: 0.945, size: 0.024, role: "info", weight: 500, color: C.ink, width: 0.46 },
      ];
    }

    if (template.layout === "pin-birthday-polaroid") {
      return [
        { cls: "four-headline", value: headline, cx: 0.5, top: 0.855, size: 0.062, role: "script", weight: 400, color: C.headline, width: 0.62, lineHeight: 1.05 },
        { cls: "four-name", value: data.name, cx: 0.5, top: 0.918, size: 0.036, role: "info", weight: 600, color: C.ink, width: 0.56 },
        { cls: "four-date", value: dateText, cx: 0.5, top: 0.955, size: 0.022, role: "info", weight: 500, color: C.ink, width: 0.44 },
      ];
    }
    if (template.layout === "pin-wedding-arch") {
      return [
        { cls: "four-headline", value: stacked, cx: 0.72, top: 0.24, size: 0.072, role: "script", weight: 400, color: C.headline, width: 0.44, lineHeight: 1.05 },
        { cls: "four-name", value: data.name, cx: 0.72, top: 0.52, size: 0.038, role: "info", weight: 600, color: C.ink, width: 0.44 },
        { cls: "four-date", value: dateText, cx: 0.72, top: 0.6, size: 0.021, role: "info", weight: 500, color: C.ink, width: 0.4 },
      ];
    }
    if (template.layout === "pin-family-collage") {
      return [
        { cls: "four-headline", value: headline, cx: 0.5, top: 0.045, size: 0.056, role: "script", weight: 700, color: C.headline, width: 0.5 },
        { cls: "four-name", value: data.name, cx: 0.5, top: 0.825, size: 0.036, role: "info", weight: 600, color: C.ink, width: 0.56 },
      ];
    }
    if (template.layout === "pin-anniversary-timeline") {
      return [
        { cls: "four-headline", value: headline, cx: 0.5, top: 0.13, size: 0.068, role: "script", weight: 400, color: C.headline, width: 0.62, lineHeight: 1.05 },
        { cls: "four-name", value: data.name, cx: 0.5, top: 0.27, size: 0.038, role: "info", weight: 600, color: C.ink, width: 0.52 },
        { cls: "four-date", value: dateText, cx: 0.5, top: 0.345, size: 0.021, role: "info", weight: 500, color: C.ink, width: 0.4 },
      ];
    }
    if (template.layout === "pin-baby-year") {
      return [
        { cls: "four-headline", value: headline, cx: 0.5, top: 0.07, size: 0.072, role: "script", weight: 700, color: C.headline, width: 0.7 },
        { cls: "four-name", value: data.name, cx: 0.5, top: 0.165, size: 0.042, role: "info", weight: 600, color: C.ink, width: 0.62 },
        { cls: "four-date", value: dateText, cx: 0.5, top: 0.222, size: 0.026, role: "info", weight: 500, color: C.ink, width: 0.48 },
      ];
    }
    // Pinterest round 2: only name + date, no extra text.
    if (template.layout === "pin2-birthday-polaroid5") {
      return [
        { cls: "four-name", value: data.name, cx: 0.5, top: 0.9, size: 0.062, role: "script", weight: 400, color: C.ink, width: 0.7 },
        { cls: "four-date", value: dateText, cx: 0.5, top: 0.962, size: 0.022, role: "info", weight: 500, color: C.ink, width: 0.5 },
      ];
    }
    if (template.layout === "pin2-wedding-film") {
      return [
        { cls: "four-name", value: data.name, cx: 0.32, top: 0.75, size: 0.045, role: "info", weight: 500, color: C.ink, width: 0.56 },
        { cls: "four-date", value: dateText, cx: 0.32, top: 0.855, size: 0.02, role: "info", weight: 500, color: C.ink, width: 0.44 },
      ];
    }
    if (template.layout === "pin2-baby-months") {
      return [
        { cls: "four-name", value: data.name, cx: 0.5, top: 0.032, size: 0.056, role: "info", weight: 500, color: C.ink, width: 0.8 },
        { cls: "four-date", value: dateText, cx: 0.5, top: 0.108, size: 0.02, role: "info", weight: 500, color: C.ink, width: 0.44 },
      ];
    }
    if (template.layout === "pin2-family-nine") {
      return [
        { cls: "four-name", value: data.name, cx: 0.5, top: 0.928, size: 0.032, role: "info", weight: 500, color: C.ink, width: 0.6 },
      ];
    }
    if (template.layout === "my-family") {
      return [
        { cls: "four-headline", value: headline, cx: 0.28, top: 0.045, size: 0.075, role: "script", weight: 400, color: C.headline, width: 0.52, lineHeight: 1.05 },
      ];
    }
    if (template.layout === "birthday-polaroid-tape") {
      const dotted = parts
        ? `${String(parts.day).padStart(2, "0")}.${String(parts.month + 1).padStart(2, "0")}.${parts.year}`
        : dateText;
      const line = [data.message, dotted].filter(Boolean).join("  •  ");
      return [
        { cls: "four-name", value: data.name, cx: 0.5, top: 0.882, size: 0.06, role: "script", weight: 400, color: C.ink, width: 0.72 },
        { cls: "four-date", value: line, cx: 0.5, top: 0.952, size: 0.02, role: "info", weight: 500, color: C.ink, width: 0.66 },
      ];
    }

    if (template.layout === "birthday-polaroid4" || template.layout === "anniversary-polaroid4") {
      return [
        { cls: "four-name", value: data.name, cx: 0.5, top: 0.035, size: 0.058, role: "script", weight: 400, color: C.ink, width: 0.72 },
        { cls: "four-date", value: dateText, cx: 0.5, top: 0.105, size: 0.02, role: "info", weight: 500, color: C.ink, width: 0.5 },
      ];
    }
    if (template.layout === "wedding-polaroid3") {
      return [
        { cls: "four-name", value: data.name, cx: 0.53, top: 0.878, size: 0.055, role: "script", weight: 400, color: C.ink, width: 0.6 },
        { cls: "four-date", value: dateText, cx: 0.53, top: 0.94, size: 0.019, role: "info", weight: 500, color: C.ink, width: 0.5 },
      ];
    }
    if (template.layout === "family-polaroid5") {
      return [
        { cls: "four-name", value: data.name, cx: 0.5, top: 0.035, size: 0.042, role: "script", weight: 400, color: C.ink, width: 0.6 },
        { cls: "four-date", value: dateText, cx: 0.5, top: 0.125, size: 0.015, role: "info", weight: 500, color: C.ink, width: 0.4 },
      ];
    }
    if (template.layout === "birthday-rich-fresh") return [
      { cls:"four-headline", value:headline, cx:0.5, top:0.785, size:0.062, role:"script", weight:400, color:C.headline, width:0.72 },
      { cls:"four-name", value:data.name, cx:0.5, top:0.865, size:0.07, role:"script", weight:400, color:C.ink, width:0.6 },
      { cls:"four-date", value:dateText, cx:0.5, top:0.945, size:0.02, role:"info", weight:500, color:C.ink, width:0.5 } ];
    if (template.layout === "wedding-rich-fresh") return [
      { cls:"four-name", value:data.name, cx:0.5, top:0.745, size:0.062, role:"script", weight:400, color:C.ink, width:0.72 },
      { cls:"four-date", value:dateText, cx:0.5, top:0.845, size:0.022, role:"info", weight:500, color:C.ink, width:0.5 } ];
    if (template.layout === "anniversary-rich-fresh") return [
      { cls:"four-name", value:data.name, cx:0.5, top:0.785, size:0.052, role:"script", weight:400, color:C.ink, width:0.6 },
      { cls:"four-date", value:data.message, cx:0.5, top:0.885, size:0.02, role:"info", weight:500, color:C.ink, width:0.5 } ];
    if (template.layout === "family-rich-fresh") return [
      { cls:"four-name", value:data.name, cx:0.5, top:0.825, size:0.045, role:"script", weight:400, color:C.ink, width:0.66 } ];
    if (template.layout === "baby-rich-fresh") return [
      { cls:"four-headline", value:headline, cx:0.5, top:0.805, size:0.058, role:"script", weight:400, color:C.headline, width:0.72 },
      { cls:"four-name", value:data.name, cx:0.5, top:0.885, size:0.07, role:"script", weight:400, color:C.ink, width:0.6 } ];
    if (template.layout === "birthday-teal-gold") return [
      { cls:"four-headline", value:headline, cx:0.40, top:0.892, size:0.05, role:"script", weight:400, color:C.headline, width:0.46 },
      { cls:"four-name", value:data.name, cx:0.71, top:0.892, size:0.05, role:"script", weight:400, color:C.ink, width:0.24 },
      { cls:"four-caption", value:data.message, cx:0.53, top:0.952, size:0.026, role:"script", weight:400, color:C.ink, width:0.5 } ];
    if (template.layout === "wedding-rose-arch") return [
      { cls:"four-name", value:data.name, cx:0.5, top:0.898, size:0.04, role:"script", weight:400, color:C.ink, width:0.5 },
      { cls:"four-caption", value:data.message, cx:0.5, top:0.952, size:0.015, role:"info", weight:500, color:C.ink, width:0.4 } ];
    if (template.layout === "anniversary-burgundy") return [
      { cls:"four-name", value:data.name, cx:0.5, top:0.462, size:0.055, role:"script", weight:400, color:C.ink, width:0.62 },
      { cls:"four-caption", value:data.message, cx:0.5, top:0.52, size:0.019, role:"info", weight:500, color:C.ink, width:0.5 } ];
    if (template.layout === "family-terracotta-grid") return [
      { cls:"four-name", value:data.name, cx:0.5, top:0.90, size:0.033, role:"script", weight:400, color:C.ink, width:0.55 },
      { cls:"four-caption", value:data.message, cx:0.5, top:0.945, size:0.017, role:"info", weight:500, color:C.ink, width:0.45 } ];
    if (template.layout === "baby-lavender") return [
      { cls:"four-headline", value:headline, cx:0.405, top:0.04, size:0.05, role:"script", weight:400, color:C.headline, width:0.47 },
      { cls:"four-name", value:data.name, cx:0.695, top:0.04, size:0.05, role:"script", weight:400, color:C.ink, width:0.23 },
      { cls:"four-caption", value:data.message, cx:0.5, top:0.105, size:0.027, role:"script", weight:400, color:C.ink, width:0.55 } ];
    if (template.layout === "birthday-coral") return [
      { cls:"four-headline", value:headline, cx:0.575, top:0.785, size:0.045, role:"script", weight:400, color:C.headline, width:0.38 },
      { cls:"four-name", value:data.name, cx:0.855, top:0.785, size:0.045, role:"script", weight:400, color:C.ink, width:0.17 },
      { cls:"four-caption", value:data.message, cx:0.69, top:0.878, size:0.02, role:"script", weight:400, color:C.ink, width:0.42 } ];
    if (template.layout === "wedding-emerald") return [
      { cls:"four-name", value:data.name, cx:0.5, top:0.852, size:0.055, role:"script", weight:400, color:C.ink, width:0.62 },
      { cls:"four-caption", value:data.message, cx:0.5, top:0.94, size:0.016, role:"info", weight:500, color:C.ink, width:0.5 } ];
    if (template.layout === "anniversary-navy") return [
      { cls:"four-name", value:data.name, cx:0.5, top:0.852, size:0.038, role:"script", weight:400, color:C.ink, width:0.42 },
      { cls:"four-caption", value:data.message, cx:0.5, top:0.928, size:0.014, role:"info", weight:500, color:C.ink, width:0.42 } ];
    if (template.layout === "birthday-navy-classic") return [
      { cls:"four-headline", value:headline, cx:0.38, top:0.03, size:0.052, role:"script", weight:400, color:C.headline, width:0.48 },
      { cls:"four-name", value:data.name, cx:0.71, top:0.03, size:0.052, role:"script", weight:400, color:C.ink, width:0.22 },
      { cls:"four-caption", value:data.message, cx:0.5, top:0.928, size:0.024, role:"script", weight:400, color:C.ink, width:0.5 } ];
    if (template.layout === "wedding-ivory-classic") return [
      { cls:"four-name", value:data.name, cx:0.5, top:0.85, size:0.038, role:"script", weight:400, color:C.ink, width:0.45 },
      { cls:"four-caption", value:data.message, cx:0.5, top:0.925, size:0.014, role:"info", weight:500, color:C.ink, width:0.4 } ];
    if (template.layout === "anniversary-cream-classic") return [
      { cls:"four-name", value:data.name, cx:0.5, top:0.868, size:0.055, role:"script", weight:400, color:C.ink, width:0.6 },
      { cls:"four-caption", value:data.message, cx:0.5, top:0.945, size:0.016, role:"info", weight:500, color:C.ink, width:0.5 } ];
    if (template.layout === "family-beige-classic") return [
      { cls:"four-name", value:data.name, cx:0.5, top:0.862, size:0.034, role:"script", weight:400, color:C.ink, width:0.55 },
      { cls:"four-caption", value:data.message, cx:0.5, top:0.93, size:0.014, role:"info", weight:500, color:C.ink, width:0.45 } ];
    if (template.layout === "baby-cream-classic") return [
      { cls:"four-headline", value:headline, cx:0.40, top:0.032, size:0.05, role:"script", weight:400, color:C.headline, width:0.46 },
      { cls:"four-name", value:data.name, cx:0.72, top:0.032, size:0.05, role:"script", weight:400, color:C.ink, width:0.2 },
      { cls:"four-caption", value:data.message, cx:0.5, top:0.098, size:0.02, role:"info", weight:500, color:C.ink, width:0.45 } ];
    if (template.layout === "birthday-ivory-coral-classic") return [
      { cls:"four-headline", value:headline, cx:0.415, top:0.885, size:0.045, role:"script", weight:400, color:C.headline, width:0.34 },
      { cls:"four-name", value:data.name, cx:0.665, top:0.885, size:0.045, role:"script", weight:400, color:C.ink, width:0.16 },
      { cls:"four-caption", value:data.message, cx:0.505, top:0.955, size:0.018, role:"script", weight:400, color:C.ink, width:0.42 } ];
    if (template.layout === "wedding-rose-gold-classic") return [
      { cls:"four-name", value:data.name, cx:0.5, top:0.525, size:0.065, role:"script", weight:400, color:C.ink, width:0.62 },
      { cls:"four-caption", value:data.message, cx:0.5, top:0.585, size:0.018, role:"info", weight:500, color:C.ink, width:0.45 } ];
    if (template.layout === "anniversary-burgundy-classic") return [
      { cls:"four-name", value:data.name, cx:0.5, top:0.875, size:0.042, role:"script", weight:400, color:C.ink, width:0.45 },
      { cls:"four-caption", value:data.message, cx:0.5, top:0.945, size:0.016, role:"info", weight:500, color:C.ink, width:0.42 } ];
    if (template.layout === "family-olive-classic") return [
      { cls:"four-name", value:data.name, cx:0.5, top:0.025, size:0.04, role:"script", weight:400, color:C.ink, width:0.62 },
      { cls:"four-caption", value:data.message, cx:0.5, top:0.078, size:0.022, role:"script", weight:400, color:C.ink, width:0.45 } ];
    if (template.layout === "baby-sky-classic") return [
      { cls:"four-headline", value:headline, cx:0.42, top:0.868, size:0.042, role:"script", weight:400, color:C.headline, width:0.36 },
      { cls:"four-name", value:data.name, cx:0.665, top:0.868, size:0.042, role:"script", weight:400, color:C.ink, width:0.15 },
      { cls:"four-caption", value:data.message, cx:0.505, top:0.94, size:0.016, role:"info", weight:500, color:C.ink, width:0.4 } ];

    if (template.layout === "wedding-floral-burst") return [
      { cls:"four-name", value:data.name, cx:0.5, top:0.028, size:0.052, role:"script", weight:400, color:C.ink, width:0.62 },
      { cls:"four-caption", value:data.message, cx:0.5, top:0.095, size:0.016, role:"info", weight:500, color:C.ink, width:0.5 } ];
    if (template.layout === "wedding-olive-panel") return [
      { cls:"four-name", value:data.name, cx:0.5, top:0.80, size:0.06, role:"script", weight:400, color:C.ink, width:0.62 },
      { cls:"four-caption", value:data.message, cx:0.5, top:0.885, size:0.016, role:"info", weight:500, color:C.ink, width:0.5 } ];
    if (template.layout === "wedding-filmstrip") return [
      { cls:"four-name", value:data.name, cx:0.5, top:0.68, size:0.065, role:"script", weight:400, color:C.ink, width:0.66 },
      { cls:"four-caption", value:data.message, cx:0.5, top:0.775, size:0.016, role:"info", weight:500, color:C.ink, width:0.5 } ];
    if (template.layout === "wedding-mustard-bars") return [
      { cls:"four-name", value:data.name, cx:0.5, top:0.035, size:0.06, role:"script", weight:400, color:C.ink, width:0.62 },
      { cls:"four-caption", value:data.message, cx:0.5, top:0.12, size:0.016, role:"info", weight:500, color:C.ink, width:0.5 } ];
    if (template.layout === "baby-newborn-scattered") return [
      { cls:"four-headline", value:headline, cx:0.5, top:0.012, size:0.04, role:"script", weight:400, color:C.headline, width:0.5 },
      { cls:"four-name", value:data.name, cx:0.5, top:0.945, size:0.04, role:"script", weight:400, color:C.ink, width:0.4 },
      { cls:"four-caption", value:data.message, cx:0.5, top:0.98, size:0.013, role:"info", weight:500, color:C.ink, width:0.4 } ];
    if (template.layout === "wedding-reception") {
      return [
        { cls: "four-headline", value: headline, cx: 0.215, top: 0.862, size: 0.05, role: "script", weight: 500, color: C.headline, width: 0.4, lineHeight: 1.05 },
        { cls: "four-date", value: dateText ? `RECEPTION CEREMONY ON ${dateText.toUpperCase()}` : "", cx: 0.215, top: 0.94, size: 0.0145, role: "info", weight: 500, color: C.ink, width: 0.4 },
      ];
    }
    if (template.layout === "family-tree") {
      return [
        { cls: "four-headline", value: headline, cx: 0.5, top: 0.708, size: 0.068, role: "script", weight: 700, color: C.headline, width: 0.7 },
        { cls: "four-name", value: data.name, cx: 0.5, top: 0.79, size: 0.042, role: "script", weight: 700, color: C.ink, width: 0.6 },
      ];
    }
    return [
      { cls: "four-headline", value: headline, cx: 0.5, top: 0.1, size: 0.044, role: "script", weight: 400, color: C.headline, width: 0.4 },
      { cls: "four-name", value: data.name, cx: 0.5, top: 0.798, size: 0.031, role: "info", weight: 600, color: C.ink, width: 0.4 },
      { cls: "four-date", value: dateText, cx: 0.5, top: 0.85, size: 0.018, role: "info", weight: 500, color: C.ink, width: 0.34 },
    ];
  }

  function buildFourNewArtworkSheet(sheet, template, data, options = {}) {
    const spec = FOUR_NEW_ARTWORK[template.layout];
    sheet.classList.add("has-artwork", `is-${template.layout}`);
    sheet.style.background = spec.ground;
    const sizeObj = getOrientedFrameSize(
      template.sizeId,
      template.artworkOrientation || "vertical"
    );
    const map = artworkSafeMap(sizeObj.widthIn, sizeObj.heightIn, spec.iw, spec.ih, spec.safe, spec.pad);

    spec.windows.forEach((rect, i) => {
      const box = buildPhotoBox(template, data, i, options);
      box.classList.add("art-slot");
      if (spec.circle) box.classList.add("art-photo-circle");
      // Photo/placeholder ALWAYS behind the design/background
      // (owner, 2026-12-15 night): the box extends slightly past
      // the window so the overlay frame paints over its edge —
      // never over the frame, never over the background.
      const behind = spec.circle ? 0 : 0.006;
      positionArtBox(box, map, rect.x0 - behind, rect.y0 - behind, rect.x1 + behind, rect.y1 + behind);
      if (!spec.circle) box.style.borderRadius = "0";
      sheet.appendChild(box);
    });

    const overlay = buildArtworkBg(spec.overlaySrc);
    overlay.classList.add("artwork-overlay");
    const orc = map.rect();
    overlay.style.left = `${orc.left}%`;
    overlay.style.top = `${orc.top}%`;
    overlay.style.width = `${orc.width}%`;
    overlay.style.height = `${orc.height}%`;
    overlay.style.objectFit = "fill";
    sheet.appendChild(overlay);

    fourNewTexts(template, data).forEach((t) => {
      const v = (t.value || "").trim();
      if (!v) return;
      const el = document.createElement("div");
      el.className = `four-text ${t.cls}`;
      el.textContent = v;
      el.style.fontFamily = fontRoleStack(template, t.role);
      el.style.fontWeight = String(t.weight);
      el.style.color = t.color;
      el.style.textShadow = `0 0.18cqw 0.35cqw ${spec.colors.shadow}, 0 0 0.6cqw ${spec.colors.shadow}`;
      el.style.left = `${map.x(t.cx - t.width / 2)}%`;
      el.style.width = `${map.w(t.width)}%`;
      el.style.top = `${map.y(t.top)}%`;
      el.style.fontSize = `${map.w(t.size)}cqw`;
      if (t.lineHeight) el.style.lineHeight = String(t.lineHeight);
      sheet.appendChild(el);
    });
    return sheet;
  }

  // --- Design family 1: জন্ম-তথ্য ফ্রেম (birth-info) -------------------
  // Reference composition: headline top → one large circular photo centre
  // → big script name → parents line → message → details icon row bottom.
  function buildBirthInfoSheet(sheet, template, data, options = {}) {
    const isThumb = Boolean(options.isThumb);
    sheet.classList.add("is-birth-info");
    sheet.appendChild(buildBirthDecorElement());
    sheet.appendChild(buildHeadlineElement(template, data));

    const photoWrap = document.createElement("div");
    photoWrap.className = "birth-photo-wrap";
    const circle = buildPhotoBox(template, data, 0, options);
    circle.classList.add("birth-photo-circle");
    photoWrap.appendChild(circle);
    sheet.appendChild(photoWrap);

    const nameEl = document.createElement("h3");
    nameEl.className = "birth-name";
    nameEl.textContent = (data.name || "").trim() || "নাম লিখুন";
    nameEl.style.fontFamily = fontRoleStack(template, "script");
    sheet.appendChild(nameEl);

    const parents = ((data.details || {}).parents || "").trim();
    if (parents) {
      const parentsEl = document.createElement("p");
      parentsEl.className = "birth-parents";
      parentsEl.textContent = parents;
      sheet.appendChild(parentsEl);
    }

    const msg = (data.message || "").trim();
    if (msg) {
      const msgEl = document.createElement("p");
      msgEl.className = "artwork-message";
      msgEl.textContent = msg;
      sheet.appendChild(msgEl);
    }

    const row = buildDetailsRowElement(template, data);
    if (row) {
      const divider = document.createElement("div");
      divider.className = "artwork-divider";
      sheet.appendChild(divider);
      sheet.appendChild(row);
    }

    if (isThumb) sheet.classList.add("is-thumb");
    return sheet;
  }

  // --- Design family 2: প্রথম বছর — ১২ মাসের ফ্রেম (grid-12) ----------
  // Reference composition: headline top → 3×4 photo grid, each photo with
  // its fixed month label → big name → birth details icon row at bottom.
  function buildFirstYearSheet(sheet, template, data, options = {}) {
    sheet.classList.add("is-first-year");
    sheet.appendChild(buildHeadlineElement(template, data));

    const grid = document.createElement("div");
    grid.className = "collage-grid-12";
    for (let i = 0; i < 12; i += 1) {
      const cell = document.createElement("div");
      cell.className = "month-cell";
      cell.appendChild(buildPhotoBox(template, data, i, options));
      const lab = document.createElement("span");
      lab.className = "month-label";
      lab.textContent = MONTH_LABELS_12[i];
      lab.style.fontFamily = fontRoleStack(template, "info");
      cell.appendChild(lab);
      grid.appendChild(cell);
    }
    sheet.appendChild(grid);

    const nameEl = document.createElement("h3");
    nameEl.className = "artwork-name first-year-name";
    nameEl.textContent = (data.name || "").trim() || "নাম লিখুন";
    sheet.appendChild(nameEl);

    const row = buildDetailsRowElement(template, data);
    if (row) sheet.appendChild(row);

    const parents = ((data.details || {}).parents || "").trim();
    if (parents) {
      const parentsEl = document.createElement("p");
      parentsEl.className = "birth-parents";
      parentsEl.textContent = parents;
      sheet.appendChild(parentsEl);
    }

    return sheet;
  }

  // Month calendar drawn in code from { year, month (0-based), day } —
  // the birth day cell is marked with a heart. Shared by DOM artwork.
  function buildCalendarElement(template, parts) {
    const wrap = document.createElement("div");
    wrap.className = "bday-calendar";
    wrap.style.fontFamily = fontRoleStack(template, "info");

    const title = document.createElement("div");
    title.className = "bday-cal-title";
    title.textContent = `${BANGLA_MONTHS[parts.month]} ${toBanglaNumber(parts.year)}`;
    wrap.appendChild(title);

    const grid = document.createElement("div");
    grid.className = "bday-cal-grid";

    BANGLA_WEEKDAYS_SHORT.forEach((wd) => {
      const c = document.createElement("span");
      c.className = "bday-cal-wd";
      c.textContent = wd;
      grid.appendChild(c);
    });

    const startDay = new Date(parts.year, parts.month, 1).getDay();
    const daysInMonth = new Date(parts.year, parts.month + 1, 0).getDate();
    for (let i = 0; i < startDay; i += 1) {
      const blank = document.createElement("span");
      blank.className = "bday-cal-day is-blank";
      grid.appendChild(blank);
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const c = document.createElement("span");
      c.className = "bday-cal-day" + (parts.day === d ? " is-marked" : "");
      c.textContent = toBanglaNumber(d);
      if (parts.day === d) {
        const heart = document.createElement("span");
        heart.className = "cal-heart";
        heart.textContent = "♥";
        c.appendChild(heart);
      }
      grid.appendChild(c);
    }

    wrap.appendChild(grid);
    return wrap;
  }

  function resolveCalendarParts(template, data) {
    return parseDateParts(data.date) || template.calendarDefault || null;
  }

  // --- Design family 3: জন্মদিন ক্যালেন্ডার ফ্রেম (hero-calendar) ------
  // Reference composition: 1 large photo + 4 small photos on top → below,
  // the birth-month calendar (date heart-marked) beside name/date/message.
  function buildBirthdayCalendarSheet(sheet, template, data, options = {}) {
    sheet.classList.add("is-bday-calendar");

    // Playful script line at the top, as in the reference frames.
    const scriptEl = document.createElement("div");
    scriptEl.className = "bday-script";
    scriptEl.textContent = "Happy Birthday";
    scriptEl.style.fontFamily = fontRoleStack(template, "script");
    sheet.appendChild(scriptEl);

    const grid = document.createElement("div");
    grid.className = "collage-hero-grid";
    for (let i = 0; i < template.slots; i += 1) {
      const box = buildPhotoBox(template, data, i, options);
      if (i === 0) box.classList.add("is-hero");
      grid.appendChild(box);
    }
    sheet.appendChild(grid);

    const bottom = document.createElement("div");
    bottom.className = "bday-bottom";

    const parts = resolveCalendarParts(template, data);
    if (parts) {
      bottom.appendChild(buildCalendarElement(template, parts));
    } else {
      const placeholder = document.createElement("div");
      placeholder.className = "bday-calendar is-empty";
      placeholder.textContent = "তারিখে মাসের নাম ও সাল থাকলে এখানে ক্যালেন্ডার দেখাবে";
      bottom.appendChild(placeholder);
    }

    const caption = document.createElement("div");
    caption.className = "artwork-caption";
    const nameEl = document.createElement("h3");
    nameEl.className = "artwork-name";
    nameEl.textContent = (data.name || "").trim() || "নাম লিখুন";
    const dateEl = document.createElement("p");
    dateEl.className = "artwork-date";
    dateEl.textContent = (data.date || "").trim() || "তারিখ লিখুন";
    const msgEl = document.createElement("p");
    msgEl.className = "artwork-message";
    msgEl.textContent = (data.message || "").trim() || "এখানে আপনার সংক্ষিপ্ত বার্তা দেখাবে।";
    caption.appendChild(nameEl);
    caption.appendChild(dateEl);
    caption.appendChild(msgEl);
    bottom.appendChild(caption);

    sheet.appendChild(bottom);
    return sheet;
  }

  function buildFrameArtworkElement(template, data, options = {}) {
    const isThumb = Boolean(options.isThumb);
    const interactiveDrag = Boolean(options.interactiveDrag);
    let orientation = options.orientationOverride || data.orientation || "vertical";
    // Artwork templates are portrait-only (review fix): in landscape the
    // sheet used to swap the owner's artwork for a generic code-drawn
    // layout — that swap was also the BR Day editor-preview bug (the
    // overlay, incl. its dark bottom band, never rendered). Force the
    // artwork orientation here so gallery, editor, popup and print all
    // agree.
    if (template.artwork) orientation = template.artworkOrientation || "vertical";
    const sheet = document.createElement("div");
    sheet.className = "artwork-sheet" + (orientation === "landscape" ? " is-frame-landscape" : "");
    applySheetThemeAndFont(sheet, template, data, isThumb);

    // Gallery thumbs get the same print-size aspect as the editor sheet,
    // so every card preview shows the selected size + orientation exactly
    // (NOTES item 15). Editor/print behaviour is unchanged.
    const sizeObj = getOrientedFrameSize(template.sizeId, orientation);
    sheet.classList.add("has-print-size");
    sheet.style.setProperty("--frame-aspect", `${sizeObj.widthIn} / ${sizeObj.heightIn}`);

    // Artwork-layer families (portrait only; landscape keeps the
    // code-drawn composition below so no field is cropped away).
    if (template.artwork && orientation === (template.artworkOrientation || "vertical")) {
      if (template.layout === "birth-info") {
        return buildBirthInfoArtworkSheet(sheet, template, data, options);
      }
      if (template.layout === "hero-calendar") {
        return buildBirthdayArtworkSheet(sheet, template, data, options);
      }
      if (template.layout === "brday-calendar") {
        return buildBrdayArtworkSheet(sheet, template, data, options);
      }
      if (template.layout === "pdf-fullpage") {
        return buildPdfFullpageArtworkSheet(sheet, template, data, options);
      }
      if (template.layout === "birth-leaf") {
        return buildBirthLeafArtworkSheet(sheet, template, data, options);
      }
      if (template.layout === "birthday-scrapbook") {
        return buildScrapbookArtworkSheet(sheet, template, data, options);
      }
      if (template.layout === "birth-princess") {
        return buildPrincessArtworkSheet(sheet, template, data, options);
      }
      if (FOUR_NEW_ARTWORK[template.layout]) {
        return buildFourNewArtworkSheet(sheet, template, data, options);
      }
    }

    // New design families have their own compositions.
    if (template.layout === "birth-info") {
      return buildBirthInfoSheet(sheet, template, data, options);
    }
    if (template.layout === "grid-12") {
      return buildFirstYearSheet(sheet, template, data, options);
    }
    if (template.layout === "hero-calendar") {
      return buildBirthdayCalendarSheet(sheet, template, data, options);
    }
    if (template.layout === "brday-calendar") {
      return buildBirthdayCalendarSheet(sheet, template, data, options);
    }

    const grid = document.createElement("div");
    grid.className =
      template.layout === "grid-4" || template.layout === "pdf-fullpage"
        ? "collage-grid-4"
        : template.layout === "grid-2"
          ? "collage-grid-2"
          : "collage-single";

    const transforms = Array.isArray(data.photoTransforms) ? data.photoTransforms : [];

    for (let i = 0; i < template.slots; i += 1) {
      const box = document.createElement("div");
      box.className = "photo-slot-box";

      const img = document.createElement("img");
      img.src = (data.photos && data.photos[i]) || template.defaults.photos[i];
      img.alt = `${template.title} - ছবি ${i + 1}`;
      img.draggable = false;

      const tr = transforms[i] || { zoom: 1, offsetX: 0, offsetY: 0 };
      wirePhotoImg(img, tr);

      box.appendChild(img);

      if (!isThumb && template.slots > 1) {
        const badge = document.createElement("span");
        badge.className = "slot-badge";
        badge.textContent = toBanglaNumber(i + 1);
        box.appendChild(badge);
      }

      if (interactiveDrag && !isThumb) {
        // Tap-only: photos inside the template never move on drag — a tap
        // opens the photo-edit popup, where all adjusting happens.
        box.classList.add("is-tappable");
        let startX = 0;
        let startY = 0;
        let maxMove = 0;
        let pressed = false;

        box.addEventListener("pointerdown", (e) => {
          pressed = true;
          maxMove = 0;
          startX = e.clientX;
          startY = e.clientY;
        });

        box.addEventListener("pointermove", (e) => {
          if (!pressed) return;
          maxMove = Math.max(maxMove, Math.abs(e.clientX - startX) + Math.abs(e.clientY - startY));
        });

        box.addEventListener("pointerup", () => {
          if (!pressed) return;
          pressed = false;
          if (maxMove < 6 && typeof options.onPhotoTap === "function") {
            options.onPhotoTap(i);
          }
        });
        box.addEventListener("pointercancel", () => {
          pressed = false;
        });
      }

      grid.appendChild(box);
    }

    sheet.appendChild(grid);

    const divider = document.createElement("div");
    divider.className = "artwork-divider";
    sheet.appendChild(divider);

    const caption = document.createElement("div");
    caption.className = "artwork-caption";

    const nameEl = document.createElement("h3");
    nameEl.className = "artwork-name";
    nameEl.textContent = (data.name || "").trim() || "নাম লিখুন";

    const dateEl = document.createElement("p");
    dateEl.className = "artwork-date";
    dateEl.textContent = (data.date || "").trim() || "তারিখ লিখুন";

    const msgEl = document.createElement("p");
    msgEl.className = "artwork-message";
    msgEl.textContent = (data.message || "").trim() || "এখানে আপনার সংক্ষিপ্ত বার্তা দেখাবে।";

    caption.appendChild(nameEl);
    caption.appendChild(dateEl);
    caption.appendChild(msgEl);
    sheet.appendChild(caption);

    return sheet;
  }

  function buildWishArtworkElement(template, data, options = {}) {
    const isThumb = Boolean(options.isThumb);
    const isPrint = Boolean(options.isPrint);
    const orientation =
      options.orientationOverride || data.orientation || template.orientation || "vertical";

    const sheet = document.createElement("div");
    sheet.className = `artwork-sheet is-wish orient-${orientation}`;
    applySheetThemeAndFont(sheet, template, data, isThumb);

    // 1. LOCKED Headline at Top (non-editable, non-movable)
    const headlineEl = document.createElement("div");
    headlineEl.className = "invite-locked-headline";
    headlineEl.textContent = template.lockedHeadline;
    sheet.appendChild(headlineEl);

    const bodyWrap = document.createElement("div");
    bodyWrap.className = orientation === "landscape" ? "invite-landscape-body" : "invite-vertical-body";

    // 2. Slideshow Stage (Photos + Short Video Clips)
    const mediaList =
      Array.isArray(data.media) && data.media.length > 0
        ? data.media.filter((m) => m && m.src)
        : template.defaults.media;

    const stage = document.createElement("div");
    stage.className = "slideshow-stage";

    const slideNodes = [];
    const dotNodes = [];
    const counter = document.createElement("span");
    counter.className = "slide-counter";

    mediaList.forEach((item, idx) => {
      const slide = document.createElement("div");
      slide.className = "slideshow-item" + (idx === 0 ? " active" : "");

      if (item.type === "video" && !isThumb && !isPrint) {
        const video = document.createElement("video");
        video.src = item.src;
        video.muted = true;
        video.playsInline = true;
        video.preload = "metadata";
        slide.appendChild(video);
      } else {
        const img = document.createElement("img");
        img.src = item.type === "video" ? template.defaults.media[0].src : item.src;
        img.alt = `${template.title} - স্লাইড ${idx + 1}`;
        // A slide photo edited in the photo popup keeps its move/zoom/
        // rotate placement, exactly like a frame photo in its slot.
        {
          const transforms = Array.isArray(data.photoTransforms) ? data.photoTransforms : [];
          wirePhotoImg(img, transforms[idx] || { zoom: 1, offsetX: 0, offsetY: 0 });
        }
        slide.appendChild(img);
      }

      stage.appendChild(slide);
      slideNodes.push({ slide, item });
    });

    if (isThumb && options.mediaModeOverride === "video") {
      const badge = document.createElement("span");
      badge.className = "wish-media-badge";
      badge.textContent = "▶ স্লাইডশো";
      stage.appendChild(badge);
    } else if (!isThumb && !isPrint && mediaList.length > 1) {
      const nav = document.createElement("div");
      nav.className = "slideshow-nav";
      const dots = document.createElement("div");
      dots.className = "slideshow-dots";

      mediaList.forEach((_, idx) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "slide-dot" + (idx === 0 ? " active" : "");
        dot.setAttribute("aria-label", `স্লাইড ${idx + 1}`);
        dots.appendChild(dot);
        dotNodes.push(dot);
      });

      counter.textContent = `১ / ${toBanglaNumber(mediaList.length)}`;
      nav.appendChild(dots);
      nav.appendChild(counter);
      stage.appendChild(nav);
    }

    bodyWrap.appendChild(stage);

    // 3. Details Column (Name, Date, Message, Countdown, Venue/Map, Print QR)
    const detailsCol = document.createElement("div");
    detailsCol.className = "artwork-caption";

    const nameEl = document.createElement("h3");
    nameEl.className = "artwork-name";
    nameEl.textContent = (data.name || "").trim() || "নাম লিখুন";

    const dateEl = document.createElement("p");
    dateEl.className = "artwork-date";
    dateEl.textContent = (data.date || "").trim() || "তারিখ ও সময়";

    const msgEl = document.createElement("p");
    msgEl.className = "artwork-message";
    msgEl.textContent = (data.message || "").trim() || "এখানে আপনার শুভেচ্ছা বা আমন্ত্রণ বার্তা দেখাবে।";

    detailsCol.appendChild(nameEl);
    detailsCol.appendChild(dateEl);
    detailsCol.appendChild(msgEl);

    if (!isThumb) {
      // Event Countdown
      const countdownWrap = document.createElement("div");
      countdownWrap.className = "countdown-container";
      const updateCountdown = () => {
        const parts = computeCountdownParts(data.eventDateTime || template.defaults.eventDateTime);
        countdownWrap.innerHTML = "";
        if (!parts) return;
        if (parts.done) {
          const doneEl = document.createElement("div");
          doneEl.className = "countdown-done";
          doneEl.textContent = "🎉 আজকের বিশেষ দিন / অনুষ্ঠান সম্পন্ন!";
          countdownWrap.appendChild(doneEl);
          return;
        }
        const strip = document.createElement("div");
        strip.className = "countdown-strip";
        const labels = [
          ["দিন", parts.days],
          ["ঘণ্টা", parts.hours],
          ["মিনিট", parts.mins],
          ["সেকেন্ড", parts.secs],
        ];
        labels.forEach(([lbl, val]) => {
          const box = document.createElement("div");
          box.className = "countdown-box";
          const n = document.createElement("span");
          n.className = "countdown-num";
          n.textContent = toBanglaNumber(String(val).padStart(2, "0"));
          const l = document.createElement("span");
          l.className = "countdown-lbl";
          l.textContent = lbl;
          box.appendChild(n);
          box.appendChild(l);
          strip.appendChild(box);
        });
        countdownWrap.appendChild(strip);
      };
      updateCountdown();
      detailsCol.appendChild(countdownWrap);

      if (!isPrint && options.bindLiveTimers) {
        activeCountdownTimer = setInterval(updateCountdown, 1000);
      }

      // Venue & Map link
      const venueText = (data.venue || "").trim();
      const mapUrl = sanitizeHttpUrl(data.mapUrl);
      if (venueText || mapUrl) {
        const venueRow = document.createElement("div");
        venueRow.className = "invite-venue-row";
        if (venueText) {
          const vSpan = document.createElement("span");
          vSpan.textContent = `📍 ${venueText}`;
          venueRow.appendChild(vSpan);
        }
        if (mapUrl) {
          const mLink = document.createElement("a");
          mLink.className = "map-link-btn";
          mLink.href = mapUrl;
          mLink.target = "_blank";
          mLink.rel = "noopener noreferrer";
          mLink.textContent = "ম্যাপ দেখুন ↗";
          venueRow.appendChild(mLink);
        }
        detailsCol.appendChild(venueRow);
      }
    }

    bodyWrap.appendChild(detailsCol);
    sheet.appendChild(bodyWrap);


    // Start Animated Slideshow in live preview
    if (!isThumb && !isPrint && options.bindLiveTimers && mediaList.length > 0) {
      let currentIdx = 0;

      const showSlide = (idx) => {
        if (activeSlideshowTimer) {
          clearTimeout(activeSlideshowTimer);
          activeSlideshowTimer = null;
        }
        currentIdx = ((idx % slideNodes.length) + slideNodes.length) % slideNodes.length;
        slideNodes.forEach((node, i) => {
          const active = i === currentIdx;
          node.slide.classList.toggle("active", active);
          const vid = node.slide.querySelector("video");
          if (vid) {
            if (active) {
              vid.currentTime = 0;
              vid.play().catch(() => {});
            } else {
              vid.pause();
            }
          }
        });
        dotNodes.forEach((d, i) => d.classList.toggle("active", i === currentIdx));
        if (counter) {
          counter.textContent = `${toBanglaNumber(currentIdx + 1)} / ${toBanglaNumber(slideNodes.length)}`;
        }

        if (slideNodes.length > 1) {
          const currentItem = slideNodes[currentIdx];
          const vid = currentItem.slide.querySelector("video");
          if (vid) {
            vid.onended = () => showSlide(currentIdx + 1);
            activeSlideshowTimer = setTimeout(() => showSlide(currentIdx + 1), 8000);
          } else {
            activeSlideshowTimer = setTimeout(() => showSlide(currentIdx + 1), 3200);
          }
        }
      };

      dotNodes.forEach((dot, i) => {
        dot.addEventListener("click", () => showSlide(i));
      });
      showSlide(0);
    }

    return sheet;
  }

  // Free rotation (owner, 2026-12-15 23:02): any angle, no snap —
  // two fingers twist the photo in the popup, or the ↻ handle is
  // dragged around with finger/mouse. Normalising only wraps the
  // angle into 0–360 (0.1° steps); the old 90° buttons still work
  // because they add/subtract exactly 90.
  function normalizeRotation(deg) {
    const wrapped = ((Number(deg) || 0) % 360 + 360) % 360;
    return Math.round(wrapped * 10) / 10;
  }

  // CSS transform for a photo inside its slot box (move + zoom +
  // free rotate). Rotation is pure — no automatic zoom-up to cover
  // the corners; filling/zooming stays the customer's choice.
  // The HD canvas exporter mirrors this exactly.
  function photoTransformCss(tr, img) {
    const t = tr || {};
    const zoom = t.zoom || 1;
    const rot = normalizeRotation(t.rotation || 0);
    // offsetX/offsetY are % of the SLOT box (exporter semantics).
    // The img element itself is cover-sized (see layoutPhotoImg),
    // so a CSS translate % (of the img's own size) must be scaled
    // back to slot-box % via the factors layoutPhotoImg stored.
    const fx = img && img.dataset ? parseFloat(img.dataset.oxFactor) || 1 : 1;
    const fy = img && img.dataset ? parseFloat(img.dataset.oyFactor) || 1 : 1;
    return `translate(${(t.offsetX || 0) * fx}%, ${(t.offsetY || 0) * fy}%) scale(${zoom}) rotate(${rot}deg)`;
  }

  // THE contain fix (owner, 2026-12-19: "ছবিগুলো রেশিও অনুযায়ী
  // ক্রপ হয়ে আসে"): width/height 100% + object-fit: cover crops
  // the photo INSIDE the img element box before any transform —
  // scaling that element down (fit zoom < 1) only shrinks the
  // already-cropped picture, the cut-off sides never come back.
  // So the img element itself is sized to the cover dimensions
  // (one side = slot, the other overflowing, centred, ratio =
  // the photo's own ratio, object-fit: fill = no distortion).
  // Zoom 1 fills the slot exactly as cover did; zooming out to
  // the fit zoom now genuinely reveals the WHOLE photo, and the
  // customer freely moves/zooms from there. The frame/slot box
  // never moves — only this img inside it. The canvas exporter
  // already drew the whole image at cover-base × zoom, so DOM
  // and export finally match.
  function layoutPhotoImg(img) {
    if (!img || !img.naturalWidth || !img.naturalHeight) return;
    const box = img.parentElement;
    if (!box || !box.clientWidth || !box.clientHeight) return;
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = box.clientWidth / box.clientHeight;
    let wPct = 100;
    let hPct = 100;
    if (imgRatio > boxRatio) {
      wPct = (imgRatio / boxRatio) * 100;
    } else {
      hPct = (boxRatio / imgRatio) * 100;
    }
    img.style.position = "absolute";
    img.style.width = `${wPct}%`;
    img.style.height = `${hPct}%`;
    img.style.left = `${(100 - wPct) / 2}%`;
    img.style.top = `${(100 - hPct) / 2}%`;
    img.style.maxWidth = "none";
    img.style.objectFit = "fill";
    img.dataset.oxFactor = String(100 / wPct);
    img.dataset.oyFactor = String(100 / hPct);
    if (img._photoTransform) {
      img.style.transform = photoTransformCss(img._photoTransform, img);
    }
  }

  // Wire a photo img for cover-sized layout: on load, and whenever
  // its slot box changes size/aspect (first layout after append,
  // orientation, popup box taking a new slot's aspect, resize).
  function wirePhotoImg(img, tr) {
    if (!img) return;
    img._photoTransform = tr || img._photoTransform || { zoom: 1, offsetX: 0, offsetY: 0 };
    img.style.transform = photoTransformCss(img._photoTransform, img);
    if (!img._photoWired) {
      img._photoWired = true;
      img.addEventListener("load", () => layoutPhotoImg(img));
      if (typeof ResizeObserver !== "undefined") {
        img._photoRO = new ResizeObserver(() => layoutPhotoImg(img));
        // Parent may not exist yet (builders wire before append);
        // observe once attached, checked on the next frame.
        const attach = () => {
          if (img.parentElement) img._photoRO.observe(img.parentElement);
          else requestAnimationFrame(attach);
        };
        attach();
      }
    }
    layoutPhotoImg(img);
  }

  function applyPhotoTransform(img, tr) {
    if (!img) return;
    wirePhotoImg(img, tr);
  }

  function buildArtworkElement(template, data, options = {}) {
    const sheet =
      template.category === "wish"
        ? buildWishArtworkElement(template, data, options)
        : buildFrameArtworkElement(template, data, options);
    return tagSheetTexts(sheet, data);
  }

  // Gallery/mosaic thumbs draw the template defaults, but the
  // owner's saved ("ঠিক আছে") design must show there too — the
  // saved text/details/textStyles over the defaults, never the
  // customer's own unsaved text/photos. Without a saved snapshot,
  // fall back to the draft's textStyles only (previous behaviour).
  function thumbDataFor(template) {
    const draft = state.drafts[template.id];
    const sv = adminSavedFor(template.id, draft);
    if (sv) {
      const data = { ...template.defaults };
      ADMIN_SAVED_TEXT_FIELDS.forEach((k) => {
        if (sv[k] !== undefined) data[k] = sv[k];
      });
      data.details = { ...(template.defaults.details || {}), ...(sv.details || {}) };
      data.textStyles = sv.textStyles || {};
      data.slotStyles = sv.slotStyles || {};
      return data;
    }
    if (!draft || (!draft.textStyles && !draft.slotStyles)) return template.defaults;
    return {
      ...template.defaults,
      textStyles: draft.textStyles || {},
      slotStyles: draft.slotStyles || {},
    };
  }

  // =========================================================================
  // 7. Gallery Rendering (occasion-banner Frames + Wishes)
  // =========================================================================
  function toggleTemplateSelection(templateId) {
    const idx = state.selectedIds.indexOf(templateId);
    if (idx >= 0) {
      state.selectedIds.splice(idx, 1);
    } else {
      state.selectedIds.push(templateId);
    }
    saveStateToStorage();
    syncSelectionUI();
  }

  function syncSelectionUI() {
    const count = state.selectedIds.length;
    const totalPrice = totalPriceForIds(state.selectedIds);
    const isHomeVisible = !homeView.classList.contains("hidden");
    const isEditorVisible = !editorView.classList.contains("hidden");

    selectionCountBadge.textContent = `${toBanglaNumber(count)}টি টেমপ্লেট নির্বাচিত`;
    selectionPriceSub.textContent = `মোট মূল্য: ${formatPrice(totalPrice)}`;
    editSelectedBtn.textContent = `নির্বাচিতগুলো এডিট ও ডাউনলোড করুন (${toBanglaNumber(count)})`;

    // Customer purchase flow: the selection bar works in BOTH modes —
    // visitors in public "দেখা" mode select, edit and pay the same way.
    // It also stays visible inside the template editor, same system.
    const showBar = count > 0 && (isHomeVisible || isEditorVisible);
    selectionBar.classList.toggle("hidden", !showBar);
    document.body.classList.toggle("has-selection-bar", showBar);

    // The selection bar stacks above the fixed bottom size bar only while a
    // gallery section (which owns a size bar) is on screen.
    const sizeBarVisible =
      isHomeVisible &&
      (!photoFramesSection.classList.contains("hidden") ||
        !wishesInvitesSection.classList.contains("hidden"));
    document.body.classList.toggle("page-has-sizebar", sizeBarVisible);

    document.querySelectorAll(".template-card[data-template-id]").forEach((card) => {
      const id = card.dataset.templateId;
      const selected = state.selectedIds.includes(id);
      card.classList.toggle("is-selected", selected);
    });

    // The editor (inside) view carries its own select button for the open
    // template, so selection is visible and changeable from inside too.
    if (editorSelectBtn && state.activeTemplateId) {
      const activeSelected = state.selectedIds.includes(state.activeTemplateId);
      editorSelectBtn.classList.toggle("is-selected", activeSelected);
      editorSelectBtn.setAttribute("aria-pressed", String(activeSelected));
      editorSelectBtn.textContent = activeSelected ? "✓ নির্বাচিত" : "+ বাছাই করুন";
    }
  }

  function syncViewModeUI() {
    const isView = state.viewMode === "view";
    document.body.classList.toggle("mode-view", isView);
    document.body.classList.toggle("mode-arrange", !isView);
    // Owner (2026-12-15 night): public mode has no "এখানে এডিট
    // করুন" button at all — editing happens by tapping the photo /
    // text directly on the preview. Admin keeps the button (the
    // design popup path) alongside direct admin text editing.
    if (editDesignBtn) editDesignBtn.classList.toggle("hidden", isView);
    clearAdminTextSelection();

    document.querySelectorAll(".template-card[data-template-id]").forEach((card) => {
      const tpl = getTemplateById(card.dataset.templateId);
      if (!tpl) return;
      const priceEl = card.querySelector(".price-tag");
      const ctaEl = card.querySelector(".card-cta");
      if (priceEl) {
        priceEl.textContent = tpl.price;
      }
      if (ctaEl) {
        ctaEl.textContent = "এডিট করুন →";
      }
    });

    syncSelectionUI();
    syncFontRoleControls();
    syncDesignUploadPanel();
    syncViewToggleUI();
    syncProfileUI();
    if (state.activeTemplateId && !editorView.classList.contains("hidden")) {
      const tplNow = getTemplateById(state.activeTemplateId);
      const draftNow = getOrCreateDraft(state.activeTemplateId);
      if (tplNow && draftNow) renderEditorSectionVisibility(tplNow, draftNow);
      updateCheckoutBox();
      renderLivePreview();
    }
  }

  function setViewMode(mode) {
    const nextMode = mode === "arrange" ? "arrange" : "view";
    state.viewMode = nextMode;
    if (isOwnerUser(state.user)) {
      try {
        localStorage.setItem(VIEW_MODE_STORAGE_KEY, nextMode);
      } catch (e) {
        // ignore storage errors
      }
    }
    syncViewModeUI();
  }

  function syncViewToggleUI() {
    // Header switch, owner-only. ON = দেখা (client preview), OFF = সাজানো.
    const isOwner = isOwnerUser(state.user);
    if (profileViewToggle) {
      profileViewToggle.classList.toggle("hidden", !isOwner);
      const isView = state.viewMode === "view";
      profileViewToggle.setAttribute("aria-checked", String(isView));
      profileViewToggle.classList.toggle("is-on", isView);
    }
  }

  // =========================================================================
  // Profile menu + email login (replaces the header পাবলিক/অ্যাডমিন switch)
  // =========================================================================
  let toastTimer = null;
  function showToast(message) {
    if (!siteToast) return;
    siteToast.textContent = message;
    siteToast.classList.remove("hidden");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      siteToast.classList.add("hidden");
    }, 2600);
  }

  function syncProfileUI() {
    const user = state.user;
    const loggedIn = Boolean(user);
    const displayName = loggedIn
      ? (user.name && user.name.trim()) || user.email.split("@")[0]
      : "অতিথি";

    if (profileBtnInitial && profileBtnIcon) {
      if (loggedIn) {
        profileBtnInitial.textContent = displayName.charAt(0).toUpperCase();
        profileBtnInitial.classList.remove("hidden");
        profileBtnIcon.classList.add("hidden");
      } else {
        profileBtnInitial.classList.add("hidden");
        profileBtnIcon.classList.remove("hidden");
      }
    }
    if (profileBtnPhoto) {
      if (loggedIn && user.picture) {
        if (profileBtnPhoto.getAttribute("src") !== user.picture) {
          profileBtnPhoto.src = user.picture;
        }
        profileBtnPhoto.onerror = () => {
          profileBtnPhoto.classList.add("hidden");
          if (profileBtnInitial) {
            profileBtnInitial.textContent = displayName.charAt(0).toUpperCase();
            profileBtnInitial.classList.remove("hidden");
          }
        };
        profileBtnPhoto.classList.remove("hidden");
        if (profileBtnInitial) profileBtnInitial.classList.add("hidden");
        if (profileBtnIcon) profileBtnIcon.classList.add("hidden");
      } else {
        profileBtnPhoto.classList.add("hidden");
        profileBtnPhoto.removeAttribute("src");
      }
    }
    if (profileMenuName) profileMenuName.textContent = displayName;
    if (profileMenuSub) {
      profileMenuSub.textContent = loggedIn
        ? user.email
        : "লগইন করে নিজের ডিজাইন সেভ করুন";
    }
    if (profileAdminBadge) {
      profileAdminBadge.classList.toggle("hidden", !(isOwnerUser(user) && state.viewMode === "arrange"));
    }
    if (menuLogin) menuLogin.classList.toggle("hidden", loggedIn);
    if (menuLogout) menuLogout.classList.toggle("hidden", !loggedIn);
    // Template-upload entries are owner-only AND arrange-mode only: in
    // দেখা mode the owner sees exactly what a client sees.
    const isOwnerAdmin = isOwnerUser(user) && state.viewMode === "arrange";
    if (menuAddFrame) menuAddFrame.classList.toggle("hidden", !isOwnerAdmin);
    if (menuAddWish) menuAddWish.classList.toggle("hidden", !isOwnerAdmin);
    syncViewToggleUI();
  }

  function closeProfileMenu() {
    if (profileMenu) profileMenu.classList.add("hidden");
    if (profileBtn) profileBtn.setAttribute("aria-expanded", "false");
  }

  function openLoginModal() {
    closeProfileMenu();
    if (loginModal) loginModal.classList.remove("hidden");
  }

  function closeLoginModal() {
    if (loginModal) loginModal.classList.add("hidden");
  }

  function parseJwtPayload(token) {
    try {
      const part = String(token).split(".")[1];
      if (!part) return null;
      const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
      const json = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
      return JSON.parse(json);
    } catch (e) {
      return null;
    }
  }

  function handleGoogleCredential(response) {
    const payload =
      response && response.credential ? parseJwtPayload(response.credential) : null;
    if (!payload || !payload.email) {
      showToast("Google লগইন হয়নি, আবার চেষ্টা করুন");
      return;
    }
    const user = {
      name: payload.name || "",
      email: payload.email,
      picture: payload.picture || "",
    };
    state.user = user;
    try {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } catch (err) {
      // ignore
    }
    closeLoginModal();
    if (isOwnerUser(user)) {
      setViewMode("arrange");
      showToast("স্বাগতম! অ্যাডমিন মোড চালু হয়েছে");
    } else {
      setViewMode("view");
      showToast("লগইন হয়েছে");
    }
  }

  function initGoogleSignIn() {
    if (!googleSignInBtn) return;
    if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID.indexOf("__") === 0) return;
    let tries = 0;
    const attempt = () => {
      if (window.google && google.accounts && google.accounts.id) {
        google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleGoogleCredential,
        });
        google.accounts.id.renderButton(googleSignInBtn, {
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "pill",
          width: 260,
        });
      } else if (tries++ < 20) {
        window.setTimeout(attempt, 500);
      }
    };
    attempt();
  }

  function handleLoginSubmit(e) {
    e.preventDefault();
    const email = loginEmailInput ? loginEmailInput.value.trim() : "";
    if (!email) return;
    const name = loginNameInput ? loginNameInput.value.trim() : "";
    const user = { name, email };
    state.user = user;
    try {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } catch (err) {
      // ignore
    }
    closeLoginModal();
    if (loginForm) loginForm.reset();
    if (isOwnerUser(user)) {
      setViewMode("arrange");
      showToast("স্বাগতম! অ্যাডমিন মোড চালু হয়েছে");
    } else {
      setViewMode("view");
      showToast("লগইন হয়েছে");
    }
  }

  function handleLogout() {
    state.user = null;
    try {
      localStorage.removeItem(USER_STORAGE_KEY);
      localStorage.removeItem(VIEW_MODE_STORAGE_KEY);
    } catch (e) {
      // ignore
    }
    if (window.google && google.accounts && google.accounts.id) {
      google.accounts.id.disableAutoSelect();
    }
    closeProfileMenu();
    setViewMode("view");
    showToast("লগআউট হয়েছে");
  }

  // Back-navigation rule (owner, 2026-12-15 afternoon): wherever
  // you go from, back returns exactly there — gallery mosaic →
  // editor → back lands in the same mosaic (offset/zoom kept),
  // ছবি ↔ ভিডিও switches are history entries too, and the
  // phone's browser back button follows the same rule.
  // editorReturn remembers where the editor was opened from;
  // history entries are pushed for page / editor so the browser
  // back button walks the same path (before this, the editor
  // only replaceState'd the hash, so phone back left the page
  // entirely, and the editor's own back button always went to
  // #home top). Gallery-first (same afternoon): ছবি opens the
  // ছবি gallery, ভিডিও the ভিডিও gallery — there is no grid
  // section anymore, the mosaic is the section's main view.
  let editorReturn = null; // {type:"mosaic",mode,offsetX,offsetY,scale}

  // Section page <-> mosaic mode <-> hash, in one place. Old
  // hashes (#photo-frames, #wishes-invites, #home) still land on
  // the matching gallery.
  function pageMode(page) {
    return page === "wishes-invites" ? "wish" : "frame";
  }
  function modePage(mode) {
    return mode === "wish" ? "wishes-invites" : "photo-frames";
  }
  function pageHash(page) {
    return page === "home" ? "#home"
      : page === "wishes-invites" ? "#gallery-wish" : "#gallery-frame";
  }

  function captureGalleryReturn() {
    if (galleryMosaic.open) return galleryMosaicReturnSnapshot();
    const mode = pageMode(state.activePage);
    const cached = galleryMosaicSnapshots[mode];
    return cached
      ? { type: "mosaic", ...cached }
      : { type: "mosaic", mode, offsetX: 0, offsetY: 0, scale: 1 };
  }

  function pushHistoryState(stateObj, hash) {
    try {
      history.pushState(stateObj, "", hash);
    } catch (err) { /* history unavailable — in-page back still works */ }
  }

  function replaceHistoryState(stateObj, hash) {
    try {
      history.replaceState(stateObj, "", hash);
    } catch (err) { /* ignore */ }
  }

  function currentHistoryState() {
    try {
      return history.state || null;
    } catch (err) {
      return null;
    }
  }

  // Shared by mosaic tiles and any other template entry: opening
  // a design behaves identically. `origin` is where back must
  // return to; mosaic tiles pass their mosaic snapshot.
  function openTemplateFromGallery(template, orientationOverride, origin) {
    editorReturn = origin || captureGalleryReturn();
    if (orientationOverride) {
      const draft = getOrCreateDraft(template.id);
      if (draft) {
        draft.orientation = orientationOverride;
        saveStateToStorage();
      }
    }
    if (state.selectedIds.includes(template.id) && state.selectedIds.length > 1) {
      openBatchEditor(state.selectedIds, template.id, editorReturn);
    } else {
      openSingleEditor(template.id, false, editorReturn);
    }
  }

  function createTemplateCard(template, cardOptions = {}) {
    const orientationOverride = cardOptions.orientationOverride || null;
    const mediaModeOverride = cardOptions.mediaModeOverride || null;
    const isSelected = state.selectedIds.includes(template.id);
    const card = document.createElement("article");
    card.className = "template-card";
    if (isSelected) card.classList.add("is-selected");
    card.dataset.templateId = template.id;
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `${template.title} দেখুন বা এডিট করুন`);

    const thumb = document.createElement("div");
    thumb.className = "template-thumb";
    if (template.featured) {
      const tag = document.createElement("span");
      tag.className = "template-featured-tag";
      tag.textContent = "জনপ্রিয় • ৪ ছবির কোলাজ";
      thumb.appendChild(tag);
    }

    // Selection happens ONLY inside the template view (the editor's own
    // বাছাই করুন button) — gallery cards carry no select button, checkbox
    // or tick affordance. The card's is-selected class stays as a quiet
    // state ring only.
    thumb.appendChild(
      buildArtworkElement(template, thumbDataFor(template), {
        isThumb: true,
        orientationOverride,
        mediaModeOverride,
      })
    );

    const body = document.createElement("div");
    body.className = "template-card-body";

    const top = document.createElement("div");
    top.className = "template-card-top";
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = template.sizeTag;
    const price = document.createElement("span");
    price.className = "price-tag";
    price.textContent = template.price;
    top.appendChild(badge);
    top.appendChild(price);

    const title = document.createElement("h3");
    title.className = "template-card-title";
    title.textContent = template.title;

    const desc = document.createElement("p");
    desc.className = "template-card-desc";
    desc.textContent = template.description;

    const footer = document.createElement("div");
    footer.className = "template-card-footer";
    const slotInfo = document.createElement("span");
    if (template.category === "frame") {
      slotInfo.textContent = `${toBanglaNumber(template.slots)}টি ছবির স্লট`;
    } else if (mediaModeOverride === "photo") {
      slotInfo.textContent = "ছবি ও বার্তা কার্ড";
    } else {
      // Wish video cards: the footer shows only the slideshow duration.
      slotInfo.classList.add("duration-info");
      slotInfo.innerHTML =
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>' +
        `<span>${template.videoDuration || "০:৪৫"}</span>`;
    }
    const cta = document.createElement("span");
    cta.className = "card-cta";
    cta.textContent = "এডিট করুন →";
    footer.appendChild(slotInfo);
    footer.appendChild(cta);

    body.appendChild(top);
    body.appendChild(title);
    body.appendChild(desc);
    body.appendChild(footer);

    card.appendChild(thumb);
    card.appendChild(body);

    const open = () => openTemplateFromGallery(template, orientationOverride);
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });

    return card;
  }

  // Bottom-bar category select (owner, 2026-12-15 afternoon):
  // the two side buttons become ONE button carrying the current
  // choice; tapping it opens an up-down banner above the bar
  // where the category is picked. Picking closes the banner,
  // updates the button label and re-renders the gallery tiles;
  // tapping outside or Esc closes it without changing anything.
  let categorySelectGlobalBound = false;
  function closeCategorySelectBanners(exceptWrap = null) {
    document.querySelectorAll(".category-select-wrap").forEach((wrap) => {
      if (wrap === exceptWrap) return;
      const banner = wrap.querySelector(".category-select-banner");
      const btn = wrap.querySelector(".category-select-btn");
      if (banner) banner.classList.add("hidden");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  }
  function renderCategorySelect(container, options, activeId, onPick) {
    if (!container) return;
    container.innerHTML = "";
    const active = options.find((o) => o.id === activeId) || options[0];

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "category-select-btn";
    btn.setAttribute("aria-haspopup", "listbox");
    btn.setAttribute("aria-expanded", "false");
    const label = document.createElement("span");
    label.className = "category-select-label";
    label.textContent = active.label;
    btn.appendChild(label);
    btn.insertAdjacentHTML(
      "beforeend",
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>'
    );

    const banner = document.createElement("div");
    banner.className = "category-select-banner hidden";
    banner.setAttribute("role", "listbox");
    options.forEach((opt) => {
      const item = document.createElement("button");
      item.type = "button";
      item.className =
        "category-select-option" + (opt.id === activeId ? " active" : "");
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", String(opt.id === activeId));
      item.dataset.value = opt.id;
      item.textContent = opt.label;
      item.addEventListener("click", () => {
        closeCategorySelectBanners();
        if (opt.id !== activeId) onPick(opt.id);
      });
      banner.appendChild(item);
    });

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = banner.classList.contains("hidden");
      closeCategorySelectBanners(container);
      banner.classList.toggle("hidden", !willOpen);
      btn.setAttribute("aria-expanded", String(willOpen));
    });
    banner.addEventListener("click", (e) => e.stopPropagation());

    container.appendChild(btn);
    container.appendChild(banner);

    if (!categorySelectGlobalBound) {
      categorySelectGlobalBound = true;
      document.addEventListener("click", () => closeCategorySelectBanners());
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeCategorySelectBanners();
      });
    }
  }

  // ছবি bottom bar (owner, 2026-12-15): one category-select
  // button + up-down banner, now holding his occasions — সব,
  // জন্মদিন, বিয়ে, বিবাহবার্ষিকী, পরিবার (~16:13); bare
  // portrait/landscape icons stay at the bar's end, exactly
  // like the ভিডিও bar.
  function renderFrameOccasionTabs() {
    renderCategorySelect(
      framePhotoTabs,
      FRAME_OCCASIONS,
      state.activeFrameOccasion,
      (id) => {
        state.activeFrameOccasion = id;
        saveStateToStorage();
        renderFrameGallery();
        syncViewModeUI();
      }
    );
  }

  // The ছবি designs currently on show: the banner occasion
  // (সব = every ছবি design). The ছবি mosaic shows exactly
  // this set.
  function frameGalleryMatches() {
    return TEMPLATES.filter(
      (tpl) =>
        tpl.category === "frame" &&
        (state.activeFrameOccasion === "all" ||
          frameOccasionOf(tpl) === state.activeFrameOccasion)
    );
  }

  function renderFrameGallery() {
    renderFrameOccasionTabs();
    renderBareOrientationPicker(frameOrientationPicker, state.activeFrameOrientation, (nextOrient) => {
      if (state.activeFrameOrientation === nextOrient) return;
      state.activeFrameOrientation = nextOrient;
      saveStateToStorage();
      renderFrameGallery();
      syncViewModeUI();
    }, "lg");
    // Gallery-first (owner, 2026-12-15 afternoon): the mosaic is
    // the section view — refresh its tile set in place (offset/
    // zoom kept) whenever this section is the one on screen.
    if (state.activePage === "photo-frames" && !state.activeTemplateId) {
      refreshGalleryMosaic("frame");
    }
    syncSelectionUI();
  }

  function galleryMosaicReducedMotion() {
    return Boolean(
      window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  // =========================================================================
  // Mosaic collage gallery (owner 2026-12-15 afternoon: "ভিডিও
  // গ্যালারি আইকন দিলে যেরকম আসে same যেন ছবির গ্যালারি আইকনে
  // দিলেও ওইরকমই আসে" — the ছবি gallery is exactly the ভিডিও
  // mosaic, same template, same everything; the old white
  // Borderless wall is gone. Later the same afternoon,
  // gallery-first: "ছবিতে ক্লিক করলে ছবির গ্যালারিটা আসবে,
  // ভিডিওতে ক্লিক করলে ভিডিওর গ্যালারিটা আসবে" — the mosaic is
  // now each section's main view between the header and the
  // bottom bar; no ✕, no gallery icon, no grid, and (later the
  // same afternoon) no heading, summary or category chips — the
  // mosaic sits directly under the header. One code path serves
  // both: mode "frame" shows the ছবি templates of the banner
  // occasion, mode "wish" the শুভেচ্ছা templates of its banner
  // occasion (জন্মদিন/বিয়ে/চিঠি/দাওয়াত).)
  // Behaviour matched to the owner's own Framer template copy
  // ("STEVHEN CURRY (copy)", measured from its preview at
  // 1920×873, 2026-12-15): a full-screen mosaic on a pure black
  // canvas with ~10px gaps, tile width ~16.7% of the screen (5
  // full columns plus a partial column bleeding off the edge).
  // Tiles stay at normal brightness with no hover change (owner,
  // 2026-12-15 afternoon: the dimmed look is removed completely).
  // MIXED tile shapes (owner, 2026-12-15 afternoon): some cards
  // landscape (wider than tall), some vertical (taller than wide),
  // sizes varying, every gap still equal — the mosaic is always
  // mixed, whichever direction the bar toggle is on; each tile's
  // artwork follows its own shape and tapping a tile opens the
  // editor in that tile's direction.
  // NO auto-drift: drag in ANY direction (both axes), content
  // follows the pointer, release gives only a short ease-out
  // glide. ZOOM (owner, same afternoon): two-finger pinch on
  // touch, Ctrl+wheel / trackpad pinch on desktop, centred on
  // the fingers/cursor, 0.5×–2.5×; plain wheel still pans. The
  // gap between cards does NOT grow with zoom (owner, same
  // afternoon: "জুম এর সাথে সাথে ফাঁকা অংশ বেড়ে যায় কেন?" —
  // cards scale, the black gap stays the same size at every
  // zoom level, in both galleries; ভিডিও exactly like ছবি).
  // Own implementation; no template code, text or images
  // (none of its title/menu/mini-map/banner UI). Tapping a tile
  // opens that template's editor exactly like its gallery card,
  // and back from the editor returns to this same mosaic
  // (offset/zoom kept — owner back rule, 2026-12-15 afternoon).
  // Tile corners are SQUARE (owner: no rounding at all).
  // Only visible tiles exist in the DOM (recycled pool).
  // =========================================================================
  const galleryMosaic = {
    open: false,
    mode: "wish", // "frame" (ছবি) | "wish" (ভিডিও) — same mosaic either way
    root: null,
    stage: null,
    templates: [],
    orientation: "vertical",
    mediaType: "video", // ভিডিও tiles always render as slideshow + badge
    offsetX: 0,
    offsetY: 0,
    scale: 1, // zoom, 0.5–2.5 (cards scale; the gap never does)
    velX: 0,
    velY: 0,
    dragging: false,
    dragMoved: 0, // max displacement from the pointerdown point
    pointerId: null,
    pointers: new Map(), // active pointerId -> {x, y} (pinch)
    pinching: false,
    pinchDist: 0,
    pinchMidX: 0,
    pinchMidY: 0,
    downTile: null,
    downX: 0,
    downY: 0,
    lastX: 0,
    lastY: 0,
    lastT: 0,
    lastMoveT: 0,
    raf: 0,
    lastFrameT: 0,
    tiles: new Map(), // "col,idx" -> element
    pool: [],
    tileW: 320,
    gap: 10,
    heights: [], // one height per pattern step (see below)
    periodH: 0, // one pattern cycle at scale 1 (heights + gaps)
  };

  // Last offset/zoom per section, so ছবি ↔ ভিডিও switches and
  // editor returns land exactly where the user left each gallery.
  const galleryMosaicSnapshots = { frame: null, wish: null };

  // A genuine tap must never be swallowed by drag detection
  // (owner, 2026-12-15): displacement from the touch-down point,
  // not accumulated jitter, and a generous threshold.
  const GALLERY_MOSAIC_TAP_PX = 14;

  // Mixed tile shapes (owner, 2026-12-15 afternoon: "কিছু কার্ড
  // landscape, কিছু কার্ড vertical"): one pattern cycle of
  // width/height aspects alternating vertical (<1, taller than
  // wide) and landscape (>1, wider than tall), sizes varying.
  // Each column runs the same cycle rotated by its column index,
  // so neighbours never share a shape and every column's cycle
  // height is identical — the mosaic wraps seamlessly and every
  // gap stays the same. The bar's direction toggle no longer
  // shapes the mosaic; a tile's own shape decides its artwork
  // orientation and the direction its editor opens in.
  // Tile aspects are exact A4 ratios (owner, 2026-12-15 night:
  // vertical design in a vertical frame, landscape in landscape,
  // original ratio in the thumbnail — no squish, no crop, no
  // side band; the old mixed aspects distorted A4 artwork).
  const GALLERY_MOSAIC_PATTERN = [0.7071, 1.4142, 0.7071, 1.4142, 0.7071, 1.4142];

  // Zoom limits (owner asked for zoom in/out; bounds keep the
  // mosaic usable — never smaller than half, never past 2.5×).
  const GALLERY_MOSAIC_MIN_SCALE = 0.5;
  const GALLERY_MOSAIC_MAX_SCALE = 2.5;

  // One full pattern cycle's height on screen at a zoom scale:
  // card heights scale, the gaps inside the cycle do not.
  function galleryMosaicPeriodH(scale) {
    const steps = GALLERY_MOSAIC_PATTERN.length;
    const heightsSum = galleryMosaic.periodH - galleryMosaic.gap * steps;
    return heightsSum * scale + galleryMosaic.gap * steps;
  }

  // Zoom by `factor` keeping the point under (cx, cy) fixed on
  // screen, clamped to the scale limits. Cards scale but the
  // gap stays the same size (owner, 2026-12-15 afternoon), so
  // the anchor is kept as a fraction of the column pitch /
  // pattern period instead of a plain content scale.
  function zoomGalleryMosaicAt(cx, cy, factor) {
    const next = Math.min(
      GALLERY_MOSAIC_MAX_SCALE,
      Math.max(GALLERY_MOSAIC_MIN_SCALE, galleryMosaic.scale * factor)
    );
    if (next === galleryMosaic.scale) return;
    const { tileW, gap, scale } = galleryMosaic;
    const colFrac = (cx - galleryMosaic.offsetX) / (tileW * scale + gap);
    const rowFrac =
      (cy - galleryMosaic.offsetY) / galleryMosaicPeriodH(scale);
    galleryMosaic.offsetX = cx - colFrac * (tileW * next + gap);
    galleryMosaic.offsetY = cy - rowFrac * galleryMosaicPeriodH(next);
    galleryMosaic.scale = next;
    if (galleryMosaic.root) {
      galleryMosaic.root.dataset.scale = String(Math.round(next * 1000) / 1000);
    }
    ensureGalleryMosaicLoop();
  }

  // Pointer position in stage-local coordinates: the mosaic now
  // lives inside its section (below the header), not full
  // screen, so offsets/zoom centres are relative to the stage.
  function galleryMosaicLocalPoint(stage, e) {
    const rect = stage.getBoundingClientRect
      ? stage.getBoundingClientRect()
      : { left: 0, top: 0 };
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function buildGalleryMosaicDom() {
    if (galleryMosaic.root) return;
    const root = document.createElement("div");
    root.id = "galleryMosaic";
    root.className = "gallery-mosaic hidden";
    root.setAttribute("role", "region");
    root.setAttribute("aria-label", "গ্যালারি");

    const stage = document.createElement("div");
    stage.className = "gallery-mosaic-stage";
    root.appendChild(stage);
    // No ✕ (owner, 2026-12-15 afternoon): the gallery is the
    // page itself, not an overlay to close.

    // Drag in ANY direction (both axes, mouse + touch), content
    // follows the pointer. A second finger starts a PINCH zoom
    // (owner, 2026-12-15 afternoon) instead of stealing the drag:
    // the mosaic scales around the fingers' midpoint and follows
    // it, and a pinch can never end as a tap.
    // preventDefault + the dragstart guard below are load-bearing:
    // the tile artwork's active slide image is natively draggable,
    // and a native HTML5 drag fires pointercancel and kills the
    // pointer drag before it moves (live bug, 2026-12-15
    // afternoon — drag did nothing, click still worked).
    stage.addEventListener("dragstart", (e) => e.preventDefault());
    stage.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const downPoint = galleryMosaicLocalPoint(stage, e);
      galleryMosaic.pointers.set(e.pointerId, downPoint);
      if (stage.setPointerCapture) {
        try { stage.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      }
      if (galleryMosaic.pointers.size === 2) {
        // Pinch begins: cancel any tap/drag in progress.
        const [a, b] = [...galleryMosaic.pointers.values()];
        galleryMosaic.pinching = true;
        galleryMosaic.pinchDist = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
        galleryMosaic.pinchMidX = (a.x + b.x) / 2;
        galleryMosaic.pinchMidY = (a.y + b.y) / 2;
        galleryMosaic.dragMoved = Number.POSITIVE_INFINITY;
        galleryMosaic.downTile = null;
        galleryMosaic.velX = 0;
        galleryMosaic.velY = 0;
        stage.classList.add("is-dragging");
        ensureGalleryMosaicLoop();
        return;
      }
      if (galleryMosaic.pointers.size > 2 || galleryMosaic.dragging) return;
      galleryMosaic.dragging = true;
      galleryMosaic.dragMoved = 0;
      galleryMosaic.pointerId = e.pointerId;
      galleryMosaic.downTile =
        e.target && e.target.closest
          ? e.target.closest(".gallery-mosaic-tile")
          : null;
      galleryMosaic.downX = downPoint.x;
      galleryMosaic.downY = downPoint.y;
      galleryMosaic.lastX = downPoint.x;
      galleryMosaic.lastY = downPoint.y;
      galleryMosaic.lastT = performance.now();
      galleryMosaic.lastMoveT = galleryMosaic.lastT;
      galleryMosaic.velX = 0;
      galleryMosaic.velY = 0;
      stage.classList.add("is-dragging");
      ensureGalleryMosaicLoop();
    });
    stage.addEventListener("pointermove", (e) => {
      if (!galleryMosaic.pointers.has(e.pointerId)) return;
      const movePoint = galleryMosaicLocalPoint(stage, e);
      galleryMosaic.pointers.set(e.pointerId, movePoint);
      if (galleryMosaic.pinching && galleryMosaic.pointers.size >= 2) {
        const [a, b] = [...galleryMosaic.pointers.values()];
        const dist = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        // Follow the midpoint, then scale around it so the
        // content under the fingers stays under the fingers.
        galleryMosaic.offsetX += midX - galleryMosaic.pinchMidX;
        galleryMosaic.offsetY += midY - galleryMosaic.pinchMidY;
        zoomGalleryMosaicAt(midX, midY, dist / galleryMosaic.pinchDist);
        galleryMosaic.pinchDist = dist;
        galleryMosaic.pinchMidX = midX;
        galleryMosaic.pinchMidY = midY;
        ensureGalleryMosaicLoop();
        return;
      }
      if (!galleryMosaic.dragging || e.pointerId !== galleryMosaic.pointerId) return;
      const now = performance.now();
      const dx = movePoint.x - galleryMosaic.lastX;
      const dy = movePoint.y - galleryMosaic.lastY;
      const dt = Math.max(1, now - galleryMosaic.lastT);
      galleryMosaic.offsetX += dx;
      galleryMosaic.offsetY += dy;
      // Displacement from touch-down, not accumulated path: finger
      // jitter during a tap must not read as a drag.
      galleryMosaic.dragMoved = Math.max(
        galleryMosaic.dragMoved,
        Math.hypot(movePoint.x - galleryMosaic.downX, movePoint.y - galleryMosaic.downY)
      );
      // Velocity in px/ms, lightly smoothed for the short glide.
      galleryMosaic.velX = galleryMosaic.velX * 0.7 + (dx / dt) * 0.3;
      galleryMosaic.velY = galleryMosaic.velY * 0.7 + (dy / dt) * 0.3;
      galleryMosaic.lastX = movePoint.x;
      galleryMosaic.lastY = movePoint.y;
      galleryMosaic.lastT = now;
      galleryMosaic.lastMoveT = now;
      // The frame loop runs while dragging; restart it here too in
      // case it ever stopped, so the offset always reaches screen.
      ensureGalleryMosaicLoop();
    });
    const endDrag = (e) => {
      const wasPinching = galleryMosaic.pinching;
      galleryMosaic.pointers.delete(e.pointerId);
      if (wasPinching) {
        if (galleryMosaic.pointers.size >= 2) {
          const [a, b] = [...galleryMosaic.pointers.values()];
          galleryMosaic.pinchDist = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
          galleryMosaic.pinchMidX = (a.x + b.x) / 2;
          galleryMosaic.pinchMidY = (a.y + b.y) / 2;
          return;
        }
        galleryMosaic.pinching = false;
        galleryMosaic.velX = 0;
        galleryMosaic.velY = 0;
        if (galleryMosaic.pointers.size === 1) {
          // One finger remains: it pans from where it is, but the
          // gesture already pinched, so it can never become a tap.
          const [id, p] = [...galleryMosaic.pointers.entries()][0];
          galleryMosaic.dragging = true;
          galleryMosaic.pointerId = id;
          galleryMosaic.downX = p.x;
          galleryMosaic.downY = p.y;
          galleryMosaic.lastX = p.x;
          galleryMosaic.lastY = p.y;
          galleryMosaic.lastT = performance.now();
          galleryMosaic.lastMoveT = galleryMosaic.lastT;
          galleryMosaic.dragMoved = Number.POSITIVE_INFINITY;
          ensureGalleryMosaicLoop();
        } else {
          galleryMosaic.dragging = false;
          galleryMosaic.pointerId = null;
          stage.classList.remove("is-dragging");
        }
        return;
      }
      if (!galleryMosaic.dragging || e.pointerId !== galleryMosaic.pointerId) return;
      galleryMosaic.dragging = false;
      galleryMosaic.pointerId = null;
      stage.classList.remove("is-dragging");
      // Release glide is short and small (template feel): only if
      // the pointer was still moving right before release, capped,
      // and never with reduced motion.
      if (
        e.type !== "pointerup" ||
        galleryMosaicReducedMotion() ||
        performance.now() - galleryMosaic.lastMoveT > 80
      ) {
        galleryMosaic.velX = 0;
        galleryMosaic.velY = 0;
      } else {
        const speed = Math.hypot(galleryMosaic.velX, galleryMosaic.velY);
        if (speed > 1.1) {
          galleryMosaic.velX *= 1.1 / speed;
          galleryMosaic.velY *= 1.1 / speed;
        }
      }
      ensureGalleryMosaicLoop();
      // Tap (not drag): pointer capture retargets the click to the
      // stage, so resolve the tapped tile here. The tile's own click
      // handler still covers keyboard activation; it no-ops once
      // the mosaic is closed, so a tap never opens twice. The
      // editor opens in the tapped tile's own direction (mixed
      // landscape/vertical tiles).
      if (e.type === "pointerup" && galleryMosaic.dragMoved <= GALLERY_MOSAIC_TAP_PX && galleryMosaic.open) {
        let tile = null;
        if (document.elementFromPoint) {
          try {
            const hit = document.elementFromPoint(e.clientX, e.clientY);
            tile = hit && hit.closest ? hit.closest(".gallery-mosaic-tile") : null;
          } catch (err) { /* fall back to the press-point tile */ }
        }
        if (!tile) tile = galleryMosaic.downTile;
        galleryMosaic.downTile = null;
        if (tile) {
          const tpl = getTemplateById(tile.dataset.templateId);
          if (tpl) {
            const orientation = tile.dataset.orientation || galleryMosaic.orientation;
            openTemplateFromMosaic(tpl, orientation);
          }
        }
      } else {
        galleryMosaic.downTile = null;
      }
    };
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);

    // Wheel pans both axes (trackpads included); Ctrl+wheel —
    // which is also what a trackpad pinch sends — zooms around
    // the cursor instead (owner, 2026-12-15 afternoon).
    stage.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        if (e.ctrlKey) {
          const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
          const at = galleryMosaicLocalPoint(stage, e);
          zoomGalleryMosaicAt(at.x, at.y, Math.exp(-dy * 0.0015));
        } else {
          galleryMosaic.offsetX -= e.deltaX;
          galleryMosaic.offsetY -= e.deltaY;
        }
        galleryMosaic.velX = 0;
        galleryMosaic.velY = 0;
        ensureGalleryMosaicLoop();
      },
      { passive: false }
    );

    window.addEventListener("resize", () => {
      if (galleryMosaic.open) {
        layoutGalleryMosaic();
        ensureGalleryMosaicLoop();
      }
    });

    galleryMosaic.root = root;
    galleryMosaic.stage = stage;
  }

  function layoutGalleryMosaic() {
    const vw =
      (galleryMosaic.stage && galleryMosaic.stage.clientWidth) ||
      window.innerWidth ||
      1024;
    // Template proportions (measured at 1920 wide): tile width
    // ~16.7% of the screen — 5 full columns plus a partial column
    // bleeding off the edge — with ~10px black gaps. Mobile keeps
    // the same feel with fewer columns (~2 full + partial).
    const fraction = vw < 560 ? 0.385 : vw < 1024 ? 0.25 : 0.167;
    galleryMosaic.tileW = Math.round(vw * fraction);
    galleryMosaic.gap = Math.max(8, Math.min(10, Math.round(vw * 0.0052)));
    // Mixed landscape/vertical pattern (see GALLERY_MOSAIC_PATTERN):
    // one height per pattern step; a full cycle is the same
    // height in every column, so wrapping stays seamless.
    galleryMosaic.heights = GALLERY_MOSAIC_PATTERN.map((a) =>
      Math.round(galleryMosaic.tileW / a)
    );
    galleryMosaic.periodH =
      galleryMosaic.heights.reduce((sum, h) => sum + h, 0) +
      galleryMosaic.gap * GALLERY_MOSAIC_PATTERN.length;
    if (galleryMosaic.root) {
      galleryMosaic.root.dataset.gap = String(galleryMosaic.gap);
      galleryMosaic.root.dataset.tileW = String(galleryMosaic.tileW);
    }
    // Cell geometry changed: pooled tiles must be refilled/re-placed.
    galleryMosaic.tiles.forEach((el) => {
      el.remove();
      el.dataset.templateId = "";
      galleryMosaic.pool.push(el);
    });
    galleryMosaic.tiles.clear();
  }

  // Pattern step of the tile at (col, idx): the mixed
  // landscape/vertical cycle, rotated per column so neighbouring
  // columns never line up shape-for-shape.
  function galleryMosaicPatternStep(col, idx) {
    const n = GALLERY_MOSAIC_PATTERN.length;
    return (((col + idx) % n) + n) % n;
  }

  function galleryMosaicTileH(col, idx) {
    return galleryMosaic.heights[galleryMosaicPatternStep(col, idx)];
  }

  // A tile's own direction, from its shape: wider than tall is
  // landscape, taller than wide is vertical.
  function galleryMosaicTileOrientation(col, idx) {
    return GALLERY_MOSAIC_PATTERN[galleryMosaicPatternStep(col, idx)] > 1
      ? "landscape"
      : "vertical";
  }

  // Top of tile idx in a column, in screen px at the current
  // zoom (before offset/stagger): card heights scale with zoom,
  // the gap between them never does (owner, 2026-12-15
  // afternoon). One pattern cycle is identical in height in
  // every column, so the mosaic wraps seamlessly in both
  // directions with every gap equal at every zoom level.
  function galleryMosaicTileTop(col, idx) {
    const n = GALLERY_MOSAIC_PATTERN.length;
    const { gap, scale } = galleryMosaic;
    const cycle = Math.floor(idx / n);
    const within = ((idx % n) + n) % n;
    let top = cycle * galleryMosaicPeriodH(scale);
    for (let k = 0; k < within; k++) {
      top += galleryMosaicTileH(col, cycle * n + k) * scale + gap;
    }
    return top;
  }

  function galleryMosaicTemplateAt(col, idx) {
    const list = galleryMosaic.templates;
    if (!list.length) return null;
    // A design with a fixed direction only ever sits in a tile
    // of its own shape (owner, 2026-12-15 night: vertical design
    // in a vertical tile, landscape in landscape — clicking
    // keeps the same direction inside). Code-drawn designs,
    // which render in either direction, fill both.
    const orientation = galleryMosaicTileOrientation(col, idx);
    const pool = list.filter(
      (tpl) =>
        !tpl.artwork ||
        (tpl.artworkOrientation || "vertical") === orientation
    );
    const use = pool.length ? pool : list;
    const n = use.length;
    // Rotate through the WHOLE pool (owner fix, 2026-12-15
    // night): the old (col*5 + idx*3) formula aliased with the
    // alternating tile pattern — vertical tiles always have
    // col+idx even, so a 2-design vertical pool always picked
    // the first design and hero-vertical never appeared in the
    // বিবাহবার্ষিকী mosaic. Counting tiles of this orientation
    // down the column (idx steps by 2) plus a per-column offset
    // reaches every design in the pool, same direction only.
    const seq = Math.floor(idx / 2) * 11 + col * 5;
    return use[((seq % n) + n) % n];
  }

  function fillGalleryMosaicTile(el, template, orientation) {
    el.dataset.templateId = template.id;
    el.dataset.orientation = orientation;
    // Stamp the saved-design version this thumb was drawn from, so
    // a fresh "ঠিক আছে" save refills the tile instead of leaving
    // the old look sitting in the gallery (owner, 2026-12-15 22:53).
    const sv = adminSavedFor(template.id, state.drafts[template.id]);
    el.dataset.adminSavedAt = sv ? sv.savedAt || "saved" : "";
    el.setAttribute("aria-label", `${template.title} দেখুন বা এডিট করুন`);
    el.innerHTML = "";
    const thumb = document.createElement("div");
    thumb.className = "gallery-mosaic-thumb";
    thumb.appendChild(
      buildArtworkElement(template, thumbDataFor(template), {
        isThumb: true,
        // Artwork follows the tile's own shape (mixed
        // landscape/vertical), so nothing is distorted.
        orientationOverride: orientation,
        mediaModeOverride:
          galleryMosaic.mode === "wish" ? galleryMosaic.mediaType : null,
      })
    );
    // Slide images must never start a native HTML5 drag — it
    // cancels the mosaic's pointer drag (see pointerdown above).
    thumb.querySelectorAll("img").forEach((img) => { img.draggable = false; });
    el.appendChild(thumb);
  }

  function makeGalleryMosaicTile() {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "gallery-mosaic-tile";
    el.addEventListener("click", () => {
      // A drag that ends on a tile is not a tap; a pointer tap is
      // already handled on pointerup (capture retargets the click).
      if (!galleryMosaic.open || galleryMosaic.dragMoved > GALLERY_MOSAIC_TAP_PX) return;
      const tpl = getTemplateById(el.dataset.templateId);
      if (!tpl) return;
      const orientation = el.dataset.orientation || galleryMosaic.orientation;
      openTemplateFromMosaic(tpl, orientation);
    });
    return el;
  }

  // The mosaic only animates while dragging or gliding — there is
  // NO idle auto-drift (template behaviour, measured 2026-12-15),
  // so the frame loop stops completely when it is still.
  function ensureGalleryMosaicLoop() {
    if (!galleryMosaic.open || galleryMosaic.raf) return;
    galleryMosaic.lastFrameT = 0;
    galleryMosaic.raf = window.requestAnimationFrame
      ? window.requestAnimationFrame(renderGalleryMosaicFrame)
      : window.setTimeout(() => renderGalleryMosaicFrame(performance.now()), 16);
  }

  function renderGalleryMosaicFrame(now) {
    if (!galleryMosaic.open) return;
    galleryMosaic.raf = 0;
    const dt = Math.min(50, now - (galleryMosaic.lastFrameT || now));
    galleryMosaic.lastFrameT = now;

    if (!galleryMosaic.dragging && (galleryMosaic.velX || galleryMosaic.velY)) {
      // Short ease-out glide after release (~250ms, small
      // distance), then the mosaic is completely still.
      galleryMosaic.offsetX += galleryMosaic.velX * dt;
      galleryMosaic.offsetY += galleryMosaic.velY * dt;
      const friction = Math.pow(0.78, dt / 16.7);
      galleryMosaic.velX *= friction;
      galleryMosaic.velY *= friction;
      if (Math.hypot(galleryMosaic.velX, galleryMosaic.velY) < 0.015) {
        galleryMosaic.velX = 0;
        galleryMosaic.velY = 0;
      }
    }

    const vw =
      (galleryMosaic.stage && galleryMosaic.stage.clientWidth) ||
      window.innerWidth ||
      1024;
    const vh =
      (galleryMosaic.stage && galleryMosaic.stage.clientHeight) ||
      window.innerHeight ||
      768;
    const { tileW, gap, offsetX, offsetY, scale } = galleryMosaic;
    // Screen-space geometry: cards scale with zoom, the gap
    // between them stays the same size at every zoom level
    // (owner, 2026-12-15 afternoon — zoom must not grow the
    // black ফাঁকা; identical in the ছবি and ভিডিও galleries).
    const cellW = tileW * scale + gap;
    const periodH = galleryMosaicPeriodH(scale);
    // Slight per-column stagger so columns never start aligned.
    const staggerFrac = [0, 0.37, 0.18, 0.55];
    const steps = GALLERY_MOSAIC_PATTERN.length;

    const colMin = Math.floor(-offsetX / cellW) - 1;
    const colMax = Math.ceil((vw - offsetX) / cellW) + 1;

    const wanted = new Map(); // "col,idx" -> placement
    for (let col = colMin; col <= colMax; col++) {
      const stagger =
        staggerFrac[((col % 4) + 4) % 4] * (periodH / 2);
      const colOffsetY = offsetY + stagger;
      let idx = Math.floor((-colOffsetY / periodH) * steps) - steps;
      let top = galleryMosaicTileTop(col, idx);
      while (top + galleryMosaicTileH(col, idx) * scale + colOffsetY < -gap) {
        idx++;
        top = galleryMosaicTileTop(col, idx);
      }
      while (top + colOffsetY < vh + gap) {
        const h = galleryMosaicTileH(col, idx);
        wanted.set(col + "," + idx, {
          col,
          idx,
          h,
          orientation: galleryMosaicTileOrientation(col, idx),
          x: col * cellW + offsetX,
          y: top + colOffsetY,
        });
        top += h * scale + gap;
        idx++;
      }
    }
    // Recycle tiles that left the viewport.
    galleryMosaic.tiles.forEach((el, key) => {
      if (!wanted.has(key)) {
        el.remove();
        galleryMosaic.pool.push(el);
        galleryMosaic.tiles.delete(key);
      }
    });

    wanted.forEach((pos, key) => {
      let el = galleryMosaic.tiles.get(key);
      if (!el) {
        el = galleryMosaic.pool.pop() || makeGalleryMosaicTile();
        galleryMosaic.stage.appendChild(el);
        galleryMosaic.tiles.set(key, el);
      }
      const tpl = galleryMosaicTemplateAt(pos.col, pos.idx);
      const sv = tpl ? adminSavedFor(tpl.id, state.drafts[tpl.id]) : null;
      if (
        tpl &&
        (el.dataset.templateId !== tpl.id ||
          el.dataset.orientation !== pos.orientation ||
          (el.dataset.adminSavedAt || "") !== (sv ? sv.savedAt || "saved" : ""))
      ) {
        fillGalleryMosaicTile(el, tpl, pos.orientation);
      }
      el.style.width = tileW * scale + "px";
      el.style.height = pos.h * scale + "px";
      el.style.transform =
        `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`;
    });

    if (
      galleryMosaic.dragging ||
      galleryMosaic.pinching ||
      galleryMosaic.velX ||
      galleryMosaic.velY
    ) {
      galleryMosaic.raf = window.requestAnimationFrame
        ? window.requestAnimationFrame(renderGalleryMosaicFrame)
        : window.setTimeout(() => renderGalleryMosaicFrame(performance.now()), 16);
    }
  }

  // Where back from the editor must land: this same mosaic, same
  // mode, same offset/zoom (owner back rule, 2026-12-15).
  function galleryMosaicReturnSnapshot() {
    return {
      type: "mosaic",
      mode: galleryMosaic.mode,
      offsetX: galleryMosaic.offsetX,
      offsetY: galleryMosaic.offsetY,
      scale: galleryMosaic.scale,
    };
  }

  function saveGalleryMosaicSnapshot() {
    if (!galleryMosaic.open) return;
    galleryMosaicSnapshots[galleryMosaic.mode] = {
      mode: galleryMosaic.mode,
      offsetX: galleryMosaic.offsetX,
      offsetY: galleryMosaic.offsetY,
      scale: galleryMosaic.scale,
    };
  }

  function openTemplateFromMosaic(template, orientation) {
    const origin = galleryMosaicReturnSnapshot();
    closeGalleryMosaic();
    openTemplateFromGallery(template, orientation, origin);
  }

  function galleryMosaicMount(mode) {
    return mode === "frame" ? frameMosaicMount : wishMosaicMount;
  }

  // One mosaic for both sections (owner, 2026-12-15 afternoon),
  // now each section's main view (gallery-first, same
  // afternoon): mode "frame" = ছবি templates mounted in the ছবি
  // section, mode "wish" = শুভেচ্ছা templates in the ভিডিও
  // section; look and behaviour identical. `restore` reopens it
  // exactly as it was (back from the editor / section switch);
  // a fresh open starts unzoomed. No history push here — the
  // section page entry (#gallery-frame / #gallery-wish) is the
  // history entry. An empty set (an occasion with no design
  // yet, e.g. বিবাহবার্ষিকী) shows its শীঘ্রই আসছে line in the
  // mosaic area instead.
  function openGalleryMosaic(mode = "wish", restore = null) {
    const mount = galleryMosaicMount(mode);
    if (!mount) return;
    if (galleryMosaic.open && galleryMosaic.mode !== mode) {
      saveGalleryMosaicSnapshot();
    }
    const matches =
      mode === "frame" ? frameGalleryMatches() : wishGalleryMatches();
    buildGalleryMosaicDom();
    if (galleryMosaic.root.parentElement !== mount) {
      mount.appendChild(galleryMosaic.root);
    }
    let emptyEl = mount.querySelector(".gallery-mosaic-empty");
    if (!emptyEl) {
      emptyEl = document.createElement("p");
      emptyEl.className = "gallery-mosaic-empty hidden";
      mount.appendChild(emptyEl);
    }
    galleryMosaic.mode = mode;
    galleryMosaic.templates = matches;
    galleryMosaic.orientation =
      mode === "frame" ? state.activeFrameOrientation : state.activeWishOrientation;
    galleryMosaic.mediaType = "video";
    galleryMosaic.root.dataset.totalTemplates = String(matches.length);
    galleryMosaic.root.dataset.templateIds = matches.map((t) => t.id).join(",");
    galleryMosaic.root.dataset.mode = mode;
    if (!matches.length) {
      galleryMosaic.open = false;
      galleryMosaic.root.classList.add("hidden");
      const occasions = mode === "frame" ? FRAME_OCCASIONS : WISH_OCCASIONS;
      const activeOccasion =
        mode === "frame" ? state.activeFrameOccasion : state.activeWishOccasion;
      const occasionDef = occasions.find((o) => o.id === activeOccasion);
      emptyEl.textContent = occasionDef
        ? occasionDef.emptyText
        : "এই ক্যাটাগরিতে এখনো কোনো ডিজাইন নেই।";
      emptyEl.classList.remove("hidden");
      return;
    }
    emptyEl.classList.add("hidden");
    // Mode/direction may have changed since the last session:
    // pooled tiles must refill, not show a stale badge/artwork.
    galleryMosaic.pool.forEach((el) => {
      el.dataset.templateId = "";
      el.dataset.orientation = "";
    });
    galleryMosaic.tiles.forEach((el) => {
      el.dataset.templateId = "";
      el.dataset.orientation = "";
    });
    galleryMosaic.velX = 0;
    galleryMosaic.velY = 0;
    galleryMosaic.dragMoved = 0;
    galleryMosaic.scale = restore ? restore.scale || 1 : 1;
    galleryMosaic.pointers.clear();
    galleryMosaic.pinching = false;
    galleryMosaic.dragging = false;
    galleryMosaic.open = true;
    galleryMosaic.root.dataset.scale = String(
      Math.round(galleryMosaic.scale * 1000) / 1000
    );
    galleryMosaic.root.classList.remove("hidden");
    layoutGalleryMosaic();
    if (restore) {
      galleryMosaic.offsetX = restore.offsetX || 0;
      galleryMosaic.offsetY = restore.offsetY || 0;
    } else {
      // Start with a partial column bleeding off the left edge and
      // the columns already staggered, like the template.
      galleryMosaic.offsetX = -Math.round(galleryMosaic.tileW * 0.4);
      galleryMosaic.offsetY = -Math.round(galleryMosaic.periodH * 0.18);
    }
    galleryMosaic.lastFrameT = 0;
    renderGalleryMosaicFrame(performance.now());
  }

  // Filter/select/orientation changes refresh the on-screen
  // gallery in place, keeping its offset/zoom.
  function refreshGalleryMosaic(mode) {
    const restore =
      galleryMosaic.open && galleryMosaic.mode === mode
        ? galleryMosaicReturnSnapshot()
        : galleryMosaicSnapshots[mode];
    openGalleryMosaic(mode, restore);
  }

  // Hiding the mosaic (editor opening over it) keeps its
  // offset/zoom cached for the return.
  function closeGalleryMosaic() {
    if (!galleryMosaic.open) return;
    saveGalleryMosaicSnapshot();
    galleryMosaic.open = false;
    galleryMosaic.dragging = false;
    galleryMosaic.pinching = false;
    galleryMosaic.pointers.clear();
    if (galleryMosaic.raf && window.cancelAnimationFrame) {
      window.cancelAnimationFrame(galleryMosaic.raf);
    }
    galleryMosaic.raf = 0;
    if (galleryMosaic.root) galleryMosaic.root.classList.add("hidden");
  }

  function createOrientationSvg(kind, variant = "md") {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "orientation-svg-icon");
    const isLarge = variant === "lg";
    if (kind === "landscape") {
      svg.setAttribute("width", isLarge ? "30" : "24");
      svg.setAttribute("height", isLarge ? "22" : "18");
      svg.setAttribute("viewBox", "0 0 42 30");
      svg.innerHTML = `
        <rect x="2" y="3" width="38" height="24" rx="4" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="2.6"/>
        <rect x="6" y="7" width="15" height="16" rx="2" fill="currentColor" fill-opacity="0.3"/>
        <line x1="24" y1="11" x2="35" y2="11" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="24" y1="16" x2="33" y2="16" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
      `;
    } else {
      svg.setAttribute("width", isLarge ? "20" : "16");
      svg.setAttribute("height", isLarge ? "25" : "20");
      svg.setAttribute("viewBox", "0 0 28 34");
      svg.innerHTML = `
        <rect x="2.5" y="2" width="23" height="30" rx="4" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="2.4"/>
        <rect x="6" y="6" width="16" height="13" rx="2" fill="currentColor" fill-opacity="0.3"/>
        <line x1="7.5" y1="23.5" x2="20.5" y2="23.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="9.5" y1="27.5" x2="18.5" y2="27.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
      `;
    }
    return svg;
  }

  // Bare portrait/landscape direction icons. No gallery icon
  // anymore (owner, 2026-12-15 afternoon): ছবি/ভিডিও themselves
  // open their galleries.
  function renderBareOrientationPicker(container, activeOrientation, onSelect, variant = "md") {
    if (!container) return;
    container.innerHTML = "";

    const options = [
      { id: "vertical", aria: "ভার্টিক্যাল দিক (Vertical)" },
      { id: "landscape", aria: "ল্যান্ডস্কেপ দিক (Landscape)" },
    ];

    options.forEach((opt) => {
      const isActive = opt.id === activeOrientation;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "bare-orientation-btn" + (isActive ? " active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(isActive));
      btn.setAttribute("aria-label", opt.aria);
      btn.title = opt.aria;

      btn.appendChild(createOrientationSvg(opt.id, variant));
      btn.addEventListener("click", () => onSelect(opt.id));
      container.appendChild(btn);
    });
  }

  // ভিডিও bottom bar (owner, 2026-12-15 ~16:13): one
  // category-select button + up-down banner holding his
  // occasions — জন্মদিন, বিয়ে, চিঠি, দাওয়াত.
  function renderWishOccasionTabs() {
    renderCategorySelect(
      wishMediaTabs,
      WISH_OCCASIONS,
      state.activeWishOccasion,
      (id) => {
        state.activeWishOccasion = id;
        saveStateToStorage();
        renderWishGalleryByOccasion();
        syncViewModeUI();
      }
    );
  }

  // The ভিডিও designs currently on show: the শুভেচ্ছা designs
  // of the banner occasion (no সব in ভিডিও — every design
  // sits under one of জন্মদিন/বিয়ে/চিঠি/দাওয়াত). The mosaic
  // shows exactly this set; tiles render as slideshow + badge.
  function wishGalleryMatches() {
    return TEMPLATES.filter(
      (tpl) =>
        tpl.category === "wish" &&
        wishOccasionOf(tpl) === state.activeWishOccasion
    );
  }

  function renderWishGalleryByOccasion() {
    renderWishOccasionTabs();
    renderBareOrientationPicker(wishOrientationPicker, state.activeWishOrientation, (nextOrient) => {
      if (state.activeWishOrientation === nextOrient) return;
      state.activeWishOrientation = nextOrient;
      saveStateToStorage();
      renderWishGalleryByOccasion();
      syncViewModeUI();
    }, "lg");
    if (state.activePage === "wishes-invites" && !state.activeTemplateId) {
      refreshGalleryMosaic("wish");
    }
    syncSelectionUI();
  }

  function renderLandingHomepage() {
    const sampleFrameTpl = getTemplateById("baby-collage-4");
    const sampleWishTpl = getTemplateById("birthday-classic");

    if (landingFrameVisual && sampleFrameTpl) {
      landingFrameVisual.innerHTML = "";
      landingFrameVisual.appendChild(
        buildArtworkElement(sampleFrameTpl, sampleFrameTpl.defaults, { isThumb: true })
      );
    }

    if (landingWishVisual && sampleWishTpl) {
      landingWishVisual.innerHTML = "";
      landingWishVisual.appendChild(
        buildArtworkElement(sampleWishTpl, sampleWishTpl.defaults, { isThumb: true })
      );
    }

    if (popularTemplatesGrid) {
      popularTemplatesGrid.innerHTML = "";
      ["baby-collage-4", "birthday-classic", "wedding-classic"].forEach((id) => {
        const tpl = getTemplateById(id);
        if (tpl) popularTemplatesGrid.appendChild(createTemplateCard(tpl));
      });
    }
  }

  function renderGallery() {
    renderLandingHomepage();
    renderFrameGallery();
    renderWishGalleryByOccasion();
    syncSelectionUI();
  }

  // Navigation: ছবি opens the ছবি gallery, ভিডিও the ভিডিও
  // gallery (mosaic is the section view). Logo/name ("home")
  // returns to the original landing homepage (owner,
  // 2026-12-19: he never asked for the homepage to change).
  // The affiliate route stays closed as before.
  function navigateToPage(pageName, options = {}) {
    if (pageName === "home") {
      if (galleryMosaic.open) saveGalleryMosaicSnapshot();
      state.activePage = "home";
      saveStateToStorage();
      closeCategorySelectBanners();
      navLinks.forEach((link) => link.classList.remove("active"));
      if (landingHomeView) landingHomeView.classList.remove("hidden");
      if (photoFramesSection) photoFramesSection.classList.add("hidden");
      if (wishesInvitesSection) wishesInvitesSection.classList.add("hidden");
      if (affiliateSection) affiliateSection.classList.add("hidden");
      if (affiliateThankYou) affiliateThankYou.classList.add("hidden");
      if (state.activeTemplateId) hideEditorUI();
      closeGalleryMosaic();
      renderLandingHomepage();
      if (!options.keepScroll) window.scrollTo({ top: 0, behavior: "smooth" });
      if (options.replace) {
        const hash = options.keepHash && window.location.hash ? window.location.hash : "#home";
        replaceHistoryState({ sg: "page", page: "home" }, hash);
      } else if (!options.fromHistory) {
        const hs = currentHistoryState();
        if (!hs || hs.sg !== "page" || hs.page !== "home") {
          pushHistoryState({ sg: "page", page: "home" }, "#home");
        }
      }
      syncSelectionUI();
      return;
    }
    const valid = pageName === "wishes-invites" ? "wishes-invites" : "photo-frames";
    const mode = pageMode(valid);
    // Leaving the other gallery: cache its offset/zoom first.
    if (galleryMosaic.open && galleryMosaic.mode !== mode) {
      saveGalleryMosaicSnapshot();
    }
    state.activePage = valid;
    saveStateToStorage();
    closeCategorySelectBanners();

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.dataset.nav === valid);
    });

    if (landingHomeView) landingHomeView.classList.add("hidden");
    if (photoFramesSection) photoFramesSection.classList.toggle("hidden", valid !== "photo-frames");
    if (wishesInvitesSection) wishesInvitesSection.classList.toggle("hidden", valid !== "wishes-invites");
    if (affiliateSection) affiliateSection.classList.add("hidden");
    if (affiliateThankYou) affiliateThankYou.classList.add("hidden");

    if (state.activeTemplateId) hideEditorUI();

    // Render the section (bar button/icons), then mount its
    // gallery — restored exactly where it was left when a
    // snapshot exists (editor return / section switch).
    if (valid === "photo-frames") renderFrameGallery();
    else renderWishGalleryByOccasion();
    openGalleryMosaic(
      mode,
      options.restore || galleryMosaicSnapshots[mode] || null
    );

    if (!options.keepScroll) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    // History (owner back rule, 2026-12-15 afternoon): every
    // gallery page is an entry, so phone back walks ছবি ↔ ভিডিও
    // exactly where the user came from. Init replaces the base
    // entry instead.
    if (options.replace) {
      // Init keeps a landed hash (#show=…, #editor/…) intact for
      // the deep-link handling that runs right after.
      const hash =
        options.keepHash && window.location.hash
          ? window.location.hash
          : pageHash(valid);
      replaceHistoryState({ sg: "page", page: valid }, hash);
    } else if (!options.fromHistory) {
      const hs = currentHistoryState();
      if (!hs || hs.sg !== "page" || hs.page !== valid) {
        pushHistoryState({ sg: "page", page: valid }, pageHash(valid));
      }
    }

    syncSelectionUI();
  }

  // Browser/phone back (and forward): render whatever the entry
  // says, returning exactly where the user came from.
  function handlePopState(e) {
    const hs = e.state || null;
    // Every entry this app creates carries an sg state; a
    // stateless popstate is an anchor hashchange, not a back.
    if (!hs || !hs.sg) return;
    if (hs.sg === "editor") {
      // Forward back into the editor entry.
      if (state.activeTemplateId === hs.templateId) return;
      if (getTemplateById(hs.templateId)) {
        if (!editorReturn) {
          const tpl = getTemplateById(hs.templateId);
          editorReturn = {
            type: "mosaic",
            mode: tpl.category === "wish" ? "wish" : "frame",
            offsetX: 0,
            offsetY: 0,
            scale: 1,
          };
        }
        openSingleEditor(hs.templateId, true);
      }
      return;
    }
    if (hs.sg === "mosaic") {
      // Legacy entry from the overlay-mosaic build: land on that
      // section's gallery.
      const restore =
        editorReturn &&
        editorReturn.type === "mosaic" &&
        editorReturn.mode === hs.mode
          ? editorReturn
          : galleryMosaicSnapshots[hs.mode];
      navigateToPage(modePage(hs.mode), { fromHistory: true, restore });
      return;
    }
    if (hs.sg === "page") {
      const restore =
        editorReturn &&
        editorReturn.type === "mosaic" &&
        editorReturn.mode === pageMode(hs.page)
          ? editorReturn
          : null;
      navigateToPage(hs.page, { fromHistory: true, restore });
    }
  }

  // A pasted/typed hash while the page is open: #editor/<id>
  // opens that template (back returns to its gallery), gallery
  // hashes (new and old) land on the matching gallery.
  function handleHashChange() {
    const hash = window.location.hash || "";
    if (hash.startsWith("#editor/")) {
      const id = hash.replace("#editor/", "").trim();
      const tpl = getTemplateById(id);
      if (!tpl) return;
      // Same template already open: nothing to do. But after
      // closing it, its #editor/<id> link must open it again.
      if (state.activeTemplateId === id && !editorView.classList.contains("hidden")) return;
      editorReturn = captureGalleryReturn();
      replaceHistoryState({ sg: "editor", templateId: id }, hash);
      openSingleEditor(id, true, editorReturn);
      return;
    }
    const page =
      hash === "#gallery-wish" || hash === "#wishes-invites"
        ? "wishes-invites"
        : hash === "#home"
          ? "home"
          : hash === "#gallery-frame" || hash === "#photo-frames"
            ? "photo-frames"
          : null;
    if (!page) return;
    // Traversal (back/forward) fires hashchange too, but popstate
    // already rendered that page — just attach our state to the
    // entry instead of navigating twice.
    if (page === state.activePage && !state.activeTemplateId) {
      replaceHistoryState({ sg: "page", page }, pageHash(page));
      return;
    }
    navigateToPage(page, { fromHistory: true });
    replaceHistoryState({ sg: "page", page }, pageHash(page));
  }

  // =========================================================================
  // 8. Editor & Batch Switcher
  // =========================================================================
  function openSingleEditor(templateId, skipHashUpdate = false, origin = null) {
    if (!skipHashUpdate) editorReturn = origin || captureGalleryReturn();
    state.editorQueueIds = [templateId];
    loadTemplateIntoEditor(templateId, skipHashUpdate);
  }

  function openBatchEditor(ids, focusId = null, origin = null) {
    if (!ids || ids.length === 0) return;
    editorReturn = origin || captureGalleryReturn();
    state.editorQueueIds = [...ids];
    const targetId = focusId && ids.includes(focusId) ? focusId : ids[0];
    loadTemplateIntoEditor(targetId, false);
  }

  // With every editor step box removed (owner, 2026-12-03), this only
  // keeps the wish locked-headline line and the frame drag hint in
  // step; size lives in the bottom size bar, fonts/themes are the
  // template's own defaults.
  function renderEditorSectionVisibility(tpl, draft) {
    const isFrame = tpl.category === "frame";
    lockedHeadlineBox.classList.toggle("hidden", isFrame);
    if (!isFrame) {
      if (lockedHeadlineMeta) {
        lockedHeadlineMeta.textContent = "🔒 নির্ধারিত শিরোনাম (অপরিবর্তনীয়)";
      }
      lockedHeadlineValue.textContent = tpl.lockedHeadline;
    }
    inviteExtrasCard.classList.add("hidden"); // review fix: guest wishes / WhatsApp share stay hidden until a real server exists
    // The editor টিপস line was removed (owner, 2026-12-03) — the
    // ছবি দেখুন / এখানে এডিট করুন buttons now sit in its place.
  }

  function loadTemplateIntoEditor(templateId, skipHashUpdate = false) {
    const tpl = getTemplateById(templateId);
    const draft = getOrCreateDraft(templateId);
    if (!tpl || !draft) return;

    // Every entry shows the "ঠিক আছে"-saved design exactly as
    // saved (owner, 2026-12-15 22:53) — back from the gallery or
    // after a reload alike. Admin entry restores the whole saved
    // snapshot (unsaved edits since the save are replaced);
    // public entry keeps the visitor's own text but takes the
    // saved text styling, which is the design's look.
    if (isAdminMode()) {
      applyAdminSavedSnapshot(tpl.id, draft);
    } else {
      const sv = adminSavedFor(tpl.id, draft);
      if (sv && sv.textStyles) draft.textStyles = cloneJson(sv.textStyles);
      if (sv && sv.slotStyles) draft.slotStyles = cloneJson(sv.slotStyles);
    }

    state.activeTemplateId = tpl.id;
    // Artwork templates are portrait-only (review fix) — never let a
    // leftover landscape gallery state swap the design in the editor.
    if (tpl.artwork) {
      draft.orientation = tpl.artworkOrientation || "vertical";
    }
    editorCategoryBadge.textContent = tpl.categoryLabel;
    editorTemplateTitle.textContent = tpl.title;

    // No editor form to fill anymore (owner, 2026-12-03): the draft is
    // edited directly on the design through the design popup.
    if (tpl.category === "wish") {
      whatsappShareStatus.classList.add("hidden");
      renderGuestWishes(tpl.id);
    }

    renderEditorSectionVisibility(tpl, draft);
    syncFontRoleControls();
    syncDesignUploadPanel();
    renderPhotoSlotControls();
    renderLivePreview();
    renderBatchControls();
    updateCheckoutBox();

    homeView.classList.add("hidden");
    editorView.classList.remove("hidden");
    syncSelectionUI();
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (!skipHashUpdate) {
      // First entry into the editor PUSHES a history entry (so
      // phone back returns where the user came from instead of
      // leaving the page — the old replaceState-only flow was the
      // bug); switching templates inside the editor replaces it.
      const hs = currentHistoryState();
      if (hs && hs.sg === "editor") {
        replaceHistoryState({ sg: "editor", templateId: tpl.id }, `#editor/${tpl.id}`);
      } else {
        pushHistoryState({ sg: "editor", templateId: tpl.id }, `#editor/${tpl.id}`);
      }
    }
  }

  function renderBatchControls() {
    const queue = state.editorQueueIds;
    const isMulti = queue.length > 1;

    batchNavControls.classList.toggle("hidden", !isMulti);
    batchSwitcherWrap.classList.toggle("hidden", !isMulti);

    if (!isMulti) return;

    const currentIdx = queue.indexOf(state.activeTemplateId);
    batchStepLabel.textContent = `${toBanglaNumber(currentIdx + 1)} / ${toBanglaNumber(queue.length)}`;
    prevTemplateBtn.disabled = currentIdx <= 0;
    nextTemplateBtn.disabled = currentIdx >= queue.length - 1;

    batchSwitcherList.innerHTML = "";
    queue.forEach((id, idx) => {
      const tpl = getTemplateById(id);
      const draft = getOrCreateDraft(id);
      if (!tpl || !draft) return;

      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = "batch-pill" + (id === state.activeTemplateId ? " active" : "");
      pill.setAttribute("role", "tab");
      pill.setAttribute("aria-selected", String(id === state.activeTemplateId));

      if (draft.touched) {
        const dot = document.createElement("span");
        dot.className = "batch-pill-dot";
        dot.title = "কাস্টমাইজ করা হয়েছে";
        pill.appendChild(dot);
      }

      const txt = document.createElement("span");
      txt.textContent = `${toBanglaNumber(idx + 1)}. ${tpl.title}`;
      pill.appendChild(txt);

      pill.addEventListener("click", () => {
        if (id !== state.activeTemplateId) {
          loadTemplateIntoEditor(id);
        }
      });

      batchSwitcherList.appendChild(pill);
    });
  }

  function updateCheckoutBox() {
    const queue = state.editorQueueIds;
    const count = queue.length || 1;
    const activeTpl = getTemplateById(state.activeTemplateId);
    const total = queue.length
      ? totalPriceForIds(queue)
      : activeTpl
        ? priceForTemplate(activeTpl)
        : PRICE_TABLE.wish;

    if (count > 1) {
      checkoutLabel.textContent = `${toBanglaNumber(count)}টি ফাইলের মোট মূল্য`;
      checkoutPrice.textContent = formatPrice(total);
      downloadBtnText.textContent = "HD JPG ডাউনলোড";
      if (downloadCountLine) downloadCountLine.textContent = `সবগুলো • ${toBanglaNumber(count)}টি`;
      checkoutDisclaimer.textContent =
        "সবগুলো নির্বাচিত টেমপ্লেট একসাথে ডাউনলোড হবে — একাধিক হলে একটি মাল্টি-পেজ HD PDF হিসেবে, প্রিন্টও করা যাবে।";
    } else {
      checkoutLabel.textContent = "ফাইল মূল্য";
      checkoutPrice.textContent = formatPrice(total);
      downloadBtnText.textContent = "HD JPG ডাউনলোড";
      if (downloadCountLine) downloadCountLine.textContent = "১টি";
      checkoutDisclaimer.textContent =
        "ডাউনলোডে ক্লিক করলে পেমেন্টের ধাপসহ ডাউনলোড অপশন দেখাবে।";
    }
  }

  function hideEditorUI() {
    clearLiveTimers();
    state.activeTemplateId = null;
    editorView.classList.add("hidden");
    homeView.classList.remove("hidden");
    syncSelectionUI();
  }

  // Land exactly where the editor was opened from (owner back
  // rule, 2026-12-15 afternoon): the same gallery mosaic with
  // its offset/zoom.
  function performEditorReturn(ret) {
    hideEditorUI();
    const mode =
      ret && ret.mode ? ret.mode : pageMode(ret && ret.page ? ret.page : state.activePage);
    navigateToPage(modePage(mode), {
      fromHistory: true,
      restore: ret && ret.type === "mosaic" ? ret : null,
    });
  }

  // The editor's own back button ("সব টেমপ্লেটে ফিরে যান") goes
  // through history when the editor entry is current, so it
  // lands exactly where phone back would; otherwise it returns
  // directly to the recorded origin.
  function closeEditor() {
    const hs = currentHistoryState();
    if (state.activeTemplateId && hs && hs.sg === "editor") {
      history.back(); // popstate performs the return
      return;
    }
    const ret = editorReturn;
    performEditorReturn(ret);
    replaceHistoryState(
      { sg: "page", page: state.activePage },
      pageHash(state.activePage)
    );
  }

  // The step-1 photo card (per-slot upload rows, zoom sliders, reset)
  // was removed from the editor: photo add/adjust happens only in the
  // per-photo popup opened by tapping a photo in the preview. This
  // renderer is kept as a no-op because editor flows still call it after
  // photo changes; it has no panel to render into anymore.
  function renderPhotoSlotControls() {
    return;
  }

  // Admin-only per-role font replacement. Visible only in সাজানো (arrange)
  // mode and only for templates that declare fontRoles; each role row is
  // shown only when the template actually uses that role. A change is
  // stored as the template's override (its saved default look) and the
  // preview + gallery re-render immediately. Public/দেখা mode never
  // sees these controls.
  function syncFontRoleControls() {
    if (!fontRoleControlGroup) return;
    const tpl = state.activeTemplateId ? getTemplateById(state.activeTemplateId) : null;
    const show = state.viewMode === "arrange" && Boolean(tpl && tpl.fontRoles);
    fontRoleControlGroup.classList.toggle("hidden", !show);
    if (!show) return;
    fontRoleSelects.forEach((host) => {
      const role = host.dataset.role;
      const row = host.closest(".font-role-row");
      const used = Boolean(tpl.fontRoles[role]);
      if (row) row.classList.toggle("hidden", !used);
      if (!used) return;
      if (!host._fontDropdown) {
        host._fontDropdown = createFontDropdown({
          id: `font-role-${role}`,
          buttonClass: "font-role-select",
          ariaLabel: "ফন্ট",
          options: () => FONT_ROLE_CHOICES[role] || [],
          value: () => {
            const t = state.activeTemplateId ? getTemplateById(state.activeTemplateId) : null;
            return t ? resolveFontRoleName(t, role) : "";
          },
          buttonHtml: (v) =>
            `<span class="font-dd-name" style="font-family:${(FONT_ROLE_STACKS[v] || "inherit").replace(/"/g, "'")}">${v || ""}</span><span class="font-dd-caret">▾</span>`,
          onPick: (name) => {
            const t = getTemplateById(state.activeTemplateId);
            if (!t || state.viewMode !== "arrange") return;
            if (!fontOverrides[t.id]) fontOverrides[t.id] = {};
            fontOverrides[t.id][role] = name;
            saveFontOverrides();
            const draft = getOrCreateDraft(t.id);
            if (draft) markAdminDirty(draft);
            renderLivePreview();
            renderGallery();
          },
        });
        host.appendChild(host._fontDropdown.el);
      }
      host._fontDropdown.refresh();
    });
  }

  // =========================================================================
  // design popups (pure view / edit) + admin design upload (PDF / font capture)
  // =========================================================================
  // The eye button opens a modal popup holding a scaled clone of the live
  // preview sheet (the user's current photos/text included); closing the
  // popup returns to the editor exactly as it was. The design-upload card
  // exists only in the frame editor in সাজানো (arrange) mode; chosen files
  // are captured with pdf.js and stored in IndexedDB in this browser only.
  // Everything here is defensive: a failure in this panel must never break
  // the editor.
  let designViewOpen = false;
  // Zoom state for the popup (owner feedback, 2026-12-03): the clone is
  // first scaled to fit (designViewFit), then zoomed further with a
  // PINCH; panning rides the stage's own scrolling. The +/− buttons and
  // the % label that used to sit under the design were removed at the
  // owner's word (2026-12-03) — pinch zoom stays, the visible controls
  // are gone. Zoom-out may go BELOW the fit, down to half of it, so a
  // pinch-out from the default state visibly shrinks the design.
  const designViewFit = { scale: 1, natW: 0, natH: 0 };
  let designViewZoomFactor = 1;
  const DESIGN_VIEW_ZOOM_MIN = 0.5;
  const DESIGN_VIEW_ZOOM_MAX = 3.5;
  // Set by the stage's pointer handlers when a drag/pinch actually
  // moved, so the click that ends the gesture does not also open an
  // editor.
  let designViewGestureMoved = false;

  function applyDesignViewZoom() {
    if (!designViewStage) return;
    const wrap = designViewStage.querySelector(".design-view-scale");
    const clone = wrap ? wrap.firstElementChild : null;
    if (!wrap || !clone) return;
    const s = designViewFit.scale * designViewZoomFactor;
    clone.style.transform = `scale(${s})`;
    wrap.style.width = `${Math.round(designViewFit.natW * s)}px`;
    wrap.style.height = `${Math.round(designViewFit.natH * s)}px`;
  }

  function setDesignViewZoom(factor) {
    designViewZoomFactor = Math.max(
      DESIGN_VIEW_ZOOM_MIN,
      Math.min(DESIGN_VIEW_ZOOM_MAX, factor)
    );
    applyDesignViewZoom();
  }

  const DESIGN_VIEW_TEXT_FIELDS = ADMIN_TEXT_FIELDS;

  function renderDesignViewClone() {
    if (!designViewStage || !previewStage) return;
    const sheet =
      previewStage.querySelector(".artwork-sheet") || previewStage.firstElementChild;
    designViewStage.innerHTML = "";
    if (!sheet) return;
    const clone = sheet.cloneNode(true);
    clone.removeAttribute("id");
    clone.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
    const natW = sheet.offsetWidth || 410;
    clone.style.width = `${natW}px`;
    clone.style.maxWidth = "none";
    clone.style.margin = "0";
    const wrap = document.createElement("div");
    wrap.className = "design-view-scale";
    wrap.appendChild(clone);
    designViewStage.appendChild(wrap);
    // Measure the CLONE in place, not just the preview sheet
    // (live-verification defect, 2026-12-03): a wish sheet's height
    // in the editor's preview column does not match its layout in
    // the popup (the caption/slide stage size differently there), so
    // a fit scale computed from the preview's size overshot — the
    // design overflowed the popup stage, its right side was cut off,
    // and zoom-out (whose minimum is the fit) could not recover it.
    // The modal is already visible when this runs (openDesignView
    // unhides first), so the clone's own size is the true one.
    clone.style.transform = "none";
    const trueW = clone.offsetWidth || natW;
    const trueH =
      clone.offsetHeight || sheet.offsetHeight || Math.round(trueW * 1.25);
    const availW =
      designViewStage.clientWidth || Math.max(240, Math.min(window.innerWidth - 72, 860));
    const availH = Math.round(window.innerHeight * 0.7) || 480;
    designViewFit.scale = Math.max(0.2, Math.min(availW / trueW, availH / trueH));
    designViewFit.natW = trueW;
    designViewFit.natH = trueH;
    designViewZoomFactor = 1;
    applyDesignViewZoom();

    // Editing from inside the popup (owner, 2026-12-03): the clone's
    // own tap handlers are not copied by cloneNode, so wire each photo
    // box (DOM order = slot order, same as the live preview) to open
    // that photo's editor; finishing there returns to this popup.
    // Works in public mode too — customers edit their own photos
    // before checkout; nothing here is owner-gated. There is no
    // separate "ছবি এডিট করুন" button anymore (owner feedback).
    clone.querySelectorAll(".photo-slot-box").forEach((box, i) => {
      box.addEventListener("click", () => {
        if (designViewGestureMoved) return;
        closeDesignView();
        openPhotoEditor(i, { fromDesignView: true });
      });
    });

    // Wish slides (live-verification defect, 2026-12-03): slide photos
    // are not .photo-slot-box elements, so the wiring above never
    // reached them and tapping a slide photo opened nothing. Every
    // slide photo is tap-to-edit like a frame photo; the dots switch
    // the visible slide inside the popup so slides 2/3 are reachable
    // too (the clone carries no slideshow timer of its own).
    clone.querySelectorAll(".slideshow-item").forEach((slide, i) => {
      slide.style.cursor = "pointer";
      slide.addEventListener("click", () => {
        if (designViewGestureMoved) return;
        closeDesignView();
        openPhotoEditor(i, { fromDesignView: true });
      });
    });
    const cloneSlides = clone.querySelectorAll(".slideshow-item");
    clone.querySelectorAll(".slide-dot").forEach((dot, i) => {
      dot.addEventListener("click", () => {
        cloneSlides.forEach((s, j) => s.classList.toggle("active", j === i));
        clone.querySelectorAll(".slide-dot").forEach((dt, j) =>
          dt.classList.toggle("active", j === i)
        );
        const counter = clone.querySelector(".slide-counter");
        if (counter) {
          counter.textContent = `${toBanglaNumber(i + 1)} / ${toBanglaNumber(cloneSlides.length)}`;
        }
      });
    });

    // Text taps open a small popup for that text alone.
    DESIGN_VIEW_TEXT_FIELDS.forEach(({ cls, field }) => {
      clone.querySelectorAll(`.${cls}`).forEach((el) => {
        el.classList.add("dv-text-tap");
        el.addEventListener("click", () => {
          if (designViewGestureMoved) return;
          openTextEditPopup(field);
        });
      });
    });
    clone.querySelectorAll("[data-detail-key]").forEach((cell) => {
      const key = cell.dataset.detailKey;
      const target = cell.querySelector(".details-icon-value") || cell;
      target.classList.add("dv-text-tap");
      target.addEventListener("click", () => {
        if (designViewGestureMoved) return;
        openTextEditPopup(key === "date" ? "date" : `detail:${key}`);
      });
    });
    // Wish venue line and countdown: rendered only when they hold a
    // value, but when present they are tappable like any other text.
    clone.querySelectorAll(".invite-venue-row span").forEach((el) => {
      el.classList.add("dv-text-tap");
      el.addEventListener("click", () => {
        if (designViewGestureMoved) return;
        openTextEditPopup("venue");
      });
    });
    clone.querySelectorAll(".countdown-container").forEach((el) => {
      el.classList.add("dv-text-tap");
      el.addEventListener("click", () => {
        if (designViewGestureMoved) return;
        openTextEditPopup("eventDateTime");
      });
    });
    // Nothing sits under the design in this popup (owner, 2026-12-03):
    // the standing "✎ … যোগ করুন" chips for fields with no tappable
    // element were removed at his word — a date/message is edited ONLY
    // by tapping that text in the design itself. (Fields with no text
    // element of their own therefore have no entry here anymore: the
    // BR Day date, which lives only in its calendar; the hero-calendar
    // band's combined name+date line; the wish map link; and anything
    // that renders nothing while empty, like a cleared birth-info
    // message or details value — all flagged in NOTES.)
  }

  function openDesignView() {
    if (!designViewModal || !designViewStage || !previewStage) return;
    // Unhide first: the clone is measured in place inside the popup,
    // and a display:none subtree reports no size.
    designViewModal.classList.remove("hidden");
    designViewOpen = true;
    renderDesignViewClone();
    // Keep the page behind the popup fixed: pinch/scroll gestures in
    // the popup must not zoom or scroll the background (owner report).
    lockBodyScroll();
  }

  function closeDesignView() {
    if (designViewModal) designViewModal.classList.add("hidden");
    if (designViewOpen) {
      designViewOpen = false;
      unlockBodyScroll();
    }
  }

  // =========================================================================
  // Pure view popup (owner, 2026-12-03) — opened by "ছবি দেখুন": ONLY
  // the design itself, full and clean. No text, no instruction line,
  // no controls inside; a single glossy ✕ sits fixed on the modal
  // (outside the moving stage, so it never moves with the image).
  // Pinch / wheel zoom is generous (up to 5x) and drag pans through
  // the stage's own scrolling; the page behind stays scroll-locked.
  // =========================================================================
  const pureViewFit = { scale: 1, natW: 0, natH: 0 };
  let pureViewZoomFactor = 1;
  const PURE_VIEW_ZOOM_MIN = 1;
  const PURE_VIEW_ZOOM_MAX = 5;
  let pureViewOpen = false;

  function applyPureViewZoom() {
    if (!pureViewStage) return;
    const wrap = pureViewStage.querySelector(".pure-view-scale");
    const clone = wrap ? wrap.firstElementChild : null;
    if (!wrap || !clone) return;
    const s = pureViewFit.scale * pureViewZoomFactor;
    clone.style.transform = `scale(${s})`;
    wrap.style.width = `${Math.round(pureViewFit.natW * s)}px`;
    wrap.style.height = `${Math.round(pureViewFit.natH * s)}px`;
  }

  function setPureViewZoom(factor) {
    pureViewZoomFactor = Math.max(
      PURE_VIEW_ZOOM_MIN,
      Math.min(PURE_VIEW_ZOOM_MAX, factor)
    );
    applyPureViewZoom();
  }

  function renderPureViewClone() {
    if (!pureViewStage || !previewStage) return;
    const sheet =
      previewStage.querySelector(".artwork-sheet") || previewStage.firstElementChild;
    pureViewStage.innerHTML = "";
    if (!sheet) return;
    const clone = sheet.cloneNode(true);
    clone.removeAttribute("id");
    clone.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
    const natW = sheet.offsetWidth || 410;
    clone.style.width = `${natW}px`;
    clone.style.maxWidth = "none";
    clone.style.margin = "0";
    const wrap = document.createElement("div");
    wrap.className = "pure-view-scale";
    wrap.appendChild(clone);
    pureViewStage.appendChild(wrap);
    // Same in-place measurement as the edit popup: the clone's own
    // laid-out size in this (already visible) popup is the true one.
    clone.style.transform = "none";
    const trueW = clone.offsetWidth || natW;
    const trueH =
      clone.offsetHeight || sheet.offsetHeight || Math.round(trueW * 1.25);
    // Fit INSIDE the stage's own left/right padding (owner, 2026-12-03):
    // clientWidth includes that padding, so an unadjusted fit scaled
    // the design into the padding zone and it touched the popup's
    // sides completely. Subtracting the padding leaves a small gap on
    // both sides, aligned with the ✕ / +/− controls' 14px inset.
    const stageCs = window.getComputedStyle
      ? window.getComputedStyle(pureViewStage)
      : null;
    const stagePadX = stageCs
      ? (parseFloat(stageCs.paddingLeft) || 0) + (parseFloat(stageCs.paddingRight) || 0)
      : 32;
    const availW = Math.max(
      120,
      (pureViewStage.clientWidth ||
        Math.max(240, Math.min(window.innerWidth - 36, 900))) - stagePadX
    );
    const availH = Math.round(window.innerHeight * 0.86) || 520;
    pureViewFit.scale = Math.max(0.2, Math.min(availW / trueW, availH / trueH));
    pureViewFit.natW = trueW;
    pureViewFit.natH = trueH;
    pureViewZoomFactor = 1;
    applyPureViewZoom();
  }

  function openPureView() {
    if (!pureViewModal || !pureViewStage || !previewStage) return;
    // Unhide first so the clone can be measured in place (see the
    // edit popup's openDesignView).
    pureViewModal.classList.remove("hidden");
    pureViewOpen = true;
    renderPureViewClone();
    lockBodyScroll();
  }

  function closePureView() {
    if (pureViewModal) pureViewModal.classList.add("hidden");
    if (pureViewOpen) {
      pureViewOpen = false;
      unlockBodyScroll();
    }
  }

  // =========================================================================
  // Text edit popup — opened by tapping a text inside the design popup.
  // Saving writes the draft field, refreshes the editor + preview, and
  // re-renders the design popup's clone, so the customer lands back in
  // the popup they came from (owner, 2026-12-03).
  // =========================================================================
  let textEditTarget = null; // "name" | "date" | "message" | "headline" | "venue" | "mapUrl" | "eventDateTime" | "detail:<key>"

  // kind: "text" (single line) | "multiline" | "wheels" (date) |
  // "datetime" (wish countdown target).
  function textEditFieldMeta(field) {
    const tpl = state.activeTemplateId ? getTemplateById(state.activeTemplateId) : null;
    if (field.startsWith("detail:")) {
      const key = field.slice("detail:".length);
      const def = DETAIL_FIELD_DEFS[key];
      return { label: def ? def.label : "তথ্য", kind: "multiline", detailKey: key };
    }
    const labels = tpl ? tpl.labels : {};
    if (field === "name") return { label: labels.name || "নাম", kind: "multiline" };
    if (field === "date") return { label: labels.date || "তারিখ", kind: "wheels" };
    if (field === "headline") return { label: "শিরোনাম (হেডলাইন)", kind: "multiline" };
    if (field === "venue") return { label: "ভেন্যু / অনুষ্ঠানের স্থান", kind: "multiline" };
    if (field === "mapUrl") return { label: "গুগল ম্যাপ লিংক (ঐচ্ছিক)", kind: "text" };
    if (field === "eventDateTime") return { label: "ইভেন্টের তারিখ ও সময়", kind: "datetime" };
    return { label: labels.message || "বার্তা", kind: "multiline" };
  }

  function openTextEditPopup(field) {
    const tpl = state.activeTemplateId ? getTemplateById(state.activeTemplateId) : null;
    const draft = state.activeTemplateId ? getOrCreateDraft(state.activeTemplateId) : null;
    if (!tpl || !draft || !textEditModal) return;
    textEditTarget = field;
    const meta = textEditFieldMeta(field);
    if (textEditTitle) textEditTitle.textContent = `${meta.label} সম্পাদনা`;
    if (textEditLabel) textEditLabel.textContent = meta.label;
    const value = meta.detailKey
      ? (draft.details && draft.details[meta.detailKey]) || ""
      : draft[field] || "";
    const showWheels = meta.kind === "wheels";
    const showDateTime = meta.kind === "datetime";
    if (textEditInput) {
      textEditInput.classList.toggle("hidden", meta.kind !== "text");
      if (meta.kind === "text") textEditInput.value = value;
    }
    if (textEditArea) {
      textEditArea.classList.toggle("hidden", meta.kind !== "multiline");
      if (meta.kind === "multiline") textEditArea.value = value;
    }
    if (textEditDateTime) {
      textEditDateTime.classList.toggle("hidden", !showDateTime);
      if (showDateTime) textEditDateTime.value = value;
    }
    // Unhide BEFORE syncing the wheels: the modal is display:none
    // until here, and scroll positions set on a hidden subtree do not
    // stick in real browsers — the wheels used to open at the top
    // (০১ জানুয়ারি ১৯৫০) instead of the design's current date.
    textEditModal.classList.remove("hidden");
    if (textEditWheels) {
      textEditWheels.classList.toggle("hidden", !showWheels);
      if (showWheels) {
        closeYearGrid();
        syncDateWheelPicker(value || draft.date || "");
        updateWheelDatePreview();
        // Re-apply the positions once the popup is laid out, in case
        // the browser still dropped the scroll offsets set above.
        const reapplyWheels = () => {
          if (textEditTarget !== field || wheelScrolled) return;
          scrollWheelTo(wheelDay, dateWheelState.day - 1, false);
          scrollWheelTo(wheelMonth, dateWheelState.month, false);
          scrollWheelTo(wheelYear, dateWheelState.year - DATE_WHEEL_YEAR_MIN, false);
          updateWheelDatePreview();
        };
        if (typeof window.requestAnimationFrame === "function") {
          window.requestAnimationFrame(reapplyWheels);
        }
      }
    }
  }

  function closeTextEditPopup() {
    if (textEditModal) textEditModal.classList.add("hidden");
    closeYearGrid();
    textEditTarget = null;
  }

  function saveTextEditPopup() {
    const draft = state.activeTemplateId ? getOrCreateDraft(state.activeTemplateId) : null;
    if (!draft || !textEditTarget) {
      closeTextEditPopup();
      return;
    }
    const field = textEditTarget;
    const meta = textEditFieldMeta(field);
    const currentValue = meta.detailKey
      ? (draft.details && draft.details[meta.detailKey]) || ""
      : draft[field] || "";
    let value = "";
    if (meta.kind === "wheels") {
      // সম্পন্ন without actually moving the wheels must leave the
      // date exactly as it was — the composed text would otherwise
      // replace the field (and drop any suffix the design carries,
      // e.g. a wish date's "• সন্ধ্যা ৭টা").
      value = wheelsChangedFromInitial() ? composeWheelDate() : currentValue;
    }
    else if (meta.kind === "datetime") value = textEditDateTime ? textEditDateTime.value : "";
    else if (meta.kind === "multiline") value = textEditArea ? textEditArea.value : "";
    else value = textEditInput ? textEditInput.value : "";
    if (meta.detailKey) {
      if (!draft.details) draft.details = {};
      draft.details[meta.detailKey] = value;
    } else {
      draft[field] = value;
    }
    draft.touched = true;
    // Admin text edits through the popup count for "ঠিক আছে"
    // too — otherwise the button stayed light and the edit was
    // never saved as the design (owner, 2026-12-15 22:53).
    if (isAdminMode()) markAdminDirty(draft);
    saveStateToStorage();
    renderLivePreview();
    renderBatchControls();
    renderDesignViewClone();
    closeTextEditPopup();
  }

  // =========================================================================
  // Date wheel picker (owner, 2026-12-03) — iPhone-style দিন/মাস/বছর
  // wheels, now living inside the text-edit popup (the editor form is
  // gone): tapping a DATE text on the design opens the popup with the
  // wheels instead of a typed field. A flick spins with the browser's
  // native momentum; when scrolling settles, the centred value snaps
  // in and the composed Bangla date shows under the wheels; সম্পন্ন
  // saves it into draft.date — so the preview and the BR Day calendar
  // (which parse the same text) update exactly as before. Tapping
  // "বছর ▾" opens a scrollable 1950–2030 grid so a far year (e.g.
  // 1997) is one tap away.
  // =========================================================================
  const DATE_WHEEL_ITEM_H = 34; // px — must match .wheel-item in styles.css
  const DATE_WHEEL_YEAR_MIN = 1950;
  const DATE_WHEEL_YEAR_MAX = 2030;
  const dateWheelState = { day: 1, month: 0, year: 2026 };
  // The wheel indices captured when the popup opened, so সম্পন্ন can
  // tell "user never actually changed the wheels" apart from a real
  // edit (live-verification defect, 2026-12-03: the wheels opened at
  // ০১ জানুয়ারি ১৯৫০ and saving overwrote the design's date).
  let wheelInitial = null;
  // Set on any wheel scroll event: the open-time re-apply (below)
  // must never fight a position the user is already choosing.
  let wheelScrolled = false;
  let wheelSettleTimer = null;

  function daysInMonth(year, month) {
    return new Date(year, month + 1, 0).getDate();
  }

  function buildWheelItems(wheel, labels) {
    if (!wheel) return;
    wheel.innerHTML = "";
    labels.forEach((label) => {
      const item = document.createElement("div");
      item.className = "wheel-item";
      item.textContent = label;
      wheel.appendChild(item);
    });
  }

  function wheelIndex(wheel) {
    if (!wheel || !wheel.children.length) return 0;
    const max = wheel.children.length - 1;
    return Math.max(0, Math.min(max, Math.round(wheel.scrollTop / DATE_WHEEL_ITEM_H)));
  }

  function markWheelSelected(wheel) {
    if (!wheel) return;
    const idx = wheelIndex(wheel);
    [...wheel.children].forEach((child, i) =>
      child.classList.toggle("is-selected", i === idx)
    );
  }

  function scrollWheelTo(wheel, idx, smooth) {
    if (!wheel) return;
    const top = idx * DATE_WHEEL_ITEM_H;
    if (smooth && typeof wheel.scrollTo === "function") {
      wheel.scrollTo({ top, behavior: "smooth" });
    } else {
      wheel.scrollTop = top;
    }
    // Keep the committed state in step with the target position: the
    // composed date is read from this state, not from scrollTop, so a
    // scroll position that failed to stick (e.g. set while the popup
    // was still display:none) can never corrupt the date.
    if (wheel === wheelDay) dateWheelState.day = idx + 1;
    else if (wheel === wheelMonth) dateWheelState.month = idx;
    else if (wheel === wheelYear) dateWheelState.year = DATE_WHEEL_YEAR_MIN + idx;
    markWheelSelected(wheel);
  }

  function syncWheelStateFromScroll() {
    dateWheelState.day = wheelIndex(wheelDay) + 1;
    dateWheelState.month = wheelIndex(wheelMonth);
    dateWheelState.year = DATE_WHEEL_YEAR_MIN + wheelIndex(wheelYear);
  }

  function wheelsChangedFromInitial() {
    if (!wheelInitial) return true;
    return (
      dateWheelState.day !== wheelInitial.day ||
      dateWheelState.month !== wheelInitial.month ||
      dateWheelState.year !== wheelInitial.year
    );
  }

  // Composes the Bangla date text from the committed wheel state
  // (day clamped to the days in the picked month). The state — not
  // the wheels' scrollTop — is the source of truth: scroll positions
  // set while the popup was hidden do not stick in real browsers,
  // which is how the wheels once opened at ০১ জানুয়ারি ১৯৫০ and a
  // save silently replaced the design's real date with it.
  function composeWheelDate() {
    const v = {
      day: dateWheelState.day,
      month: dateWheelState.month,
      year: dateWheelState.year,
    };
    const dim = daysInMonth(v.year, v.month);
    if (v.day > dim) {
      v.day = dim;
      scrollWheelTo(wheelDay, dim - 1, true);
    }
    dateWheelState.day = v.day;
    dateWheelState.month = v.month;
    dateWheelState.year = v.year;
    return `${toBanglaNumber(String(v.day).padStart(2, "0"))} ${BANGLA_MONTHS[v.month]} ${toBanglaNumber(v.year)}`;
  }

  function updateWheelDatePreview() {
    if (textEditDatePreview) textEditDatePreview.textContent = composeWheelDate();
  }

  function applyWheelDate() {
    updateWheelDatePreview();
  }

  function onWheelScroll() {
    wheelScrolled = true;
    [wheelDay, wheelMonth, wheelYear].forEach(markWheelSelected);
    if (wheelSettleTimer) window.clearTimeout(wheelSettleTimer);
    wheelSettleTimer = window.setTimeout(() => {
      // Snap easing: glide each wheel's centred item exactly into the
      // band, then commit the composed date.
      [wheelDay, wheelMonth, wheelYear].forEach((w) => {
        if (!w) return;
        const top = wheelIndex(w) * DATE_WHEEL_ITEM_H;
        if (typeof w.scrollTo === "function") {
          w.scrollTo({ top, behavior: "smooth" });
        } else {
          w.scrollTop = top;
        }
      });
      syncWheelStateFromScroll();
      applyWheelDate();
    }, 120);
  }

  function syncDateWheelPicker(dateText) {
    if (!wheelDay || !wheelMonth || !wheelYear) return;
    if (!wheelDay.children.length) return; // not built yet — init syncs
    const parsed = parseDateParts(dateText || "");
    const now = new Date();
    let year = parsed ? parsed.year : now.getFullYear();
    year = Math.max(DATE_WHEEL_YEAR_MIN, Math.min(DATE_WHEEL_YEAR_MAX, year));
    const month = parsed ? parsed.month : now.getMonth();
    const rawDay = parsed && parsed.day ? parsed.day : dateWheelState.day;
    dateWheelState.day = Math.min(rawDay, daysInMonth(year, month));
    dateWheelState.month = month;
    dateWheelState.year = year;
    scrollWheelTo(wheelDay, dateWheelState.day - 1, false);
    scrollWheelTo(wheelMonth, month, false);
    scrollWheelTo(wheelYear, year - DATE_WHEEL_YEAR_MIN, false);
    // Remember where the wheels started: a save that finds the state
    // unchanged from here keeps the field's original text untouched.
    wheelInitial = {
      day: dateWheelState.day,
      month: dateWheelState.month,
      year: dateWheelState.year,
    };
    wheelScrolled = false;
  }

  function closeYearGrid() {
    if (yearGrid) yearGrid.classList.add("hidden");
  }

  function openYearGrid() {
    if (!yearGrid || !yearGridList) return;
    yearGridList.innerHTML = "";
    for (let y = DATE_WHEEL_YEAR_MIN; y <= DATE_WHEEL_YEAR_MAX; y++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "year-grid-btn" + (y === dateWheelState.year ? " is-current" : "");
      btn.textContent = toBanglaNumber(y);
      btn.dataset.year = String(y);
      btn.addEventListener("click", () => {
        closeYearGrid();
        scrollWheelTo(wheelYear, y - DATE_WHEEL_YEAR_MIN, true);
        if (wheelSettleTimer) window.clearTimeout(wheelSettleTimer);
        wheelSettleTimer = window.setTimeout(applyWheelDate, 60);
      });
      yearGridList.appendChild(btn);
    }
    yearGrid.classList.remove("hidden");
    const current = yearGridList.querySelector(".is-current");
    if (current && typeof current.scrollIntoView === "function") {
      current.scrollIntoView({ block: "center" });
    }
  }

  function initDateWheelPicker() {
    if (!wheelDay || !wheelMonth || !wheelYear) return;
    try {
      buildWheelItems(
        wheelDay,
        Array.from({ length: 31 }, (_, i) => toBanglaNumber(String(i + 1).padStart(2, "0")))
      );
      buildWheelItems(wheelMonth, BANGLA_MONTHS.slice());
      const years = [];
      for (let y = DATE_WHEEL_YEAR_MIN; y <= DATE_WHEEL_YEAR_MAX; y++) {
        years.push(toBanglaNumber(y));
      }
      buildWheelItems(wheelYear, years);
      [wheelDay, wheelMonth, wheelYear].forEach((wheel) => {
        wheel.addEventListener("scroll", onWheelScroll, { passive: true });
        wheel.addEventListener("click", (e) => {
          const item = e.target.closest(".wheel-item");
          if (!item) return;
          const idx = [...wheel.children].indexOf(item);
          if (idx >= 0) scrollWheelTo(wheel, idx, true);
        });
      });
      if (yearJumpBtn) yearJumpBtn.addEventListener("click", openYearGrid);
      if (yearGridClose) yearGridClose.addEventListener("click", closeYearGrid);
      const draft = state.activeTemplateId ? getOrCreateDraft(state.activeTemplateId) : null;
      syncDateWheelPicker(draft ? draft.date || "" : "");
    } catch (err) {
      // Wheels are an enhancement only — other texts still edit fine.
    }
  }

  function syncDesignUploadPanel() {
    if (!designUploadGroup) return;
    const tpl = state.activeTemplateId ? getTemplateById(state.activeTemplateId) : null;
    const show = state.viewMode === "arrange" && Boolean(tpl && tpl.category === "frame");
    designUploadGroup.classList.toggle("hidden", !show);
    if (show) refreshDesignUploadStatus();
  }

  const DESIGN_UPLOAD_DB_NAME = "smritighor-design-uploads";
  const designUploadState = {
    templateId: null,
    pdfFile: null,
    fontFiles: [],
    captured: [],
    fontFamilies: new Map(), // normalised font key -> CSS family name
  };

  function designUploadDb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") {
        reject(new Error("IndexedDB unavailable"));
        return;
      }
      const req = indexedDB.open(DESIGN_UPLOAD_DB_NAME, 2);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains("uploads")) {
          db.createObjectStore("uploads", { keyPath: "templateId" });
        }
        // Profile-menu template uploads (ছবির ফ্রেম যোগ / শুভেচ্ছা যোগ).
        if (!db.objectStoreNames.contains("templateUploads")) {
          db.createObjectStore("templateUploads", { keyPath: "id" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function designUploadSave(record) {
    const db = await designUploadDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("uploads", "readwrite");
      tx.objectStore("uploads").put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function designUploadLoad(templateId) {
    const db = await designUploadDb();
    return new Promise((resolve, reject) => {
      const req = db
        .transaction("uploads", "readonly")
        .objectStore("uploads")
        .get(templateId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  // =========================================================================
  // Profile-menu template uploads (ছবির ফ্রেম যোগ / শুভেচ্ছা যোগ)
  // =========================================================================
  // Owner-only: the two menu items show solely in admin mode
  // (syncProfileUI). One design file (PDF / AI / PSD — deliberately NO
  // size limit; large AI/PSD files are stored whole) plus optional font
  // files are kept in the same IndexedDB as the editor panel above, in
  // the "templateUploads" store, tagged by kind ("frame" / "wish").
  // Owner's decision (2026-12-02): the uploaded PDF itself IS the design —
  // page 1 is rendered by pdf.js as-is for the form preview and the saved
  // list thumbnails; no part of the design is redrawn in code. Before
  // saving, the owner picks the print sizes and orientation in the form;
  // that intent is stored on the record for the later slot-marking step
  // (not built yet). Everything is defensive: a failure in this feature
  // must never break the site.
  let templateUploadKind = "frame";

  // Format intent chosen in the form before saving: any subset of
  // PRINT_SIZES (multi-select, same tab look as the bottom size bar)
  // plus one orientation ("vertical" / "landscape").
  let templateUploadSizes = new Set();
  let templateUploadOrientation = "vertical";

  function renderTemplateSizePicker() {
    if (!templateSizePicker) return;
    templateSizePicker.innerHTML = "";
    PRINT_SIZES.forEach((size) => {
      const isActive = templateUploadSizes.has(size.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tab-btn" + (isActive ? " active" : "");
      btn.setAttribute("aria-pressed", String(isActive));
      btn.setAttribute("aria-label", size.label);
      btn.title = size.label;
      btn.textContent = size.code;
      btn.addEventListener("click", () => {
        if (templateUploadSizes.has(size.id)) {
          templateUploadSizes.delete(size.id);
        } else {
          templateUploadSizes.add(size.id);
        }
        renderTemplateSizePicker();
      });
      templateSizePicker.appendChild(btn);
    });
  }

  function renderTemplateOrientationPicker() {
    renderBareOrientationPicker(
      templateOrientationPicker,
      templateUploadOrientation,
      (next) => {
        templateUploadOrientation = next;
        renderTemplateOrientationPicker();
      },
      "lg"
    );
  }

  function isPdfLikeDesign(file) {
    if (!file) return false;
    const name = String(file.name || "").toLowerCase();
    return /\.pdf$/.test(name) || /\.ai$/.test(name) || file.type === "application/pdf";
  }

  // The preview IS the owner's PDF: page 1 rendered by pdf.js onto the
  // canvas (same pattern as the editor panel's handleDesignPdf) — the
  // design is shown pixel-for-pixel, never recreated in code.
  async function handleTemplateDesignChosen() {
    if (!templatePdfPreviewWrap || !templatePdfPreviewCanvas) return;
    const file =
      templateDesignInput && templateDesignInput.files
        ? templateDesignInput.files[0]
        : null;
    const setNote = (msg) => {
      if (!templatePdfPreviewNote) return;
      templatePdfPreviewNote.textContent = msg || "";
      templatePdfPreviewNote.classList.toggle("hidden", !msg);
    };
    if (!file) {
      templatePdfPreviewWrap.classList.add("hidden");
      setNote("");
      return;
    }
    templatePdfPreviewWrap.classList.remove("hidden");
    if (!isPdfLikeDesign(file)) {
      templatePdfPreviewCanvas.classList.add("hidden");
      setNote("এই ফরম্যাটের প্রিভিউ এখানে দেখানো যায় না — ফাইল ঠিকই সেভ হবে।");
      return;
    }
    templatePdfPreviewCanvas.classList.remove("hidden");
    setNote("");
    try {
      const pdfjsLib = await loadPdfJs();
      const data = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data }).promise;
      const page = await pdf.getPage(1);
      const baseViewport = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: 660 / baseViewport.width });
      templatePdfPreviewCanvas.width = Math.round(viewport.width);
      templatePdfPreviewCanvas.height = Math.round(viewport.height);
      const ctx = templatePdfPreviewCanvas.getContext("2d");
      if (ctx) await page.render({ canvasContext: ctx, viewport }).promise;
    } catch (err) {
      pdfJsLoadPromise = null;
      templatePdfPreviewCanvas.classList.add("hidden");
      setNote("প্রিভিউ দেখানো যায়নি — ফাইল ঠিকই সেভ হবে।");
    }
  }

  // Same FontFace pattern as the editor panel's handleDesignFonts: the
  // family name comes from the file name; the face is loaded and added to
  // document.fonts so the owner's real fonts are usable afterwards.
  async function registerTemplateFonts(files) {
    for (const file of files || []) {
      const base = file.name.replace(/\.[^.]+$/, "");
      const family = base
        .replace(/[-_]+/g, " ")
        .replace(
          /\s+(regular|normal|roman|book|medium|semibold|bold|italic|oblique|light)$/i,
          ""
        )
        .trim();
      if (!family) continue;
      try {
        if (
          typeof FontFace !== "undefined" &&
          document.fonts &&
          document.fonts.add
        ) {
          const face = new FontFace(family, await file.arrayBuffer());
          await face.load();
          document.fonts.add(face);
        }
      } catch (err) {
        // best effort only — the file itself is still saved with the record
      }
    }
  }

  function renderTemplateFontList() {
    if (!templateFontList) return;
    const files =
      templateFontInput && templateFontInput.files
        ? Array.from(templateFontInput.files)
        : [];
    templateFontList.innerHTML = "";
    files.forEach((f) => {
      const li = document.createElement("li");
      const name = document.createElement("span");
      name.className = "design-captured-text";
      name.textContent = f.name;
      const meta = document.createElement("span");
      meta.className = "design-captured-meta";
      meta.textContent = formatUploadSize(f.size);
      li.appendChild(name);
      li.appendChild(meta);
      templateFontList.appendChild(li);
    });
    templateFontList.classList.toggle("hidden", files.length === 0);
  }

  async function handleTemplateFontsChosen() {
    renderTemplateFontList();
    const files =
      templateFontInput && templateFontInput.files
        ? Array.from(templateFontInput.files)
        : [];
    if (files.length) await registerTemplateFonts(files);
  }

  function resetTemplateUploadForm() {
    if (templateDesignInput) templateDesignInput.value = "";
    if (templateFontInput) templateFontInput.value = "";
    templateUploadSizes = new Set();
    templateUploadOrientation = "vertical";
    renderTemplateSizePicker();
    renderTemplateOrientationPicker();
    renderTemplateFontList();
    if (templatePdfPreviewWrap) templatePdfPreviewWrap.classList.add("hidden");
    if (templatePdfPreviewNote) templatePdfPreviewNote.classList.add("hidden");
  }

  async function templateUploadSaveRecord(record) {
    const db = await designUploadDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("templateUploads", "readwrite");
      tx.objectStore("templateUploads").put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function templateUploadAll() {
    const db = await designUploadDb();
    return new Promise((resolve, reject) => {
      const req = db
        .transaction("templateUploads", "readonly")
        .objectStore("templateUploads")
        .getAll();
      req.onsuccess = () => {
        const rows = (req.result || []).slice();
        rows.sort((a, b) => (b.uploadedAt || 0) - (a.uploadedAt || 0));
        resolve(rows);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async function templateUploadDeleteRecord(id) {
    const db = await designUploadDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("templateUploads", "readwrite");
      tx.objectStore("templateUploads").delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  function formatUploadSize(bytes) {
    const n = Number(bytes) || 0;
    if (n >= 1024 * 1024) {
      return `${toBanglaNumber((n / (1024 * 1024)).toFixed(1))} MB`;
    }
    if (n >= 1024) {
      return `${toBanglaNumber(Math.round(n / 1024))} KB`;
    }
    return `${toBanglaNumber(n)} B`;
  }

  function formatUploadTime(ts) {
    if (!ts) return "";
    try {
      return new Date(ts).toLocaleString("bn-BD");
    } catch (e) {
      return new Date(ts).toLocaleString();
    }
  }

  function showTemplateUploadStatus(message) {
    if (!templateUploadStatus) return;
    templateUploadStatus.textContent = message || "";
    templateUploadStatus.classList.toggle("hidden", !message);
  }

  // List thumbnails are rendered from the stored design file itself
  // (pdf.js page 1) — never from a redrawn copy. Non-PDF files and any
  // render failure fall back to a simple format-label tile.
  async function renderTemplateUploadThumb(canvas, rec) {
    const fallback = () => {
      if (!canvas.isConnected) return;
      const tile = document.createElement("div");
      tile.className = "template-upload-thumb-fallback";
      const m = String(rec.fileName || "").match(/\.([a-z0-9]+)$/i);
      tile.textContent = m ? m[1].toUpperCase() : "ডিজাইন";
      canvas.replaceWith(tile);
    };
    try {
      if (
        !rec.designBlob ||
        !isPdfLikeDesign({ name: rec.fileName, type: rec.designBlob.type })
      ) {
        fallback();
        return;
      }
      const pdfjsLib = await loadPdfJs();
      const data = await rec.designBlob.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data }).promise;
      const page = await pdf.getPage(1);
      const baseViewport = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: 132 / baseViewport.width });
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        fallback();
        return;
      }
      await page.render({ canvasContext: ctx, viewport }).promise;
    } catch (err) {
      fallback();
    }
  }

  async function renderTemplateUploadList() {
    if (!templateUploadList || !templateUploadListWrap) return;
    let records = [];
    try {
      records = await templateUploadAll();
    } catch (err) {
      records = [];
    }
    templateUploadList.innerHTML = "";
    records.forEach((rec) => {
      const li = document.createElement("li");
      li.className = "template-upload-item";
      const thumb = document.createElement("canvas");
      thumb.className = "template-upload-thumb";
      thumb.width = 64;
      thumb.height = 88;
      const main = document.createElement("div");
      main.className = "template-upload-main";
      const name = document.createElement("span");
      name.className = "design-captured-text";
      name.textContent = rec.fileName || "design";
      const meta = document.createElement("span");
      meta.className = "design-captured-meta";
      const parts = [rec.kind === "wish" ? "শুভেচ্ছা" : "ছবির ফ্রেম"];
      if (rec.sizes && rec.sizes.length) {
        parts.push(rec.sizes.join(", "));
      }
      if (rec.orientation) {
        parts.push(rec.orientation === "landscape" ? "ল্যান্ডস্কেপ" : "ভার্টিক্যাল");
      }
      parts.push(formatUploadSize(rec.fileSize));
      if (rec.fontFiles && rec.fontFiles.length) {
        parts.push(`ফন্ট ${toBanglaNumber(rec.fontFiles.length)}টি`);
      }
      const when = formatUploadTime(rec.uploadedAt);
      if (when) parts.push(when);
      meta.textContent = parts.join(" • ");
      main.appendChild(name);
      main.appendChild(meta);
      const del = document.createElement("button");
      del.type = "button";
      del.className = "btn btn-outline template-upload-delete";
      del.textContent = "মুছুন";
      del.addEventListener("click", async () => {
        try {
          await templateUploadDeleteRecord(rec.id);
        } catch (e) {
          /* list re-renders either way */
        }
        renderTemplateUploadList();
      });
      li.appendChild(thumb);
      li.appendChild(main);
      li.appendChild(del);
      templateUploadList.appendChild(li);
      renderTemplateUploadThumb(thumb, rec);
    });
    templateUploadListWrap.classList.toggle("hidden", records.length === 0);
  }

  function openTemplateUpload(kind) {
    templateUploadKind = kind === "wish" ? "wish" : "frame";
    if (templateUploadTitle) {
      templateUploadTitle.textContent =
        templateUploadKind === "wish"
          ? "নতুন শুভেচ্ছা ডিজাইন"
          : "নতুন ছবির ফ্রেম ডিজাইন";
    }
    if (templateUploadDesc) {
      templateUploadDesc.textContent =
        templateUploadKind === "wish"
          ? "শুভেচ্ছা টেমপ্লেটের জন্য তৈরি ডিজাইন ফাইল আপলোড করুন।"
          : "ছবির ফ্রেম টেমপ্লেটের জন্য তৈরি ডিজাইন ফাইল আপলোড করুন।";
    }
    resetTemplateUploadForm();
    showTemplateUploadStatus("");
    if (templateUploadModal) templateUploadModal.classList.remove("hidden");
    renderTemplateUploadList();
  }

  function closeTemplateUpload() {
    if (templateUploadModal) templateUploadModal.classList.add("hidden");
  }

  async function handleTemplateUploadSave() {
    const designFile =
      templateDesignInput && templateDesignInput.files
        ? templateDesignInput.files[0]
        : null;
    if (!designFile) {
      showTemplateUploadStatus("আগে একটি ডিজাইন ফাইল বেছে নিন।");
      return;
    }
    const fontFiles =
      templateFontInput && templateFontInput.files
        ? Array.from(templateFontInput.files).map((f) => ({
            name: f.name,
            size: f.size,
            blob: f,
          }))
        : [];
    const record = {
      id: `${templateUploadKind}-${Date.now()}`,
      kind: templateUploadKind,
      fileName: designFile.name,
      fileSize: designFile.size,
      uploadedAt: Date.now(),
      designBlob: designFile,
      fontFiles,
      // Format intent picked in the form before saving (older records
      // simply lack these two fields; the list renders them optionally).
      sizes: Array.from(templateUploadSizes),
      orientation: templateUploadOrientation,
    };
    try {
      await templateUploadSaveRecord(record);
      resetTemplateUploadForm();
      showTemplateUploadStatus(
        `সেভ হয়েছে: ${record.fileName} (${formatUploadSize(record.fileSize)})`
      );
      renderTemplateUploadList();
    } catch (err) {
      showTemplateUploadStatus(
        "সেভ করা যায়নি — এই ব্রাউজারে লোকাল স্টোরেজ (IndexedDB) পাওয়া যাচ্ছে না।"
      );
    }
  }

  // "ABCDEF+GreatVibes-Regular" (PDF subset name), "Great Vibes" (family)
  // and "GreatVibes-Regular.ttf" (file name) should all meet at one key.
  function normalizeFontKey(name) {
    let n = String(name || "");
    const plus = n.lastIndexOf("+");
    if (plus >= 0) n = n.slice(plus + 1);
    n = n.toLowerCase().replace(/[^a-z0-9\u0980-\u09FF]/g, "");
    n = n.replace(
      /(regular|normal|roman|book|medium|semibold|bold|italic|oblique|light|mt|psmt|std|pro)$/,
      ""
    );
    return n;
  }

  function matchUploadedFontFamily(pdfFontName) {
    const key = normalizeFontKey(pdfFontName);
    if (!key) return null;
    if (designUploadState.fontFamilies.has(key)) {
      return designUploadState.fontFamilies.get(key);
    }
    for (const [k, family] of designUploadState.fontFamilies.entries()) {
      if (k.length >= 4 && (key.includes(k) || k.includes(key))) return family;
    }
    return null;
  }

  function renderCapturedList() {
    if (!designCapturedList) return;
    designCapturedList.innerHTML = "";
    designUploadState.captured.forEach((line) => {
      const li = document.createElement("li");
      const text = document.createElement("span");
      text.className = "design-captured-text";
      text.textContent = line.text;
      const family = matchUploadedFontFamily(line.fontName);
      if (family) text.style.fontFamily = `"${family}", sans-serif`;
      const meta = document.createElement("span");
      meta.className = "design-captured-meta";
      const parts = [];
      if (line.fontSize) parts.push(`আকার ~${toBanglaNumber(line.fontSize)}pt`);
      if (line.fontName) parts.push(`ফন্ট: ${line.fontName}`);
      parts.push(`অবস্থান: ${line.alignBn || "বাম"}`);
      meta.textContent = parts.join(" • ");
      li.appendChild(text);
      li.appendChild(meta);
      designCapturedList.appendChild(li);
    });
    if (designCaptureWrap) {
      designCaptureWrap.classList.toggle(
        "hidden",
        !(designUploadState.pdfFile || designUploadState.captured.length)
      );
    }
  }

  // Groups pdf.js text items into lines and infers each line's horizontal
  // alignment — বাম (left) / মাঝখানে (centre) / ডান (right) — from the
  // line's span against the page width. item.width is already in page
  // units (verified against pdf.js 3.11.174).
  function extractCapturedLines(textContent, pageWidth) {
    const items = ((textContent && textContent.items) || []).filter(
      (it) => it && typeof it.str === "string" && it.str.trim()
    );
    const raw = items.map((it) => {
      const tr = it.transform || [1, 0, 0, 1, 0, 0];
      return {
        text: it.str,
        x: tr[4] || 0,
        y: tr[5] || 0,
        w: typeof it.width === "number" ? it.width : 0,
        fontSize: Math.round(Math.hypot(tr[2] || 0, tr[3] || 0) * 10) / 10,
        fontName: it.fontName || "",
      };
    });
    raw.sort((a, b) => b.y - a.y || a.x - b.x);
    const grouped = [];
    raw.forEach((it) => {
      const line = grouped.find(
        (l) => Math.abs(l.y - it.y) <= Math.max(3, (it.fontSize || 12) * 0.45)
      );
      if (line) line.items.push(it);
      else grouped.push({ y: it.y, items: [it] });
    });
    return grouped
      .map((l) => {
        const sorted = l.items.slice().sort((a, b) => a.x - b.x);
        const text = sorted
          .map((i) => i.text)
          .join(" ")
          .replace(/\s+/g, " ")
          .trim();
        const x0 = Math.min(...sorted.map((i) => i.x));
        const x1 = Math.max(...sorted.map((i) => i.x + (i.w || 0)));
        const dom = sorted.reduce(
          (a, b) => (b.text.length > a.text.length ? b : a),
          sorted[0]
        );
        let align = "left";
        let alignBn = "বাম";
        if (pageWidth > 0) {
          const leftGap = x0;
          const rightGap = pageWidth - x1;
          const centreOff = Math.abs((x0 + x1) / 2 - pageWidth / 2);
          if (x1 - x0 >= pageWidth * 0.85) {
            align = "left";
            alignBn = "বাম";
          } else if (
            centreOff <= pageWidth * 0.06 &&
            Math.abs(leftGap - rightGap) <= pageWidth * 0.12
          ) {
            align = "center";
            alignBn = "মাঝখানে";
          } else if (rightGap <= pageWidth * 0.1 && leftGap > rightGap * 2) {
            align = "right";
            alignBn = "ডান";
          }
        }
        return {
          text,
          fontSize: dom.fontSize,
          fontName: dom.fontName,
          align,
          alignBn,
          x: Math.round(x0),
          y: Math.round(l.y),
        };
      })
      .filter((l) => l.text);
  }

  let pdfJsLoadPromise = null;
  function loadPdfJs() {
    if (typeof window !== "undefined" && window.pdfjsLib) {
      return Promise.resolve(window.pdfjsLib);
    }
    if (pdfJsLoadPromise) return pdfJsLoadPromise;
    pdfJsLoadPromise = new Promise((resolve, reject) => {
      let settled = false;
      const done = (fn, val) => {
        if (!settled) {
          settled = true;
          fn(val);
        }
      };
      const script = document.createElement("script");
      script.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
      script.onload = () => {
        try {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc =
            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
          done(resolve, window.pdfjsLib);
        } catch (err) {
          done(reject, err);
        }
      };
      script.onerror = () => done(reject, new Error("pdf.js failed to load"));
      document.head.appendChild(script);
      setTimeout(() => done(reject, new Error("pdf.js load timed out")), 15000);
    });
    return pdfJsLoadPromise;
  }

  async function handleDesignPdf(file) {
    designUploadState.pdfFile = file;
    designUploadState.captured = [];
    let note = "";
    try {
      const pdfjsLib = await loadPdfJs();
      const data = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data }).promise;
      const page = await pdf.getPage(1);
      const baseViewport = page.getViewport({ scale: 1 });
      if (designPdfCanvas) {
        const viewport = page.getViewport({ scale: 660 / baseViewport.width });
        designPdfCanvas.width = Math.round(viewport.width);
        designPdfCanvas.height = Math.round(viewport.height);
        const ctx = designPdfCanvas.getContext("2d");
        if (ctx) await page.render({ canvasContext: ctx, viewport }).promise;
      }
      const textContent = await page.getTextContent();
      designUploadState.captured = extractCapturedLines(textContent, baseViewport.width);
      if (!designUploadState.captured.length) {
        note =
          "এই PDF-তে লাইভ টেক্সট পাওয়া যায়নি — ফাইল সেভ হয়েছে, ক্যাপচার ফাইল থেকেই করা হবে।";
      }
    } catch (err) {
      pdfJsLoadPromise = null;
      note = "PDF পড়া যায়নি — ফাইল সেভ হয়েছে, ক্যাপচার ফাইল থেকেই করা হবে।";
    }
    renderCapturedList();
    if (designCaptureNote) {
      designCaptureNote.textContent = note;
      designCaptureNote.classList.toggle("hidden", !note);
    }
    await persistDesignUpload();
  }

  async function handleDesignFonts(files) {
    designUploadState.fontFiles = Array.from(files || []);
    designUploadState.fontFamilies = new Map();
    for (const file of designUploadState.fontFiles) {
      const base = file.name.replace(/\.[^.]+$/, "");
      const family = base
        .replace(/[-_]+/g, " ")
        .replace(
          /\s+(regular|normal|roman|book|medium|semibold|bold|italic|oblique|light)$/i,
          ""
        )
        .trim();
      if (!family) continue;
      designUploadState.fontFamilies.set(normalizeFontKey(family), family);
      designUploadState.fontFamilies.set(normalizeFontKey(base), family);
      try {
        if (
          typeof FontFace !== "undefined" &&
          document.fonts &&
          document.fonts.add
        ) {
          const face = new FontFace(family, await file.arrayBuffer());
          await face.load();
          document.fonts.add(face);
        }
      } catch (err) {
        // best effort only — the file itself is still saved below
      }
    }
    renderCapturedList();
    await persistDesignUpload();
  }

  async function persistDesignUpload() {
    const templateId = state.activeTemplateId;
    if (!templateId) return;
    try {
      const existing = (await designUploadLoad(templateId)) || {};
      const record = {
        templateId,
        savedAt: Date.now(),
        pdfName: existing.pdfName || "",
        pdfBlob: existing.pdfBlob || null,
        fonts: existing.fonts || [],
        captured: existing.captured || [],
      };
      if (designUploadState.pdfFile) {
        record.pdfName = designUploadState.pdfFile.name;
        record.pdfBlob = designUploadState.pdfFile;
      }
      if (designUploadState.fontFiles.length) {
        record.fonts = designUploadState.fontFiles.map((f) => ({
          name: f.name,
          blob: f,
        }));
      }
      if (designUploadState.captured.length) {
        record.captured = designUploadState.captured;
      }
      await designUploadSave(record);
      showDesignUploadStatus(record);
    } catch (err) {
      if (designUploadStatus) {
        designUploadStatus.textContent =
          "সেভ করা যায়নি — এই ব্রাউজারে লোকাল স্টোরেজ (IndexedDB) পাওয়া যাচ্ছে না।";
        designUploadStatus.classList.remove("hidden");
      }
    }
  }

  function showDesignUploadStatus(record) {
    if (!designUploadStatus || !record) return;
    const when = new Date(record.savedAt || Date.now());
    const parts = ["সেভ হয়েছে"];
    if (record.pdfName) parts.push(`PDF: ${record.pdfName}`);
    const fontCount = (record.fonts || []).length;
    if (fontCount) parts.push(`${toBanglaNumber(fontCount)}টি ফন্ট`);
    parts.push(toBanglaNumber(when.toLocaleDateString("en-GB")));
    designUploadStatus.textContent = parts.join(" • ");
    designUploadStatus.classList.remove("hidden");
  }

  async function refreshDesignUploadStatus() {
    const templateId = state.activeTemplateId;
    if (!templateId) return;
    if (designUploadState.templateId !== templateId) {
      designUploadState.templateId = templateId;
      designUploadState.pdfFile = null;
      designUploadState.fontFiles = [];
      designUploadState.captured = [];
      designUploadState.fontFamilies = new Map();
      if (designPdfInput) designPdfInput.value = "";
      if (designFontInput) designFontInput.value = "";
      if (designCaptureNote) designCaptureNote.classList.add("hidden");
      renderCapturedList();
    }
    try {
      const record = await designUploadLoad(templateId);
      if (!record) {
        if (designUploadStatus) designUploadStatus.classList.add("hidden");
        return;
      }
      showDesignUploadStatus(record);
      if (
        !designUploadState.pdfFile &&
        !designUploadState.captured.length &&
        (record.captured || []).length
      ) {
        designUploadState.captured = record.captured;
        renderCapturedList();
      }
    } catch (err) {
      // storage unavailable — the panel still works for this session
    }
  }

  // =========================================================================
  // Direct preview editing (owner, 2026-12-15 night): no need to go
  // inside "এখানে এডিট করুন" — tap a photo/text right on the editor
  // preview. Public mode: text tap opens that text's editor popup,
  // photo tap opens the photo editor (as before), and the এডিট করুন
  // button is gone. Admin (সাজানো) mode: text tap selects it — blue
  // box with corner handles (his screenshot) — drag moves it, a
  // corner handle scales the font, and the small toolbar changes
  // font / size / colour or opens the text editor. Everything saves
  // to draft.textStyles, so mosaic, preview, popups and HD export
  // all show the same position/size/font.
  // =========================================================================
  let adminTextSelection = null; // {key, field, el, sheet, box}
  let adminTextToolbar = null;

  function isAdminMode() {
    return state.viewMode === "arrange" && isOwnerUser(state.user);
  }

  // "ঠিক আছে" save button (owner, 2026-12-15 22:32): replaces the
  // admin "এখানে এডিট করুন" button. It sits light/disabled until
  // he edits something (move / scale / font / colour / text), then
  // turns active; clicking it saves the design as-is (snapshot in
  // the draft, persisted to localStorage) so reopening shows the
  // saved edit, and the button goes light again. Public mode
  // never sees it.
  function markAdminDirty(draft) {
    if (!draft) return;
    draft.adminDirty = true;
    syncAdminSaveBtn();
  }

  function syncAdminSaveBtn() {
    if (!editDesignBtn) return;
    const draft = state.activeTemplateId
      ? state.drafts[state.activeTemplateId]
      : null;
    const dirty = Boolean(draft && draft.adminDirty);
    editDesignBtn.classList.toggle("hidden", !isAdminMode());
    editDesignBtn.classList.toggle("is-idle", !dirty);
    editDesignBtn.classList.toggle("is-active", dirty);
    editDesignBtn.disabled = !dirty;
    editDesignBtn.setAttribute("aria-disabled", dirty ? "false" : "true");
  }

  function saveAdminDesign() {
    if (!isAdminMode()) return;
    const templateId = state.activeTemplateId;
    const draft = getOrCreateDraft(templateId);
    if (!draft || !draft.adminDirty) return;
    if (adminTextSelection && adminTextSelection.editing) {
      commitAdminInlineEdit();
    }
    const snapshot = {
      textStyles: cloneJson(draft.textStyles || {}),
      slotStyles: cloneJson(draft.slotStyles || {}),
      details: cloneJson(draft.details || {}),
      fontRoles: { ...(fontOverrides[templateId] || {}) },
      savedAt: new Date().toISOString(),
    };
    ADMIN_SAVED_TEXT_FIELDS.forEach((k) => {
      if (draft[k] !== undefined) snapshot[k] = draft[k];
    });
    // The dedicated store is the save. If the write cannot be
    // verified, stay dirty/active — never go light on a save that
    // did not actually persist (that was the 22:53 complaint).
    if (!persistAdminSaved(templateId, snapshot)) {
      syncAdminSaveBtn();
      return;
    }
    draft.adminSaved = cloneJson(snapshot);
    draft.adminDirty = false;
    draft.touched = true;
    saveStateToStorage();
    syncAdminSaveBtn();
    renderLivePreview();
    renderGallery();
  }

  // Alignment options (owner, 2026-12-15 23:41): one panel
  // button showing the current state; tapping it opens a small
  // popup holding বাম/মাঝ/ডান, picking one applies and closes.
  const ALIGN_OPTIONS = [
    { value: "left", label: "বামে", lines: '<path d="M4 6h16M4 12h10M4 18h13"/>' },
    { value: "center", label: "মাঝখানে", lines: '<path d="M4 6h16M7 12h10M5.5 18h13"/>' },
    { value: "right", label: "ডানে", lines: '<path d="M4 6h16M10 12h10M7 18h13"/>' },
  ];
  const alignIconSvg = (value) => {
    const opt = ALIGN_OPTIONS.find((o) => o.value === value) || ALIGN_OPTIONS[1];
    return `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">${opt.lines}</svg>`;
  };
  let openAlignMenu = null;
  function closeAlignMenu() {
    if (openAlignMenu) { openAlignMenu.remove(); openAlignMenu = null; }
    if (adminTextToolbar) {
      const btn = adminTextToolbar.querySelector('[data-att="align"]');
      if (btn) btn.setAttribute("aria-expanded", "false");
    }
  }
  document.addEventListener("pointerdown", (e) => {
    if (openAlignMenu && !openAlignMenu.contains(e.target) &&
        !(e.target.closest && e.target.closest('[data-att="align"]'))) closeAlignMenu();
  }, true);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAlignMenu();
  });
  function toggleAlignMenu(btn) {
    const wasOpen = Boolean(openAlignMenu);
    closeAlignMenu();
    if (wasOpen || !adminTextSelection) return;
    const draft = getOrCreateDraft(state.activeTemplateId);
    const st = draft ? adminTextStyleOf(draft, adminTextSelection.key) : null;
    const current = (st && st.align) || "center";
    const menu = document.createElement("div");
    menu.className = "att-align-menu";
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", "লাইন সাজানো");
    ALIGN_OPTIONS.forEach((opt) => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "att-align-item" + (opt.value === current ? " is-current" : "");
      item.setAttribute("role", "menuitemradio");
      item.setAttribute("aria-checked", opt.value === current ? "true" : "false");
      item.setAttribute("aria-label", opt.label);
      item.dataset.alignOption = opt.value;
      item.innerHTML = `<span class="att-align-check">${opt.value === current ? "✓" : ""}</span>${alignIconSvg(opt.value)}<span>${opt.label}</span>`;
      item.addEventListener("click", () => {
        closeAlignMenu();
        if (!adminTextSelection) return;
        const d = getOrCreateDraft(state.activeTemplateId);
        if (!d) return;
        ensureTextStyle(d, adminTextSelection.key).align = opt.value;
        commitAdminTextStyle();
      });
      menu.appendChild(item);
    });
    document.body.appendChild(menu);
    openAlignMenu = menu;
    btn.setAttribute("aria-expanded", "true");
    const r = btn.getBoundingClientRect();
    const mw = menu.offsetWidth;
    menu.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - mw - 8))}px`;
    const mh = menu.offsetHeight;
    menu.style.top = (r.bottom + mh + 8 <= window.innerHeight)
      ? `${r.bottom + 6}px`
      : `${Math.max(8, r.top - mh - 6)}px`;
  }


  // Undo / redo (owner, 2026-12-15 23:41-23:42): two separate
  // panel icons — পেছনে (undo) and সামনে (redo). Each step is a
  // snapshot of the draft's editable admin state (text styles,
  // slot styles, details, text fields), kept per template for
  // the session. Continuous gestures (drag, scale, colour) count
  // as ONE step via a group key that ends on pointerup/change.
  const adminHistoryByTemplate = {};
  function adminHistorySnapshot(draft) {
    const snap = {
      textStyles: cloneJson(draft.textStyles || {}),
      slotStyles: cloneJson(draft.slotStyles || {}),
      details: cloneJson(draft.details || {}),
      fields: {},
    };
    ADMIN_SAVED_TEXT_FIELDS.forEach((k) => {
      if (draft[k] !== undefined) snap.fields[k] = draft[k];
    });
    return snap;
  }
  function adminHistory(draft) {
    const id = state.activeTemplateId;
    if (!adminHistoryByTemplate[id]) {
      adminHistoryByTemplate[id] = {
        undo: [], redo: [], group: null,
        last: draft ? adminHistorySnapshot(draft) : null,
      };
    }
    return adminHistoryByTemplate[id];
  }
  function recordAdminHistory(draft, group) {
    if (!draft) return;
    const h = adminHistory(draft);
    const snap = adminHistorySnapshot(draft);
    if (h.last && JSON.stringify(snap) === JSON.stringify(h.last)) return;
    if (!(group && h.group === group)) {
      if (h.last) h.undo.push(h.last);
      if (h.undo.length > 60) h.undo.shift();
      h.redo = [];
    }
    h.group = group || null;
    h.last = snap;
  }
  function endAdminHistoryGroup() {
    const h = adminHistoryByTemplate[state.activeTemplateId];
    if (h) h.group = null;
  }
  function applyAdminHistory(dir) {
    const draft = getOrCreateDraft(state.activeTemplateId);
    if (!draft) return;
    const h = adminHistory(draft);
    const from = dir === "undo" ? h.undo : h.redo;
    const to = dir === "undo" ? h.redo : h.undo;
    if (!from.length) return;
    to.push(adminHistorySnapshot(draft));
    const snap = from.pop();
    draft.textStyles = cloneJson(snap.textStyles || {});
    draft.slotStyles = cloneJson(snap.slotStyles || {});
    draft.details = cloneJson(snap.details || {});
    ADMIN_SAVED_TEXT_FIELDS.forEach((k) => {
      if (snap.fields && snap.fields[k] !== undefined) draft[k] = snap.fields[k];
    });
    h.group = null;
    h.last = adminHistorySnapshot(draft);
    draft.touched = true;
    markAdminDirty(draft);
    saveStateToStorage();
    const key = adminTextSelection ? adminTextSelection.key : null;
    renderLivePreview();
    renderGallery();
    if (key && previewStage) {
      const el = previewStage.querySelector(`[data-admin-text-key="${key}"]`);
      const sheet = previewStage.firstElementChild;
      if (el && sheet) selectAdminText(el, sheet);
      else clearAdminTextSelection();
    }
    syncAdminToolbar();
  }

  function ensureAdminTextToolbar() {
    if (adminTextToolbar) return adminTextToolbar;
    const bar = document.createElement("div");
    bar.className = "admin-text-toolbar hidden";
    bar.id = "adminTextToolbar";
    // One-line panel (owner, 2026-12-15 22:44-23:48): undo /
    // redo icons, Aa font, colour, ONE alignment button (বাম/
    // মাঝ/ডান live inside its popup — 23:41), ডিলিট / রিসেট —
    // everything on ONE line (sideways scroll on a phone,
    // never wrapping down). Classic/Deco/Bubble, লেখা বদল,
    // arrows, A−/A+ (23:30), stroke/shadow sliders + stroke
    // colour (23:42) and the boxed-Aa background button
    // (23:48) were removed on his word; inline typing and
    // drag/scale handles stay.
    bar.innerHTML = `
      <button type="button" class="att-btn att-undo" data-att="undo" aria-label="পেছনে" title="পেছনে"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg></button>
      <button type="button" class="att-btn att-redo" data-att="redo" aria-label="সামনে" title="সামনে"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/></svg></button>
      <span class="att-aa-host"></span>
      <input type="color" class="att-color" data-att="color" aria-label="রঙ" value="#7f1d2d">
      <button type="button" class="att-btn att-align" data-att="align" data-align="center" aria-label="লাইন সাজানো: মাঝখানে" aria-haspopup="menu" aria-expanded="false"></button>
      <button type="button" class="att-btn att-delete" data-att="delete">ডিলিট</button>
      <button type="button" class="att-btn att-reset" data-att="reset">রিসেট</button>
      <span class="att-confirm hidden" data-att="confirm">
        <span>মুছবেন?</span>
        <button type="button" class="att-btn" data-att="reset-yes">হ্যাঁ</button>
        <button type="button" class="att-btn" data-att="reset-no">না</button>
      </span>`;
    // Aa font button opens the custom list where every font name
    // is written in its own style (owner, 2026-12-15 23:27).
    const fontDropdown = createFontDropdown({
      id: "admin-att-font",
      buttonClass: "att-aa",
      dataAtt: "font",
      ariaLabel: "ফন্ট",
      options: () => Object.keys(FONT_ROLE_STACKS),
      value: () => {
        const draft = state.activeTemplateId ? getOrCreateDraft(state.activeTemplateId) : null;
        const st = draft && adminTextSelection ? adminTextStyleOf(draft, adminTextSelection.key) : null;
        return (st && st.font) || "Great Vibes";
      },
      buttonHtml: () => "Aa",
      onPick: (name) => {
        if (!adminTextSelection) return;
        const draft = getOrCreateDraft(state.activeTemplateId);
        if (!draft) return;
        ensureTextStyle(draft, adminTextSelection.key).font = name;
        commitAdminTextStyle();
      },
    });
    bar.querySelector(".att-aa-host").appendChild(fontDropdown.el);
    bar._fontDropdown = fontDropdown;
    if (previewStage && previewStage.parentNode) {
      previewStage.parentNode.insertBefore(bar, previewStage.nextSibling);
    }
    bar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-att]");
      if (!btn || !adminTextSelection) return;
      const act = btn.dataset.att;
      const draft = getOrCreateDraft(state.activeTemplateId);
      if (!draft) return;
      if (act === "undo" || act === "redo") {
        applyAdminHistory(act);
      } else if (act === "align") {
        toggleAlignMenu(btn);
      } else if (act === "reset" || act === "delete") {
        // Delete-type action: হ্যাঁ/না confirmation first (standing rule).
        const conf = bar.querySelector('[data-att="confirm"]');
        conf.dataset.mode = act;
        conf.classList.remove("hidden");
      } else if (act === "reset-no") {
        bar.querySelector('[data-att="confirm"]').classList.add("hidden");
      } else if (act === "reset-yes") {
        const conf = bar.querySelector('[data-att="confirm"]');
        conf.classList.add("hidden");
        if (conf.dataset.mode === "delete") {
          ensureTextStyle(draft, adminTextSelection.key).deleted = true;
        } else if (draft.textStyles) {
          delete draft.textStyles[adminTextSelection.key];
        }
        draft.touched = true;
        markAdminDirty(draft);
        recordAdminHistory(draft);
        saveStateToStorage();
        renderLivePreview();
        syncAdminToolbar();
      }
    });
    bar.querySelector('[data-att="color"]').addEventListener("input", (e) => {
      if (!adminTextSelection) return;
      const draft = getOrCreateDraft(state.activeTemplateId);
      if (!draft) return;
      ensureTextStyle(draft, adminTextSelection.key).color = e.target.value;
      commitAdminTextStyle("color");
    });
    bar.querySelector('[data-att="color"]').addEventListener("change", endAdminHistoryGroup);
    adminTextToolbar = bar;
    return bar;
  }

  function clampTextScale(v) {
    return Math.max(0.3, Math.min(3, Math.round(v * 1000) / 1000));
  }

  function ensureTextStyle(draft, key) {
    if (!draft.textStyles || typeof draft.textStyles !== "object") draft.textStyles = {};
    if (!draft.textStyles[key]) draft.textStyles[key] = { dx: 0, dy: 0, scale: 1 };
    return draft.textStyles[key];
  }

  function commitAdminTextStyle(group) {
    if (!adminTextSelection) return;
    const draft = getOrCreateDraft(state.activeTemplateId);
    if (!draft) return;
    draft.touched = true;
    markAdminDirty(draft);
    recordAdminHistory(draft, group);
    saveStateToStorage();
    const st = adminTextStyleOf(draft, adminTextSelection.key);
    // Re-apply from scratch so a removed font/colour also clears.
    adminTextSelection.el.style.transform = "";
    adminTextSelection.el.style.fontFamily = adminTextSelection.el.dataset.origFont || "";
    adminTextSelection.el.style.color = adminTextSelection.el.dataset.origColor || "";
    adminTextSelection.el.style.width = adminTextSelection.el.dataset.origWidth || "";
    adminTextSelection.el.style.maxWidth = "";
    adminTextSelection.el.style.whiteSpace = "";
    adminTextSelection.el.style.overflowWrap = "";
    adminTextSelection.el.style.textAlign = "";
    adminTextSelection.el.style.backgroundColor = "";
    adminTextSelection.el.style.padding = "";
    adminTextSelection.el.style.borderRadius = "";
    adminTextSelection.el.style.textShadow = "";
    adminTextSelection.el.style.letterSpacing = "";
    adminTextSelection.el.style.webkitTextStroke = "";
    applyAdminTextStyle(adminTextSelection.el, st);
    positionAdminSelectionBox();
    syncAdminToolbar();
  }

  function syncAdminToolbar() {
    const bar = ensureAdminTextToolbar();
    if (!adminTextSelection) {
      bar.classList.add("hidden");
      return;
    }
    bar.classList.remove("hidden");
    const draft = getOrCreateDraft(state.activeTemplateId);
    const st = draft ? adminTextStyleOf(draft, adminTextSelection.key) : null;
    if (bar._fontDropdown) bar._fontDropdown.refresh();
    if (st && st.color) bar.querySelector('[data-att="color"]').value = st.color;
    const alignName = (st && st.align) || "center";
    const alignBtn = bar.querySelector('[data-att="align"]');
    const alignOpt = ALIGN_OPTIONS.find((o) => o.value === alignName) || ALIGN_OPTIONS[1];
    alignBtn.dataset.align = alignOpt.value;
    alignBtn.innerHTML = alignIconSvg(alignOpt.value);
    alignBtn.setAttribute("aria-label", `লাইন সাজানো: ${alignOpt.label}`);
    alignBtn.title = alignOpt.label;
    const h = draft ? adminHistory(draft) : null;
    bar.querySelector('[data-att="undo"]').disabled = !(h && h.undo.length);
    bar.querySelector('[data-att="redo"]').disabled = !(h && h.redo.length);
  }

  function positionAdminSelectionBox() {
    if (!adminTextSelection) return;
    const { el, sheet, box } = adminTextSelection;
    const sr = sheet.getBoundingClientRect();
    // Box = exactly the text (owner, 2026-12-15 22:34): union of
    // the glyph rects, not the element's full layout box. Once a
    // width is set by dragging, the element box IS the text box.
    let er = el.getBoundingClientRect();
    const draft = state.activeTemplateId ? state.drafts[state.activeTemplateId] : null;
    const st = draft ? adminTextStyleOf(draft, adminTextSelection.key) : null;
    if (!(st && Number(st.width) > 0) && el.textContent.trim()) {
      try {
        const range = document.createRange();
        range.selectNodeContents(el);
        const rects = [...range.getClientRects()].filter((r) => r.width > 0 && r.height > 0);
        if (rects.length) {
          const left = Math.min(...rects.map((r) => r.left));
          const top = Math.min(...rects.map((r) => r.top));
          const right = Math.max(...rects.map((r) => r.right));
          const bottom = Math.max(...rects.map((r) => r.bottom));
          er = { left, top, width: right - left, height: bottom - top };
        }
      } catch (e) { /* fall back to element rect */ }
    }
    const sw = sr.width || sheet.offsetWidth || 400;
    const sh = sr.height || sheet.offsetHeight || 400;
    box.style.left = `${(((er.left - sr.left) / sw) * 100).toFixed(3)}%`;
    box.style.top = `${(((er.top - sr.top) / sh) * 100).toFixed(3)}%`;
    box.style.width = `${((er.width / sw) * 100).toFixed(3)}%`;
    box.style.height = `${((er.height / sh) * 100).toFixed(3)}%`;
  }

  function clearAdminTextSelection() {
    if (adminTextSelection && adminTextSelection.editing) commitAdminInlineEdit();
    if (adminTextSelection && adminTextSelection.box) adminTextSelection.box.remove();
    adminTextSelection = null;
    closeAlignMenu();
    if (adminTextToolbar) adminTextToolbar.classList.add("hidden");
  }

  // NO photo-placeholder selection in the main design (owner,
  // 2026-12-19 evening, screenshot): tapping a photo there must
  // not show a blue box / corner handles / rotate arrows /
  // ডিলিট-রিসেট tools, and the frame/placeholder never moves or
  // rotates there — admin included. Photo move/zoom/rotate
  // happens only inside the photo popup; a tap on the photo in
  // the main design opens that popup directly (builder tap
  // handler). Text selection/edit/delete below is unchanged.
  // Previously saved slotStyles still render/export as before.

  function selectAdminText(el, sheet) {
    clearAdminTextSelection();
    if (getComputedStyle(sheet).position === "static") sheet.style.position = "relative";
    const box = document.createElement("div");
    box.className = "admin-text-selection";
    ["nw", "ne", "sw", "se", "w", "e"].forEach((corner) => {
      const h = document.createElement("span");
      h.className = `admin-text-handle handle-${corner}`;
      h.dataset.corner = corner;
      box.appendChild(h);
    });
    sheet.appendChild(box);
    adminTextSelection = {
      key: el.dataset.adminTextKey,
      field: el.dataset.adminTextField,
      el,
      sheet,
      box,
    };
    positionAdminSelectionBox();
    syncAdminToolbar();
    wireAdminSelectionDrag();
  }

  // Inline text editing inside the selection box (owner,
  // 2026-12-15 night): with the four-corner box showing, typing
  // happens right there — Enter drops to a new line, the text is
  // edited in place. Entry: toolbar লেখা বদল, double-click, or a
  // second tap on the already-selected text. Blur/Esc commits to
  // the draft field, so mosaic/preview/popups/export all carry
  // the same multiline text. Date texts keep the wheel popup.
  function startAdminInlineEdit() {
    const sel = adminTextSelection;
    if (!sel || sel.editing) return;
    if (sel.field === "date") {
      openTextEditPopup(sel.field);
      return;
    }
    sel.editing = true;
    const el = sel.el;
    el.contentEditable = "true";
    el.spellcheck = false;
    el.classList.add("admin-inline-editing", "has-line-breaks");
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    const selObj = window.getSelection();
    if (selObj) {
      selObj.removeAllRanges();
      selObj.addRange(range);
    }
    positionAdminSelectionBox();
  }

  function commitAdminInlineEdit() {
    const sel = adminTextSelection;
    if (!sel || !sel.editing) return;
    sel.editing = false;
    const el = sel.el;
    el.contentEditable = "false";
    el.classList.remove("admin-inline-editing");
    const value = (el.innerText || el.textContent || "")
      .replace(/\r\n?/g, "\n")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    el.textContent = value;
    el.classList.toggle("has-line-breaks", value.includes("\n"));
    const draft = getOrCreateDraft(state.activeTemplateId);
    if (draft) {
      if (sel.field.startsWith("detail:")) {
        if (!draft.details) draft.details = {};
        draft.details[sel.field.slice("detail:".length)] = value;
      } else {
        draft[sel.field] = value;
      }
      draft.touched = true;
      markAdminDirty(draft);
      recordAdminHistory(draft);
      saveStateToStorage();
    }
    positionAdminSelectionBox();
    syncAdminToolbar();
  }

  function wireAdminInlineEdit(el) {
    el.addEventListener("keydown", (e) => {
      if (!adminTextSelection || !adminTextSelection.editing ||
          adminTextSelection.el !== el) return;
      e.stopPropagation();
      if (e.key === "Enter") {
        e.preventDefault();
        if (!document.execCommand || !document.execCommand("insertLineBreak")) {
          document.execCommand && document.execCommand("insertText", false, "\n");
        }
        positionAdminSelectionBox();
      } else if (e.key === "Escape") {
        e.preventDefault();
        el.blur();
      }
    });
    el.addEventListener("input", () => {
      if (adminTextSelection && adminTextSelection.editing &&
          adminTextSelection.el === el) positionAdminSelectionBox();
    });
    el.addEventListener("paste", (e) => {
      if (!adminTextSelection || !adminTextSelection.editing ||
          adminTextSelection.el !== el) return;
      e.preventDefault();
      const text = (e.clipboardData || window.clipboardData).getData("text/plain");
      document.execCommand("insertText", false, text);
    });
    el.addEventListener("blur", () => {
      if (adminTextSelection && adminTextSelection.editing &&
          adminTextSelection.el === el) commitAdminInlineEdit();
    });
  }

  function wireAdminSelectionDrag() {
    const sel = adminTextSelection;
    if (!sel) return;
    sel.box.querySelectorAll(".admin-text-handle").forEach((handle) => {
      handle.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const draft = getOrCreateDraft(state.activeTemplateId);
        if (!draft) return;
        const st = ensureTextStyle(draft, sel.key);
        if (handle.dataset.corner === "e" || handle.dataset.corner === "w") {
          // Side handles drag the box WIDTH: wider = one line,
          // narrower = wraps to two (normal text wrap).
          const sheetW = sel.sheet.getBoundingClientRect().width || sel.sheet.offsetWidth || 400;
          const startW = Number(st.width) > 0
            ? Number(st.width)
            : sel.el.getBoundingClientRect().width / sheetW;
          const startX = e.clientX;
          const dir = handle.dataset.corner === "e" ? 1 : -1;
          const moveW = (ev) => {
            st.width = Math.max(0.05, Math.min(1,
              Math.round((startW + dir * (ev.clientX - startX) / sheetW) * 10000) / 10000));
            commitAdminTextStyle("drag");
          };
          const upW = () => {
            endAdminHistoryGroup();
            document.removeEventListener("pointermove", moveW);
            document.removeEventListener("pointerup", upW);
          };
          document.addEventListener("pointermove", moveW);
          document.addEventListener("pointerup", upW);
          return;
        }
        const startScale = Number(st.scale) || 1;
        const er = sel.el.getBoundingClientRect();
        const cx = er.left + er.width / 2;
        const cy = er.top + er.height / 2;
        const startDist = Math.hypot(e.clientX - cx, e.clientY - cy);
        const startX = e.clientX;
        const startY = e.clientY;
        const move = (ev) => {
          const dist = Math.hypot(ev.clientX - cx, ev.clientY - cy);
          st.scale = clampTextScale(
            startDist > 4
              ? startScale * (dist / startDist)
              : startScale + ((ev.clientX - startX) + (ev.clientY - startY)) / 200
          );
          commitAdminTextStyle("drag");
        };
        const up = () => {
          endAdminHistoryGroup();
          document.removeEventListener("pointermove", move);
          document.removeEventListener("pointerup", up);
        };
        document.addEventListener("pointermove", move);
        document.addEventListener("pointerup", up);
      });
    });
  }

  function wirePreviewDirectEdit(sheet, tpl, draft) {
    sheet.querySelectorAll("[data-admin-text-key]").forEach((el) => {
      el.classList.add("preview-text-tap");
      el.addEventListener("click", (e) => {
        if (isAdminMode()) return; // selection happens on pointerdown
        e.stopPropagation();
        openTextEditPopup(el.dataset.adminTextField);
      });
      wireAdminInlineEdit(el);
      el.addEventListener("dblclick", (e) => {
        if (!isAdminMode()) return;
        e.stopPropagation();
        if (!adminTextSelection || adminTextSelection.el !== el) {
          selectAdminText(el, sheet);
        }
        startAdminInlineEdit();
      });
      el.addEventListener("pointerdown", (e) => {
        if (!isAdminMode()) return;
        if (adminTextSelection && adminTextSelection.editing &&
            adminTextSelection.el === el) return; // caret placement
        e.preventDefault();
        const wasSelected = Boolean(adminTextSelection &&
          adminTextSelection.el === el);
        selectAdminText(el, sheet);
        const d = getOrCreateDraft(state.activeTemplateId);
        if (!d) return;
        const st = ensureTextStyle(d, el.dataset.adminTextKey);
        const startDx = Number(st.dx) || 0;
        const startDy = Number(st.dy) || 0;
        const startX = e.clientX;
        const startY = e.clientY;
        const sheetW = sheet.getBoundingClientRect().width || sheet.offsetWidth || 400;
        let moved = false;
        const move = (ev) => {
          const ddx = (ev.clientX - startX) / sheetW;
          const ddy = (ev.clientY - startY) / sheetW;
          if (Math.abs(ev.clientX - startX) + Math.abs(ev.clientY - startY) > 3) moved = true;
          if (!moved) return;
          st.dx = Math.round((startDx + ddx) * 10000) / 10000;
          st.dy = Math.round((startDy + ddy) * 10000) / 10000;
          commitAdminTextStyle("drag");
        };
        const up = () => {
          endAdminHistoryGroup();
          document.removeEventListener("pointermove", move);
          document.removeEventListener("pointerup", up);
          // Second tap on the already-boxed text: type right there.
          if (wasSelected && !moved) startAdminInlineEdit();
        };
        document.addEventListener("pointermove", move);
        document.addEventListener("pointerup", up);
      });
    });
    sheet.addEventListener("keydown", (e) => {
      if (!isAdminMode() || !adminTextSelection || adminTextSelection.editing) return;
      const dirs = { ArrowLeft: [-0.005, 0], ArrowRight: [0.005, 0], ArrowUp: [0, -0.005], ArrowDown: [0, 0.005] };
      if (!dirs[e.key]) return;
      e.preventDefault();
      const d = getOrCreateDraft(state.activeTemplateId);
      if (!d) return;
      const st = ensureTextStyle(d, adminTextSelection.key);
      st.dx = (Number(st.dx) || 0) + dirs[e.key][0];
      st.dy = (Number(st.dy) || 0) + dirs[e.key][1];
      commitAdminTextStyle();
    });
    sheet.addEventListener("pointerdown", (e) => {
      if (!isAdminMode()) return;
      if (e.target === sheet || e.target.classList.contains("artwork-overlay") ||
          e.target.classList.contains("artwork-bg")) {
        clearAdminTextSelection();
      }
    });
  }

  function renderLivePreview() {
    clearLiveTimers();
    const tpl = getTemplateById(state.activeTemplateId);
    const draft = getOrCreateDraft(state.activeTemplateId);
    if (!tpl || !draft) return;

    clearAdminTextSelection();
    previewStage.innerHTML = "";
    const sheet = buildArtworkElement(tpl, draft, {
      isThumb: false,
      bindLiveTimers: true,
      interactiveDrag: tpl.category === "frame",
      onPhotoTap: (slotIndex) => openPhotoEditor(slotIndex),
    });
    previewStage.appendChild(sheet);
    if (isAdminMode()) {
      // Deleted elements stay faintly visible/selectable ONLY in
      // the admin preview, so রিসেট can bring them back; thumbs,
      // public view and HD export never show them.
      sheet.querySelectorAll(".admin-deleted").forEach((el) => {
        el.style.display = "";
        el.classList.add("admin-deleted-ghost");
      });
    }
    wirePreviewDirectEdit(sheet, tpl, draft);
    syncAdminSaveBtn();
  }

  // =========================================================================
  // 9. Canvas 300 DPI & Multi-Page PDF Exporter (with Zoom/Drag, Themes, Fonts & QR)
  // =========================================================================
  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = (err) => reject(err);
      img.src = src;
    });
  }

  // HD export mirror of the admin slot style (owner, 2026-12-15
  // 22:55): renderArtworkToCanvas publishes the draft's
  // photoTransforms + slotStyles here; a photo draw whose
  // transform object is slot i's gets slot i's size/rotation/
  // position, exactly as the DOM sheet shows it.
  let activeExportSlot = null;
  function exportSlotStyleFor(transform) {
    if (!activeExportSlot || !transform) return null;
    const idx = activeExportSlot.transforms.indexOf(transform);
    if (idx < 0) return null;
    const st = activeExportSlot.slotStyles[idx];
    return st && typeof st === "object" ? st : null;
  }

  function drawRoundedImageCover(ctx, img, x, y, w, h, radius, transform = null, skipSlot = false) {
    const slotSt = skipSlot ? null : exportSlotStyleFor(transform);
    if (slotSt && slotSt.deleted) return;
    if (slotSt) {
      const scale = Number(slotSt.scale) || 1;
      const rotate = Number(slotSt.rotate) || 0;
      const cx = x + w / 2 + (Number(slotSt.dx) || 0) * activeExportSlot.width;
      const cy = y + h / 2 + (Number(slotSt.dy) || 0) * activeExportSlot.width;
      ctx.save();
      ctx.translate(cx, cy);
      if (rotate) ctx.rotate((rotate * Math.PI) / 180);
      drawRoundedImageCover(ctx, img, (-w * scale) / 2, (-h * scale) / 2,
        w * scale, h * scale, radius, transform, true);
      ctx.restore();
      return;
    }
    const zoom = transform && transform.zoom ? transform.zoom : 1;
    const offsetX = transform && transform.offsetX ? transform.offsetX : 0;
    const offsetY = transform && transform.offsetY ? transform.offsetY : 0;
    const rotation = transform && transform.rotation ? normalizeRotation(transform.rotation) : 0;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.clip();

    // Free rotation is pure (no swapped-dims cover trick), exactly
    // like the DOM preview: cover base from the box itself, then
    // rotate by whatever angle the customer set.
    const tw = w;
    const th = h;

    const imgRatio = img.width / img.height;
    const boxRatio = tw / th;
    let baseW = tw;
    let baseH = th;
    if (imgRatio > boxRatio) {
      baseH = th;
      baseW = th * imgRatio;
    } else {
      baseW = tw;
      baseH = tw / imgRatio;
    }

    const drawW = baseW * zoom;
    const drawH = baseH * zoom;

    if (rotation) {
      const cx = x + w / 2 + (offsetX / 100) * w;
      const cy = y + h / 2 + (offsetY / 100) * h;
      ctx.translate(cx, cy);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    } else {
      const drawX = x + (w - drawW) / 2 + (offsetX / 100) * w;
      const drawY = y + (h - drawH) / 2 + (offsetY / 100) * h;
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
    }
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = "rgba(15, 23, 42, 0.1)";
    ctx.lineWidth = Math.max(2, Math.round(w * 0.003));
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.stroke();
    ctx.restore();
  }


  function wrapCanvasText(ctx, text, maxWidth) {
    // Enter line breaks (owner, 2026-12-15 night) are hard breaks:
    // wrap each paragraph separately, keep empty lines.
    const lines = [];
    String(text).split("\n").forEach((para) => {
      const wrapped = wrapCanvasParagraph(ctx, para, maxWidth);
      if (wrapped.length) lines.push(...wrapped);
      else lines.push("");
    });
    return lines;
  }

  function wrapCanvasParagraph(ctx, text, maxWidth) {
    const words = text.split(/\s+/).filter(Boolean);
    const lines = [];
    let current = "";
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  async function renderArtworkToCanvas(tpl, data) {
    const isFrame = tpl.category === "frame";
    let orientation = data.orientation || tpl.orientation || "vertical";
    if (tpl.artwork) orientation = tpl.artworkOrientation || "vertical"; // artwork keeps its own direction
    const sizeObj = isFrame ? getOrientedFrameSize(tpl.sizeId, orientation) : null;

    const width = isFrame
      ? Math.round(sizeObj.widthIn * PRINT_DPI)
      : orientation === "landscape"
        ? 1754
        : 1240;
    const height = isFrame
      ? Math.round(sizeObj.heightIn * PRINT_DPI)
      : orientation === "landscape"
        ? 1240
        : 1754;
    const pageW = isFrame
      ? Number((sizeObj.widthIn * 72).toFixed(2))
      : orientation === "landscape"
        ? 842
        : 595;
    const pageH = isFrame
      ? Number((sizeObj.heightIn * 72).toFixed(2))
      : orientation === "landscape"
        ? 595
        : 842;

    const u = Math.min(width, height) / 1240;
    activeExportSlot = {
      transforms: Array.isArray(data.photoTransforms) ? data.photoTransforms : [],
      slotStyles: data.slotStyles && typeof data.slotStyles === "object" ? data.slotStyles : {},
      width,
    };
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    // Admin text styling in the HD export (owner, 2026-12-15
    // night): every layout below draws its texts with fillText, so
    // the override is mirrored here in one place — a drawn string
    // that matches an overridden field's value (or a wrapped line
    // of it) is translated by dx/dy (fractions of the sheet width,
    // same as the DOM cqw), scaled about its anchor, and re-fonted
    // / re-coloured when the owner set those. No override = the
    // original fillText, untouched.
    {
      // (block kept scoped; wrapper below also splits Enter
      // line breaks even when there is no admin override)
      const fieldValue = (field) => {
        if (field.startsWith("detail:")) {
          return ((data.details || {})[field.slice(7)] || "").trim();
        }
        return (data[field] || "").trim();
      };
      const styled = ADMIN_TEXT_FIELDS
        .map(({ cls, field }) => ({ st: adminTextStyleOf(data, cls), value: fieldValue(field) }))
        .concat(Object.keys(data.textStyles && typeof data.textStyles === "object" ? data.textStyles : {})
          .filter((k) => k.startsWith("detail:"))
          .map((k) => ({ st: adminTextStyleOf(data, k), value: fieldValue(k) })))
        .filter((x) => x.st && x.value);
      {
        const origFillText = ctx.fillText.bind(ctx);
        ctx.fillText = (text, x, y, maxWidth) => {
          // Enter line breaks draw as real lines, same anchor.
          if (String(text).includes("\n")) {
            const lines = String(text).split("\n");
            const m = ctx.font.match(/(\d+(?:\.\d+)?)px/);
            const pitch = (m ? Number(m[1]) : 16) * 1.15;
            const startY = ctx.textBaseline === "middle"
              ? y - ((lines.length - 1) / 2) * pitch
              : y;
            lines.forEach((line, i) => {
              if (line) ctx.fillText(line, x, startY + i * pitch, maxWidth);
            });
            return;
          }
          const t = String(text).trim();
          const hit = t && styled.find((x2) => x2.value === t ||
            x2.value.split("\n").some((ln) => ln.trim() === t) ||
            x2.value.includes(t));
          if (!hit) return origFillText(text, x, y, maxWidth);
          const st = hit.st;
          if (st.deleted) return;
          ctx.save();
          ctx.translate(x + (Number(st.dx) || 0) * width, y + (Number(st.dy) || 0) * width);
          const sc = Number(st.scale) || 1;
          if (sc !== 1) ctx.scale(sc, sc);
          if (st.font && FONT_ROLE_STACKS[st.font]) {
            const m = ctx.font.match(/^(.*?)(\d+(?:\.\d+)?)px\s+.*$/);
            if (m) ctx.font = `${m[1]}${m[2]}px ${FONT_ROLE_STACKS[st.font]}`;
          }
          if (st.color) ctx.fillStyle = st.color;
          // Stroke/shadow (23:42) and boxed-Aa background
          // (23:48) removed: saved values are ignored in
          // export too, so no box is drawn behind the text.
          const drawStyledText = (ln, lx, ly) => {
            origFillText(ln, lx, ly, maxWidth);
          };
          if (Number(st.width) > 0 && hit.value === t) {
            // Box-width wrap in export, same as DOM: wider box =
            // one line, narrower = wrapped lines.
            const maxW = Number(st.width) * width / sc;
            const words = String(text).split(/\s+/).filter(Boolean);
            const lines = [];
            let line = "";
            words.forEach((word) => {
              const trial = line ? `${line} ${word}` : word;
              if (line && ctx.measureText(trial).width > maxW) {
                lines.push(line);
                line = word;
              } else line = trial;
            });
            if (line) lines.push(line);
            const m2 = ctx.font.match(/(\d+(?:\.\d+)?)px/);
            const pitch = (m2 ? Number(m2[1]) : 16) * 1.15;
            // Alignment inside the box (anchor is the box centre).
            if (["left", "center", "right"].includes(st.align)) {
              ctx.textAlign = st.align;
            }
            lines.forEach((ln, i) => {
              const lw = ctx.measureText(ln).width;
              const lx = st.align === "left" ? -maxW / 2
                : st.align === "right" ? maxW / 2 : 0;
              drawStyledText(ln, lx, i * pitch);
            });
          } else {
            drawStyledText(text, 0, 0);
          }
          ctx.restore();
        };
      }
    }

    const themeColors = THEME_PALETTES[data.theme || tpl.defaults.theme || "classic"] || THEME_PALETTES.classic;
    const fontInfo = FONT_CHOICES[data.font || tpl.defaults.font || "hind"] || FONT_CHOICES.hind;
    const fontFamily = fontInfo.canvasFamily;

    // Ensure the webfonts are actually loaded before drawing — otherwise
    // the export silently falls back to system fonts. The role fonts are
    // loaded under the template's resolved names (admin overrides count).
    if (typeof document !== "undefined" && document.fonts && document.fonts.load) {
      try {
        const loads = [
          document.fonts.load(`700 50px ${fontFamily}`),
          document.fonts.load(`600 30px ${fontFamily}`),
          document.fonts.load(`400 30px ${fontFamily}`),
          document.fonts.load('400 30px "Noto Sans Bengali"'),
          document.fonts.load('500 30px "Noto Sans Bengali"'),
          document.fonts.load('600 30px "Noto Sans Bengali"'),
        ];
        if (tpl.fontRoles) {
          Object.keys(tpl.fontRoles).forEach((role) => {
            const name = resolveFontRoleName(tpl, role);
            loads.push(document.fonts.load(`400 60px "${name}"`));
            loads.push(document.fonts.load(`600 60px "${name}"`));
            loads.push(document.fonts.load(`700 60px "${name}"`));
          });
        }
        await Promise.all(loads);
      } catch (e) {
        // Export continues with whatever fonts are available.
      }
    }

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    const pad = Math.round(62 * u);
    const sheetX = pad;
    const sheetY = pad;
    const sheetW = width - pad * 2;
    const sheetH = height - pad * 2;

    ctx.fillStyle = themeColors.bg;
    ctx.beginPath();
    ctx.roundRect(sheetX, sheetY, sheetW, sheetH, Math.round(24 * u));
    ctx.fill();

    ctx.strokeStyle = themeColors.border;
    ctx.lineWidth = Math.max(2, Math.round((isFrame ? 3 : 5) * u));
    ctx.stroke();

    const innerPad = Math.round(62 * u);
    const contentX = sheetX + innerPad;
    const contentW = sheetW - innerPad * 2;
    let photoTopY = sheetY + Math.round(54 * u);

    if (!isFrame) {
      // Locked Headline on Top
      ctx.fillStyle = themeColors.accent;
      ctx.font = `700 ${Math.round(38 * u)}px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.fillText(tpl.lockedHeadline, width / 2, photoTopY + Math.round(26 * u));
      photoTopY += Math.round(70 * u);

      const mediaList = (data.media || tpl.defaults.media).filter((m) => m && m.src);
      const firstMedia = mediaList[0] || tpl.defaults.media[0];
      const coverSrc = firstMedia.type === "video" ? tpl.defaults.media[0].src : firstMedia.src;
      const coverImg = await loadImage(coverSrc);

      const qrHeight = 0; // print QR placeholder removed (review fix)
      const watermarkPad = Math.round(34 * u);

      if (orientation === "landscape") {
        const bodyH = sheetY + sheetH - qrHeight - watermarkPad - Math.round(30 * u) - photoTopY;
        const leftW = Math.round(contentW * 0.48);
        const boxH = Math.min(Math.round(leftW * 0.72), bodyH);
        const boxY = photoTopY + Math.max(0, (bodyH - boxH) / 2);
        drawRoundedImageCover(ctx, coverImg, contentX, boxY, leftW, boxH, Math.round(24 * u));

        const rightX = contentX + leftW + Math.round(48 * u);
        const rightW = contentW - leftW - Math.round(48 * u);
        let ty = photoTopY + Math.round(60 * u);
        ctx.textAlign = "center";
        ctx.fillStyle = themeColors.text;
        ctx.font = `700 ${Math.round(46 * u)}px ${fontFamily}`;
        ctx.fillText((data.name || "").trim() || "নাম", rightX + rightW / 2, ty);
        ty += Math.round(50 * u);

        ctx.fillStyle = themeColors.accent;
        ctx.font = `600 ${Math.round(28 * u)}px ${SMALL_FONT_STACK}`;
        ctx.fillText((data.date || "").trim() || "তারিখ", rightX + rightW / 2, ty);
        ty += Math.round(48 * u);

        if ((data.venue || "").trim()) {
          ctx.fillStyle = themeColors.sub;
          ctx.font = `600 ${Math.round(24 * u)}px ${SMALL_FONT_STACK}`;
          ctx.fillText(`স্থান: ${data.venue.trim()}`, rightX + rightW / 2, ty);
          ty += Math.round(44 * u);
        }

        ctx.fillStyle = themeColors.sub;
        ctx.font = `400 ${Math.round(26 * u)}px ${SMALL_FONT_STACK}`;
        const lines = wrapCanvasText(ctx, (data.message || "").trim() || "বার্তা", rightW - 20).slice(0, 4);
        lines.forEach((line) => {
          ctx.fillText(line, rightX + rightW / 2, ty);
          ty += Math.round(38 * u);
        });
      } else {
        const imgBoxH = Math.round(contentW * 0.65);
        drawRoundedImageCover(ctx, coverImg, contentX, photoTopY, contentW, imgBoxH, Math.round(26 * u));

        let ty = photoTopY + imgBoxH + Math.round(68 * u);
        ctx.textAlign = "center";
        ctx.fillStyle = themeColors.text;
        ctx.font = `700 ${Math.round(48 * u)}px ${fontFamily}`;
        ctx.fillText((data.name || "").trim() || "নাম", width / 2, ty);
        ty += Math.round(52 * u);

        ctx.fillStyle = themeColors.accent;
        ctx.font = `600 ${Math.round(30 * u)}px ${SMALL_FONT_STACK}`;
        ctx.fillText((data.date || "").trim() || "তারিখ", width / 2, ty);
        ty += Math.round(50 * u);

        if ((data.venue || "").trim()) {
          ctx.fillStyle = themeColors.sub;
          ctx.font = `600 ${Math.round(26 * u)}px ${SMALL_FONT_STACK}`;
          ctx.fillText(`স্থান: ${data.venue.trim()}`, width / 2, ty);
          ty += Math.round(48 * u);
        }

        ctx.fillStyle = themeColors.sub;
        ctx.font = `400 ${Math.round(28 * u)}px ${SMALL_FONT_STACK}`;
        const lines = wrapCanvasText(ctx, (data.message || "").trim() || "বার্তা", contentW - 40).slice(0, 3);
        lines.forEach((line) => {
          ctx.fillText(line, width / 2, ty);
          ty += Math.round(40 * u);
        });
      }


      return { canvas, pageW, pageH };
    }

    // Frame Template Rendering (300 DPI at tpl.sizeId)

    // --- Shared helpers for the new design families (canvas) ---
    // No inner shadow inside a photo window (owner, 2026-12-15
    // 22:55) — the HD export draws the photo plain, matching the
    // DOM sheet.

    const drawHeartPath = (cx, cy, s) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy + s * 0.85);
      ctx.bezierCurveTo(cx - s * 1.15, cy + s * 0.1, cx - s * 0.72, cy - s * 0.85, cx, cy - s * 0.28);
      ctx.bezierCurveTo(cx + s * 0.72, cy - s * 0.85, cx + s * 1.15, cy + s * 0.1, cx, cy + s * 0.85);
      ctx.closePath();
    };

    const drawDetailsRowCanvas = async (items, rowTopY) => {
      if (!items.length) return;
      const iconSize = Math.round(40 * u);
      const colW = contentW / items.length;
      for (let i = 0; i < items.length; i += 1) {
        const item = items[i];
        const cx = contentX + colW * (i + 0.5);
        try {
          const svg = detailIconSvg(item.icon, themeColors.accent);
          const img = await loadImage(
            "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)
          );
          ctx.drawImage(img, cx - iconSize / 2, rowTopY, iconSize, iconSize);
        } catch (e) {
          // Icon is decorative in the export; the value text still renders.
        }
        ctx.fillStyle = themeColors.text;
        ctx.textAlign = "center";
        let fs = Math.round(23 * u);
        const infoStack = fontRoleStack(tpl, "info");
        ctx.font = `600 ${fs}px ${infoStack}`;
        while (
          ctx.measureText(item.value).width > colW - Math.round(10 * u) &&
          fs > Math.round(13 * u)
        ) {
          fs -= Math.round(2 * u);
          ctx.font = `600 ${fs}px ${infoStack}`;
        }
        ctx.fillText(item.value, cx, rowTopY + iconSize + Math.round(30 * u));
      }
    };


    const drawCirclePhoto = async (src, cx, cy, diameter, transform) => {
      const img = await loadImage(src);
      if (!img) return;
      const slotSt = exportSlotStyleFor(transform);
      if (slotSt && slotSt.deleted) return;
      if (slotSt) {
        cx += (Number(slotSt.dx) || 0) * width;
        cy += (Number(slotSt.dy) || 0) * width;
        diameter *= Number(slotSt.scale) || 1;
      }
      const zoom = transform && transform.zoom ? transform.zoom : 1;
      const offsetX = transform && transform.offsetX ? transform.offsetX : 0;
      const offsetY = transform && transform.offsetY ? transform.offsetY : 0;
      const rotation = transform && transform.rotation ? normalizeRotation(transform.rotation) : 0;
      const r = diameter / 2;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      const imgRatio = img.width / img.height;
      let baseW = diameter;
      let baseH = diameter;
      if (imgRatio > 1) {
        baseH = diameter;
        baseW = diameter * imgRatio;
      } else {
        baseW = diameter;
        baseH = diameter / imgRatio;
      }
      const drawW = baseW * zoom;
      const drawH = baseH * zoom;

      if (rotation) {
        ctx.translate(cx + (offsetX / 100) * diameter, cy + (offsetY / 100) * diameter);
        ctx.rotate((rotation * Math.PI) / 180);
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      } else {
        ctx.drawImage(
          img,
          cx - drawW / 2 + (offsetX / 100) * diameter,
          cy - drawH / 2 + (offsetY / 100) * diameter,
          drawW,
          drawH
        );
      }
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = themeColors.border;
      ctx.lineWidth = Math.max(2, Math.round(5 * u));
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };

    // Elliptical photo window for the artwork-layer birth-info design:
    // same cover math and transform semantics as drawCirclePhoto, but an
    // ellipse clip and no painted ring (the artwork's wreath is the ring).
    const drawEllipsePhoto = async (src, cx, cy, rx, ry, transform) => {
      const img = await loadImage(src);
      if (!img) return;
      const slotSt = exportSlotStyleFor(transform);
      if (slotSt && slotSt.deleted) return;
      let slotRotate = 0;
      if (slotSt) {
        const scale = Number(slotSt.scale) || 1;
        cx += (Number(slotSt.dx) || 0) * width;
        cy += (Number(slotSt.dy) || 0) * width;
        rx *= scale;
        ry *= scale;
        slotRotate = Number(slotSt.rotate) || 0;
      }
      const zoom = transform && transform.zoom ? transform.zoom : 1;
      const offsetX = transform && transform.offsetX ? transform.offsetX : 0;
      const offsetY = transform && transform.offsetY ? transform.offsetY : 0;
      const rotation = transform && transform.rotation ? normalizeRotation(transform.rotation) : 0;
      const w = rx * 2;
      const h = ry * 2;

      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, (slotRotate * Math.PI) / 180, 0, Math.PI * 2);
      ctx.clip();

      const targetW = w;
      const targetH = h;
      const imgRatio = img.width / img.height;
      const boxRatio = targetW / targetH;
      let baseW = targetW;
      let baseH = targetH;
      if (imgRatio > boxRatio) {
        baseH = targetH;
        baseW = targetH * imgRatio;
      } else {
        baseW = targetW;
        baseH = targetW / imgRatio;
      }
      const drawW = baseW * zoom;
      const drawH = baseH * zoom;

      if (rotation) {
        ctx.translate(cx + (offsetX / 100) * w, cy + (offsetY / 100) * h);
        ctx.rotate((rotation * Math.PI) / 180);
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      } else {
        ctx.drawImage(
          img,
          cx - drawW / 2 + (offsetX / 100) * w,
          cy - drawH / 2 + (offsetY / 100) * h,
          drawW,
          drawH
        );
      }
      ctx.restore();
    };

    // --- Artwork-layer families (birth-info / hero-calendar) ----------
    // The artwork image is cover-fit over the full canvas (centred, never
    // stretched), then photos, then text/calendar — every position is an
    // artwork fraction mapped through the cover transform, so the design
    // lands identically at every exact 300-DPI print size. Portrait only:
    // landscape drafts fall through to the code-drawn families below. No
    // demo watermark line is painted — the artwork fills the whole sheet.
    if (
      tpl.artwork &&
      orientation === (tpl.artworkOrientation || "vertical") &&
      (tpl.layout === "birth-info" || tpl.layout === "hero-calendar" || tpl.layout === "brday-calendar" || tpl.layout === "pdf-fullpage" || tpl.layout === "birth-leaf" || tpl.layout === "birthday-scrapbook" || tpl.layout === "birth-princess" || FOUR_NEW_ARTWORK[tpl.layout])
    ) {
      const artSpec =
        tpl.layout === "birth-info"
          ? BIRTH_ARTWORK[(data.theme || tpl.defaults.theme) === "baby-pink" ? "girl" : "boy"]
          : tpl.layout === "brday-calendar"
            ? BRDAY_ARTWORK
            : tpl.layout === "pdf-fullpage"
              ? PDFA4_ARTWORK
              : tpl.layout === "birth-leaf"
                ? LEAF_ARTWORK
                : tpl.layout === "birthday-scrapbook"
                  ? SCRAPBOOK_ARTWORK
                  : tpl.layout === "birth-princess"
                    ? PRINCESS_ARTWORK
                    : FOUR_NEW_ARTWORK[tpl.layout] || BDAY_ARTWORK;
      const artImg = await loadImage(artSpec.overlaySrc || artSpec.src).catch(() => null);
      if (artImg) {
        const iw = artImg.width;
        const ih = artImg.height;
        let cs = Math.max(width / iw, height / ih);
        const artPad = artSpec.pad || null;
        if (artSpec.safe) {
          // Same safe-rect cap as the DOM sheet: wider sizes letterbox
          // slightly instead of cropping the top window / message
          // (BR Day) or the leaf borders (birth-leaf).
          const safeW = (artSpec.safe.x1 - artSpec.safe.x0) * (artPad ? artPad.w : 1);
          const safeH = (artSpec.safe.y1 - artSpec.safe.y0) * (artPad ? artPad.h : 1);
          cs = Math.min(cs, width / (safeW * iw), height / (safeH * ih));
        }
        const rw = iw * cs;
        const rh = ih * cs;
        const ox = (width - rw) / 2;
        const oy = (height - rh) / 2;
        // Every artwork family now puts the photos BEHIND the design
        // (owner, 2026-12-15 evening): the artwork is an overlay with
        // transparent photo windows, so each branch draws its photos
        // first, then the overlay over their edges, then text.
        const photoBehindArtwork =
          tpl.layout === "brday-calendar" ||
          tpl.layout === "pdf-fullpage" ||
          Boolean(artSpec.overlaySrc);
        if (!photoBehindArtwork) {
          ctx.drawImage(artImg, ox, oy, rw, rh);
        } else if (artSpec.ground) {
          // Letterbox ground matching the design (four new designs).
          ctx.fillStyle = artSpec.ground;
          ctx.fillRect(0, 0, width, height);
        }
        const X = (fx) => ox + ((artPad ? artPad.x0 : 0) + fx * (artPad ? artPad.w : 1)) * rw;
        const Y = (fy) => oy + ((artPad ? artPad.y0 : 0) + fy * (artPad ? artPad.h : 1)) * rh;
        const SW = (f) => f * (artPad ? artPad.w : 1) * rw;
        const SH = (f) => f * (artPad ? artPad.h : 1) * rh;
        const artTransforms = Array.isArray(data.photoTransforms) ? data.photoTransforms : [];
        const artPhotos = data.photos && data.photos.length ? data.photos : tpl.defaults.photos;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";

        if (tpl.layout === "birth-info") {
          const C = artSpec.colors;
          const p = artSpec.photo;
          if (artPhotos[0]) {
            await drawEllipsePhoto(artPhotos[0], X(p.cx), Y(p.cy), SW(p.rx), SH(p.ry), artTransforms[0]);
          }
          if (artSpec.overlaySrc) {
            // Wreath/petals over the photo's edge — same layer order
            // as the DOM sheet, so the HD JPG matches the preview.
            ctx.drawImage(artImg, ox, oy, rw, rh);
          }
          let by = Y(artSpec.bandTop);
          const headline = (data.headline || "").trim() || tpl.defaults.headline || "";
          if (headline) {
            const hs = SW(0.037);
            ctx.font = `600 ${hs}px ${fontRoleStack(tpl, "display")}`;
            ctx.fillStyle = C.headline;
            try {
              ctx.letterSpacing = `${Math.max(1, Math.round(SW(0.005)))}px`;
            } catch (e) {
              /* older canvas implementations */
            }
            ctx.fillText(headline, X(0.5), by);
            try {
              ctx.letterSpacing = "0px";
            } catch (e) {
              /* noop */
            }
            by += hs * 1.35;
          }
          const name = (data.name || "").trim();
          if (name) {
            const ns = SW(0.088);
            ctx.font = `400 ${ns}px ${fontRoleStack(tpl, "script")}`;
            ctx.fillStyle = C.name;
            ctx.fillText(name, X(0.5), by);
            by += ns * 1.3;
          }
          const parents = ((data.details || {}).parents || "").trim();
          if (parents) {
            const ps = SW(0.0235);
            ctx.font = `500 ${ps}px ${SMALL_FONT_STACK}`;
            ctx.fillStyle = C.sub;
            ctx.fillText(parents, X(0.5), by);
            by += ps * 1.5;
          }
          const msg = (data.message || "").trim();
          if (msg) {
            const ms = SW(0.02);
            ctx.font = `400 ${ms}px ${SMALL_FONT_STACK}`;
            ctx.fillStyle = C.sub;
            wrapCanvasText(ctx, msg, SW(0.88))
              .slice(0, 2)
              .forEach((line) => {
                ctx.fillText(line, X(0.5), by);
                by += ms * 1.45;
              });
          }
          const items = collectDetailItems(tpl, data);
          if (items.length) {
            by += SW(0.014);
            const colW = SW(0.92) / items.length;
            const iconSize = SW(0.028);
            const infoStack = fontRoleStack(tpl, "info");
            for (let i = 0; i < items.length; i += 1) {
              const item = items[i];
              const cx = X(0.04) + colW * (i + 0.5);
              try {
                const svg = detailIconSvg(item.icon, C.headline);
                const iconImg = await loadImage(
                  "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)
                );
                ctx.drawImage(iconImg, cx - iconSize / 2, by, iconSize, iconSize);
              } catch (e) {
                // Icon is decorative in the export; the value still renders.
              }
              let fs = SW(0.0195);
              ctx.font = `600 ${fs}px ${infoStack}`;
              while (ctx.measureText(item.value).width > colW - SW(0.008) && fs > SW(0.011)) {
                fs -= SW(0.0015);
                ctx.font = `600 ${fs}px ${infoStack}`;
              }
              ctx.fillStyle = C.ink;
              ctx.fillText(item.value, cx, by + iconSize + SW(0.007));
            }
          }
        } else if (tpl.layout === "brday-calendar") {
          // BR DAY (owner's design): hero + window photos behind the
          // design → overlay artwork (white frame borders over the
          // photos' edges) → calendar / name / message at the design's
          // measured positions, sizes and baselines, in the design's
          // fonts (Poppins / Great Vibes), all white.
          const C = artSpec.colors;
          const loaded = await Promise.all(
            artPhotos.slice(0, tpl.slots).map((src) => loadImage(src).catch(() => null))
          );
          ctx.textBaseline = "alphabetic";

          if (loaded[0]) {
            const img = loaded[0];
            const tr = artTransforms[0] || {};
            const zoom = tr.zoom || 1;
            const rotation = tr.rotation ? normalizeRotation(tr.rotation) : 0;
            // Hero fills the whole canvas (same as the DOM sheet):
            // at wider sizes the overlay letterboxes to keep its
            // windows uncut, the hero behind fills the side bands.
            const imgRatio = img.width / img.height;
            const boxRatio = width / height;
            let bw = width;
            let bh = height;
            if (imgRatio > boxRatio) {
              bh = height;
              bw = height * imgRatio;
            } else {
              bw = width;
              bh = width / imgRatio;
            }
            const dw = bw * zoom;
            const dh = bh * zoom;
            if (rotation) {
              const cx = width / 2 + ((tr.offsetX || 0) / 100) * width;
              const cy = height / 2 + ((tr.offsetY || 0) / 100) * height;
              ctx.save();
              ctx.translate(cx, cy);
              ctx.rotate((rotation * Math.PI) / 180);
              ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
              ctx.restore();
            } else {
              const dx = (width - dw) / 2 + ((tr.offsetX || 0) / 100) * width;
              const dy = (height - dh) / 2 + ((tr.offsetY || 0) / 100) * height;
              ctx.drawImage(img, dx, dy, dw, dh);
            }
          }

          artSpec.windows.forEach((rect, i) => {
            if (!loaded[i + 1]) return;
            const r = expandedArtRect(rect, 0.004, 0.003);
            drawRoundedImageCover(
              ctx,
              loaded[i + 1],
              X(r.x0),
              Y(r.y0),
              SW(r.x1 - r.x0),
              SH(r.y1 - r.y0),
              0,
              artTransforms[i + 1]
            );
          });

          // Frame borders over the window photos' edges.
          ctx.drawImage(artImg, ox, oy, rw, rh);

          ctx.fillStyle = C.ink;
          const parts = resolveCalendarParts(tpl, data);
          if (parts) {
            const cal = artSpec.calendar;
            const infoStack = fontRoleStack(tpl, "info");
            ctx.font = `600 ${SW(cal.titleSize)}px ${infoStack}`;
            ctx.fillText(ENGLISH_MONTH_NAMES[parts.month], X(cal.titleX), Y(cal.titleBase));
            ctx.font = `500 ${SW(cal.wdSize)}px ${infoStack}`;
            ENGLISH_WEEKDAYS_SHORT.forEach((wd, i) => {
              ctx.fillText(wd, X(cal.col0 + cal.pitch * i), Y(cal.wdBase));
            });
            const startDay = new Date(parts.year, parts.month, 1).getDay();
            const daysInMonth = new Date(parts.year, parts.month + 1, 0).getDate();
            ctx.font = `500 ${SW(cal.dateSize)}px ${infoStack}`;
            for (let d = 1; d <= daysInMonth; d += 1) {
              const pos = startDay + d - 1;
              const cx = X(cal.col0 + cal.pitch * (pos % 7));
              const rowBase = Y(cal.dateBase0 + cal.rowPitch * Math.floor(pos / 7));
              if (parts.day === d) {
                ctx.fillStyle = C.heart;
                drawHeartPath(cx, rowBase - SW(cal.dateSize) * 0.33, SW(cal.heartSize));
                ctx.fill();
                ctx.fillStyle = C.ink;
              }
              ctx.fillText(String(d), cx, rowBase);
            }
          }

          const nm = (data.name || "").trim();
          if (nm) {
            ctx.font = `400 ${SW(artSpec.name.size)}px ${fontRoleStack(tpl, "script")}`;
            ctx.fillText(nm, X(artSpec.name.x), Y(artSpec.name.base));
          }
          const msg = (data.message || "").trim();
          if (msg) {
            const ms = SW(artSpec.message.size);
            ctx.font = `400 ${ms}px ${fontRoleStack(tpl, "script")}`;
            ctx.fillStyle = C.message;
            wrapCanvasText(ctx, msg, SW(artSpec.message.wrapW))
              .slice(0, 2)
              .forEach((line, i) => {
                ctx.fillText(line, X(artSpec.message.x), Y(artSpec.message.base0 + artSpec.message.linePitch * i));
              });
          }
        } else if (tpl.layout === "pdf-fullpage") {
          // PDF A4 (owner's own PDF): hero + window photos behind the
          // design → overlay artwork (border, gradient, black frame
          // borders over the photos' edges) → the name in the design's
          // own font (Italianno) at the captured size, centred on the
          // captured baseline, white.
          const loaded = await Promise.all(
            artPhotos.slice(0, tpl.slots).map((src) => loadImage(src).catch(() => null))
          );
          ctx.textBaseline = "alphabetic";

          if (loaded[0]) {
            const img = loaded[0];
            const tr = artTransforms[0] || {};
            const zoom = tr.zoom || 1;
            const rotation = tr.rotation ? normalizeRotation(tr.rotation) : 0;
            const imgRatio = img.width / img.height;
            const boxRatio = width / height;
            let bw = width;
            let bh = height;
            if (imgRatio > boxRatio) {
              bh = height;
              bw = height * imgRatio;
            } else {
              bw = width;
              bh = width / imgRatio;
            }
            const dw = bw * zoom;
            const dh = bh * zoom;
            if (rotation) {
              const cx = width / 2 + ((tr.offsetX || 0) / 100) * width;
              const cy = height / 2 + ((tr.offsetY || 0) / 100) * height;
              ctx.save();
              ctx.translate(cx, cy);
              ctx.rotate((rotation * Math.PI) / 180);
              ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
              ctx.restore();
            } else {
              const dx = (width - dw) / 2 + ((tr.offsetX || 0) / 100) * width;
              const dy = (height - dh) / 2 + ((tr.offsetY || 0) / 100) * height;
              ctx.drawImage(img, dx, dy, dw, dh);
            }
          }

          artSpec.windows.forEach((rect, i) => {
            if (!loaded[i + 1]) return;
            const r = expandedArtRect(rect, 0.004, 0.003);
            drawRoundedImageCover(
              ctx,
              loaded[i + 1],
              X(r.x0),
              Y(r.y0),
              SW(r.x1 - r.x0),
              SH(r.y1 - r.y0),
              0,
              artTransforms[i + 1]
            );
          });

          // Frame borders over the window photos' edges.
          ctx.drawImage(artImg, ox, oy, rw, rh);

          const nm = (data.name || "").trim();
          if (nm) {
            ctx.fillStyle = artSpec.colors.name;
            ctx.font = `400 ${SW(artSpec.name.size)}px ${fontRoleStack(tpl, "script")}`;
            ctx.fillText(nm, X(artSpec.name.cx), Y(artSpec.name.base));
          }
        } else if (tpl.layout === "birth-leaf") {
          // Birth-details leaf design: artwork (already drawn above —
          // no photo shape) → divider/heart/column rules → every text
          // line at the measured positions, same fractions as the DOM
          // sheet so the HD JPG matches the preview.
          const C = artSpec.colors;
          const det = data.details || {};
          ctx.textBaseline = "top";
          const drawLeafText = (value, cx, top, size, opts = {}) => {
            const v = (value || "").trim();
            if (!v) return;
            ctx.font = `${opts.weight || 500} ${SW(size)}px ${fontRoleStack(tpl, opts.role || "info")}`;
            ctx.fillStyle = opts.color || C.ink;
            ctx.fillText(v, X(cx), Y(top));
          };
          drawLeafText(data.headline, 0.501, 0.2, 0.038, { weight: 600 });
          drawLeafText(data.name, 0.506, 0.588, 0.098, {
            role: "script", weight: 700, color: C.name,
          });
          drawLeafText(det.parents, 0.506, 0.66, 0.032);
          ctx.strokeStyle = C.line;
          ctx.lineWidth = Math.max(1, SW(0.0022));
          ctx.beginPath();
          ctx.moveTo(X(0.179), Y(0.712));
          ctx.lineTo(X(0.833), Y(0.712));
          [0.383, 0.645].forEach((fx) => {
            ctx.moveTo(X(fx), Y(0.72));
            ctx.lineTo(X(fx), Y(0.793));
          });
          ctx.stroke();
          ctx.fillStyle = C.heart;
          drawHeartPath(X(0.506), Y(0.712), SW(0.02));
          ctx.fill();
          const parts = parseDateParts(data.date);
          const dateLine1 = parts
            ? `${parts.day} ${ENGLISH_MONTH_NAMES[parts.month]}`
            : (data.date || "").trim();
          drawLeafText(det.birthDay, 0.282, 0.726, 0.04);
          drawLeafText(det.birthTime, 0.282, 0.758, 0.04);
          drawLeafText(dateLine1, 0.514, 0.726, 0.04);
          if (parts) drawLeafText(String(parts.year), 0.514, 0.758, 0.04);
          drawLeafText(det.weight, 0.739, 0.726, 0.04);
          drawLeafText(det.height, 0.739, 0.758, 0.04);
          drawLeafText(det.hospital, 0.514, 0.828, 0.036);
        } else if (FOUR_NEW_ARTWORK[tpl.layout]) {
          // Four new designs: window photos behind the design →
          // overlay → headline/name/date with the same fractions and
          // light shadow as the DOM sheet.
          const loaded = await Promise.all(
            artPhotos.slice(0, tpl.slots).map((src) => loadImage(src).catch(() => null))
          );
          await Promise.all(artSpec.windows.map(async (rect, i) => {
            if (!loaded[i]) return;
            if (artSpec.circle) {
              await drawEllipsePhoto(
                artPhotos[i],
                X((rect.x0 + rect.x1) / 2),
                Y((rect.y0 + rect.y1) / 2),
                SW((rect.x1 - rect.x0) / 2),
                SH((rect.y1 - rect.y0) / 2),
                artTransforms[i]
              );
            } else {
              drawRoundedImageCover(
                ctx, loaded[i], X(rect.x0), Y(rect.y0),
                SW(rect.x1 - rect.x0), SH(rect.y1 - rect.y0), 0, artTransforms[i]
              );
            }
          }));
          ctx.drawImage(artImg, ox, oy, rw, rh);
          ctx.textBaseline = "top";
          ctx.shadowColor = artSpec.colors.shadow;
          ctx.shadowBlur = Math.max(2, SW(0.004));
          ctx.shadowOffsetY = Math.max(1, SW(0.0015));
          fourNewTexts(tpl, data).forEach((t) => {
            const v = (t.value || "").trim();
            if (!v) return;
            ctx.font = `${t.weight} ${SW(t.size)}px ${fontRoleStack(tpl, t.role)}`;
            ctx.fillStyle = t.color;
            v.split("\n").forEach((line, i) => {
              ctx.fillText(line, X(t.cx), Y(t.top) + i * SW(t.size) * (t.lineHeight || 1.15));
            });
          });
          ctx.shadowColor = "transparent";
          ctx.shadowBlur = 0;
          ctx.shadowOffsetY = 0;
        } else if (tpl.layout === "birthday-scrapbook" || tpl.layout === "birth-princess") {
          // Pink scrapbook / OUR LIL PRINCESS (owner's frame photos):
          // window photos behind the design → overlay artwork
          // (polaroid borders / brush shape over the photos' edges) →
          // live texts (+ scrapbook calendar) at the same fractions
          // as the DOM sheet, so the HD JPG matches the preview.
          const C = artSpec.colors;
          const det = data.details || {};
          const loaded = await Promise.all(
            artPhotos.slice(0, tpl.slots).map((src) => loadImage(src).catch(() => null))
          );
          artSpec.windows.forEach((rect, i) => {
            if (!loaded[i]) return;
            drawRoundedImageCover(
              ctx, loaded[i], X(rect.x0), Y(rect.y0),
              SW(rect.x1 - rect.x0), SH(rect.y1 - rect.y0), 0, artTransforms[i]
            );
          });
          ctx.drawImage(artImg, ox, oy, rw, rh);
          ctx.textBaseline = "top";
          const drawArtText = (value, cx, top, size, opts = {}) => {
            const v = (value || "").trim();
            if (!v) return;
            ctx.font = `${opts.weight || 500} ${SW(size)}px ${fontRoleStack(tpl, opts.role || "info")}`;
            ctx.fillStyle = opts.color || C.ink;
            ctx.textAlign = opts.align || "center";
            const lines = opts.wrapW ? wrapCanvasText(ctx, v, SW(opts.wrapW)) : [v];
            const pitch = SW(size) * (opts.lineHeight || 1.3);
            const x0 = opts.align === "left" ? X(cx - (opts.wrapW || 0) / 2) : X(cx);
            if (opts.rotate) {
              ctx.save();
              ctx.translate(X(cx), Y(top));
              ctx.rotate((opts.rotate * Math.PI) / 180);
              lines.forEach((line, i) => {
                ctx.fillText(line, opts.align === "left" ? -SW(opts.wrapW || 0) / 2 : 0, i * pitch);
              });
              ctx.restore();
            } else {
              lines.forEach((line, i) => ctx.fillText(line, x0, Y(top) + i * pitch));
            }
            ctx.textAlign = "center";
          };
          if (tpl.layout === "birthday-scrapbook") {
            drawArtText(data.headline, 0.265, 0.048, 0.037, {
              weight: 600, wrapW: 0.31, rotate: -2, lineHeight: 1.3,
            });
            drawArtText(det.photoName1, 0.715, 0.283, 0.036, { role: "script", weight: 700, rotate: 3 });
            drawArtText(det.photoName2, 0.24, 0.555, 0.036, { role: "script", weight: 700, rotate: -2 });
            drawArtText(det.photoName3, 0.75, 0.923, 0.036, { role: "script", weight: 700, rotate: 3 });
            // Letter: paragraphs wrapped to the paper width.
            const letter = (data.message || "").trim();
            if (letter) {
              const ls = SW(0.0165);
              ctx.font = `500 ${ls}px ${fontRoleStack(tpl, "info")}`;
              ctx.fillStyle = C.ink;
              ctx.textAlign = "left";
              let ly = Y(0.332);
              letter.split(/\n\s*\n/).forEach((para, pi) => {
                if (pi > 0) ly += ls * 1.38;
                wrapCanvasText(ctx, para.replace(/\s+/g, " "), SW(0.43)).forEach((line) => {
                  ctx.fillText(line, X(0.71 - 0.43 / 2), ly);
                  ly += ls * 1.38;
                });
              });
              ctx.textAlign = "center";
            }
            drawArtText(data.name, 0.285, 0.726, 0.037, {
              role: "script", weight: 700, color: C.title, rotate: -2,
            });
            const parts = resolveCalendarParts(tpl, data);
            if (parts) {
              ctx.save();
              ctx.translate(X(0.2525), Y(0.772));
              ctx.rotate((-2 * Math.PI) / 180);
              ctx.fillStyle = C.cal;
              ctx.font = `700 ${SW(0.027)}px ${fontRoleStack(tpl, "info")}`;
              ctx.fillText(
                `${ENGLISH_MONTH_NAMES[parts.month].toUpperCase()}  ${parts.year}`, 0, 0
              );
              const colW = SW(0.355) / 7;
              const gridX = -SW(0.355) / 2;
              ctx.font = `600 ${SW(0.017)}px ${fontRoleStack(tpl, "info")}`;
              ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].forEach((wd, i) => {
                ctx.fillText(wd, gridX + colW * (i + 0.5), SW(0.04));
              });
              const startDay = new Date(parts.year, parts.month, 1).getDay();
              const daysInMonth = new Date(parts.year, parts.month + 1, 0).getDate();
              ctx.font = `600 ${SW(0.019)}px ${fontRoleStack(tpl, "info")}`;
              for (let d = 1; d <= daysInMonth; d += 1) {
                const pos = startDay + d - 1;
                const cx = gridX + colW * ((pos % 7) + 0.5);
                const cy = SW(0.072) + SW(0.032) * Math.floor(pos / 7);
                if (parts.day === d) {
                  ctx.fillStyle = C.heart;
                  drawHeartPath(cx, cy + SW(0.012), SW(0.02));
                  ctx.fill();
                  ctx.fillStyle = C.cal;
                }
                ctx.fillText(String(d), cx, cy);
              }
              ctx.restore();
            }
          } else {
            drawArtText(data.headline, 0.5, 0.112, 0.042, { weight: 600, rotate: -3 });
            drawArtText(data.name, 0.5, 0.553, 0.098, {
              role: "script", weight: 700, color: C.name,
            });
            drawArtText(det.parents, 0.5, 0.645, 0.031, { weight: 500 });
            const parts = parseDateParts(data.date);
            if (parts) {
              drawArtText(ENGLISH_MONTH_NAMES[parts.month], 0.313, 0.794, 0.024, { weight: 600 });
              drawArtText(`${parts.day}.${parts.year}`, 0.313, 0.838, 0.029, { weight: 600 });
            } else {
              drawArtText(data.date, 0.313, 0.838, 0.029, { weight: 600 });
            }
            drawArtText(det.birthTime, 0.465, 0.838, 0.029, { weight: 600 });
            drawArtText(det.hospital, 0.61, 0.842, 0.019, { weight: 600 });
            drawArtText(det.weight, 0.745, 0.838, 0.029, { weight: 600 });
          }
        } else {
          const C = artSpec.colors;
          const loaded = await Promise.all(
            artPhotos.slice(0, tpl.slots).map((src) => loadImage(src).catch(() => null))
          );
          const drawSlot = (img, rect, idx) => {
            if (!img) return;
            drawRoundedImageCover(
              ctx,
              img,
              X(rect.x0),
              Y(rect.y0),
              SW(rect.x1 - rect.x0),
              SH(rect.y1 - rect.y0),
              0,
              artTransforms[idx]
            );
          };
          drawSlot(loaded[0], expandedArtRect(artSpec.hero, 0.008, 0.006), 0);
          artSpec.smalls.forEach((rect, i) =>
            drawSlot(loaded[i + 1], expandedArtRect(rect, 0.008, 0.006), i + 1)
          );

          // Painted outline + leaves over the photos' edges.
          ctx.drawImage(artImg, ox, oy, rw, rh);

          ctx.fillStyle = C.script;
          ctx.font = `400 ${SW(0.054)}px ${fontRoleStack(tpl, "script")}`;
          ctx.fillText("Happy Birthday", X(0.5), Y(artSpec.scriptTop));

          let by = Y(artSpec.scriptTop) + SW(0.054) * 1.38;
          const msg = (data.message || "").trim();
          if (msg) {
            const ms = SW(0.019);
            ctx.font = `400 ${ms}px ${SMALL_FONT_STACK}`;
            ctx.fillStyle = C.slate;
            const lines = wrapCanvasText(ctx, msg, SW(0.8)).slice(0, 1);
            if (lines.length) {
              ctx.fillText(lines[0], X(0.5), by);
              by += ms * 1.55;
            }
          }

          const parts = resolveCalendarParts(tpl, data);
          if (parts) {
            const infoStack = fontRoleStack(tpl, "info");
            const gridX = X(0.285);
            const gridW = SW(0.43);
            const colW = gridW / 7;
            const rowH = SH(0.0275);
            const titleSize = SW(0.027);
            ctx.fillStyle = C.teal;
            ctx.font = `600 ${titleSize}px ${infoStack}`;
            ctx.fillText(`${BANGLA_MONTHS[parts.month]} ${toBanglaNumber(parts.year)}`, X(0.5), by);
            const wdY = by + titleSize * 1.5;
            ctx.font = `600 ${SW(0.0155)}px ${infoStack}`;
            ctx.fillStyle = C.weekday;
            BANGLA_WEEKDAYS_SHORT.forEach((wd, i) => {
              ctx.fillText(wd, gridX + colW * (i + 0.5), wdY);
            });
            const rowsY = wdY + SW(0.0155) * 1.8;
            const startDay = new Date(parts.year, parts.month, 1).getDay();
            const daysInMonth = new Date(parts.year, parts.month + 1, 0).getDate();
            ctx.textBaseline = "middle";
            for (let d = 1; d <= daysInMonth; d += 1) {
              const pos = startDay + d - 1;
              const cx = gridX + colW * ((pos % 7) + 0.5);
              const cyy = rowsY + rowH * (Math.floor(pos / 7) + 0.5);
              const marked = parts.day === d;
              if (marked) {
                ctx.fillStyle = C.heart;
                drawHeartPath(ctx, cx, cyy, SW(0.0165));
                ctx.fill();
              }
              ctx.font = `${marked ? 700 : 500} ${SW(0.019)}px ${infoStack}`;
              ctx.fillStyle = marked ? C.marked : C.slate;
              ctx.fillText(toBanglaNumber(d), cx, cyy);
            }
            ctx.textBaseline = "top";
            by = rowsY + rowH * Math.ceil((startDay + daysInMonth) / 7);
          }

          const nm = (data.name || "").trim();
          const dt = (data.date || "").trim();
          const nameText = nm && dt ? `${nm}  •  ${dt}` : nm || dt;
          if (nameText) {
            ctx.font = `600 ${SW(0.02)}px ${fontRoleStack(tpl, "info")}`;
            ctx.fillStyle = C.teal;
            ctx.fillText(nameText, X(0.5), Math.max(by + SH(0.014), Y(0.93)));
          }
        }
        return { canvas, pageW, pageH };
      }
    }

    // --- Design family 1: জন্ম-তথ্য ফ্রেম (birth-info) ---
    if (tpl.layout === "birth-info") {
      const centerX = width / 2;

      // Soft pastel decor: translucent blobs + tiny 4-point stars.
      ctx.save();
      ctx.fillStyle = themeColors.accent;
      [
        [sheetX + sheetW * 0.1, sheetY + sheetH * 0.08, 90],
        [sheetX + sheetW * 0.88, sheetY + sheetH * 0.14, 110],
        [sheetX + sheetW * 0.08, sheetY + sheetH * 0.86, 120],
        [sheetX + sheetW * 0.9, sheetY + sheetH * 0.8, 95],
      ].forEach(([bx, by, br]) => {
        ctx.globalAlpha = 0.07;
        ctx.beginPath();
        ctx.arc(bx, by, br * u, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 0.3;
      const star4 = (sx, sy, s) => {
        ctx.beginPath();
        ctx.moveTo(sx, sy - s);
        ctx.quadraticCurveTo(sx, sy, sx + s, sy);
        ctx.quadraticCurveTo(sx, sy, sx, sy + s);
        ctx.quadraticCurveTo(sx, sy, sx - s, sy);
        ctx.quadraticCurveTo(sx, sy, sx, sy - s);
        ctx.fill();
      };
      star4(sheetX + sheetW * 0.16, sheetY + sheetH * 0.3, 16 * u);
      star4(sheetX + sheetW * 0.84, sheetY + sheetH * 0.36, 13 * u);
      star4(sheetX + sheetW * 0.12, sheetY + sheetH * 0.55, 12 * u);
      star4(sheetX + sheetW * 0.88, sheetY + sheetH * 0.6, 15 * u);
      ctx.restore();

      let cy = sheetY + Math.round(58 * u);

      ctx.textAlign = "center";
      ctx.fillStyle = themeColors.accent;
      ctx.font = `600 ${Math.round(46 * u)}px ${fontRoleStack(tpl, "display")}`;
      cy += Math.round(46 * u);
      ctx.fillText((data.headline || "").trim() || tpl.defaults.headline || "", centerX, cy);
      cy += Math.round(40 * u);

      const detailItems = collectDetailItems(tpl, data);
      const bottomReserve = Math.round((detailItems.length ? 190 : 90) * u);
      const availH = sheetY + sheetH - bottomReserve - cy;
      const diameter = Math.max(
        Math.round(200 * u),
        Math.min(Math.round(contentW * 0.6), Math.round(availH * 0.92))
      );
      const photoCy = cy + diameter / 2;
      const transforms = Array.isArray(data.photoTransforms) ? data.photoTransforms : [];
      await drawCirclePhoto(
        (data.photos || tpl.defaults.photos)[0],
        centerX,
        photoCy,
        diameter,
        transforms[0]
      );
      cy = photoCy + diameter / 2 + Math.round(30 * u);

      ctx.fillStyle = themeColors.text;
      ctx.font = `400 ${Math.round(84 * u)}px ${fontRoleStack(tpl, "script")}`;
      cy += Math.round(72 * u);
      ctx.fillText((data.name || "").trim() || "নাম", centerX, cy);
      cy += Math.round(24 * u);

      const parentsLine = ((data.details || {}).parents || "").trim();
      if (parentsLine) {
        ctx.fillStyle = themeColors.sub;
        ctx.font = `500 ${Math.round(27 * u)}px ${SMALL_FONT_STACK}`;
        cy += Math.round(32 * u);
        ctx.fillText(parentsLine, centerX, cy);
        cy += Math.round(12 * u);
      }

      const msgText = (data.message || "").trim();
      if (msgText) {
        ctx.fillStyle = themeColors.sub;
        ctx.font = `400 ${Math.round(26 * u)}px ${SMALL_FONT_STACK}`;
        wrapCanvasText(ctx, msgText, contentW - Math.round(40 * u))
          .slice(0, 2)
          .forEach((line) => {
            cy += Math.round(36 * u);
            ctx.fillText(line, centerX, cy);
          });
      }

      if (detailItems.length) {
        const rowTop = sheetY + sheetH - Math.round(150 * u);
        ctx.fillStyle = themeColors.accent;
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.roundRect(
          centerX - Math.round(52 * u),
          rowTop - Math.round(36 * u),
          Math.round(104 * u),
          Math.max(3, Math.round(5 * u)),
          3
        );
        ctx.fill();
        ctx.globalAlpha = 1;
        await drawDetailsRowCanvas(detailItems, rowTop);
      }

      return { canvas, pageW, pageH };
    }

    // --- Design family 2: প্রথম বছর — ১২ মাসের ফ্রেম (grid-12) ---
    if (tpl.layout === "grid-12") {
      const centerX = width / 2;
      let cy = sheetY + Math.round(54 * u);

      ctx.textAlign = "center";
      ctx.fillStyle = themeColors.accent;
      ctx.font = `600 ${Math.round(44 * u)}px ${fontRoleStack(tpl, "display")}`;
      cy += Math.round(44 * u);
      ctx.fillText((data.headline || "").trim() || tpl.defaults.headline || "", centerX, cy);
      cy += Math.round(34 * u);

      const detailItems = collectDetailItems(tpl, data);
      const gridTop = cy;
      const gridBottom = sheetY + sheetH - Math.round(300 * u);
      const gap = Math.round(18 * u);
      const labelH = Math.round(30 * u);
      const cellW = (contentW - gap * 2) / 3;
      const blockH = (gridBottom - gridTop - gap * 3) / 4;
      const photoH = Math.max(Math.round(80 * u), blockH - labelH);

      const loaded12 = await Promise.all(
        (data.photos || tpl.defaults.photos).slice(0, 12).map((src) => loadImage(src))
      );
      const transforms12 = Array.isArray(data.photoTransforms) ? data.photoTransforms : [];
      for (let i = 0; i < 12; i += 1) {
        const col = i % 3;
        const rowIdx = Math.floor(i / 3);
        const x = contentX + col * (cellW + gap);
        const y = gridTop + rowIdx * (blockH + gap);
        if (loaded12[i]) {
          drawRoundedImageCover(ctx, loaded12[i], x, y, cellW, photoH, 0, transforms12[i]);
        }
        ctx.fillStyle = themeColors.sub;
        ctx.font = `600 ${Math.round(22 * u)}px ${SMALL_FONT_STACK}`;
        ctx.fillText(MONTH_LABELS_12[i], x + cellW / 2, y + photoH + Math.round(24 * u));
      }

      ctx.fillStyle = themeColors.text;
      ctx.font = `700 ${Math.round(48 * u)}px ${fontFamily}`;
      ctx.fillText((data.name || "").trim() || "নাম", centerX, gridBottom + Math.round(72 * u));

      const parentsLine = ((data.details || {}).parents || "").trim();
      if (parentsLine) {
        ctx.fillStyle = themeColors.sub;
        ctx.font = `500 ${Math.round(24 * u)}px ${SMALL_FONT_STACK}`;
        ctx.fillText(parentsLine, centerX, gridBottom + Math.round(112 * u));
      }

      if (detailItems.length) {
        await drawDetailsRowCanvas(detailItems, sheetY + sheetH - Math.round(150 * u));
      }

      return { canvas, pageW, pageH };
    }

    // --- Design family 3: জন্মদিন ক্যালেন্ডার ফ্রেম (hero-calendar) ---
    // (BR DAY drafts in landscape orientation also land here — the
    // artwork layer is portrait-only, same rule as the other families.)
    if (tpl.layout === "hero-calendar" || tpl.layout === "brday-calendar") {
      const drawCalendarCanvas = (parts, x, y, maxW, maxH) => {
        const titleH = Math.round(42 * u);
        const headH = Math.round(30 * u);
        const cell = Math.min(maxW / 7, (maxH - titleH - headH - Math.round(14 * u)) / 6);
        const w = cell * 7;
        const boxH = titleH + headH + cell * 6 + Math.round(14 * u);

        ctx.save();
        ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
        ctx.strokeStyle = themeColors.border;
        ctx.lineWidth = Math.max(2, Math.round(2 * u));
        ctx.beginPath();
        ctx.roundRect(x, y, w, boxH, Math.round(16 * u));
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.fillStyle = themeColors.accent;
        ctx.font = `700 ${Math.round(27 * u)}px ${fontRoleStack(tpl, "info")}`;
        ctx.fillText(`${BANGLA_MONTHS[parts.month]} ${toBanglaNumber(parts.year)}`, x + w / 2, y + Math.round(30 * u));

        ctx.fillStyle = themeColors.sub;
        ctx.font = `600 ${Math.round(19 * u)}px ${fontRoleStack(tpl, "info")}`;
        BANGLA_WEEKDAYS_SHORT.forEach((wd, i) => {
          ctx.fillText(wd, x + cell * (i + 0.5), y + titleH + Math.round(20 * u));
        });

        const startDay = new Date(parts.year, parts.month, 1).getDay();
        const daysInMonth = new Date(parts.year, parts.month + 1, 0).getDate();
        for (let d = 1; d <= daysInMonth; d += 1) {
          const pos = startDay + d - 1;
          const cx = x + cell * ((pos % 7) + 0.5);
          const cyy = y + titleH + headH + cell * Math.floor(pos / 7) + cell / 2;
          if (parts.day === d) {
            ctx.save();
            ctx.fillStyle = themeColors.accent;
            ctx.globalAlpha = 0.2;
            drawHeartPath(cx, cyy, cell * 0.42);
            ctx.fill();
            ctx.globalAlpha = 1;
            ctx.strokeStyle = themeColors.accent;
            ctx.lineWidth = Math.max(2, Math.round(2 * u));
            drawHeartPath(cx, cyy, cell * 0.42);
            ctx.stroke();
            ctx.restore();
            ctx.fillStyle = themeColors.accent;
            ctx.font = `700 ${Math.round(21 * u)}px ${fontRoleStack(tpl, "info")}`;
          } else {
            ctx.fillStyle = themeColors.text;
            ctx.font = `500 ${Math.round(21 * u)}px ${fontRoleStack(tpl, "info")}`;
          }
          ctx.fillText(toBanglaNumber(d), cx, cyy + Math.round(7 * u));
        }
        ctx.restore();
        return w;
      };

      // Playful script line at the top, as in the reference frames.
      ctx.save();
      ctx.textAlign = "center";
      ctx.fillStyle = themeColors.accent;
      ctx.font = `400 ${Math.round(54 * u)}px ${fontRoleStack(tpl, "script")}`;
      ctx.fillText("Happy Birthday", width / 2, sheetY + Math.round(72 * u));
      ctx.restore();

      const photoTop = sheetY + Math.round(104 * u);
      const bottomH = Math.round(430 * u);
      const photoAreaH = Math.max(
        Math.round(300 * u),
        sheetY + sheetH - bottomH - photoTop
      );
      const gap = Math.round(20 * u);
      const heroW = Math.round(contentW * 0.52);
      const rightX = contentX + heroW + gap;
      const rightW = contentW - heroW - gap;
      const cellW = (rightW - gap) / 2;
      const cellH = (photoAreaH - gap) / 2;

      const loadedHero = await Promise.all(
        (data.photos || tpl.defaults.photos).slice(0, tpl.slots).map((src) => loadImage(src))
      );
      const transformsHero = Array.isArray(data.photoTransforms) ? data.photoTransforms : [];
      if (loadedHero[0]) {
        drawRoundedImageCover(ctx, loadedHero[0], contentX, photoTop, heroW, photoAreaH, 0, transformsHero[0]);
      }
      [
        [1, rightX, photoTop],
        [2, rightX + cellW + gap, photoTop],
        [3, rightX, photoTop + cellH + gap],
        [4, rightX + cellW + gap, photoTop + cellH + gap],
      ].forEach(([idx, x, y]) => {
        if (loadedHero[idx]) {
          drawRoundedImageCover(ctx, loadedHero[idx], x, y, cellW, cellH, 0, transformsHero[idx]);
        }
      });

      const zoneTop = photoTop + photoAreaH + Math.round(36 * u);
      const zoneH = sheetY + sheetH - Math.round(58 * u) - zoneTop;
      const parts = resolveCalendarParts(tpl, data);
      let calUsedW = 0;
      if (parts) {
        calUsedW = drawCalendarCanvas(
          parts,
          contentX,
          zoneTop,
          Math.round(contentW * 0.44),
          zoneH
        );
      }

      const capX = contentX + calUsedW + Math.round(40 * u);
      const capW = Math.max(Math.round(200 * u), contentW - calUsedW - Math.round(40 * u));
      const capCx = capX + capW / 2;
      let ty = zoneTop + Math.round(58 * u);
      ctx.textAlign = "center";
      ctx.fillStyle = themeColors.text;
      ctx.font = `700 ${Math.round(46 * u)}px ${fontFamily}`;
      ctx.fillText((data.name || "").trim() || "নাম", capCx, ty);
      ty += Math.round(52 * u);

      ctx.fillStyle = themeColors.accent;
      ctx.font = `600 ${Math.round(29 * u)}px ${SMALL_FONT_STACK}`;
      ctx.fillText((data.date || "").trim() || "তারিখ", capCx, ty);
      ty += Math.round(50 * u);

      ctx.fillStyle = themeColors.sub;
      ctx.font = `400 ${Math.round(26 * u)}px ${SMALL_FONT_STACK}`;
      wrapCanvasText(ctx, (data.message || "").trim() || "বার্তা", capW - Math.round(16 * u))
        .slice(0, 4)
        .forEach((line) => {
          ctx.fillText(line, capCx, ty);
          ty += Math.round(38 * u);
        });

      return { canvas, pageW, pageH };
    }

    ctx.font = `400 ${Math.round(30 * u)}px ${fontFamily}`;
    const msgLines = wrapCanvasText(
      ctx,
      (data.message || "").trim() || "সংক্ষিপ্ত বার্তা",
      contentW - Math.round(40 * u)
    ).slice(0, 4);

    const msgLineH = Math.round(42 * u);
    const watermarkBottomPad = Math.round(32 * u);
    const dividerToName = Math.round(64 * u);
    const nameToDate = Math.round(50 * u);
    const dateToMsg = Math.round(56 * u);
    const captionBottomGap = Math.round(68 * u);
    const captionTotalH =
      dividerToName + nameToDate + dateToMsg + msgLines.length * msgLineH + captionBottomGap;

    const photoToDividerGap = Math.round(44 * u);
    const photoAreaH = Math.max(
      Math.round(260 * u),
      sheetY + sheetH - captionTotalH - photoTopY - photoToDividerGap
    );

    const loadedImgs = await Promise.all(
      (data.photos || tpl.defaults.photos).slice(0, tpl.slots).map((src) => loadImage(src))
    );
    const transforms = Array.isArray(data.photoTransforms) ? data.photoTransforms : [];

    // Square corners on every photo (owner, 2026-12-03): photos print
    // with square corners, so slot photos are never rounded in export.
    const radius = 0;
    const gap = Math.round(24 * u);
    let dividerY = photoTopY + photoAreaH + photoToDividerGap;

    if (tpl.layout === "grid-4" || tpl.layout === "pdf-fullpage") {
      const cell = Math.min((contentW - gap) / 2, (photoAreaH - gap) / 2);
      const gridW = cell * 2 + gap;
      const gridH = cell * 2 + gap;
      const startX = contentX + (contentW - gridW) / 2;
      const startY = photoTopY + Math.max(0, (photoAreaH - gridH) / 2);
      const coords = [
        [startX, startY],
        [startX + cell + gap, startY],
        [startX, startY + cell + gap],
        [startX + cell + gap, startY + cell + gap],
      ];
      coords.forEach(([cx, cy], idx) => {
        if (loadedImgs[idx]) {
          drawRoundedImageCover(ctx, loadedImgs[idx], cx, cy, cell, cell, radius, transforms[idx]);
        }
      });
      dividerY = startY + gridH + photoToDividerGap;
    } else if (tpl.layout === "grid-2") {
      const cellW = (contentW - gap) / 2;
      const boxH = Math.min(Math.round(cellW * 1.12), photoAreaH);
      const startY = photoTopY + Math.max(0, (photoAreaH - boxH) / 2);
      drawRoundedImageCover(ctx, loadedImgs[0], contentX, startY, cellW, boxH, radius, transforms[0]);
      drawRoundedImageCover(ctx, loadedImgs[1], contentX + cellW + gap, startY, cellW, boxH, radius, transforms[1]);
      dividerY = startY + boxH + photoToDividerGap;
    } else {
      const boxH = Math.min(Math.round(contentW * 0.78), photoAreaH);
      const startY = photoTopY + Math.max(0, (photoAreaH - boxH) / 2);
      drawRoundedImageCover(ctx, loadedImgs[0], contentX, startY, contentW, boxH, radius, transforms[0]);
      dividerY = startY + boxH + photoToDividerGap;
    }

    ctx.fillStyle = themeColors.accent;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.roundRect(width / 2 - Math.round(52 * u), dividerY, Math.round(104 * u), Math.max(3, Math.round(5 * u)), 3);
    ctx.fill();
    ctx.globalAlpha = 1;

    let cursorY = dividerY + dividerToName;
    ctx.textAlign = "center";
    ctx.fillStyle = themeColors.text;
    ctx.font = `700 ${Math.round(50 * u)}px ${fontFamily}`;
    ctx.fillText((data.name || "").trim() || "নাম", width / 2, cursorY);
    cursorY += nameToDate;

    ctx.fillStyle = themeColors.accent;
    ctx.font = `600 ${Math.round(30 * u)}px ${SMALL_FONT_STACK}`;
    ctx.fillText((data.date || "").trim() || "তারিখ", width / 2, cursorY);
    cursorY += dateToMsg;

    ctx.fillStyle = themeColors.sub;
    ctx.font = `400 ${Math.round(30 * u)}px ${SMALL_FONT_STACK}`;
    msgLines.forEach((line) => {
      ctx.fillText(line, width / 2, cursorY);
      cursorY += msgLineH;
    });


    return { canvas, pageW, pageH };
  }

  function createMultiPagePdfBlobFromCanvases(renderedPages) {
    const enc = new TextEncoder();
    const objects = [null, null];
    const pageIds = [];

    renderedPages.forEach(({ canvas, pageW, pageH }, idx) => {
      const pageObjId = 3 + idx * 3;
      const imgObjId = pageObjId + 1;
      const contentObjId = pageObjId + 2;
      pageIds.push(pageObjId);

      const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
      const base64 = dataUrl.split(",")[1];
      const binStr = atob(base64);
      const imgBytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i += 1) {
        imgBytes[i] = binStr.charCodeAt(i);
      }

      objects.push(
        enc.encode(
          `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im${idx} ${imgObjId} 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`
        )
      );

      const imgHeader = enc.encode(
        `${imgObjId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`
      );
      const imgFooter = enc.encode("\nendstream\nendobj\n");
      const imgObj = new Uint8Array(imgHeader.length + imgBytes.length + imgFooter.length);
      imgObj.set(imgHeader, 0);
      imgObj.set(imgBytes, imgHeader.length);
      imgObj.set(imgFooter, imgHeader.length + imgBytes.length);
      objects.push(imgObj);

      const contentStream = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im${idx} Do\nQ\n`;
      objects.push(
        enc.encode(
          `${contentObjId} 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
        )
      );
    });

    objects[0] = enc.encode("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
    objects[1] = enc.encode(
      `2 0 obj\n<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>\nendobj\n`
    );

    const header = enc.encode("%PDF-1.4\n");
    const offsets = [0];
    let totalLen = header.length;
    for (const obj of objects) {
      offsets.push(totalLen);
      totalLen += obj.length;
    }

    let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objects.length; i += 1) {
      xref += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
    }
    const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${totalLen}\n%%EOF`;
    const tailBytes = enc.encode(xref + trailer);

    const pdfBytes = new Uint8Array(totalLen + tailBytes.length);
    pdfBytes.set(header, 0);
    let pos = header.length;
    for (const obj of objects) {
      pdfBytes.set(obj, pos);
      pos += obj.length;
    }
    pdfBytes.set(tailBytes, pos);

    return new Blob([pdfBytes], { type: "application/pdf" });
  }

  // =========================================================================
  // 9b. Photo Edit Popup — tap a photo in the editor preview to open it.
  // One popup per photo: replace/upload, drag to move, zoom (buttons,
  // slider & pinch), free rotation (two-finger twist, ↻ handle drag,
  // or the 90° buttons). Every completed adjustment is
  // exactly ONE undo step. Opening it locks body scroll so the mobile
  // page never jumps or shifts underneath.
  // =========================================================================
  const photoEditor = {
    open: false,
    slotIndex: -1,
    history: [],
    savedScrollY: 0,
    // Opened from the design popup -> finishing returns there (owner).
    returnToDesignView: false,
  };

  function currentPhotoTransform(draft, idx) {
    const tr = (draft.photoTransforms && draft.photoTransforms[idx]) || {};
    return {
      zoom: tr.zoom || 1,
      offsetX: tr.offsetX || 0,
      offsetY: tr.offsetY || 0,
      rotation: tr.rotation || 0,
    };
  }

  // Photos may sit BELOW cover zoom 1: a freshly uploaded photo
  // starts filling its slot (cover, no empty bands — owner,
  // 2026-12-19 evening), and zooming out below the fit zoom
  // reveals the whole photo. The transform model is cover-based
  // in both the preview (cover-sized img + scale) and the canvas
  // exporter (cover base size × zoom), so one zoom value means
  // the same thing in both.
  const PHOTO_MIN_ZOOM = 0.05;

  // The zoom at which the whole photo fits inside a box of the given
  // size: cover zoom 1 scaled down by the aspect mismatch (always ≤ 1).
  function photoFitZoom(imgW, imgH, boxW, boxH) {
    if (!imgW || !imgH || !boxW || !boxH) return 1;
    const imgRatio = imgW / imgH;
    const boxRatio = boxW / boxH;
    const fit = Math.min(imgRatio / boxRatio, boxRatio / imgRatio);
    return Math.max(PHOTO_MIN_ZOOM, Math.min(1, fit));
  }

  // The live slot box for a slot index in the editor preview (DOM order
  // matches slot order in every sheet builder), or null when it has no
  // measurable size (e.g. hidden) — callers fall back to cover zoom 1.
  function measureSlotBox(idx) {
    if (!previewStage) return null;
    if (photoEditorIsWish()) {
      // A wish slide fills the slideshow stage; the stage's size is
      // the slide's size for fit-zoom and the edit box's ratio.
      const stage = previewStage.querySelector(".slideshow-stage");
      if (stage && stage.clientWidth > 0 && stage.clientHeight > 0) {
        return { w: stage.clientWidth, h: stage.clientHeight };
      }
      return null;
    }
    const box = previewStage.querySelectorAll(".photo-slot-box")[idx];
    if (box && box.clientWidth > 0 && box.clientHeight > 0) {
      return { w: box.clientWidth, h: box.clientHeight };
    }
    return null;
  }

  // Default transform for a newly placed photo: fill the frame —
  // cover zoom 1, no empty bands (owner, 2026-12-19 evening:
  // "উপরে নিচে ফাঁকা হইলে উপরে নিচে ভরাট হবে আর ডানে বামে
  // ফাঁকা হইলে ডানে বামে ভরাট হবে; ছবি সাইজ যেন ছোট না হয়").
  // The cover-sized img element (layoutPhotoImg) means zooming
  // OUT from here — slider/pinch minimum PHOTO_MIN_ZOOM sits
  // below the fit zoom (photoFitZoom) — still reveals the WHOLE
  // photo whenever the customer wants it, and the photo freely
  // moves/rotates; the frame/slot never moves. Popup, preview,
  // thumbnail and HD export share this transform model.
  function defaultPhotoTransform(imgW, imgH, idx) {
    return { zoom: 1, offsetX: 0, offsetY: 0, rotation: 0 };
  }

  // The photo editor serves frame slots AND wish slides: for a wish,
  // slot N is slide N of draft.media. These helpers keep the two
  // storage shapes behind one door so the editor body stays shared.
  function photoEditorIsWish() {
    const tpl = state.activeTemplateId ? getTemplateById(state.activeTemplateId) : null;
    return Boolean(tpl && tpl.category === "wish");
  }

  function photoEditorSrc(draft, idx) {
    if (!draft) return "";
    if (photoEditorIsWish()) {
      const item = draft.media && draft.media[idx];
      return item && item.src ? item.src : "";
    }
    return (draft.photos && draft.photos[idx]) || "";
  }

  function snapshotPhotoState(draft, idx) {
    if (photoEditorIsWish()) {
      const item = (draft.media && draft.media[idx]) || {};
      return {
        photo: item.src,
        photoName: item.name,
        mediaType: item.type,
        transform: currentPhotoTransform(draft, idx),
      };
    }
    return {
      photo: draft.photos ? draft.photos[idx] : undefined,
      photoName: draft.photoNames ? draft.photoNames[idx] : undefined,
      transform: currentPhotoTransform(draft, idx),
    };
  }

  function syncPhotoUndoBtn() {
    if (photoUndoBtn) photoUndoBtn.disabled = photoEditor.history.length === 0;
  }

  function pushPhotoHistorySnapshot(snap) {
    photoEditor.history.push(snap);
    if (photoEditor.history.length > 60) photoEditor.history.shift();
    syncPhotoUndoBtn();
  }

  function pushPhotoHistory() {
    const draft = getOrCreateDraft(state.activeTemplateId);
    if (!draft || photoEditor.slotIndex < 0) return;
    pushPhotoHistorySnapshot(snapshotPhotoState(draft, photoEditor.slotIndex));
  }

  function renderPhotoEditorStage() {
    const draft = getOrCreateDraft(state.activeTemplateId);
    if (!draft || photoEditor.slotIndex < 0) return;
    const idx = photoEditor.slotIndex;
    const tr = currentPhotoTransform(draft, idx);
    if (photoEditImg) {
      photoEditImg.src = photoEditorSrc(draft, idx);
      applyPhotoTransform(photoEditImg, tr);
    }
    if (photoZoomSlider) photoZoomSlider.value = String(tr.zoom);
    if (photoZoomVal) {
      photoZoomVal.textContent = `${toBanglaNumber(Number(tr.zoom).toFixed(1))}×`;
    }
  }

  // Cheap live sync: update just the one photo in the main preview,
  // without rebuilding the whole preview on every pointer move.
  function syncMainPreviewPhotoTransform() {
    const draft = getOrCreateDraft(state.activeTemplateId);
    if (!draft || photoEditor.slotIndex < 0) return;
    if (photoEditorIsWish()) {
      const slide = previewStage.querySelectorAll(".slideshow-item")[photoEditor.slotIndex];
      const slideImg = slide ? slide.querySelector("img") : null;
      if (slideImg) {
        applyPhotoTransform(slideImg, currentPhotoTransform(draft, photoEditor.slotIndex));
      }
      return;
    }
    const box = previewStage.querySelectorAll(".photo-slot-box")[photoEditor.slotIndex];
    const img = box ? box.querySelector("img") : null;
    if (img) {
      applyPhotoTransform(img, currentPhotoTransform(draft, photoEditor.slotIndex));
    }
  }

  function refreshEditorAfterPhotoChange() {
    renderLivePreview();
    renderPhotoSlotControls();
    renderBatchControls();
  }

  function lockBodyScroll() {
    photoEditor.savedScrollY = window.scrollY || window.pageYOffset || 0;
    document.body.style.position = "fixed";
    document.body.style.top = `-${photoEditor.savedScrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";
    document.body.style.overflow = "hidden";
  }

  function unlockBodyScroll() {
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.left = "";
    document.body.style.right = "";
    document.body.style.width = "";
    document.body.style.overflow = "";
    window.scrollTo(0, photoEditor.savedScrollY);
  }

  function openPhotoEditor(slotIndex, options) {
    const tpl = getTemplateById(state.activeTemplateId);
    const draft = getOrCreateDraft(state.activeTemplateId);
    if (!tpl || !draft || !photoEditModal) return;
    if (tpl.category !== "frame" && tpl.category !== "wish") return;
    photoEditor.returnToDesignView = Boolean(options && options.fromDesignView);
    photoEditor.slotIndex = slotIndex;
    photoEditor.history = [];
    photoEditor.open = true;
    if (photoEditTitle) {
      photoEditTitle.textContent = `ছবি ${toBanglaNumber(slotIndex + 1)} — জুম অ্যাডজাস্ট করুন`;
    }
    if (photoEditBox) {
      // The edit box takes the aspect ratio of the design slot being
      // edited (owner, 2026-12-03): a fixed square box cropped the
      // photo inside the popup even though the slot itself is not
      // square. The live preview slot is measured directly — the same
      // measurement the fit-default zoom already uses — and the old
      // layout guess remains only as a fallback. With the box matching
      // the slot, the cover default (frame filled, no empty bands)
      // looks in the popup exactly as it will land in the design.
      const slotBox = measureSlotBox(slotIndex);
      if (slotBox) {
        photoEditBox.style.aspectRatio = `${slotBox.w} / ${slotBox.h}`;
        photoEditBox.classList.remove("is-wide");
      } else {
        photoEditBox.style.aspectRatio = "";
        photoEditBox.classList.toggle("is-wide", tpl.layout === "single");
      }
    }
    renderPhotoEditorStage();
    syncPhotoUndoBtn();
    lockBodyScroll();
    photoEditModal.classList.remove("hidden");
  }

  function closePhotoEditor() {
    if (!photoEditor.open) return;
    const backToDesignView = photoEditor.returnToDesignView;
    photoEditor.open = false;
    photoEditor.slotIndex = -1;
    photoEditor.history = [];
    photoEditor.returnToDesignView = false;
    if (photoEditModal) photoEditModal.classList.add("hidden");
    unlockBodyScroll();
    // Opened from the design popup -> "সম্পন্ন" lands back in that
    // popup (with the edited photo), not out in the editor (owner).
    if (backToDesignView && designViewModal) openDesignView();
  }

  function undoPhotoStep() {
    const draft = getOrCreateDraft(state.activeTemplateId);
    if (!draft || photoEditor.slotIndex < 0) return;
    const prev = photoEditor.history.pop();
    if (!prev) return;
    const idx = photoEditor.slotIndex;
    if (photoEditorIsWish()) {
      if (draft.media && draft.media[idx]) {
        draft.media[idx] = {
          ...draft.media[idx],
          type: prev.mediaType || "image",
          src: prev.photo,
          name: prev.photoName,
        };
      }
    } else {
      if (draft.photos) draft.photos[idx] = prev.photo;
      if (draft.photoNames) draft.photoNames[idx] = prev.photoName;
    }
    draft.photoTransforms[idx] = { ...prev.transform };
    draft.touched = true;
    saveStateToStorage();
    renderPhotoEditorStage();
    refreshEditorAfterPhotoChange();
    syncPhotoUndoBtn();
  }

  function bindPhotoEditorEvents() {
    if (!photoEditBox || !photoEditImg) return;

    const pointers = new Map();
    let dragStart = null;
    let pinchStart = null;
    let sliderSnap = null;
    // Double-tap / double-click on the photo itself opens the same
    // change/upload path as the "ছবি বদলান / আপলোড করুন" label
    // (owner, 2026-12-03). Single taps stay inert: drag moves the
    // photo, pinch + buttons/slider zoom. A short lock keeps the
    // pointer path and the native dblclick from firing it twice.
    let tapCandidate = null;
    let lastTapAt = 0;
    let uploadTriggerLock = 0;
    const triggerPhotoUpload = () => {
      const now = Date.now();
      if (now - uploadTriggerLock < 600) return;
      uploadTriggerLock = now;
      if (photoEditFileInput) photoEditFileInput.click();
    };

    const applyTransform = (tr) => {
      const draft = getOrCreateDraft(state.activeTemplateId);
      if (!draft || photoEditor.slotIndex < 0) return;
      draft.photoTransforms[photoEditor.slotIndex] = { ...tr };
      draft.touched = true;
      saveStateToStorage();
      applyPhotoTransform(photoEditImg, tr);
      if (photoZoomSlider) photoZoomSlider.value = String(tr.zoom);
      if (photoZoomVal) {
        photoZoomVal.textContent = `${toBanglaNumber(Number(tr.zoom).toFixed(1))}×`;
      }
      syncMainPreviewPhotoTransform();
    };

    photoEditBox.addEventListener("pointerdown", (e) => {
      if (!photoEditor.open) return;
      try {
        photoEditBox.setPointerCapture(e.pointerId);
      } catch (err) {
        // ignore
      }
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      tapCandidate =
        pointers.size === 1 ? { x: e.clientX, y: e.clientY, t: Date.now() } : null;
      const draft = getOrCreateDraft(state.activeTemplateId);
      if (!draft || photoEditor.slotIndex < 0) return;
      const snap = snapshotPhotoState(draft, photoEditor.slotIndex);
      const tr = currentPhotoTransform(draft, photoEditor.slotIndex);
      if (pointers.size === 1) {
        dragStart = { x: e.clientX, y: e.clientY, ox: tr.offsetX, oy: tr.offsetY, snap };
        pinchStart = null;
      } else if (pointers.size === 2) {
        const pts = [...pointers.values()];
        pinchStart = {
          dist: Math.max(1, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)),
          zoom: tr.zoom,
          // Free rotation (owner, 2026-12-15 23:02): the angle
          // between the two fingers twists the photo by exactly
          // that much, alongside the pinch zoom.
          angle: Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x),
          rotation: tr.rotation || 0,
          snap,
        };
        dragStart = null;
      }
    });

    photoEditBox.addEventListener("pointermove", (e) => {
      if (!photoEditor.open || !pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (
        tapCandidate &&
        Math.hypot(e.clientX - tapCandidate.x, e.clientY - tapCandidate.y) > 10
      ) {
        tapCandidate = null;
      }
      const draft = getOrCreateDraft(state.activeTemplateId);
      if (!draft || photoEditor.slotIndex < 0) return;
      const tr = currentPhotoTransform(draft, photoEditor.slotIndex);
      if (pinchStart && pointers.size === 2) {
        const pts = [...pointers.values()];
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const zoom = Math.max(PHOTO_MIN_ZOOM, Math.min(3, Math.round(pinchStart.zoom * (dist / pinchStart.dist) * 20) / 20));
        const angle = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
        let deltaDeg = ((angle - pinchStart.angle) * 180) / Math.PI;
        if (deltaDeg > 180) deltaDeg -= 360;
        if (deltaDeg < -180) deltaDeg += 360;
        const rotation = normalizeRotation(pinchStart.rotation + deltaDeg);
        applyTransform({ ...tr, zoom, rotation });
      } else if (dragStart) {
        const rect = photoEditBox.getBoundingClientRect();
        const dxPct = ((e.clientX - dragStart.x) / Math.max(1, rect.width)) * 100;
        const dyPct = ((e.clientY - dragStart.y) / Math.max(1, rect.height)) * 100;
        // Freely move (owner, 2026-12-19): the frame/placeholder
        // never moves in the photo popup — only the photo inside
        // it, in every direction, far enough to show any part of
        // a zoomed photo. The old ±45% clamp stopped short.
        const nextOx = Math.max(-120, Math.min(120, Math.round((dragStart.ox + dxPct) * 10) / 10));
        const nextOy = Math.max(-120, Math.min(120, Math.round((dragStart.oy + dyPct) * 10) / 10));
        applyTransform({ ...tr, offsetX: nextOx, offsetY: nextOy });
      }
    });

    const endPointer = (e) => {
      if (!pointers.has(e.pointerId)) return;
      const wasTap =
        e.type === "pointerup" &&
        tapCandidate &&
        pointers.size === 1 &&
        Date.now() - tapCandidate.t < 400;
      if (pointers.size === 1) tapCandidate = null;
      pointers.delete(e.pointerId);
      if (wasTap) {
        if (Date.now() - lastTapAt < 350) {
          lastTapAt = 0;
          triggerPhotoUpload();
        } else {
          lastTapAt = Date.now();
        }
      }
      const draft = getOrCreateDraft(state.activeTemplateId);
      // One finished gesture (drag OR pinch) = one undo step, if it changed anything
      const startSnap = (pinchStart && pinchStart.snap) || (dragStart && dragStart.snap);
      if (draft && photoEditor.slotIndex >= 0 && startSnap) {
        const now = currentPhotoTransform(draft, photoEditor.slotIndex);
        const before = startSnap.transform;
        if (now.zoom !== before.zoom || now.offsetX !== before.offsetX || now.offsetY !== before.offsetY || normalizeRotation(now.rotation) !== normalizeRotation(before.rotation)) {
          pushPhotoHistorySnapshot(startSnap);
          renderLivePreview();
        }
      }
      if (pointers.size === 0) {
        dragStart = null;
        pinchStart = null;
      } else if (pointers.size === 1) {
        pinchStart = null;
        const draft2 = getOrCreateDraft(state.activeTemplateId);
        if (draft2 && photoEditor.slotIndex >= 0) {
          const pt = [...pointers.values()][0];
          const tr2 = currentPhotoTransform(draft2, photoEditor.slotIndex);
          dragStart = {
            x: pt.x,
            y: pt.y,
            ox: tr2.offsetX,
            oy: tr2.offsetY,
            snap: snapshotPhotoState(draft2, photoEditor.slotIndex),
          };
        }
      }
    };
    photoEditBox.addEventListener("pointerup", endPointer);
    photoEditBox.addEventListener("pointercancel", endPointer);
    photoEditBox.addEventListener("dblclick", () => {
      if (!photoEditor.open) return;
      triggerPhotoUpload();
    });

    const stepZoom = (delta) => {
      const draft = getOrCreateDraft(state.activeTemplateId);
      if (!draft || photoEditor.slotIndex < 0) return;
      const tr = currentPhotoTransform(draft, photoEditor.slotIndex);
      const zoom = Math.max(PHOTO_MIN_ZOOM, Math.min(3, Math.round((tr.zoom + delta) * 20) / 20));
      if (zoom === tr.zoom) return;
      pushPhotoHistory();
      applyTransform({ ...tr, zoom });
      renderLivePreview();
    };
    if (photoZoomInBtn) photoZoomInBtn.addEventListener("click", () => stepZoom(0.1));
    if (photoZoomOutBtn) photoZoomOutBtn.addEventListener("click", () => stepZoom(-0.1));

    if (photoZoomSlider) {
      photoZoomSlider.addEventListener("pointerdown", () => {
        const draft = getOrCreateDraft(state.activeTemplateId);
        if (draft && photoEditor.slotIndex >= 0) {
          sliderSnap = snapshotPhotoState(draft, photoEditor.slotIndex);
        }
      });
      photoZoomSlider.addEventListener("focus", () => {
        const draft = getOrCreateDraft(state.activeTemplateId);
        if (draft && photoEditor.slotIndex >= 0 && !sliderSnap) {
          sliderSnap = snapshotPhotoState(draft, photoEditor.slotIndex);
        }
      });
      photoZoomSlider.addEventListener("input", () => {
        const draft = getOrCreateDraft(state.activeTemplateId);
        if (!draft || photoEditor.slotIndex < 0) return;
        const tr = currentPhotoTransform(draft, photoEditor.slotIndex);
        applyTransform({ ...tr, zoom: parseFloat(photoZoomSlider.value) || 1 });
      });
      photoZoomSlider.addEventListener("change", () => {
        const draft = getOrCreateDraft(state.activeTemplateId);
        if (draft && photoEditor.slotIndex >= 0 && sliderSnap) {
          const now = currentPhotoTransform(draft, photoEditor.slotIndex);
          if (now.zoom !== sliderSnap.transform.zoom) {
            pushPhotoHistorySnapshot(sliderSnap);
          }
        }
        sliderSnap = null;
        renderLivePreview();
      });
    }

    const rotateStep = (dir) => {
      const draft = getOrCreateDraft(state.activeTemplateId);
      if (!draft || photoEditor.slotIndex < 0) return;
      const tr = currentPhotoTransform(draft, photoEditor.slotIndex);
      const rotation = normalizeRotation((tr.rotation || 0) + dir * 90);
      if (rotation === normalizeRotation(tr.rotation || 0)) return;
      pushPhotoHistory();
      applyTransform({ ...tr, rotation });
      renderLivePreview();
    };
    if (photoRotateLeftBtn) photoRotateLeftBtn.addEventListener("click", () => rotateStep(-1));
    if (photoRotateRightBtn) photoRotateRightBtn.addEventListener("click", () => rotateStep(1));

    // Free-rotation handle (owner, 2026-12-15 23:02): drag the ↻
    // arrow around the photo's centre with finger or mouse and the
    // photo turns by exactly that much — any angle, no snap. One
    // finished drag = one undo step, like every other adjustment.
    if (photoRotateHandle) {
      let handleDrag = null;
      const angleFromCentre = (e) => {
        const rect = photoEditBox.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        return Math.atan2(e.clientY - cy, e.clientX - cx);
      };
      photoRotateHandle.addEventListener("pointerdown", (e) => {
        if (!photoEditor.open) return;
        e.preventDefault();
        e.stopPropagation();
        const draft = getOrCreateDraft(state.activeTemplateId);
        if (!draft || photoEditor.slotIndex < 0) return;
        const tr = currentPhotoTransform(draft, photoEditor.slotIndex);
        handleDrag = {
          angle: angleFromCentre(e),
          rotation: tr.rotation || 0,
          snap: snapshotPhotoState(draft, photoEditor.slotIndex),
        };
        try {
          photoRotateHandle.setPointerCapture(e.pointerId);
        } catch (err) {
          // ignore — document listeners below still track the drag
        }
      });
      document.addEventListener("pointermove", (e) => {
        if (!handleDrag || !photoEditor.open) return;
        const draft = getOrCreateDraft(state.activeTemplateId);
        if (!draft || photoEditor.slotIndex < 0) return;
        const tr = currentPhotoTransform(draft, photoEditor.slotIndex);
        let deltaDeg = ((angleFromCentre(e) - handleDrag.angle) * 180) / Math.PI;
        if (deltaDeg > 180) deltaDeg -= 360;
        if (deltaDeg < -180) deltaDeg += 360;
        applyTransform({ ...tr, rotation: normalizeRotation(handleDrag.rotation + deltaDeg) });
      });
      const endHandleDrag = () => {
        if (!handleDrag) return;
        const snap = handleDrag.snap;
        handleDrag = null;
        const draft = getOrCreateDraft(state.activeTemplateId);
        if (draft && photoEditor.slotIndex >= 0 && snap) {
          const now = currentPhotoTransform(draft, photoEditor.slotIndex);
          if (normalizeRotation(now.rotation) !== normalizeRotation(snap.transform.rotation)) {
            pushPhotoHistorySnapshot(snap);
            renderLivePreview();
          }
        }
      };
      document.addEventListener("pointerup", endHandleDrag);
      document.addEventListener("pointercancel", endHandleDrag);
      // The handle is for dragging, never the double-tap upload.
      photoRotateHandle.addEventListener("dblclick", (e) => e.stopPropagation());
    }

    if (photoResetBtn) {
      photoResetBtn.addEventListener("click", () => {
        const draft = getOrCreateDraft(state.activeTemplateId);
        if (!draft || photoEditor.slotIndex < 0) return;
        const tr = currentPhotoTransform(draft, photoEditor.slotIndex);
        // Reset returns to the placement the photo was added with:
        // filling its slot (cover, no empty bands).
        const home = defaultPhotoTransform(
          photoEditImg ? photoEditImg.naturalWidth : 0,
          photoEditImg ? photoEditImg.naturalHeight : 0,
          photoEditor.slotIndex
        );
        if (
          tr.zoom === home.zoom &&
          tr.offsetX === 0 &&
          tr.offsetY === 0 &&
          normalizeRotation(tr.rotation || 0) === 0
        ) return;
        pushPhotoHistory();
        applyTransform(home);
        renderLivePreview();
      });
    }

    if (photoEditFileInput) {
      photoEditFileInput.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        const draft = getOrCreateDraft(state.activeTemplateId);
        if (!file || !draft || photoEditor.slotIndex < 0) return;
        const idx = photoEditor.slotIndex;
        const reader = new FileReader();
        reader.onload = () => {
          const src = reader.result;
          const applyPhoto = (transform) => {
            pushPhotoHistory();
            if (photoEditorIsWish()) {
              // Replacing a slide photo swaps that slide's media item
              // (a replaced video clip becomes a still image slide).
              if (!Array.isArray(draft.media)) draft.media = [];
              draft.media[idx] = { type: "image", src, name: file.name };
            } else {
              draft.photos[idx] = src;
              if (draft.photoNames) draft.photoNames[idx] = file.name;
            }
            draft.photoTransforms[idx] = transform;
            draft.touched = true;
            saveStateToStorage();
            renderPhotoEditorStage();
            refreshEditorAfterPhotoChange();
          };
          // A new photo starts filling its slot (cover — no empty
          // bands, owner 2026-12-19 evening); zooming out below
          // the fit zoom reveals the whole photo. The probe image
          // supplies the natural size for the default transform.
          let settled = false;
          const probe = new Image();
          const settle = (transform) => {
            if (settled) return;
            settled = true;
            applyPhoto(transform);
          };
          probe.onload = () =>
            settle(defaultPhotoTransform(probe.naturalWidth || probe.width, probe.naturalHeight || probe.height, idx));
          probe.onerror = () => settle(defaultPhotoTransform(0, 0, idx));
          probe.src = src;
          setTimeout(() => settle(defaultPhotoTransform(0, 0, idx)), 15000);
        };
        reader.readAsDataURL(file);
        photoEditFileInput.value = "";
      });
    }

    if (photoUndoBtn) photoUndoBtn.addEventListener("click", undoPhotoStep);
    if (photoDoneBtn) photoDoneBtn.addEventListener("click", closePhotoEditor);
    if (closePhotoEditBtn) closePhotoEditBtn.addEventListener("click", closePhotoEditor);
    if (photoEditModal) {
      photoEditModal.addEventListener("click", (e) => {
        if (e.target === photoEditModal) closePhotoEditor();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && photoEditor.open) closePhotoEditor();
    });
  }

  // =========================================================================
  // 10. Modal & Event Handlers
  // =========================================================================
  let paymentConfirmed = false;
  const orderState = { trxId: "" }; // bKash TrxID for the current order (review fix)

  // Plausible bKash TrxID: 8-12 alphanumeric characters (real ones are 10).
  function isValidTrxId(value) {
    return /^[A-Za-z0-9]{8,12}$/.test(String(value || "").trim());
  }

  function updateWhatsAppOrderLink() {
    if (!whatsappOrderBtn) return;
    const queue = state.editorQueueIds;
    const lines = ["স্মৃতিঘর — নতুন অর্ডার"];
    queue.forEach((id) => {
      const tpl = getTemplateById(id);
      if (!tpl) return;
      const draft = getOrCreateDraft(id);
      const sizePart = tpl.category === "frame" ? ` (${tpl.sizeId})` : "";
      const orientPart = draft && draft.orientation === "landscape" ? " • ল্যান্ডস্কেপ" : "";
      lines.push(`• ${tpl.title}${sizePart}${orientPart} — ${formatPrice(priceForTemplate(tpl))}`);
    });
    lines.push(`মোট মূল্য: ${formatPrice(totalPriceForIds(queue))}`);
    if (orderState.trxId) lines.push(`বিকাশ TrxID: ${orderState.trxId}`);
    whatsappOrderBtn.href = `https://wa.me/${WHATSAPP_WA_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
  }

  function openPdfModal() {
    const queue = state.editorQueueIds;
    if (!queue.length) return;

    const count = queue.length;
    const total = totalPriceForIds(queue);
    const singleTpl = count === 1 ? getTemplateById(queue[0]) : null;

    if (count > 1) {
      modalTitle.textContent = `${toBanglaNumber(count)}টি টেমপ্লেটের সমন্বিত HD PDF প্রস্তুত`;
      modalDesc.textContent =
        "আপনার বাছাইকৃত সবগুলো টেমপ্লেট নিজ নিজ সাইজ/দিক অনুযায়ী আলাদা পেজ হিসেবে একটি কম্বাইন্ড HD PDF ফাইলে ডাউনলোড হবে।";
      modalTemplateLabel.textContent = "নির্বাচিত টেমপ্লেট";
      modalTemplateName.textContent = `${toBanglaNumber(count)}টি (${queue
        .map((id) => getTemplateById(id)?.title)
        .filter(Boolean)
        .join(", ")})`;
      confirmPdfDownloadBtn.textContent = "HD JPG ডাউনলোড";
    } else {
      modalTitle.textContent = "আপনার প্রিন্ট-রেডি ডিজাইন প্রস্তুত";
      modalDesc.textContent =
        singleTpl && singleTpl.category === "wish"
          ? "আপনার সাজানো শুভেচ্ছাটি প্রস্তুত। পেমেন্ট নিশ্চিত হলে JPG ছবি ডাউনলোড হবে; নিচে থেকে স্লাইডশো ভিডিও ও শেয়ার লিংকও পাবেন।"
          : "আপনার কাস্টমাইজ করা ডিজাইনটি HD JPG (300 DPI) হিসেবে ডাউনলোড করার জন্য প্রস্তুত। একাধিক টেমপ্লেট বাছাই হলে একসাথে HD PDF-ও হয়।";
      modalTemplateLabel.textContent = "টেমপ্লেট";
      modalTemplateName.textContent = singleTpl ? singleTpl.title : "—";
      confirmPdfDownloadBtn.textContent = "HD JPG ডাউনলোড";
    }

    modalTotalPrice.textContent = formatPrice(total);

    // bKash payment step: in public "দেখা" mode the download/print buttons
    // stay locked until the visitor pays and enters a plausible TrxID.
    // Owner "সাজানো" mode keeps direct access (no gate).
    paymentConfirmed = state.viewMode !== "view";
    orderState.trxId = "";
    if (bkashTrxInput) bkashTrxInput.value = "";
    if (bkashTrxError) bkashTrxError.classList.add("hidden");
    if (paymentStep) {
      paymentStep.classList.toggle("hidden", paymentConfirmed);
      if (paymentStepAmount) {
        paymentStepAmount.textContent = formatPrice(total);
      }
    }
    if (paymentConfirmedMsg) paymentConfirmedMsg.classList.add("hidden");
    if (confirmPaymentBtn) confirmPaymentBtn.classList.remove("hidden");
    confirmPdfDownloadBtn.disabled = !paymentConfirmed;
    printPdfBtn.disabled = !paymentConfirmed;

    // Wish delivery extras (video + share link) — single wish template only.
    if (wishDeliveryActions) {
      wishDeliveryActions.classList.toggle("hidden", !(singleTpl && singleTpl.category === "wish"));
    }
    if (videoStatus) {
      videoStatus.classList.add("hidden");
      videoStatus.textContent = "";
    }
    updateWhatsAppOrderLink();

    downloadStatusMsg.classList.add("hidden");
    downloadStatusMsg.textContent = "";
    pdfModal.classList.remove("hidden");
  }

  function closePdfModal() {
    pdfModal.classList.add("hidden");
  }

  // =========================================================================
  // Wish delivery: slideshow video download + shareable slideshow link
  // (owner decision, 2026-12-03: the client receives a video file, the
  // photos as JPG, and a shareable link that replays the slideshow.)
  // =========================================================================
  const SLIDE_MS = 3200; // per-photo timing — same as the on-screen slideshow

  function slideshowMediaList(tpl, draft) {
    const list = Array.isArray(draft.media) && draft.media.length ? draft.media : tpl.defaults.media;
    return list.filter((m) => m && m.src);
  }

  function setVideoStatus(msg) {
    if (!videoStatus) return;
    videoStatus.textContent = msg || "";
    videoStatus.classList.toggle("hidden", !msg);
  }

  async function downloadSlideshowVideo() {
    const queue = state.editorQueueIds;
    const tpl = queue.length === 1 ? getTemplateById(queue[0]) : null;
    if (!tpl || tpl.category !== "wish") return;
    if (
      typeof MediaRecorder === "undefined" ||
      typeof HTMLCanvasElement === "undefined" ||
      !HTMLCanvasElement.prototype.captureStream
    ) {
      setVideoStatus("এই ব্রাউজারে ভিডিও তৈরি সমর্থিত নয় — JPG ছবি ও শেয়ার লিংক ব্যবহার করুন।");
      return;
    }
    const draft = getOrCreateDraft(tpl.id);
    const media = slideshowMediaList(tpl, draft);
    if (!media.length) {
      setVideoStatus("স্লাইডশোর জন্য কোনো ছবি পাওয়া যায়নি।");
      return;
    }
    if (downloadVideoBtn) downloadVideoBtn.disabled = true;
    try {
      setVideoStatus("স্লাইড তৈরি হচ্ছে…");
      const slideCanvases = [];
      for (const item of media) {
        // The canvas exporter draws the first media item as the cover, so
        // each slide is rendered with its own photo in front.
        const slideData = { ...draft, media: [item] };
        const rendered = await renderArtworkToCanvas(tpl, slideData);
        slideCanvases.push(rendered.canvas);
      }
      const rec = document.createElement("canvas");
      rec.width = slideCanvases[0].width;
      rec.height = slideCanvases[0].height;
      const rctx = rec.getContext("2d");
      const mime =
        ["video/mp4", "video/webm;codecs=vp9", "video/webm"].find((m) => {
          try {
            return MediaRecorder.isTypeSupported(m);
          } catch (e) {
            return false;
          }
        }) || "";
      const recorder = new MediaRecorder(rec.captureStream(30), mime ? { mimeType: mime } : undefined);
      const chunks = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size) chunks.push(e.data);
      };
      const stopped = new Promise((resolve) => {
        recorder.onstop = resolve;
      });
      recorder.start();
      for (let i = 0; i < slideCanvases.length; i += 1) {
        rctx.drawImage(slideCanvases[i], 0, 0);
        setVideoStatus(
          `ভিডিও তৈরি হচ্ছে… স্লাইড ${toBanglaNumber(i + 1)}/${toBanglaNumber(slideCanvases.length)}`
        );
        await new Promise((r) => setTimeout(r, SLIDE_MS));
      }
      recorder.stop();
      await stopped;
      const isMp4 = mime.includes("mp4");
      const blob = new Blob(chunks, { type: isMp4 ? "video/mp4" : "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `smritighor-slideshow-${tpl.id}.${isMp4 ? "mp4" : "webm"}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setVideoStatus(`ভিডিও ডাউনলোড সম্পন্ন হয়েছে (${isMp4 ? "MP4" : "WebM"})।`);
    } catch (err) {
      setVideoStatus("ভিডিও তৈরি করতে সমস্যা হয়েছে — JPG ছবি ও শেয়ার লিংক ব্যবহার করুন।");
    } finally {
      if (downloadVideoBtn) downloadVideoBtn.disabled = false;
    }
  }

  // Share link: the slideshow state travels in the URL hash. Only media
  // from the template's own defaults can be referenced (by index) — a
  // visitor's uploaded photos live only in their browser and cannot be
  // carried by a link; the copy status says so plainly when that happens.
  function encodeSlideshowState(tpl, draft) {
    const defaults = tpl.defaults.media || [];
    let hasCustomMedia = false;
    const mediaIdx = slideshowMediaList(tpl, draft).map((item) => {
      const idx = defaults.findIndex((d) => d.src === item.src);
      if (idx < 0) hasCustomMedia = true;
      return idx;
    });
    const payload = {
      v: 1,
      t: tpl.id,
      name: draft.name || "",
      date: draft.date || "",
      message: draft.message || "",
      venue: draft.venue || "",
      mapUrl: draft.mapUrl || "",
      eventDateTime: draft.eventDateTime || "",
      theme: draft.theme || tpl.defaults.theme,
      font: draft.font || tpl.defaults.font,
      orientation: draft.orientation || tpl.defaults.orientation || "vertical",
      media: mediaIdx,
    };
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    return { encoded, hasCustomMedia };
  }

  function decodeSlideshowState(encoded) {
    try {
      const payload = JSON.parse(decodeURIComponent(escape(atob(encoded))));
      if (!payload || payload.v !== 1) return null;
      const tpl = getTemplateById(payload.t);
      if (!tpl || tpl.category !== "wish") return null;
      const defaults = tpl.defaults.media || [];
      const media = (Array.isArray(payload.media) ? payload.media : [])
        .map((idx) => defaults[idx])
        .filter(Boolean);
      const draft = {
        ...tpl.defaults,
        name: payload.name || "",
        date: payload.date || "",
        message: payload.message || "",
        venue: payload.venue || "",
        mapUrl: payload.mapUrl || "",
        eventDateTime: payload.eventDateTime || "",
        theme: payload.theme || tpl.defaults.theme,
        font: payload.font || tpl.defaults.font,
        orientation: payload.orientation === "landscape" ? "landscape" : "vertical",
        media: media.length ? media : tpl.defaults.media,
      };
      return { tpl, draft };
    } catch (e) {
      return null;
    }
  }

  function fallbackCopyText(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (e) {
      // clipboard unavailable
    }
    ta.remove();
  }

  function copySlideshowLink() {
    const queue = state.editorQueueIds;
    const tpl = queue.length === 1 ? getTemplateById(queue[0]) : null;
    if (!tpl || tpl.category !== "wish") return;
    const draft = getOrCreateDraft(tpl.id);
    const { encoded, hasCustomMedia } = encodeSlideshowState(tpl, draft);
    const url = `${window.location.origin}${window.location.pathname}#show=${encoded}`;
    const done = () =>
      setVideoStatus(
        hasCustomMedia
          ? "লিংক কপি হয়েছে। নোট: আপনার আপলোড করা ছবি লিংকে পাঠানো যায় না — লিংক খুললে টেমপ্লেটের নমুনা ছবি দেখাবে, তবে আপনার লেখা ঠিকই থাকবে।"
          : "স্লাইডশো লিংক কপি হয়েছে — যেকোনো জায়গায় পাঠাতে পারবেন।"
      );
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done).catch(() => {
        fallbackCopyText(url);
        done();
      });
    } else {
      fallbackCopyText(url);
      done();
    }
  }

  function openSlideshowPlayer(encoded) {
    const decoded = decodeSlideshowState(encoded);
    if (!decoded || !slideshowPlayerModal || !slideshowPlayerStage) return false;
    clearLiveTimers();
    slideshowPlayerStage.innerHTML = "";
    slideshowPlayerStage.appendChild(
      buildArtworkElement(decoded.tpl, decoded.draft, { bindLiveTimers: true })
    );
    if (slideshowPlayerTitle) slideshowPlayerTitle.textContent = decoded.tpl.title;
    slideshowPlayerModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    return true;
  }

  function closeSlideshowPlayer() {
    if (!slideshowPlayerModal) return;
    clearLiveTimers();
    slideshowPlayerModal.classList.add("hidden");
    if (slideshowPlayerStage) slideshowPlayerStage.innerHTML = "";
    document.body.style.overflow = "";
    if (window.location.hash.startsWith("#show=")) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }

  function maybeOpenSharedSlideshow() {
    if (window.location.hash.startsWith("#show=")) {
      openSlideshowPlayer(window.location.hash.slice("#show=".length));
    }
  }

  function bindEvents() {
    // Phone/browser back + forward follow the same return rule
    // as every in-page back button (owner, 2026-12-15 afternoon).
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("hashchange", handleHashChange);
    // Profile button + dropdown menu
    if (profileBtn && profileMenu) {
      profileBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const willOpen = profileMenu.classList.contains("hidden");
        profileMenu.classList.toggle("hidden", !willOpen);
        profileBtn.setAttribute("aria-expanded", String(willOpen));
      });
      profileMenu.addEventListener("click", (e) => e.stopPropagation());
      document.addEventListener("click", () => closeProfileMenu());
    }
    if (menuGoFrames) {
      menuGoFrames.addEventListener("click", () => {
        closeProfileMenu();
        navigateToPage("photo-frames");
      });
    }
    if (menuGoWishes) {
      menuGoWishes.addEventListener("click", () => {
        closeProfileMenu();
        navigateToPage("wishes-invites");
      });
    }
    if (menuMyDesigns) {
      menuMyDesigns.addEventListener("click", () => {
        closeProfileMenu();
        navigateToPage("photo-frames");
        if (state.selectedIds.length > 0) {
          // Same flow as the selection bar's edit button.
          openBatchEditor(state.selectedIds);
        } else {
          showToast("আগে টেমপ্লেটের ভিতরে গিয়ে বাছাই করুন");
        }
      });
    }
    if (menuLogin) menuLogin.addEventListener("click", openLoginModal);
    if (menuLogout) menuLogout.addEventListener("click", handleLogout);
    if (menuAddFrame) {
      menuAddFrame.addEventListener("click", () => {
        closeProfileMenu();
        openTemplateUpload("frame");
      });
    }
    if (menuAddWish) {
      menuAddWish.addEventListener("click", () => {
        closeProfileMenu();
        openTemplateUpload("wish");
      });
    }
    if (templateUploadSaveBtn) {
      templateUploadSaveBtn.addEventListener("click", handleTemplateUploadSave);
    }
    if (templateDesignInput) {
      templateDesignInput.addEventListener("change", handleTemplateDesignChosen);
    }
    if (templateFontInput) {
      templateFontInput.addEventListener("change", handleTemplateFontsChosen);
    }
    if (closeTemplateUploadBtn) {
      closeTemplateUploadBtn.addEventListener("click", closeTemplateUpload);
    }
    if (templateUploadModal) {
      templateUploadModal.addEventListener("click", (e) => {
        if (e.target === templateUploadModal) closeTemplateUpload();
      });
    }
    if (loginForm) loginForm.addEventListener("submit", handleLoginSubmit);
    initGoogleSignIn();
    if (closeLoginBtn) closeLoginBtn.addEventListener("click", closeLoginModal);
    if (loginModal) {
      loginModal.addEventListener("click", (e) => {
        if (e.target === loginModal) closeLoginModal();
      });
    }

    goPageButtons.forEach((btn) => {
      btn.addEventListener("click", () => navigateToPage(btn.dataset.goPage));
    });

    clearSelectionBtn.addEventListener("click", () => {
      state.selectedIds = [];
      saveStateToStorage();
      syncSelectionUI();
    });

    editSelectedBtn.addEventListener("click", () => {
      if (state.selectedIds.length > 0) {
        openBatchEditor(state.selectedIds);
      }
    });

    brandLink.addEventListener("click", (e) => {
      e.preventDefault();
      navigateToPage("home");
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        navigateToPage(link.dataset.nav);
      });
    });

    if (affiliateFooterLink) {
      affiliateFooterLink.addEventListener("click", (e) => {
        e.preventDefault();
        navigateToPage("affiliate");
      });
    }

    if (affiliateJoinForm) {
      affiliateJoinForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = affName.value.trim();
        const studio = affStudio.value.trim();
        const phone = affPhone.value.trim();
        if (!name || !studio || !phone) return;
        affiliateThankYou.textContent =
          `ধন্যবাদ, ${name} (${studio})! আপনার অ্যাফিলিয়েট আবেদন গ্রহণ করা হয়েছে।`;
        affiliateThankYou.classList.remove("hidden");
        affiliateJoinForm.reset();
      });
    }

    backToGalleryBtn.addEventListener("click", () => closeEditor());
    if (editorSelectBtn) {
      editorSelectBtn.addEventListener("click", () => {
        if (state.activeTemplateId) toggleTemplateSelection(state.activeTemplateId);
      });
    }

    prevTemplateBtn.addEventListener("click", () => {
      const idx = state.editorQueueIds.indexOf(state.activeTemplateId);
      if (idx > 0) loadTemplateIntoEditor(state.editorQueueIds[idx - 1]);
    });

    nextTemplateBtn.addEventListener("click", () => {
      const idx = state.editorQueueIds.indexOf(state.activeTemplateId);
      if (idx >= 0 && idx < state.editorQueueIds.length - 1) {
        loadTemplateIntoEditor(state.editorQueueIds[idx + 1]);
      }
    });

    // The reset-to-sample button lived in the removed step-1 photo card;
    // the listener stays guarded in case the button is absent.
    if (resetSamplePhotosBtn) {
      resetSamplePhotosBtn.addEventListener("click", () => {
      const tpl = getTemplateById(state.activeTemplateId);
      const draft = getOrCreateDraft(state.activeTemplateId);
      if (!tpl || !draft) return;
      if (tpl.category === "frame") {
        draft.photos = [...tpl.defaults.photos];
        draft.photoNames = Array(tpl.slots).fill("স্যাম্পল ছবি");
        draft.photoTransforms = Array.from({ length: tpl.slots }, () => ({ zoom: 1, offsetX: 0, offsetY: 0 }));
      } else {
        draft.media = tpl.defaults.media.map((m) => ({ ...m }));
      }
      saveStateToStorage();
      renderPhotoSlotControls();
      renderLivePreview();
      });
    }

    whatsappShareBtn.addEventListener("click", () => {
      const tpl = getTemplateById(state.activeTemplateId);
      const draft = getOrCreateDraft(state.activeTemplateId);
      if (!tpl || !draft) return;
      const previewMsg = `${tpl.lockedHeadline} — ${draft.name} • ${draft.date}${draft.venue ? ` • স্থান: ${draft.venue}` : ""}`;
      whatsappShareStatus.textContent = `WhatsApp শেয়ার প্রস্তুত: "${previewMsg}"`;
      whatsappShareStatus.classList.remove("hidden");
    });

    guestWishForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!state.activeTemplateId) return;
      const author = guestNameInput.value.trim();
      const message = guestMsgInput.value.trim();
      if (!author || !message) return;
      addGuestWish(state.activeTemplateId, author, message);
      guestNameInput.value = "";
      guestMsgInput.value = "";
      renderGuestWishes(state.activeTemplateId);
    });

    downloadPdfBtn.addEventListener("click", openPdfModal);

    if (profileViewToggle) {
      profileViewToggle.addEventListener("click", () => {
        if (!isOwnerUser(state.user)) return;
        setViewMode(state.viewMode === "arrange" ? "view" : "arrange");
      });
    }
    if (downloadVideoBtn) downloadVideoBtn.addEventListener("click", downloadSlideshowVideo);
    if (copySlideshowLinkBtn) copySlideshowLinkBtn.addEventListener("click", copySlideshowLink);
    if (slideshowPlayerClose) slideshowPlayerClose.addEventListener("click", closeSlideshowPlayer);
    if (slideshowPlayerModal) {
      slideshowPlayerModal.addEventListener("click", (e) => {
        if (e.target === slideshowPlayerModal) closeSlideshowPlayer();
      });
    }
    if (faqFooterLink) {
      faqFooterLink.addEventListener("click", (e) => {
        e.preventDefault();
        navigateToPage("home");
        const faqEl = document.getElementById("faqSection");
        if (faqEl) setTimeout(() => faqEl.scrollIntoView({ behavior: "smooth" }), 80);
      });
    }
    closeModalBtn.addEventListener("click", closePdfModal);
    pdfModal.addEventListener("click", (e) => {
      if (e.target === pdfModal) closePdfModal();
    });

    if (confirmPaymentBtn) {
      confirmPaymentBtn.addEventListener("click", () => {
        const trx = bkashTrxInput ? bkashTrxInput.value.trim().toUpperCase() : "";
        if (!isValidTrxId(trx)) {
          if (bkashTrxError) bkashTrxError.classList.remove("hidden");
          if (bkashTrxInput) bkashTrxInput.focus();
          return;
        }
        if (bkashTrxError) bkashTrxError.classList.add("hidden");
        orderState.trxId = trx;
        paymentConfirmed = true;
        confirmPaymentBtn.classList.add("hidden");
        if (paymentConfirmedMsg) paymentConfirmedMsg.classList.remove("hidden");
        confirmPdfDownloadBtn.disabled = false;
        printPdfBtn.disabled = false;
        updateWhatsAppOrderLink();
      });
    }
    if (bkashTrxInput) {
      bkashTrxInput.addEventListener("input", () => {
        if (bkashTrxError) bkashTrxError.classList.add("hidden");
      });
    }

    // Two separate preview-header buttons (owner, 2026-12-03):
    // "ছবি দেখুন" opens the pure view popup (design only); "এখানে
    // এডিট করুন" opens the edit popup (the design popup with taps).
    if (viewDesignBtn) {
      viewDesignBtn.addEventListener("click", openPureView);
    }
    if (editDesignBtn) {
      // Admin "ঠিক আছে": saves the edited design (see above).
      editDesignBtn.addEventListener("click", saveAdminDesign);
    }
    // The design popup (date/mapUrl fields) stays reachable by
    // double-clicking the preview background — the button itself
    // is now only the admin "ঠিক আছে" save.
    if (previewStage) {
      previewStage.addEventListener("dblclick", (e) => {
        if (e.target.closest("[data-admin-text-key]")) return;
        openDesignView();
      });
    }
    if (closePureViewBtn) {
      closePureViewBtn.addEventListener("click", closePureView);
    }
    // Pure-view zoom buttons (live-verification defect, 2026-12-03):
    // wheel zoom existed but could not be confirmed on desktop, so
    // the popup also gets explicit +/− controls and double-click
    // zoom — every path calls the same setPureViewZoom.
    if (pureViewZoomIn) {
      pureViewZoomIn.addEventListener("click", () =>
        setPureViewZoom(pureViewZoomFactor * 1.25)
      );
    }
    if (pureViewZoomOut) {
      pureViewZoomOut.addEventListener("click", () =>
        setPureViewZoom(pureViewZoomFactor / 1.25)
      );
    }
    if (pureViewStage) {
      pureViewStage.addEventListener("dblclick", () =>
        setPureViewZoom(pureViewZoomFactor > 1 ? 1 : 2)
      );
    }
    if (closeDesignViewBtn) {
      closeDesignViewBtn.addEventListener("click", closeDesignView);
    }
    if (designViewModal) {
      designViewModal.addEventListener("click", (e) => {
        if (e.target === designViewModal) closeDesignView();
      });
    }
    if (textEditDoneBtn) {
      textEditDoneBtn.addEventListener("click", saveTextEditPopup);
    }
    initDateWheelPicker();
    if (closeTextEditBtn) {
      closeTextEditBtn.addEventListener("click", closeTextEditPopup);
    }
    if (textEditModal) {
      textEditModal.addEventListener("click", (e) => {
        if (e.target === textEditModal) closeTextEditPopup();
      });
    }
    if (designViewStage) {
      // Zoom isolation: gestures that start on the popup's design must
      // never reach the page behind it (the body is also scroll-locked
      // while the popup is open, and the stage has touch-action: none).
      designViewStage.addEventListener(
        "touchmove",
        (e) => {
          if (e.cancelable) e.preventDefault();
        },
        { passive: false }
      );
      designViewStage.addEventListener("gesturestart", (e) => e.preventDefault());

      // Pinch to zoom + drag to pan inside the popup (owner, 2026-12-03).
      const dvPointers = new Map();
      let dvPinchDist = 0;
      let dvDragLast = null;
      let dvDragTotal = 0;
      designViewStage.addEventListener("pointerdown", (e) => {
        dvPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        dvDragTotal = 0;
        designViewGestureMoved = false;
        if (dvPointers.size === 2) {
          const pts = [...dvPointers.values()];
          dvPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          dvDragLast = null;
        } else {
          dvDragLast = { x: e.clientX, y: e.clientY };
        }
      });
      designViewStage.addEventListener("pointermove", (e) => {
        if (!dvPointers.has(e.pointerId)) return;
        const prev = dvPointers.get(e.pointerId);
        dvDragTotal += Math.abs(e.clientX - prev.x) + Math.abs(e.clientY - prev.y);
        if (dvDragTotal > 6) designViewGestureMoved = true;
        dvPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (dvPointers.size === 2) {
          const pts = [...dvPointers.values()];
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          if (dvPinchDist > 0 && dist > 0) {
            setDesignViewZoom(designViewZoomFactor * (dist / dvPinchDist));
          }
          dvPinchDist = dist;
        } else if (dvDragLast && designViewZoomFactor > 1) {
          designViewStage.scrollLeft -= e.clientX - dvDragLast.x;
          designViewStage.scrollTop -= e.clientY - dvDragLast.y;
          dvDragLast = { x: e.clientX, y: e.clientY };
        }
      });
      const dvRelease = (e) => {
        dvPointers.delete(e.pointerId);
        if (dvPointers.size < 2) dvPinchDist = 0;
        if (dvPointers.size === 0) dvDragLast = null;
      };
      designViewStage.addEventListener("pointerup", dvRelease);
      designViewStage.addEventListener("pointercancel", dvRelease);
    }

    if (pureViewStage) {
      // Same gesture isolation as the edit popup: nothing reaches the
      // page behind (body is scroll-locked while the popup is open).
      pureViewStage.addEventListener(
        "touchmove",
        (e) => {
          if (e.cancelable) e.preventDefault();
        },
        { passive: false }
      );
      pureViewStage.addEventListener("gesturestart", (e) => e.preventDefault());
      pureViewStage.addEventListener(
        "wheel",
        (e) => {
          e.preventDefault();
          setPureViewZoom(pureViewZoomFactor * (e.deltaY < 0 ? 1.12 : 1 / 1.12));
        },
        { passive: false }
      );
      const pvPointers = new Map();
      let pvPinchDist = 0;
      let pvDragLast = null;
      pureViewStage.addEventListener("pointerdown", (e) => {
        pvPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pvPointers.size === 2) {
          const pts = [...pvPointers.values()];
          pvPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          pvDragLast = null;
        } else {
          pvDragLast = { x: e.clientX, y: e.clientY };
        }
      });
      pureViewStage.addEventListener("pointermove", (e) => {
        if (!pvPointers.has(e.pointerId)) return;
        pvPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pvPointers.size === 2) {
          const pts = [...pvPointers.values()];
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          if (pvPinchDist > 0 && dist > 0) {
            setPureViewZoom(pureViewZoomFactor * (dist / pvPinchDist));
          }
          pvPinchDist = dist;
        } else if (pvDragLast && pureViewZoomFactor > 1) {
          pureViewStage.scrollLeft -= e.clientX - pvDragLast.x;
          pureViewStage.scrollTop -= e.clientY - pvDragLast.y;
          pvDragLast = { x: e.clientX, y: e.clientY };
        }
      });
      const pvRelease = (e) => {
        pvPointers.delete(e.pointerId);
        if (pvPointers.size < 2) pvPinchDist = 0;
        if (pvPointers.size === 0) pvDragLast = null;
      };
      pureViewStage.addEventListener("pointerup", pvRelease);
      pureViewStage.addEventListener("pointercancel", pvRelease);
    }

    // Admin design upload (frame editor, সাজানো mode) — capture + local save
    if (designPdfInput) {
      designPdfInput.addEventListener("change", () => {
        const file = designPdfInput.files && designPdfInput.files[0];
        if (file) handleDesignPdf(file).catch(() => {});
      });
    }
    if (designFontInput) {
      designFontInput.addEventListener("change", () => {
        if (designFontInput.files && designFontInput.files.length) {
          handleDesignFonts(designFontInput.files).catch(() => {});
        }
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !pdfModal.classList.contains("hidden")) {
        closePdfModal();
      }
      if (
        e.key === "Escape" &&
        loginModal &&
        !loginModal.classList.contains("hidden")
      ) {
        closeLoginModal();
      }
      if (e.key === "Escape") {
        closeProfileMenu();
      }
      if (
        e.key === "Escape" &&
        designViewModal &&
        !designViewModal.classList.contains("hidden")
      ) {
        closeDesignView();
      }
      if (
        e.key === "Escape" &&
        pureViewModal &&
        !pureViewModal.classList.contains("hidden")
      ) {
        closePureView();
      }
    });

    confirmPdfDownloadBtn.addEventListener("click", async () => {
      const queue = state.editorQueueIds;
      if (!queue.length) return;
      if (!paymentConfirmed) return;

      confirmPdfDownloadBtn.disabled = true;
      const originalText = confirmPdfDownloadBtn.textContent;
      confirmPdfDownloadBtn.textContent = "ফাইল তৈরি হচ্ছে...";

      try {
        const renderedPages = [];
        for (const id of queue) {
          const tpl = getTemplateById(id);
          const draft = getOrCreateDraft(id);
          if (tpl && draft) {
            renderedPages.push(await renderArtworkToCanvas(tpl, draft));
          }
        }

        const singleTpl = queue.length === 1 ? getTemplateById(queue[0]) : null;
        const sizeSuffix =
          singleTpl && singleTpl.category === "frame" ? `-${singleTpl.sizeId.toLowerCase()}` : "";
        const total = totalPriceForIds(queue);

        const a = document.createElement("a");
        document.body.appendChild(a);
        if (renderedPages.length === 1) {
          // Single template: the client receives a real HD JPG file.
          const page = renderedPages[0].canvas;
          const jpgBlob = page.toBlob
            ? await new Promise((resolve) => page.toBlob(resolve, "image/jpeg", 0.95))
            : await (await fetch(page.toDataURL("image/jpeg", 0.95))).blob();
          const url = URL.createObjectURL(jpgBlob);
          a.href = url;
          a.download = `smritighor-${queue[0]}${sizeSuffix}.jpg`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          downloadStatusMsg.textContent = `HD JPG (300 DPI) ডাউনলোড সম্পন্ন হয়েছে! (মূল্য: ${formatPrice(total)} • বিকাশ: ${BKASH_NUMBER})`;
        } else {
          const blob = createMultiPagePdfBlobFromCanvases(renderedPages);
          const url = URL.createObjectURL(blob);
          a.href = url;
          a.download = `smritighor-combined-${renderedPages.length}.pdf`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          downloadStatusMsg.textContent = `${toBanglaNumber(renderedPages.length)}টি টেমপ্লেটের কম্বাইন্ড HD PDF (300 DPI) ডাউনলোড সম্পন্ন! (মোট মূল্য: ${formatPrice(total)} • বিকাশ: ${BKASH_NUMBER})`;
        }
        a.remove();
        downloadStatusMsg.classList.remove("hidden");
      } catch (err) {
        downloadStatusMsg.textContent =
          "PDF তৈরি করতে সমস্যা হয়েছে। অনুগ্রহ করে নিচের 'প্রিন্ট / Save as PDF' বাটন ব্যবহার করুন।";
        downloadStatusMsg.classList.remove("hidden");
      } finally {
        confirmPdfDownloadBtn.disabled = false;
        confirmPdfDownloadBtn.textContent = originalText;
      }
    });

    printPdfBtn.addEventListener("click", () => {
      if (!paymentConfirmed) return;
      const queue = state.editorQueueIds;
      if (!queue.length) return;

      const pageDims = [];
      printOnlyArea.innerHTML = "";
      queue.forEach((id) => {
        const tpl = getTemplateById(id);
        const draft = getOrCreateDraft(id);
        if (!tpl || !draft) return;

        const isFrame = tpl.category === "frame";
        const sizeObj = isFrame
          ? getOrientedFrameSize(tpl.sizeId, draft.orientation || "vertical")
          : (draft.orientation || tpl.orientation || "vertical") === "landscape"
            ? { widthIn: 11.69, heightIn: 8.27 }
            : { widthIn: 8.27, heightIn: 11.69 };
        pageDims.push(sizeObj);

        const pageWrap = document.createElement("div");
        pageWrap.className = "print-page-item";
        const sheet = buildArtworkElement(tpl, draft, { isThumb: false, isPrint: true });
        if (isFrame) {
          sheet.style.width = `${sizeObj.widthIn}in`;
          sheet.style.height = `${sizeObj.heightIn}in`;
          sheet.style.maxWidth = "none";
        }
        pageWrap.appendChild(sheet);
        printOnlyArea.appendChild(pageWrap);
      });

      const first = pageDims[0];
      const allSameSize = pageDims.every(
        (d) => d.widthIn === first.widthIn && d.heightIn === first.heightIn
      );
      let styleEl = document.getElementById("dynamicPrintPageStyle");
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = "dynamicPrintPageStyle";
        document.head.appendChild(styleEl);
      }
      styleEl.textContent = allSameSize
        ? `@media print { @page { size: ${first.widthIn}in ${first.heightIn}in; margin: 0; } .print-page-item { padding: 0; min-height: 0; } }`
        : `@media print { @page { size: A4; margin: 6mm; } }`;

      closePdfModal();
      window.print();
    });

    bindPhotoEditorEvents();
  }

  // =========================================================================
  // 11. Init
  // =========================================================================
  renderGallery();
  // First view (owner, 2026-12-15 afternoon): the ছবি gallery —
  // unless the landed hash / last section says ভিডিও, or a deep
  // link (#editor/<id>, #show=…) takes over. Old hashes
  // (#photo-frames, #wishes-invites, #home) land on the matching
  // gallery; #affiliate stays closed and lands on ছবি.
  const landedHash = window.location.hash || "";
  const initialPage =
    landedHash === "#gallery-wish" || landedHash === "#wishes-invites"
      ? "wishes-invites"
      : landedHash === "#home"
        ? "home"
        : landedHash === "#gallery-frame" ||
            landedHash === "#photo-frames" ||
            landedHash === "#affiliate"
          ? "photo-frames"
          : state.activePage === "home" ? "photo-frames" : state.activePage;
  navigateToPage(initialPage, {
    replace: true,
    keepHash: landedHash.startsWith("#show=") || landedHash.startsWith("#editor/"),
  });
  maybeOpenSharedSlideshow();
  syncViewModeUI();
  bindEvents();

  if (landedHash.startsWith("#editor/")) {
    const id = landedHash.replace("#editor/", "").trim();
    const tpl = getTemplateById(id);
    if (tpl) {
      // Deep link: base entry is the template's own gallery,
      // editor entry pushed over it — back lands on that gallery.
      const mode = tpl.category === "wish" ? "wish" : "frame";
      navigateToPage(modePage(mode), { replace: true });
      editorReturn = { type: "mosaic", mode, offsetX: 0, offsetY: 0, scale: 1 };
      openSingleEditor(id, false, editorReturn);
    }
  }
})();
