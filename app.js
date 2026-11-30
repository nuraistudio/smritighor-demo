(() => {
  "use strict";

  const UNIT_PRICE = 300;
  const PRINT_DPI = 300;
  const VIEW_MODE_STORAGE_KEY = "smritighor_site_mode";
  const STATE_STORAGE_KEY = "smritighor_state_v2";
  const GUEST_WISHES_STORAGE_KEY = "smritighor_guest_wishes_v1";

  const PRINT_SIZES = [
    { id: "3R", code: "3R", label: "3R (৩.৫×৫ ইঞ্চি)", dimLabel: "৩.৫×৫ ইঞ্চি", widthIn: 3.5, heightIn: 5 },
    { id: "4R", code: "4R", label: "4R (৪×৬ ইঞ্চি)", dimLabel: "৪×৬ ইঞ্চি", widthIn: 4, heightIn: 6 },
    { id: "5R", code: "5R", label: "5R (৫×৭ ইঞ্চি)", dimLabel: "৫×৭ ইঞ্চি", widthIn: 5, heightIn: 7 },
    { id: "6R", code: "6R", label: "6R (৬×৮ ইঞ্চি)", dimLabel: "৬×৮ ইঞ্চি", widthIn: 6, heightIn: 8 },
    { id: "8R", code: "8R", label: "8R (৮×১০ ইঞ্চি)", dimLabel: "৮×১০ ইঞ্চি", widthIn: 8, heightIn: 10 },
    { id: "10R", code: "10R", label: "10R (১০×১২ ইঞ্চি)", dimLabel: "১০×১২ ইঞ্চি", widthIn: 10, heightIn: 12 },
    { id: "A4", code: "A4", label: "A4 (৮.২৭×১১.৬৯ ইঞ্চি)", dimLabel: "৮.২৭×১১.৬৯ ইঞ্চি", widthIn: 8.27, heightIn: 11.69 },
  ];

  const FONT_CHOICES = {
    hind: { id: "hind", cssClass: "font-hind", canvasFamily: '"Hind Siliguri", "Noto Sans Bengali", sans-serif' },
    "noto-sans": { id: "noto-sans", cssClass: "font-noto-sans", canvasFamily: '"Noto Sans Bengali", "Hind Siliguri", sans-serif' },
    "noto-serif": { id: "noto-serif", cssClass: "font-noto-serif", canvasFamily: '"Noto Serif Bengali", "Hind Siliguri", serif' },
  };

  const THEME_PALETTES = {
    classic: { bg: "#ffffff", border: "#cbd5e1", accent: "#2563eb", text: "#0f172a", sub: "#475569" },
    warm: { bg: "#fffaf2", border: "#e2cbb0", accent: "#b45309", text: "#292524", sub: "#57534e" },
    pastel: { bg: "#f5f8ff", border: "#c7d2fe", accent: "#4f46e5", text: "#1e1b4b", sub: "#475569" },
    mint: { bg: "#f0fdf4", border: "#bbf7d0", accent: "#059669", text: "#064e3b", sub: "#334155" },
    rose: { bg: "#fff1f2", border: "#fecdd3", accent: "#be123c", text: "#4c0519", sub: "#57534e" },
    gold: { bg: "#fefce8", border: "#eab308", accent: "#a16207", text: "#422006", sub: "#57534e" },
    navy: { bg: "#0f172a", border: "#334155", accent: "#f59e0b", text: "#f8fafc", sub: "#cbd5e1" },
  };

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

  function loadSavedViewMode() {
    try {
      const saved = sessionStorage.getItem(VIEW_MODE_STORAGE_KEY);
      return saved === "arrange" ? "arrange" : "view";
    } catch (e) {
      return "view";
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
    baby1: makeSampleSvg("#e0f2fe", "#dbeafe", "#0284c7", "ছবি ১ • মিষ্টি হাসি", "baby"),
    baby2: makeSampleSvg("#fef3c7", "#fde68a", "#d97706", "ছবি ২ • প্রিয় খেলা", "star"),
    baby3: makeSampleSvg("#fce7f3", "#fbcfe8", "#db2777", "ছবি ৩ • ছোট্ট হাত", "heart"),
    baby4: makeSampleSvg("#dcfce7", "#bbf7d0", "#059669", "ছবি ৪ • প্রথম ধাপ", "photo"),
    family1: makeSampleSvg("#e0e7ff", "#c7d2fe", "#4338ca", "পারিবারিক ছবি ১", "photo"),
    family2: makeSampleSvg("#fef3c7", "#fed7aa", "#b45309", "পারিবারিক ছবি ২", "heart"),
    polaroid1: makeSampleSvg("#f1f5f9", "#e2e8f0", "#334155", "আপনার প্রিয় ছবি", "photo"),
    travel1: makeSampleSvg("#cffafe", "#a5f3fc", "#0e7490", "ভ্রমণ ১ • পাহাড়", "photo"),
    travel2: makeSampleSvg("#fef9c3", "#fef08a", "#a16207", "ভ্রমণ ২ • সূর্যাস্ত", "star"),
    travel3: makeSampleSvg("#dcfce7", "#bbf7d0", "#15803d", "ভ্রমণ ৩ • সবুজ বন", "photo"),
    travel4: makeSampleSvg("#e0e7ff", "#c7d2fe", "#4f46e5", "ভ্রমণ ৪ • সমুদ্র", "heart"),
    birthday1: makeSampleSvg("#fae8ff", "#f5d0fe", "#a21caf", "জন্মদিনের ছবি ১", "cake"),
    birthday2: makeSampleSvg("#fef3c7", "#fde68a", "#d97706", "জন্মদিনের ছবি ২", "star"),
    birthday3: makeSampleSvg("#e0f2fe", "#bae6fd", "#0284c7", "জন্মদিনের ছবি ৩", "heart"),
    invite1: makeSampleSvg("#ecfdf5", "#d1fae5", "#047857", "আকিকা স্মৃতি ১", "star"),
    invite2: makeSampleSvg("#fef3c7", "#fde68a", "#b45309", "আকিকা স্মৃতি ২", "baby"),
    invite3: makeSampleSvg("#e0e7ff", "#c7d2fe", "#4338ca", "আকিকা স্মৃতি ৩", "heart"),
    couple1: makeSampleSvg("#ffe4e6", "#fecdd3", "#be123c", "যুগল ছবি ১", "heart"),
    couple2: makeSampleSvg("#fff1f2", "#ffe4e6", "#e11d48", "যুগল ছবি ২", "photo"),
    couple3: makeSampleSvg("#fef3c7", "#fde68a", "#b45309", "যুগল ছবি ৩", "star"),
    wedding1: makeSampleSvg("#fef3c7", "#fde68a", "#92400e", "বিয়ের ছবি ১", "heart"),
    wedding2: makeSampleSvg("#fce7f3", "#fbcfe8", "#be185d", "বিয়ের ছবি ২", "star"),
    wedding3: makeSampleSvg("#ecfdf5", "#d1fae5", "#047857", "বিয়ের ছবি ৩", "photo"),
    eid1: makeSampleSvg("#ecfdf5", "#d1fae5", "#047857", "ঈদের আনন্দ ১", "star"),
    eid2: makeSampleSvg("#fefce8", "#fef08a", "#a16207", "ঈদের চাঁদ রাত", "star"),
    shop1: makeSampleSvg("#eff6ff", "#dbeafe", "#1d4ed8", "নতুন শোরুম", "photo"),
    shop2: makeSampleSvg("#fef3c7", "#fde68a", "#b45309", "শুভ উদ্বোধন", "star"),
    congrats1: makeSampleSvg("#fae8ff", "#f3e8ff", "#9333ea", "সাফল্যের মুহূর্ত", "star"),
    thanks1: makeSampleSvg("#fff1f2", "#ffe4e6", "#be123c", "আন্তরিক কৃতজ্ঞতা", "heart"),
  };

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
      defaults: { name, date, message, theme, font, photos },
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
      categoryLabel: "শুভেচ্ছা ও আমন্ত্রণ • জন্মদিন",
      occasion: "birthday",
      orientation: "vertical",
      lockedHeadline: "শুভ জন্মদিন",
      title: "প্যাস্টেল বার্থডে স্লাইডশো কার্ড",
      description: "ছবি ও ছোট ভিডিও ক্লিপসহ প্যাস্টেল জন্মদিনের কার্ড।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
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
      categoryLabel: "শুভেচ্ছা ও আমন্ত্রণ • জন্মদিন",
      occasion: "birthday",
      orientation: "landscape",
      lockedHeadline: "শুভ জন্মদিন",
      title: "মডার্ন বার্থডে পার্টি আমন্ত্রণ",
      description: "জন্মদিনের দাওয়াত, ভেন্যু ম্যাপ ও কাউন্টডাউন কার্ড।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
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
      categoryLabel: "শুভেচ্ছা ও আমন্ত্রণ • আকিকা",
      occasion: "akika",
      orientation: "vertical",
      lockedHeadline: "আকিকা ও দোয়া মাহফিলের সাদর আমন্ত্রণ",
      title: "ক্লাসিক আকিকা ও দোয়া কার্ড",
      description: "নবজাতকের ছবি/ভিডিও ও দোয়া মাহফিলের তথ্যসহ আমন্ত্রণপত্র।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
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
      categoryLabel: "শুভেচ্ছা ও আমন্ত্রণ • আকিকা",
      occasion: "akika",
      orientation: "landscape",
      lockedHeadline: "আকিকা ও দোয়া মাহফিলের সাদর আমন্ত্রণ",
      title: "গোল্ডেন আকিকা কার্ড",
      description: "সোনালী ফ্রেমে আকিকা অনুষ্ঠানের ম্যাপ লিংক ও অতিথিদের শুভেচ্ছাসহ আমন্ত্রণ।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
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
      categoryLabel: "শুভেচ্ছা ও আমন্ত্রণ • বিবাহবার্ষিকী",
      occasion: "anniversary",
      orientation: "vertical",
      lockedHeadline: "শুভ বিবাহবার্ষিকী",
      title: "রোজ ব্লাশ অ্যানিভার্সারি কার্ড",
      description: "যুগলের প্রিয় ছবি ও ভিডিও ক্লিপের স্লাইডশোসহ ভালোবাসার কার্ড।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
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
      categoryLabel: "শুভেচ্ছা ও আমন্ত্রণ • বিবাহবার্ষিকী",
      occasion: "anniversary",
      orientation: "landscape",
      lockedHeadline: "শুভ বিবাহবার্ষিকী",
      title: "রয়্যাল নেভি অ্যানিভার্সারি স্লাইড",
      description: "ডার্ক নেভি ও সোনালী টোনের প্রিমিয়াম অ্যানিভার্সারি কার্ড।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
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
      categoryLabel: "শুভেচ্ছা ও আমন্ত্রণ • বিয়ে ও ওয়ালিমা",
      occasion: "wedding",
      orientation: "vertical",
      lockedHeadline: "শুভ বিবাহ আমন্ত্রণ",
      title: "ওয়ার্ম ওয়েডিং কার্ড",
      description: "বর-কনের নাম, তারিখ, ভেন্যু ম্যাপ ও কাউন্টডাউনসহ বিয়ের কার্ড।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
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
      categoryLabel: "শুভেচ্ছা ও আমন্ত্রণ • বিয়ে ও ওয়ালিমা",
      occasion: "wedding",
      orientation: "landscape",
      lockedHeadline: "শুভ বিবাহ আমন্ত্রণ",
      title: "গোল্ডেন ওয়ালিমা কার্ড",
      description: "সোনালী বর্ডার ও স্লাইডশোসহ ওয়ালিমা ও রিসেপশনের আমন্ত্রণপত্র।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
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
      categoryLabel: "শুভেচ্ছা ও আমন্ত্রণ • মুখে ভাত",
      occasion: "mukhe-bhaat",
      orientation: "vertical",
      lockedHeadline: "শুভ অন্নপ্রাশন ও মুখে ভাত আমন্ত্রণ",
      title: "সোনামণি অন্নপ্রাশন ও মুখে ভাত কার্ড",
      description: "নবজাতকের প্রথম ভাত খাওয়ার অনুষ্ঠানের ছবি ও ভেন্যু তথ্যসহ আমন্ত্রণপত্র।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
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
      categoryLabel: "শুভেচ্ছা ও আমন্ত্রণ • ঈদ শুভেচ্ছা",
      occasion: "eid",
      orientation: "vertical",
      lockedHeadline: "ঈদ মোবারক",
      title: "মিনারেল গ্রিন ঈদ মোবারক কার্ড",
      description: "পরিবার ও প্রিয়জনদের জন্য ছবি ও ঈদ শুভেচ্ছা বার্তাসহ ডিজিটাল কার্ড।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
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
      categoryLabel: "শুভেচ্ছা ও আমন্ত্রণ • ঈদ শুভেচ্ছা",
      occasion: "eid",
      orientation: "vertical",
      lockedHeadline: "ঈদ মোবারক",
      title: "গোল্ডেন চাঁদ-তারা ঈদ শুভেচ্ছা কার্ড",
      description: "সোনালী টোনে উৎসবমুখর ঈদ শুভেচ্ছা ও প্রিয় ছবি শেয়ারের কার্ড।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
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
      categoryLabel: "শুভেচ্ছা ও আমন্ত্রণ • দোকান উদ্বোধন",
      occasion: "shop-opening",
      orientation: "vertical",
      lockedHeadline: "শুভ উদ্বোধন",
      title: "গ্র্যান্ড ওপেনিং ও শোরুম আমন্ত্রণ কার্ড",
      description: "নতুন দোকান, শোরুম বা ব্যবসা উদ্বোধনের তারিখ, লোকেশন ম্যাপ ও আমন্ত্রণ কার্ড।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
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
      categoryLabel: "শুভেচ্ছা ও আমন্ত্রণ • অভিনন্দন",
      occasion: "congratulations",
      orientation: "vertical",
      lockedHeadline: "আন্তরিক অভিনন্দন",
      title: "সাফল্য ও সম্মাননা অভিনন্দন কার্ড",
      description: "পরীক্ষায় সাফল্য, প্রমোশন বা বিশেষ অর্জনের জন্য ছবি ও শুভেচ্ছা বার্তার কার্ড।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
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
      categoryLabel: "শুভেচ্ছা ও আমন্ত্রণ • ধন্যবাদ",
      occasion: "thank-you",
      orientation: "vertical",
      lockedHeadline: "আন্তরিক ধন্যবাদ ও কৃতজ্ঞতা",
      title: "রোজ প্যাস্টেল ধন্যবাদ ও কৃতজ্ঞতা কার্ড",
      description: "অতিথি, গ্রাহক বা প্রিয়জনদের আন্তরিক ধন্যবাদ জানাতে পরিচ্ছন্ন কার্ড।",
      featured: false,
      slots: 3,
      price: "৳৩০০",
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

  const state = {
    viewMode: loadSavedViewMode(),
    activePage: persisted.activePage || "home",
    activeFrameSize: persisted.activeFrameSize || "8R",
    activeFrameOrientation: persisted.activeFrameOrientation === "landscape" ? "landscape" : "vertical",
    activeWishOrientation: persisted.activeWishOrientation === "landscape" ? "landscape" : "vertical",
    activeWishMediaType: persisted.activeWishMediaType === "video" ? "video" : "photo",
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
          activeFrameSize: state.activeFrameSize,
          activeFrameOrientation: state.activeFrameOrientation,
          activeWishOrientation: state.activeWishOrientation,
          activeWishMediaType: state.activeWishMediaType,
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
          theme: tpl.defaults.theme,
          font: tpl.defaults.font || "hind",
          printSize: tpl.sizeId,
          orientation: "vertical",
          photos: [...tpl.defaults.photos],
          photoNames: Array(tpl.slots).fill("স্যাম্পল ছবি"),
          photoTransforms: Array.from({ length: tpl.slots }, () => ({ zoom: 1, offsetX: 0, offsetY: 0, rotation: 0 })),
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
      d.photos = d.photos.map((src, idx) =>
        src === "__MEM__" ? memoryHeavyMedia[`${templateId}_photo_${idx}`] || tpl.defaults.photos[idx] : src
      );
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

  // =========================================================================
  // 4. DOM References
  // =========================================================================
  const homeView = document.getElementById("homeView");
  const editorView = document.getElementById("editorView");
  const viewModeSwitch = document.getElementById("viewModeSwitch");
  const modeSwitchBtns = document.querySelectorAll(".mode-switch-btn");
  const previewModeLabel = document.getElementById("previewModeLabel");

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

  const frameSizePicker = document.getElementById("frameSizePicker");
  const frameOrientationPicker = document.getElementById("frameOrientationPicker");
  const activeSizeTitle = document.getElementById("activeSizeTitle");
  const frameGalleryGrid = document.getElementById("frameGalleryGrid");
  const wishOrientationPicker = document.getElementById("wishOrientationPicker");
  const wishMediaTabs = document.getElementById("wishMediaTabs");
  const wishTemplatesGrid = document.getElementById("wishTemplatesGrid");

  const selectionBar = document.getElementById("selectionBar");
  const selectionCountBadge = document.getElementById("selectionCountBadge");
  const selectionPriceSub = document.getElementById("selectionPriceSub");
  const clearSelectionBtn = document.getElementById("clearSelectionBtn");
  const editSelectedBtn = document.getElementById("editSelectedBtn");

  const brandLink = document.getElementById("brandLink");
  const navLinks = document.querySelectorAll("[data-nav]");
  const backToGalleryBtn = document.getElementById("backToGalleryBtn");

  const batchNavControls = document.getElementById("batchNavControls");
  const prevTemplateBtn = document.getElementById("prevTemplateBtn");
  const nextTemplateBtn = document.getElementById("nextTemplateBtn");
  const batchStepLabel = document.getElementById("batchStepLabel");
  const batchSwitcherWrap = document.getElementById("batchSwitcherWrap");
  const batchSwitcherList = document.getElementById("batchSwitcherList");

  const editorCategoryBadge = document.getElementById("editorCategoryBadge");
  const editorTemplateTitle = document.getElementById("editorTemplateTitle");
  const previewSizeTag = document.getElementById("previewSizeTag");

  const lockedHeadlineBox = document.getElementById("lockedHeadlineBox");
  const lockedHeadlineMeta = document.getElementById("lockedHeadlineMeta");
  const lockedHeadlineValue = document.getElementById("lockedHeadlineValue");

  const mediaControlHeading = document.getElementById("mediaControlHeading");
  const mediaControlHint = document.getElementById("mediaControlHint");
  const photoSlotsContainer = document.getElementById("photoSlotsContainer");
  const resetSamplePhotosBtn = document.getElementById("resetSamplePhotosBtn");

  const textControlHeading = document.getElementById("textControlHeading");
  const labelName = document.getElementById("labelName");
  const labelDate = document.getElementById("labelDate");
  const labelMessage = document.getElementById("labelMessage");
  const inputName = document.getElementById("inputName");
  const inputDate = document.getElementById("inputDate");
  const eventDateField = document.getElementById("eventDateField");
  const inputEventDateTime = document.getElementById("inputEventDateTime");
  const venueField = document.getElementById("venueField");
  const inputVenue = document.getElementById("inputVenue");
  const mapUrlField = document.getElementById("mapUrlField");
  const inputMapUrl = document.getElementById("inputMapUrl");
  const inputMessage = document.getElementById("inputMessage");
  const presetMessageChips = document.getElementById("presetMessageChips");

  const printSizeControlGroup = document.getElementById("printSizeControlGroup");
  const editorSizeName = document.getElementById("editorSizeName");
  const sizeDpiInfo = document.getElementById("sizeDpiInfo");
  const fontControlHeading = document.getElementById("fontControlHeading");
  const fontOptions = document.getElementById("fontOptions");
  const themeControlHeading = document.getElementById("themeControlHeading");
  const themeSwatches = document.getElementById("themeSwatches");

  const previewStage = document.getElementById("previewStage");
  const frameDragHint = document.getElementById("frameDragHint");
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
  const paymentConfirmedMsg = document.getElementById("paymentConfirmedMsg");

  const designViewToggle = document.getElementById("designViewToggle");
  const editorLayout = document.querySelector(".editor-layout");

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

  function buildFrameArtworkElement(template, data, options = {}) {
    const isThumb = Boolean(options.isThumb);
    const interactiveDrag = Boolean(options.interactiveDrag);
    const orientation = options.orientationOverride || data.orientation || "vertical";
    const sheet = document.createElement("div");
    sheet.className = "artwork-sheet" + (orientation === "landscape" ? " is-frame-landscape" : "");
    applySheetThemeAndFont(sheet, template, data, isThumb);

    if (!isThumb) {
      const sizeObj = getOrientedFrameSize(template.sizeId, orientation);
      sheet.classList.add("has-print-size");
      sheet.style.setProperty("--frame-aspect", `${sizeObj.widthIn} / ${sizeObj.heightIn}`);
    }

    const grid = document.createElement("div");
    grid.className =
      template.layout === "grid-4"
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
      if (!isThumb) {
        img.style.transform = photoTransformCss(tr);
      }

      box.appendChild(img);

      if (!isThumb && template.slots > 1) {
        const badge = document.createElement("span");
        badge.className = "slot-badge";
        badge.textContent = toBanglaNumber(i + 1);
        box.appendChild(badge);
      }

      if (interactiveDrag && !isThumb) {
        box.classList.add("is-draggable");
        let startX = 0;
        let startY = 0;
        let baseOx = 0;
        let baseOy = 0;
        let dragging = false;
        let maxMove = 0;

        box.addEventListener("pointerdown", (e) => {
          dragging = true;
          maxMove = 0;
          startX = e.clientX;
          startY = e.clientY;
          const curr = transforms[i] || { zoom: 1, offsetX: 0, offsetY: 0 };
          baseOx = curr.offsetX;
          baseOy = curr.offsetY;
          try {
            box.setPointerCapture(e.pointerId);
          } catch (err) {
            // ignore — drag still works without capture
          }
        });

        box.addEventListener("pointermove", (e) => {
          if (!dragging) return;
          maxMove = Math.max(maxMove, Math.abs(e.clientX - startX) + Math.abs(e.clientY - startY));
          const rect = box.getBoundingClientRect();
          const dxPct = ((e.clientX - startX) / Math.max(1, rect.width)) * 100;
          const dyPct = ((e.clientY - startY) / Math.max(1, rect.height)) * 100;
          const nextOx = Math.max(-45, Math.min(45, Math.round((baseOx + dxPct) * 10) / 10));
          const nextOy = Math.max(-45, Math.min(45, Math.round((baseOy + dyPct) * 10) / 10));
          const curr = transforms[i] || { zoom: 1, offsetX: 0, offsetY: 0 };
          transforms[i] = {
            zoom: curr.zoom || 1,
            rotation: curr.rotation || 0,
            offsetX: nextOx,
            offsetY: nextOy,
          };
          img.style.transform = photoTransformCss(transforms[i]);
        });

        const endDrag = () => {
          if (!dragging) return;
          dragging = false;
          data.touched = true;
          saveStateToStorage();
          renderBatchControls();
          // A tap (almost no movement) opens the photo-edit popup
          if (maxMove < 6 && typeof options.onPhotoTap === "function") {
            options.onPhotoTap(i);
          }
        };
        box.addEventListener("pointerup", endDrag);
        box.addEventListener("pointercancel", endDrag);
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

    // Print QR placeholder box (visible on Print/Save-as-PDF)
    if (isPrint) {
      const qrBox = document.createElement("div");
      qrBox.className = "print-qr-box";
      qrBox.appendChild(createPlaceholderQrSvg(54));
      const qrText = document.createElement("div");
      qrText.className = "print-qr-text";
      const qrTitle = document.createElement("strong");
      qrTitle.textContent = "শুভেচ্ছা ও আমন্ত্রণ লিংকের জন্য QR কোড (Demo)";
      const qrSub = document.createElement("span");
      qrSub.textContent = "স্ক্যান করে ডিজিটাল আমন্ত্রণ, ম্যাপ ও অতিথি শুভেচ্ছা দেখুন";
      qrText.appendChild(qrTitle);
      qrText.appendChild(qrSub);
      qrBox.appendChild(qrText);
      sheet.appendChild(qrBox);
    }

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

  function normalizeRotation(deg) {
    return ((Math.round((deg || 0) / 90) * 90) % 360 + 360) % 360;
  }

  // CSS transform for a photo inside its slot box (move + zoom + rotate).
  // A 90°/270° rotation of a filled box would leave empty corners, so the
  // image is scaled up a little extra in that case to keep full coverage.
  function photoTransformCss(tr) {
    const t = tr || {};
    const zoom = t.zoom || 1;
    const rot = normalizeRotation(t.rotation || 0);
    const cover = rot % 180 !== 0 ? 1.5 : 1;
    return `translate(${t.offsetX || 0}%, ${t.offsetY || 0}%) scale(${zoom * cover}) rotate(${rot}deg)`;
  }

  function buildArtworkElement(template, data, options = {}) {
    if (template.category === "wish") {
      return buildWishArtworkElement(template, data, options);
    }
    return buildFrameArtworkElement(template, data, options);
  }

  // =========================================================================
  // 7. Gallery Rendering (Size-First Frames + Occasion-Separated Wishes)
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
    const totalPrice = count * UNIT_PRICE;
    const isHomeVisible = !homeView.classList.contains("hidden");

    selectionCountBadge.textContent = `${toBanglaNumber(count)}টি টেমপ্লেট নির্বাচিত`;
    selectionPriceSub.textContent = `মোট ডেমো মূল্য: ৳${toBanglaNumber(totalPrice)} (প্রতিটি ৳৩০০)`;
    editSelectedBtn.textContent = `নির্বাচিতগুলো এডিট ও ডাউনলোড করুন (${toBanglaNumber(count)})`;

    // Customer purchase flow: the selection bar works in BOTH modes —
    // visitors in public "দেখা" mode select, edit and pay the same way.
    const showBar = count > 0 && isHomeVisible;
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
      const selBtn = card.querySelector(".template-select-btn");
      if (selBtn) {
        selBtn.classList.toggle("is-selected", selected);
        selBtn.setAttribute("aria-pressed", String(selected));
        selBtn.textContent = selected ? "✓ নির্বাচিত" : "+ বাছাই করুন";
      }
    });
  }

  function syncViewModeUI() {
    const isView = state.viewMode === "view";
    document.body.classList.toggle("mode-view", isView);
    document.body.classList.toggle("mode-arrange", !isView);

    if (viewModeSwitch) {
      viewModeSwitch.classList.toggle("is-on", !isView);
      viewModeSwitch.setAttribute("aria-checked", String(!isView));
    }

    if (previewModeLabel) {
      previewModeLabel.textContent = "ছবি দেখুন";
    }

    document.querySelectorAll(".template-card[data-template-id]").forEach((card) => {
      const tpl = getTemplateById(card.dataset.templateId);
      if (!tpl) return;
      const priceEl = card.querySelector(".price-tag");
      const ctaEl = card.querySelector(".card-cta");
      if (priceEl) {
        priceEl.textContent = isView ? tpl.price : `${tpl.price} (ডেমো)`;
      }
      if (ctaEl) {
        ctaEl.textContent = "এডিট করুন →";
      }
    });

    syncSelectionUI();
    if (state.activeTemplateId && !editorView.classList.contains("hidden")) {
      updateCheckoutBox();
      renderLivePreview();
    }
  }

  function setViewMode(mode) {
    const nextMode = mode === "arrange" ? "arrange" : "view";
    state.viewMode = nextMode;
    try {
      sessionStorage.setItem(VIEW_MODE_STORAGE_KEY, nextMode);
    } catch (e) {
      // ignore
    }
    syncViewModeUI();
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

    const selectBtn = document.createElement("button");
    selectBtn.type = "button";
    selectBtn.className = "template-select-btn" + (isSelected ? " is-selected" : "");
    selectBtn.setAttribute("aria-pressed", String(isSelected));
    selectBtn.textContent = isSelected ? "✓ নির্বাচিত" : "+ বাছাই করুন";
    selectBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (orientationOverride) {
        const draft = getOrCreateDraft(template.id);
        if (draft) {
          draft.orientation = orientationOverride;
          saveStateToStorage();
        }
      }
      toggleTemplateSelection(template.id);
    });
    thumb.appendChild(selectBtn);

    thumb.appendChild(
      buildArtworkElement(template, template.defaults, {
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
    price.textContent = state.viewMode === "view" ? template.price : `${template.price} (ডেমো)`;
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
    slotInfo.textContent =
      template.category === "frame"
        ? `${toBanglaNumber(template.slots)}টি ছবির স্লট`
        : mediaModeOverride === "photo"
          ? "ছবি ও বার্তা কার্ড"
          : "ভিডিও স্লাইডশো • কাউন্টডাউন";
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

    const open = () => {
      if (orientationOverride) {
        const draft = getOrCreateDraft(template.id);
        if (draft) {
          draft.orientation = orientationOverride;
          saveStateToStorage();
        }
      }
      if (state.selectedIds.includes(template.id) && state.selectedIds.length > 1) {
        openBatchEditor(state.selectedIds, template.id);
      } else {
        openSingleEditor(template.id);
      }
    };
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });

    return card;
  }

  function renderFrameSizePicker() {
    if (!frameSizePicker) return;
    frameSizePicker.innerHTML = "";

    const activeSize = getPrintSizeById(state.activeFrameSize);
    state.activeFrameSize = activeSize.id;

    if (activeSizeTitle) {
      activeSizeTitle.textContent = activeSize.label;
    }

    PRINT_SIZES.forEach((size) => {
      const count = TEMPLATES.filter((t) => t.category === "frame" && t.sizeId === size.id).length;
      const isActive = size.id === state.activeFrameSize;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tab-btn" + (isActive ? " active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(isActive));
      btn.setAttribute("aria-label", `${size.label} (${toBanglaNumber(count)}টি ডিজাইন)`);
      btn.title = `${size.label} (${toBanglaNumber(count)}টি ডিজাইন)`;
      btn.textContent = size.code;

      btn.addEventListener("click", () => {
        if (state.activeFrameSize === size.id) return;
        state.activeFrameSize = size.id;
        saveStateToStorage();
        renderFrameGallery();
        syncViewModeUI();
      });

      frameSizePicker.appendChild(btn);
    });
  }

  function renderFrameGallery() {
    renderFrameSizePicker();
    renderBareOrientationPicker(frameOrientationPicker, state.activeFrameOrientation, (nextOrient) => {
      if (state.activeFrameOrientation === nextOrient) return;
      state.activeFrameOrientation = nextOrient;
      saveStateToStorage();
      renderFrameGallery();
      syncViewModeUI();
    }, "lg");
    frameGalleryGrid.innerHTML = "";

    TEMPLATES.filter(
      (tpl) => tpl.category === "frame" && tpl.sizeId === state.activeFrameSize
    ).forEach((tpl) => {
      frameGalleryGrid.appendChild(
        createTemplateCard(tpl, { orientationOverride: state.activeFrameOrientation })
      );
    });

    syncSelectionUI();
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

  function renderWishMediaTabs() {
    if (!wishMediaTabs) return;
    wishMediaTabs.innerHTML = "";

    const options = [
      { id: "photo", label: "ছবি" },
      { id: "video", label: "ভিডিও স্লাইডশো" },
    ];

    options.forEach((opt) => {
      const active = opt.id === state.activeWishMediaType;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tab-btn" + (active ? " active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(active));
      btn.textContent = opt.label;
      btn.addEventListener("click", () => {
        if (state.activeWishMediaType === opt.id) return;
        state.activeWishMediaType = opt.id;
        saveStateToStorage();
        renderWishGalleryByOccasion();
        syncViewModeUI();
      });
      wishMediaTabs.appendChild(btn);
    });
  }

  function renderWishGalleryByOccasion() {
    renderWishMediaTabs();
    renderBareOrientationPicker(wishOrientationPicker, state.activeWishOrientation, (nextOrient) => {
      if (state.activeWishOrientation === nextOrient) return;
      state.activeWishOrientation = nextOrient;
      saveStateToStorage();
      renderWishGalleryByOccasion();
      syncViewModeUI();
    }, "lg");
    if (!wishTemplatesGrid) return;

    wishTemplatesGrid.innerHTML = "";
    TEMPLATES.filter((tpl) => tpl.category === "wish").forEach((tpl) => {
      wishTemplatesGrid.appendChild(
        createTemplateCard(tpl, {
          orientationOverride: state.activeWishOrientation,
          mediaModeOverride: state.activeWishMediaType,
        })
      );
    });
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

  function navigateToPage(pageName) {
    const valid = ["home", "photo-frames", "wishes-invites", "affiliate"].includes(pageName)
      ? pageName
      : "home";
    state.activePage = valid;
    saveStateToStorage();

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.dataset.nav === valid);
    });

    if (landingHomeView) landingHomeView.classList.toggle("hidden", valid !== "home");
    if (photoFramesSection) photoFramesSection.classList.toggle("hidden", valid !== "photo-frames");
    if (wishesInvitesSection) wishesInvitesSection.classList.toggle("hidden", valid !== "wishes-invites");
    if (affiliateSection) affiliateSection.classList.toggle("hidden", valid !== "affiliate");
    if (affiliateThankYou && valid !== "affiliate") {
      affiliateThankYou.classList.add("hidden");
    }

    if (state.activeTemplateId) {
      closeEditor();
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    syncSelectionUI();
  }

  // =========================================================================
  // 8. Editor & Batch Switcher
  // =========================================================================
  function openSingleEditor(templateId, skipHashUpdate = false) {
    state.editorQueueIds = [templateId];
    loadTemplateIntoEditor(templateId, skipHashUpdate);
  }

  function openBatchEditor(ids, focusId = null) {
    if (!ids || ids.length === 0) return;
    state.editorQueueIds = [...ids];
    const targetId = focusId && ids.includes(focusId) ? focusId : ids[0];
    loadTemplateIntoEditor(targetId, false);
  }

  function updatePreviewSizeBadge(tpl, draft) {
    if (tpl.category === "frame") {
      const sizeObj = getPrintSizeById(tpl.sizeId);
      previewSizeTag.textContent = `${sizeObj.label}`;
    } else {
      previewSizeTag.textContent = tpl.sizeTag;
    }
  }

  function renderEditorSectionVisibility(tpl, draft) {
    const isFrame = tpl.category === "frame";

    lockedHeadlineBox.classList.toggle("hidden", isFrame);
    eventDateField.classList.toggle("hidden", isFrame);
    venueField.classList.toggle("hidden", isFrame);
    mapUrlField.classList.toggle("hidden", isFrame);
    printSizeControlGroup.classList.toggle("hidden", !isFrame);
    inviteExtrasCard.classList.toggle("hidden", isFrame);
    frameDragHint.classList.toggle("hidden", !isFrame);

    if (isFrame) {
      mediaControlHeading.textContent = "১. ছবি যোগ ও অ্যাডজাস্ট করুন";
      mediaControlHint.textContent =
        "ডিভাইস থেকে ছবি আপলোড করুন, জুম স্লাইডার বা প্রিভিউতে ড্র্যাগ করে ঠিক করুন।";
      textControlHeading.textContent = "২. লেখা ও তথ্য সম্পাদনা";
      fontControlHeading.textContent = "৪. বাংলা ফন্ট";
      themeControlHeading.textContent = "৫. ফ্রেম রঙ / থিম";

      const activeSize = getOrientedFrameSize(tpl.sizeId, (draft && draft.orientation) || "vertical");
      const pxW = Math.round(activeSize.widthIn * PRINT_DPI);
      const pxH = Math.round(activeSize.heightIn * PRINT_DPI);
      sizeDpiInfo.textContent = `${toBanglaNumber(pxW)}×${toBanglaNumber(pxH)} px • 300 DPI`;
      editorSizeName.textContent = activeSize.label;
    } else {
      if (lockedHeadlineMeta) {
        lockedHeadlineMeta.textContent = "🔒 নির্ধারিত শিরোনাম (অপরিবর্তনীয়)";
      }
      lockedHeadlineValue.textContent = tpl.lockedHeadline;
      mediaControlHeading.textContent = "১. ছবি ও ছোট ভিডিও ক্লিপ";
      mediaControlHint.textContent =
        "প্রত্যেক স্লটে ছবি বা ছোট ভিডিও দিন — প্রিভিউতে স্লাইডশো আকারে একের পর এক চলবে।";
      textControlHeading.textContent = "২. নাম, তারিখ, ভেন্যু ও বার্তা";
      fontControlHeading.textContent = "৩. বাংলা ফন্ট";
      themeControlHeading.textContent = "৪. কার্ড রঙ / থিম";
    }
  }

  function renderPresetMessageChips(tpl, draft) {
    presetMessageChips.innerHTML = "";
    const presets =
      tpl.category === "frame"
        ? FRAME_MESSAGE_PRESETS
        : WISH_MESSAGE_PRESETS[tpl.occasion] || FRAME_MESSAGE_PRESETS;

    presets.forEach((text) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "preset-chip";
      chip.textContent = text;
      chip.addEventListener("click", () => {
        draft.message = text;
        draft.touched = true;
        inputMessage.value = text;
        saveStateToStorage();
        renderLivePreview();
        renderBatchControls();
      });
      presetMessageChips.appendChild(chip);
    });
  }

  function renderGuestWishes(templateId) {
    const list = getGuestWishes(templateId);
    guestWishCountBadge.textContent = `${toBanglaNumber(list.length)}টি`;
    guestWishesList.innerHTML = "";
    list.forEach((item) => {
      const box = document.createElement("div");
      box.className = "guest-wish-item";
      const author = document.createElement("span");
      author.className = "guest-wish-author";
      author.textContent = item.author;
      const msg = document.createElement("p");
      msg.className = "guest-wish-text";
      msg.textContent = item.message;
      box.appendChild(author);
      box.appendChild(msg);
      guestWishesList.appendChild(box);
    });
  }

  function loadTemplateIntoEditor(templateId, skipHashUpdate = false) {
    const tpl = getTemplateById(templateId);
    const draft = getOrCreateDraft(templateId);
    if (!tpl || !draft) return;

    state.activeTemplateId = tpl.id;
    editorCategoryBadge.textContent = tpl.categoryLabel;
    editorTemplateTitle.textContent = tpl.title;
    updatePreviewSizeBadge(tpl, draft);

    labelName.textContent = tpl.labels.name;
    labelDate.textContent = tpl.labels.date;
    labelMessage.textContent = tpl.labels.message;

    inputName.value = draft.name;
    inputDate.value = draft.date;
    inputMessage.value = draft.message;

    if (tpl.category === "wish") {
      inputEventDateTime.value = draft.eventDateTime || "";
      inputVenue.value = draft.venue || "";
      inputMapUrl.value = draft.mapUrl || "";
      whatsappShareStatus.classList.add("hidden");
      renderGuestWishes(tpl.id);
    }

    renderEditorSectionVisibility(tpl, draft);
    renderPresetMessageChips(tpl, draft);
    updateFontButtons();
    updateSwatchButtons();
    renderPhotoSlotControls();
    renderLivePreview();
    renderBatchControls();
    updateCheckoutBox();

    homeView.classList.add("hidden");
    editorView.classList.remove("hidden");
    syncSelectionUI();
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (!skipHashUpdate) {
      history.replaceState(null, "", `#editor/${tpl.id}`);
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
    const count = state.editorQueueIds.length || 1;
    const total = count * UNIT_PRICE;

    if (count > 1) {
      checkoutLabel.textContent = `${toBanglaNumber(count)}টি ফাইলের মোট ডেমো মূল্য (৳৩০০ × ${toBanglaNumber(count)})`;
      checkoutPrice.textContent = `৳${toBanglaNumber(total)}`;
      downloadBtnText.textContent = `HD PDF Download (সবগুলো • ${toBanglaNumber(count)}টি)`;
      checkoutDisclaimer.textContent =
        "ডেমো মোড: সবগুলো নির্বাচিত টেমপ্লেট একসাথে একটি মাল্টি-পেজ HD PDF হিসেবে ডাউনলোড বা প্রিন্ট করতে পারবেন।";
    } else {
      checkoutLabel.textContent = state.viewMode === "view" ? "ফাইল মূল্য" : "ডেমো ফাইল মূল্য";
      checkoutPrice.textContent = "৳৩০০";
      downloadBtnText.textContent = "HD PDF Download";
      checkoutDisclaimer.textContent =
        "ডেমো মোড: ডাউনলোডে ক্লিক করলে প্রিভিউ ও ডেমো PDF এক্সপোর্ট অপশন দেখাবে (কোনো আসল পেমেন্ট কাটা হবে না)।";
    }
  }

  function closeEditor(scrollTargetId = null) {
    clearLiveTimers();
    state.activeTemplateId = null;
    editorView.classList.add("hidden");
    homeView.classList.remove("hidden");
    syncSelectionUI();
    history.replaceState(null, "", scrollTargetId ? `#${scrollTargetId}` : "#home");

    if (scrollTargetId) {
      const target = document.getElementById(scrollTargetId);
      if (target) target.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function renderPhotoSlotControls() {
    const tpl = getTemplateById(state.activeTemplateId);
    const draft = getOrCreateDraft(state.activeTemplateId);
    if (!tpl || !draft) return;

    photoSlotsContainer.innerHTML = "";

    if (tpl.category === "frame") {
      for (let i = 0; i < tpl.slots; i += 1) {
        const row = document.createElement("div");
        row.className = "slot-control";

        const topRow = document.createElement("div");
        topRow.className = "slot-control-top";

        const thumb = document.createElement("img");
        thumb.className = "slot-thumb";
        thumb.src = draft.photos[i];
        thumb.alt = `ছবি ${i + 1}`;

        const info = document.createElement("div");
        info.className = "slot-info";
        const lbl = document.createElement("span");
        lbl.className = "slot-label";
        lbl.textContent = `ছবি ${toBanglaNumber(i + 1)}`;
        const status = document.createElement("span");
        status.className = "slot-status";
        status.textContent = draft.photoNames[i] || "স্যাম্পল ছবি";
        info.appendChild(lbl);
        info.appendChild(status);

        const actions = document.createElement("div");
        actions.className = "slot-actions";

        const inputId = `slotFileInput_${tpl.id}_${i}`;
        const uploadLabel = document.createElement("label");
        uploadLabel.className = "upload-label-btn";
        uploadLabel.setAttribute("for", inputId);
        uploadLabel.textContent = "ছবি দিন";

        const fileInput = document.createElement("input");
        fileInput.type = "file";
        fileInput.accept = "image/*";
        fileInput.id = inputId;
        fileInput.className = "file-input-hidden";
        fileInput.addEventListener("change", (e) => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            draft.photos[i] = reader.result;
            draft.photoNames[i] = file.name;
            draft.photoTransforms[i] = { zoom: 1, offsetX: 0, offsetY: 0 };
            draft.touched = true;
            saveStateToStorage();
            renderPhotoSlotControls();
            renderLivePreview();
            renderBatchControls();
          };
          reader.readAsDataURL(file);
        });

        const resetBtn = document.createElement("button");
        resetBtn.type = "button";
        resetBtn.className = "btn-clear-slot";
        resetBtn.title = "স্যাম্পল ছবিতে ফিরুন";
        resetBtn.setAttribute("aria-label", `ছবি ${i + 1} রিসেট করুন`);
        resetBtn.textContent = "↺";
        resetBtn.addEventListener("click", () => {
          draft.photos[i] = tpl.defaults.photos[i];
          draft.photoNames[i] = "স্যাম্পল ছবি";
          draft.photoTransforms[i] = { zoom: 1, offsetX: 0, offsetY: 0 };
          saveStateToStorage();
          renderPhotoSlotControls();
          renderLivePreview();
        });

        actions.appendChild(uploadLabel);
        actions.appendChild(fileInput);
        actions.appendChild(resetBtn);

        topRow.appendChild(thumb);
        topRow.appendChild(info);
        topRow.appendChild(actions);
        row.appendChild(topRow);

        // Zoom & Reset Position Row
        const tr = draft.photoTransforms[i] || { zoom: 1, offsetX: 0, offsetY: 0 };
        const zoomRow = document.createElement("div");
        zoomRow.className = "slot-zoom-row";

        const zLabel = document.createElement("span");
        zLabel.textContent = "জুম:";

        const zSlider = document.createElement("input");
        zSlider.type = "range";
        zSlider.min = "1";
        zSlider.max = "2.5";
        zSlider.step = "0.05";
        zSlider.value = String(tr.zoom || 1);
        zSlider.className = "slot-zoom-slider";
        zSlider.setAttribute("aria-label", `ছবি ${i + 1} জুম`);

        const zVal = document.createElement("span");
        zVal.className = "slot-zoom-val";
        zVal.textContent = `${toBanglaNumber(Number(tr.zoom || 1).toFixed(1))}×`;

        zSlider.addEventListener("input", () => {
          const val = parseFloat(zSlider.value);
          const curr = draft.photoTransforms[i] || { zoom: 1, offsetX: 0, offsetY: 0 };
          draft.photoTransforms[i] = { ...curr, zoom: val };
          draft.touched = true;
          zVal.textContent = `${toBanglaNumber(val.toFixed(1))}×`;
          saveStateToStorage();
          renderLivePreview();
          renderBatchControls();
        });

        const resetPosBtn = document.createElement("button");
        resetPosBtn.type = "button";
        resetPosBtn.className = "btn-reset-pos";
        resetPosBtn.textContent = "রিসেট";
        resetPosBtn.addEventListener("click", () => {
          draft.photoTransforms[i] = { zoom: 1, offsetX: 0, offsetY: 0 };
          saveStateToStorage();
          renderPhotoSlotControls();
          renderLivePreview();
        });

        zoomRow.appendChild(zLabel);
        zoomRow.appendChild(zSlider);
        zoomRow.appendChild(zVal);
        zoomRow.appendChild(resetPosBtn);
        row.appendChild(zoomRow);

        photoSlotsContainer.appendChild(row);
      }
      return;
    }

    // Wish/Invitation Media Slots (Photos + Short Video Clips)
    for (let i = 0; i < tpl.slots; i += 1) {
      const mediaItem = draft.media[i] || null;
      const row = document.createElement("div");
      row.className = "slot-control";

      const topRow = document.createElement("div");
      topRow.className = "slot-control-top";

      const thumb = document.createElement(mediaItem && mediaItem.type === "video" ? "video" : "img");
      thumb.className = "slot-thumb";
      if (mediaItem) {
        thumb.src = mediaItem.src;
        if (mediaItem.type === "video") thumb.muted = true;
      } else {
        thumb.src = tpl.defaults.media[0].src;
      }

      const info = document.createElement("div");
      info.className = "slot-info";
      const lbl = document.createElement("span");
      lbl.className = "slot-label";
      lbl.textContent = `স্লাইড ${toBanglaNumber(i + 1)}`;
      const status = document.createElement("span");
      status.className = "slot-status";
      status.textContent = mediaItem
        ? `${mediaItem.type === "video" ? "🎬 " : ""}${mediaItem.name || "মিডিয়া"}`
        : "ফাঁকা (স্লাইডে দেখানো হবে না)";
      info.appendChild(lbl);
      info.appendChild(status);

      const actions = document.createElement("div");
      actions.className = "slot-actions";

      const inputId = `mediaFileInput_${tpl.id}_${i}`;
      const uploadLabel = document.createElement("label");
      uploadLabel.className = "upload-label-btn";
      uploadLabel.setAttribute("for", inputId);
      uploadLabel.textContent = "ছবি/ভিডিও";

      const fileInput = document.createElement("input");
      fileInput.type = "file";
      fileInput.accept = "image/*,video/*";
      fileInput.id = inputId;
      fileInput.className = "file-input-hidden";
      fileInput.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const isVideo = file.type.startsWith("video/");
        const reader = new FileReader();
        reader.onload = () => {
          draft.media[i] = {
            type: isVideo ? "video" : "image",
            src: reader.result,
            name: file.name,
          };
          draft.touched = true;
          saveStateToStorage();
          renderPhotoSlotControls();
          renderLivePreview();
          renderBatchControls();
        };
        reader.readAsDataURL(file);
      });

      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "btn-clear-slot";
      resetBtn.title = "রিসেট করুন";
      resetBtn.textContent = "↺";
      resetBtn.addEventListener("click", () => {
        if (tpl.defaults.media[i]) {
          draft.media[i] = { ...tpl.defaults.media[i] };
        } else {
          draft.media[i] = null;
        }
        saveStateToStorage();
        renderPhotoSlotControls();
        renderLivePreview();
      });

      actions.appendChild(uploadLabel);
      actions.appendChild(fileInput);
      actions.appendChild(resetBtn);

      topRow.appendChild(thumb);
      topRow.appendChild(info);
      topRow.appendChild(actions);
      row.appendChild(topRow);
      photoSlotsContainer.appendChild(row);
    }
  }

  function updateFontButtons() {
    const draft = getOrCreateDraft(state.activeTemplateId);
    if (!draft) return;
    fontOptions.querySelectorAll(".font-btn").forEach((btn) => {
      const active = btn.dataset.font === draft.font;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-checked", String(active));
    });
  }

  function updateSwatchButtons() {
    const draft = getOrCreateDraft(state.activeTemplateId);
    if (!draft) return;
    themeSwatches.querySelectorAll(".swatch-btn").forEach((btn) => {
      const active = btn.dataset.theme === draft.theme;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-checked", String(active));
    });
  }

  function renderLivePreview() {
    clearLiveTimers();
    const tpl = getTemplateById(state.activeTemplateId);
    const draft = getOrCreateDraft(state.activeTemplateId);
    if (!tpl || !draft) return;

    previewStage.innerHTML = "";
    previewStage.appendChild(
      buildArtworkElement(tpl, draft, {
        isThumb: false,
        bindLiveTimers: true,
        interactiveDrag: tpl.category === "frame",
        onPhotoTap: (slotIndex) => openPhotoEditor(slotIndex),
      })
    );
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

  function drawRoundedImageCover(ctx, img, x, y, w, h, radius, transform = null) {
    const zoom = transform && transform.zoom ? transform.zoom : 1;
    const offsetX = transform && transform.offsetX ? transform.offsetX : 0;
    const offsetY = transform && transform.offsetY ? transform.offsetY : 0;
    const rotation = transform && transform.rotation ? normalizeRotation(transform.rotation) : 0;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.clip();

    // After a 90°/270° rotation the image must cover the swapped box dims
    const swapped = rotation === 90 || rotation === 270;
    const tw = swapped ? h : w;
    const th = swapped ? w : h;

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

  function drawCanvasQrBox(ctx, x, y, w, h, themeColors, fontFamily, u) {
    ctx.save();
    ctx.strokeStyle = "#94a3b8";
    ctx.setLineDash([Math.round(8 * u), Math.round(6 * u)]);
    ctx.lineWidth = Math.max(2, Math.round(2 * u));
    ctx.fillStyle = "rgba(248, 250, 252, 0.92)";
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, Math.round(12 * u));
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    const qrSize = h - Math.round(24 * u);
    const qrX = x + Math.round(18 * u);
    const qrY = y + Math.round(12 * u);
    const cell = qrSize / 7;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(qrX, qrY, qrSize, qrSize);
    ctx.fillStyle = "#0f172a";
    for (let r = 0; r < 7; r += 1) {
      for (let c = 0; c < 7; c += 1) {
        const isCorner = (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
        if (isCorner || (r + c) % 2 === 0) {
          ctx.fillRect(qrX + c * cell, qrY + r * cell, cell * 0.88, cell * 0.88);
        }
      }
    }

    ctx.textAlign = "left";
    ctx.fillStyle = "#0f172a";
    ctx.font = `700 ${Math.round(22 * u)}px ${fontFamily}`;
    ctx.fillText("আমন্ত্রণ লিংকের জন্য QR কোড (Demo)", qrX + qrSize + Math.round(20 * u), y + Math.round(44 * u));
    ctx.fillStyle = "#475569";
    ctx.font = `400 ${Math.round(18 * u)}px ${fontFamily}`;
    ctx.fillText("স্ক্যান করে ডিজিটাল আমন্ত্রণ, ম্যাপ ও অতিথি শুভেচ্ছা দেখুন", qrX + qrSize + Math.round(20 * u), y + Math.round(76 * u));
    ctx.restore();
  }

  function wrapCanvasText(ctx, text, maxWidth) {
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
    const orientation = data.orientation || tpl.orientation || "vertical";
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
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    const themeColors = THEME_PALETTES[data.theme || tpl.defaults.theme || "classic"] || THEME_PALETTES.classic;
    const fontInfo = FONT_CHOICES[data.font || tpl.defaults.font || "hind"] || FONT_CHOICES.hind;
    const fontFamily = fontInfo.canvasFamily;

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

      const qrHeight = Math.round(108 * u);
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
        ctx.font = `600 ${Math.round(28 * u)}px ${fontFamily}`;
        ctx.fillText((data.date || "").trim() || "তারিখ", rightX + rightW / 2, ty);
        ty += Math.round(48 * u);

        if ((data.venue || "").trim()) {
          ctx.fillStyle = themeColors.sub;
          ctx.font = `600 ${Math.round(24 * u)}px ${fontFamily}`;
          ctx.fillText(`স্থান: ${data.venue.trim()}`, rightX + rightW / 2, ty);
          ty += Math.round(44 * u);
        }

        ctx.fillStyle = themeColors.sub;
        ctx.font = `400 ${Math.round(26 * u)}px ${fontFamily}`;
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
        ctx.font = `600 ${Math.round(30 * u)}px ${fontFamily}`;
        ctx.fillText((data.date || "").trim() || "তারিখ", width / 2, ty);
        ty += Math.round(50 * u);

        if ((data.venue || "").trim()) {
          ctx.fillStyle = themeColors.sub;
          ctx.font = `600 ${Math.round(26 * u)}px ${fontFamily}`;
          ctx.fillText(`স্থান: ${data.venue.trim()}`, width / 2, ty);
          ty += Math.round(48 * u);
        }

        ctx.fillStyle = themeColors.sub;
        ctx.font = `400 ${Math.round(28 * u)}px ${fontFamily}`;
        const lines = wrapCanvasText(ctx, (data.message || "").trim() || "বার্তা", contentW - 40).slice(0, 3);
        lines.forEach((line) => {
          ctx.fillText(line, width / 2, ty);
          ty += Math.round(40 * u);
        });
      }

      const qrW = Math.min(contentW, Math.round(760 * u));
      const qrX = (width - qrW) / 2;
      const qrY = sheetY + sheetH - qrHeight - Math.round(58 * u);
      drawCanvasQrBox(ctx, qrX, qrY, qrW, qrHeight, themeColors, fontFamily, u);

      ctx.textAlign = "center";
      ctx.fillStyle = "#94a3b8";
      ctx.font = `500 ${Math.round(18 * u)}px ${fontFamily}`;
      ctx.fillText("স্মৃতিঘর • ডেমো শুভেচ্ছা ও আমন্ত্রণ প্রিন্ট • মূল্য ৳৩০০", width / 2, sheetY + sheetH - Math.round(24 * u));

      return { canvas, pageW, pageH };
    }

    // Frame Template Rendering (300 DPI at tpl.sizeId)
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

    const radius = Math.round(28 * u);
    const gap = Math.round(24 * u);
    let dividerY = photoTopY + photoAreaH + photoToDividerGap;

    if (tpl.layout === "grid-4") {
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
    ctx.font = `600 ${Math.round(30 * u)}px ${fontFamily}`;
    ctx.fillText((data.date || "").trim() || "তারিখ", width / 2, cursorY);
    cursorY += dateToMsg;

    ctx.fillStyle = themeColors.sub;
    ctx.font = `400 ${Math.round(30 * u)}px ${fontFamily}`;
    msgLines.forEach((line) => {
      ctx.fillText(line, width / 2, cursorY);
      cursorY += msgLineH;
    });

    ctx.fillStyle = "#94a3b8";
    ctx.font = `500 ${Math.round(18 * u)}px ${fontFamily}`;
    ctx.fillText(
      `স্মৃতিঘর • ডেমো প্রিন্ট প্রিভিউ • ${sizeObj.code} (${PRINT_DPI} DPI) • মূল্য ৳৩০০`,
      width / 2,
      sheetY + sheetH - watermarkBottomPad
    );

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
  // slider & pinch), rotate in 90° steps. Every completed adjustment is
  // exactly ONE undo step. Opening it locks body scroll so the mobile
  // page never jumps or shifts underneath.
  // =========================================================================
  const photoEditor = {
    open: false,
    slotIndex: -1,
    history: [],
    savedScrollY: 0,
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

  function snapshotPhotoState(draft, idx) {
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
      photoEditImg.src = (draft.photos && draft.photos[idx]) || "";
      photoEditImg.style.transform = photoTransformCss(tr);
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
    const box = previewStage.querySelectorAll(".photo-slot-box")[photoEditor.slotIndex];
    const img = box ? box.querySelector("img") : null;
    if (img) {
      img.style.transform = photoTransformCss(currentPhotoTransform(draft, photoEditor.slotIndex));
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

  function openPhotoEditor(slotIndex) {
    const tpl = getTemplateById(state.activeTemplateId);
    const draft = getOrCreateDraft(state.activeTemplateId);
    if (!tpl || !draft || tpl.category !== "frame" || !photoEditModal) return;
    photoEditor.slotIndex = slotIndex;
    photoEditor.history = [];
    photoEditor.open = true;
    if (photoEditTitle) {
      photoEditTitle.textContent = `ছবি ${toBanglaNumber(slotIndex + 1)} — জুম অ্যাডজাস্ট করুন`;
    }
    if (photoEditBox) {
      photoEditBox.classList.toggle("is-wide", tpl.layout === "single");
    }
    renderPhotoEditorStage();
    syncPhotoUndoBtn();
    lockBodyScroll();
    photoEditModal.classList.remove("hidden");
  }

  function closePhotoEditor() {
    if (!photoEditor.open) return;
    photoEditor.open = false;
    photoEditor.slotIndex = -1;
    photoEditor.history = [];
    if (photoEditModal) photoEditModal.classList.add("hidden");
    unlockBodyScroll();
  }

  function undoPhotoStep() {
    const draft = getOrCreateDraft(state.activeTemplateId);
    if (!draft || photoEditor.slotIndex < 0) return;
    const prev = photoEditor.history.pop();
    if (!prev) return;
    const idx = photoEditor.slotIndex;
    if (draft.photos) draft.photos[idx] = prev.photo;
    if (draft.photoNames) draft.photoNames[idx] = prev.photoName;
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

    const applyTransform = (tr) => {
      const draft = getOrCreateDraft(state.activeTemplateId);
      if (!draft || photoEditor.slotIndex < 0) return;
      draft.photoTransforms[photoEditor.slotIndex] = { ...tr };
      draft.touched = true;
      saveStateToStorage();
      photoEditImg.style.transform = photoTransformCss(tr);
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
          snap,
        };
        dragStart = null;
      }
    });

    photoEditBox.addEventListener("pointermove", (e) => {
      if (!photoEditor.open || !pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const draft = getOrCreateDraft(state.activeTemplateId);
      if (!draft || photoEditor.slotIndex < 0) return;
      const tr = currentPhotoTransform(draft, photoEditor.slotIndex);
      if (pinchStart && pointers.size === 2) {
        const pts = [...pointers.values()];
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const zoom = Math.max(1, Math.min(3, Math.round(pinchStart.zoom * (dist / pinchStart.dist) * 20) / 20));
        applyTransform({ ...tr, zoom });
      } else if (dragStart) {
        const rect = photoEditBox.getBoundingClientRect();
        const dxPct = ((e.clientX - dragStart.x) / Math.max(1, rect.width)) * 100;
        const dyPct = ((e.clientY - dragStart.y) / Math.max(1, rect.height)) * 100;
        const nextOx = Math.max(-45, Math.min(45, Math.round((dragStart.ox + dxPct) * 10) / 10));
        const nextOy = Math.max(-45, Math.min(45, Math.round((dragStart.oy + dyPct) * 10) / 10));
        applyTransform({ ...tr, offsetX: nextOx, offsetY: nextOy });
      }
    });

    const endPointer = (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.delete(e.pointerId);
      const draft = getOrCreateDraft(state.activeTemplateId);
      // One finished gesture (drag OR pinch) = one undo step, if it changed anything
      const startSnap = (pinchStart && pinchStart.snap) || (dragStart && dragStart.snap);
      if (draft && photoEditor.slotIndex >= 0 && startSnap) {
        const now = currentPhotoTransform(draft, photoEditor.slotIndex);
        const before = startSnap.transform;
        if (now.zoom !== before.zoom || now.offsetX !== before.offsetX || now.offsetY !== before.offsetY) {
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

    const stepZoom = (delta) => {
      const draft = getOrCreateDraft(state.activeTemplateId);
      if (!draft || photoEditor.slotIndex < 0) return;
      const tr = currentPhotoTransform(draft, photoEditor.slotIndex);
      const zoom = Math.max(1, Math.min(3, Math.round((tr.zoom + delta) * 20) / 20));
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

    if (photoResetBtn) {
      photoResetBtn.addEventListener("click", () => {
        const draft = getOrCreateDraft(state.activeTemplateId);
        if (!draft || photoEditor.slotIndex < 0) return;
        const tr = currentPhotoTransform(draft, photoEditor.slotIndex);
        if (tr.zoom === 1 && tr.offsetX === 0 && tr.offsetY === 0 && normalizeRotation(tr.rotation || 0) === 0) return;
        pushPhotoHistory();
        applyTransform({ zoom: 1, offsetX: 0, offsetY: 0, rotation: 0 });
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
          pushPhotoHistory();
          draft.photos[idx] = reader.result;
          if (draft.photoNames) draft.photoNames[idx] = file.name;
          draft.photoTransforms[idx] = { zoom: 1, offsetX: 0, offsetY: 0, rotation: 0 };
          draft.touched = true;
          saveStateToStorage();
          renderPhotoEditorStage();
          refreshEditorAfterPhotoChange();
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
  let demoPaymentConfirmed = false;

  function openPdfModal() {
    const queue = state.editorQueueIds;
    if (!queue.length) return;

    const count = queue.length;
    const total = count * UNIT_PRICE;

    if (count > 1) {
      modalTitle.textContent = `${toBanglaNumber(count)}টি টেমপ্লেটের সমন্বিত HD PDF প্রস্তুত`;
      modalDesc.textContent =
        "আপনার বাছাইকৃত সবগুলো টেমপ্লেট নিজ নিজ সাইজ/দিক অনুযায়ী আলাদা পেজ হিসেবে একটি কম্বাইন্ড HD PDF ফাইলে ডাউনলোড হবে (ডেমো)।";
      modalTemplateLabel.textContent = "নির্বাচিত টেমপ্লেট";
      modalTemplateName.textContent = `${toBanglaNumber(count)}টি (${queue
        .map((id) => getTemplateById(id)?.title)
        .filter(Boolean)
        .join(", ")})`;
      confirmPdfDownloadBtn.textContent = `সবগুলোর HD PDF Download করুন (${toBanglaNumber(count)} পেজ)`;
    } else {
      const tpl = getTemplateById(queue[0]);
      modalTitle.textContent = "আপনার প্রিন্ট-রেডি ডিজাইন প্রস্তুত";
      modalDesc.textContent =
        state.viewMode === "view"
          ? "আপনার কাস্টমাইজ করা ডিজাইনটি HD PDF (300 DPI) হিসেবে ডাউনলোড বা প্রিন্ট করার জন্য প্রস্তুত।"
          : "এটি একটি প্রথম খসড়া ডেমো। বাস্তব প্রোডাক্টে এখানে পেমেন্ট যাচাইয়ের পর হাই-রেজোলিউশন ফাইল আনলক হবে।";
      modalTemplateLabel.textContent = "টেমপ্লেট";
      modalTemplateName.textContent = tpl ? tpl.title : "—";
      confirmPdfDownloadBtn.textContent =
        state.viewMode === "view"
          ? "HD PDF ফাইল ডাউনলোড করুন"
          : "ডেমো HD PDF ফাইল ডাউনলোড করুন";
    }

    modalTotalPrice.textContent = `৳${toBanglaNumber(total)}`;

    // bKash payment step (Demo): in public "দেখা" mode the download/print
    // buttons stay locked until the visitor taps "পেমেন্ট করেছি".
    // Owner "সাজানো" mode keeps direct demo access (no gate).
    demoPaymentConfirmed = state.viewMode !== "view";
    if (paymentStep) {
      paymentStep.classList.toggle("hidden", demoPaymentConfirmed);
      if (paymentStepAmount) {
        paymentStepAmount.textContent = `৳${toBanglaNumber(total)}`;
      }
    }
    if (paymentConfirmedMsg) paymentConfirmedMsg.classList.add("hidden");
    if (confirmPaymentBtn) confirmPaymentBtn.classList.remove("hidden");
    confirmPdfDownloadBtn.disabled = !demoPaymentConfirmed;
    printPdfBtn.disabled = !demoPaymentConfirmed;

    downloadStatusMsg.classList.add("hidden");
    downloadStatusMsg.textContent = "";
    pdfModal.classList.remove("hidden");
  }

  function closePdfModal() {
    pdfModal.classList.add("hidden");
  }

  function bindEvents() {
    if (viewModeSwitch) {
      viewModeSwitch.addEventListener("click", () => {
        setViewMode(state.viewMode === "arrange" ? "view" : "arrange");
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
          `ধন্যবাদ, ${name} (${studio})! আপনার ডেমো অ্যাফিলিয়েট আবেদন গ্রহণ করা হয়েছে। ডেমো লিংক: smritighor.demo/?ref=studio20 (কোনো আসল ডাটা সংরক্ষণ করা হয়নি)।`;
        affiliateThankYou.classList.remove("hidden");
        affiliateJoinForm.reset();
      });
    }

    backToGalleryBtn.addEventListener("click", () => closeEditor());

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

    inputName.addEventListener("input", () => {
      const draft = getOrCreateDraft(state.activeTemplateId);
      if (!draft) return;
      draft.name = inputName.value;
      draft.touched = true;
      saveStateToStorage();
      renderLivePreview();
      renderBatchControls();
    });

    inputDate.addEventListener("input", () => {
      const draft = getOrCreateDraft(state.activeTemplateId);
      if (!draft) return;
      draft.date = inputDate.value;
      draft.touched = true;
      saveStateToStorage();
      renderLivePreview();
      renderBatchControls();
    });

    inputEventDateTime.addEventListener("input", () => {
      const draft = getOrCreateDraft(state.activeTemplateId);
      if (!draft) return;
      draft.eventDateTime = inputEventDateTime.value;
      draft.touched = true;
      saveStateToStorage();
      renderLivePreview();
      renderBatchControls();
    });

    inputVenue.addEventListener("input", () => {
      const draft = getOrCreateDraft(state.activeTemplateId);
      if (!draft) return;
      draft.venue = inputVenue.value;
      draft.touched = true;
      saveStateToStorage();
      renderLivePreview();
      renderBatchControls();
    });

    inputMapUrl.addEventListener("input", () => {
      const draft = getOrCreateDraft(state.activeTemplateId);
      if (!draft) return;
      draft.mapUrl = inputMapUrl.value;
      draft.touched = true;
      saveStateToStorage();
      renderLivePreview();
      renderBatchControls();
    });

    inputMessage.addEventListener("input", () => {
      const draft = getOrCreateDraft(state.activeTemplateId);
      if (!draft) return;
      draft.message = inputMessage.value;
      draft.touched = true;
      saveStateToStorage();
      renderLivePreview();
      renderBatchControls();
    });

    fontOptions.addEventListener("click", (e) => {
      const btn = e.target.closest(".font-btn");
      const draft = getOrCreateDraft(state.activeTemplateId);
      if (!btn || !draft) return;
      draft.font = btn.dataset.font;
      draft.touched = true;
      saveStateToStorage();
      updateFontButtons();
      renderLivePreview();
      renderBatchControls();
    });

    themeSwatches.addEventListener("click", (e) => {
      const btn = e.target.closest(".swatch-btn");
      const draft = getOrCreateDraft(state.activeTemplateId);
      if (!btn || !draft) return;
      draft.theme = btn.dataset.theme;
      draft.touched = true;
      saveStateToStorage();
      updateSwatchButtons();
      renderLivePreview();
      renderBatchControls();
    });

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

    whatsappShareBtn.addEventListener("click", () => {
      const tpl = getTemplateById(state.activeTemplateId);
      const draft = getOrCreateDraft(state.activeTemplateId);
      if (!tpl || !draft) return;
      const previewMsg = `${tpl.lockedHeadline} — ${draft.name} • ${draft.date}${draft.venue ? ` • স্থান: ${draft.venue}` : ""}`;
      whatsappShareStatus.textContent = `ডেমো WhatsApp শেয়ার প্রস্তুত: "${previewMsg}"`;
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
    closeModalBtn.addEventListener("click", closePdfModal);
    pdfModal.addEventListener("click", (e) => {
      if (e.target === pdfModal) closePdfModal();
    });

    if (confirmPaymentBtn) {
      confirmPaymentBtn.addEventListener("click", () => {
        demoPaymentConfirmed = true;
        confirmPaymentBtn.classList.add("hidden");
        if (paymentConfirmedMsg) paymentConfirmedMsg.classList.remove("hidden");
        confirmPdfDownloadBtn.disabled = false;
        printPdfBtn.disabled = false;
      });
    }

    // "ছবি দেখুন" — design-only view toggle (eye icon in the preview header)
    if (designViewToggle && editorLayout) {
      designViewToggle.addEventListener("click", () => {
        const active = editorLayout.classList.toggle("design-only");
        designViewToggle.classList.toggle("is-active", active);
        designViewToggle.setAttribute("aria-pressed", String(active));
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !pdfModal.classList.contains("hidden")) {
        closePdfModal();
      }
    });

    confirmPdfDownloadBtn.addEventListener("click", async () => {
      const queue = state.editorQueueIds;
      if (!queue.length) return;

      confirmPdfDownloadBtn.disabled = true;
      const originalText = confirmPdfDownloadBtn.textContent;
      confirmPdfDownloadBtn.textContent = "HD PDF তৈরি হচ্ছে...";

      try {
        const renderedPages = [];
        for (const id of queue) {
          const tpl = getTemplateById(id);
          const draft = getOrCreateDraft(id);
          if (tpl && draft) {
            renderedPages.push(await renderArtworkToCanvas(tpl, draft));
          }
        }

        const blob = createMultiPagePdfBlobFromCanvases(renderedPages);
        const url = URL.createObjectURL(blob);

        const singleTpl = queue.length === 1 ? getTemplateById(queue[0]) : null;
        const sizeSuffix =
          singleTpl && singleTpl.category === "frame" ? `-${singleTpl.sizeId.toLowerCase()}` : "";

        const a = document.createElement("a");
        a.href = url;
        a.download =
          renderedPages.length > 1
            ? `smritighor-combined-${renderedPages.length}-demo.pdf`
            : `smritighor-${queue[0]}${sizeSuffix}-demo.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);

        const total = renderedPages.length * UNIT_PRICE;
        downloadStatusMsg.textContent =
          renderedPages.length > 1
            ? `${toBanglaNumber(renderedPages.length)}টি টেমপ্লেটের কম্বাইন্ড HD PDF (300 DPI) ডাউনলোড সম্পন্ন! (মোট ডেমো: ৳${toBanglaNumber(total)} • বিকাশ: 01XXXXXXXXX)`
            : "ডেমো HD PDF (300 DPI) ডাউনলোড সম্পন্ন হয়েছে! (ডেমো মূল্য: ৳৩০০ • বিকাশ: 01XXXXXXXXX)";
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
      if (!demoPaymentConfirmed) return;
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
  navigateToPage(state.activePage);
  syncViewModeUI();
  bindEvents();

  if (window.location.hash === "#affiliate") {
    navigateToPage("affiliate");
  } else if (window.location.hash.startsWith("#editor/")) {
    const id = window.location.hash.replace("#editor/", "").trim();
    if (getTemplateById(id)) {
      openSingleEditor(id, true);
    }
  }
})();
