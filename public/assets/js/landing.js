import { apiFetch } from "./api.js";

function qs(sel) {
  return document.querySelector(sel);
}

function qsa(sel) {
  return Array.from(document.querySelectorAll(sel));
}

// Global Animation Observer
const scrollObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      // Optional: Stop observing once visible to run only once
      // scrollObserver.unobserve(entry.target); 
    }
  });
}, {
  threshold: 0.1,
  rootMargin: "0px 0px -50px 0px"
});

document.addEventListener('DOMContentLoaded', () => {
  qsa('.animate-on-scroll').forEach(el => scrollObserver.observe(el));
  smoothAnchorScroll();
  mobileMenu();
  pricingToggle();
  counterOnVisible();
  faqAccordion();
});


function safe(value) {
  const s = value === null || value === undefined ? "" : String(value);
  return s.replace(/[&<>"']/g, (ch) => {
    if (ch === "&") return "&amp;";
    if (ch === "<") return "&lt;";
    if (ch === ">") return "&gt;";
    if (ch === '"') return "&quot;";
    return "&#39;";
  });
}

function smoothAnchorScroll() {
  qsa('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href");
      if (!href || href === "#") return;
      const target = qs(href);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top, behavior: "smooth" });
    });
  });
}

function mobileMenu() {
  const btn = qs("#mobileMenuBtn");
  const menu = qs("#mobileMenu");
  if (!btn || !menu) return;
  btn.addEventListener("click", () => {
    menu.classList.toggle("hidden");
  });
}

function demoTabs() {
  const tabs = qsa(".demo-tab");
  const panels = new Map([
    ["patients", qs("#patients-panel")],
    ["appointments", qs("#appointments-panel")],
    ["prescriptions", qs("#prescriptions-panel")],
    ["billing", qs("#billing-panel")],
  ]);
  const visual = qs("#demoVisual");
  if (!tabs.length || !visual) return;

  function svgLabel(key) {
    const label = String(key || "").toUpperCase();
    return `
      <svg viewBox="0 0 900 700" class="h-auto w-full">
        <defs>
          <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stop-color="#0EA5E9"></stop>
            <stop offset="1" stop-color="#34D399"></stop>
          </linearGradient>
        </defs>
        <rect x="20" y="20" width="860" height="660" rx="22" fill="#F8FAFC"></rect>
        <rect x="55" y="70" width="790" height="52" rx="16" fill="url(#g)" opacity="0.18"></rect>
        <rect x="55" y="150" width="380" height="220" rx="18" fill="#DBEAFE"></rect>
        <rect x="465" y="150" width="380" height="220" rx="18" fill="#ECFDF5"></rect>
        <rect x="55" y="400" width="790" height="220" rx="18" fill="#E2E8F0"></rect>
        <text x="75" y="110" font-size="28" fill="#0F172A" font-family="Montserrat, sans-serif" font-weight="700">${label} DEMO</text>
        <text x="75" y="465" font-size="18" fill="#334155" font-family="Poppins, sans-serif">Interactive preview area</text>
        <circle cx="825" cy="96" r="10" fill="#0EA5E9"></circle>
        <circle cx="795" cy="96" r="10" fill="#34D399"></circle>
        <circle cx="765" cy="96" r="10" fill="#F59E0B"></circle>
      </svg>`;
  }

  function setActive(key) {
    tabs.forEach((t) => (t.dataset.active = String(t.dataset.tab === key)));
    panels.forEach((p, k) => {
      if (!p) return;
      p.classList.toggle("hidden", k !== key);
    });
    visual.innerHTML = svgLabel(key);
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => setActive(tab.dataset.tab));
  });

  setActive("patients");
}

function pricingToggle() {
  const toggles = qsa(".price-toggle");
  const prices = qsa(".price");
  const units = qsa(".price-unit");
  if (!toggles.length || !prices.length) return;

  function setMode(mode) {
    toggles.forEach(
      (t) => (t.dataset.active = String(t.dataset.mode === mode))
    );
    if (mode === "annual") {
      prices.forEach((el) => {
        const monthly = Number(el.dataset.monthly || "0");
        const annual = Math.round(monthly * 12 * 0.8);
        el.textContent = `$${annual}`;
      });
      units.forEach((u) => (u.textContent = "year"));
    } else {
      prices.forEach((el) => {
        const monthly = Number(el.dataset.monthly || "0");
        el.textContent = `$${monthly}`;
      });
      units.forEach((u) => (u.textContent = "month"));
    }
  }

  toggles.forEach((t) =>
    t.addEventListener("click", () => setMode(t.dataset.mode))
  );
  setMode("monthly");
}

function faqAccordion() {
  qsa(".faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      if (!item) return;
      qsa(".faq-item").forEach((it) => {
        const a = it.querySelector(".faq-a");
        const icon = it.querySelector(".faq-q i");
        const isTarget = it === item;
        if (!a || !icon) return;
        const open = isTarget ? a.classList.contains("hidden") : false;
        a.classList.toggle("hidden", !open);
        icon.classList.toggle("rotate-180", open);
      });
    });
  });
}

function counterOnVisible() {
  const els = qsa(".stat-number");
  if (!els.length) return;

  function animate(el) {
    const target = Number(el.dataset.count || "0");
    const durationMs = 900;
    const start = performance.now();
    function frame(now) {
      const t = Math.min(1, (now - start) / durationMs);
      const value = Math.round(target * t);
      el.textContent = value.toLocaleString();
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        animate(e.target);
        observer.unobserve(e.target);
      });
    },
    { threshold: 0.35 }
  );

  els.forEach((el) => observer.observe(el));
}

async function hydrateStats() {
  try {
    const { data } = await apiFetch("/api/public/stats");
    const mapping = [
      ["Healthcare Providers", data.providers],
      ["Patients Managed", data.patientsManaged],
      ["Satisfaction Rate", data.satisfactionRate],
      ["Support Hours", data.supportHours],
    ];
    const blocks = qsa(".stat-number");
    mapping.forEach(([label, value], idx) => {
      const el = blocks[idx];
      if (!el) return;
      el.dataset.count = String(value);
      el.textContent = "0";
    });
  } catch { }
}

function setYear() {
  const y = qs("#year");
  if (y) y.textContent = String(new Date().getFullYear());
}

function getStoredJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function setStoredJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function haversineKm(aLat, aLon, bLat, bLon) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLon = toRad(bLon - aLon);
  const lat1 = toRad(aLat);
  const lat2 = toRad(bLat);
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

function buildOverpassQuery(lat, lon, radiusMeters, kinds) {
  const around = `around:${radiusMeters},${lat},${lon}`;
  const parts = [];

  if (kinds.includes("hospital")) {
    parts.push(`node["amenity"="hospital"](${around});`);
    parts.push(`way["amenity"="hospital"](${around});`);
    parts.push(`relation["amenity"="hospital"](${around});`);
  }
  if (kinds.includes("clinic")) {
    parts.push(`node["amenity"="clinic"](${around});`);
    parts.push(`way["amenity"="clinic"](${around});`);
    parts.push(`relation["amenity"="clinic"](${around});`);
    parts.push(`node["amenity"="doctors"](${around});`);
    parts.push(`way["amenity"="doctors"](${around});`);
    parts.push(`relation["amenity"="doctors"](${around});`);
  }
  if (kinds.includes("pharmacy")) {
    parts.push(`node["amenity"="pharmacy"](${around});`);
    parts.push(`way["amenity"="pharmacy"](${around});`);
    parts.push(`relation["amenity"="pharmacy"](${around});`);
  }
  if (kinds.includes("blood_bank")) {
    parts.push(`node["healthcare"="blood_bank"](${around});`);
    parts.push(`way["healthcare"="blood_bank"](${around});`);
    parts.push(`relation["healthcare"="blood_bank"](${around});`);
    parts.push(`node["amenity"="blood_donation"](${around});`);
    parts.push(`way["amenity"="blood_donation"](${around});`);
    parts.push(`relation["amenity"="blood_donation"](${around});`);
  }

  const body = parts.length
    ? parts.join("\n")
    : `node["amenity"="hospital"](${around});`;
  return `[out:json][timeout:20];
(
${body}
);
out center tags;`;
}

function normalizeOverpass(el) {
  const tags = el.tags || {};
  const name =
    tags.name || tags["name:en"] || tags.operator || tags.brand || "";
  const phone =
    tags.phone ||
    tags["contact:phone"] ||
    tags["phone:mobile"] ||
    tags["contact:mobile"] ||
    "";
  const addressParts = [
    tags["addr:housenumber"],
    tags["addr:street"],
    tags["addr:suburb"],
    tags["addr:city"],
    tags["addr:district"],
    tags["addr:state"],
    tags["addr:postcode"],
  ].filter(Boolean);
  const address = addressParts.length ? addressParts.join(", ") : "";

  let lat = null;
  let lon = null;
  if (typeof el.lat === "number" && typeof el.lon === "number") {
    lat = el.lat;
    lon = el.lon;
  } else if (
    el.center &&
    typeof el.center.lat === "number" &&
    typeof el.center.lon === "number"
  ) {
    lat = el.center.lat;
    lon = el.center.lon;
  }

  const kind =
    tags.amenity === "hospital"
      ? "hospital"
      : tags.amenity === "pharmacy"
        ? "pharmacy"
        : tags.healthcare === "blood_bank" || tags.amenity === "blood_donation"
          ? "blood_bank"
          : "clinic";

  return {
    id: `${el.type}/${el.id}`,
    name,
    kind,
    phone,
    address,
    lat,
    lon,
    tags,
  };
}

function inferCapabilities(emergencyType, item) {
  const name = String(item.name || "").toLowerCase();
  const caps = new Set();
  const add = (c) => caps.add(c);

  if (item.kind === "hospital") {
    add("24×7 ER");
    add("ICU");
  }
  if (/trauma|accident|emergency|aiims|rml|safdarjung/.test(name)) {
    add("Trauma unit");
  }
  if (/heart|cardio|cardiac/.test(name)) add("Cardiology");
  if (/maternity|women|mother|pregnancy|nicu|gyn|obst/.test(name))
    add("Maternity");
  if (/child|children|pediatric|nicu/.test(name)) add("Pediatric");
  if (item.kind === "blood_bank") add("Blood bank");
  if (item.kind === "pharmacy") add("Pharmacy");

  if (emergencyType === "cardiac") add("ECG");
  if (emergencyType === "burns") add("Burn care");
  if (emergencyType === "mental") add("Counseling");

  const preferred = {
    cardiac: ["ICU", "Cardiology", "24×7 ER"],
    accident: ["Trauma unit", "ICU", "24×7 ER"],
    burns: ["Burn care", "ICU", "24×7 ER"],
    pregnancy: ["Maternity", "NICU", "24×7 ER"],
    mental: ["Counseling", "24×7 ER"],
    pediatric: ["Pediatric", "NICU", "24×7 ER"],
  };

  const order = preferred[emergencyType] || [];
  const out = Array.from(caps);
  out.sort((a, b) => {
    const ia = order.indexOf(a);
    const ib = order.indexOf(b);
    if (ia === -1 && ib === -1) return a.localeCompare(b);
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
  return out.slice(0, 5);
}

function predictWaitMinutes(item, emergencyType) {
  const now = new Date();
  const hour = now.getHours();
  const busy =
    hour >= 10 && hour <= 13 ? 1.25 : hour >= 18 && hour <= 22 ? 1.35 : 1;
  const base =
    item.kind === "hospital"
      ? 35
      : item.kind === "clinic"
        ? 20
        : item.kind === "blood_bank"
          ? 15
          : 10;
  const typeFactor =
    emergencyType === "accident"
      ? 1.4
      : emergencyType === "cardiac"
        ? 1.3
        : emergencyType === "pregnancy"
          ? 1.2
          : 1;
  const random = 0.85 + Math.random() * 0.5;
  return Math.round(base * busy * typeFactor * random);
}

function getLocaleLang() {
  const lang = String(navigator.language || "en").toLowerCase();
  if (lang.startsWith("hi")) return "hi";
  return "en";
}

function detectLangFromText(text) {
  const s = String(text || "");
  const hasDevanagari = /[\u0900-\u097F]/.test(s);
  return hasDevanagari ? "hi" : getLocaleLang();
}

function speechRecognition() {
  const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.continuous = false;
  rec.interimResults = false;
  return rec;
}

function speechSynthesisSpeak(text) {
  if (!("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(String(text || ""));
  u.rate = 1;
  u.pitch = 1;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

function openCompanionModal(title, subtitle, bodyHtml, primary) {
  const back = qs("#companionModalBackdrop");
  const t = qs("#companionModalTitle");
  const sub = qs("#companionModalSubtitle");
  const body = qs("#companionModalBody");
  const link = qs("#companionPrimaryLink");
  if (!back || !t || !sub || !body || !link) return;

  t.textContent = title || "Feature";
  sub.textContent = subtitle || "";
  body.innerHTML = bodyHtml || "";

  if (primary && primary.href && primary.label) {
    link.classList.remove("hidden");
    link.href = primary.href;
    link.textContent = primary.label;
  } else {
    link.classList.add("hidden");
    link.href = "/login.html";
    link.textContent = "Continue";
  }

  back.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeCompanionModal() {
  const back = qs("#companionModalBackdrop");
  if (!back) return;
  back.classList.add("hidden");
  document.body.style.overflow = "";
}

function renderEmergencyAiModal() {
  const saved = getStoredJson("medicare_companion_emergency_ai", {
    symptoms: "",
    type: "cardiac",
    lang: getLocaleLang(),
  });

  const dict =
    saved.lang === "hi"
      ? {
        title: "Smart Emergency Intelligence",
        subtitle: "Severity + nearby hospital suggestions (demo).",
        symptomsLabel: "लक्षण",
        symptomsPlaceholder: "उदाहरण: सीने में दर्द, सांस फूलना",
        typeLabel: "इमरजेंसी प्रकार",
        locate: "लोकेशन उपयोग करें",
        voice: "आवाज़ से दर्ज करें",
        analyze: "विश्लेषण",
      }
      : {
        title: "Smart Emergency Intelligence",
        subtitle: "Severity + nearby hospital suggestions (demo).",
        symptomsLabel: "Symptoms",
        symptomsPlaceholder: "Example: chest pain, shortness of breath",
        typeLabel: "Emergency type",
        locate: "Use location",
        voice: "Voice input",
        analyze: "Analyze",
      };

  return `
    <div class="grid gap-4">
      <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <div class="text-sm font-semibold text-slate-700">${safe(
    dict.typeLabel
  )}</div>
            <select id="emAiType" class="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-sky-400">
              <option value="cardiac" ${saved.type === "cardiac" ? "selected" : ""
    }>Cardiac</option>
              <option value="accident" ${saved.type === "accident" ? "selected" : ""
    }>Accident / Trauma</option>
              <option value="burns" ${saved.type === "burns" ? "selected" : ""
    }>Burns</option>
              <option value="pregnancy" ${saved.type === "pregnancy" ? "selected" : ""
    }>Pregnancy</option>
              <option value="mental" ${saved.type === "mental" ? "selected" : ""
    }>Mental crisis</option>
              <option value="pediatric" ${saved.type === "pediatric" ? "selected" : ""
    }>Pediatric</option>
            </select>
          </div>
          <div>
            <div class="text-sm font-semibold text-slate-700">${safe(
      dict.symptomsLabel
    )}</div>
            <input id="emAiSymptoms" class="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-sky-400" value="${safe(
      saved.symptoms
    )}" placeholder="${safe(dict.symptomsPlaceholder)}" />
          </div>
        </div>
        <div class="mt-3 flex flex-wrap gap-2">
          <button id="emAiLocateBtn" type="button" class="rounded-xl bg-gradient-to-r from-sky-700 to-emerald-400 px-4 py-2 text-sm font-semibold text-white hover:opacity-95">${safe(
      dict.locate
    )}</button>
          <button id="emAiVoiceBtn" type="button" class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50">${safe(
      dict.voice
    )}</button>
          <button id="emAiAnalyzeBtn" type="button" class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50">${safe(
      dict.analyze
    )}</button>
          <button id="emAiSpeakBtn" type="button" class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50">Speak</button>
        </div>
        <div id="emAiStatus" class="mt-3 text-sm text-slate-600"></div>
      </div>

      <div id="emAiResults" class="grid gap-3"></div>
    </div>
  `;
}

function scoreEmergency(symptomsText, type) {
  const s = String(symptomsText || "").toLowerCase();
  let score = 0;
  const add = (v) => {
    score += v;
  };

  if (type === "cardiac") add(30);
  if (type === "accident") add(35);
  if (type === "burns") add(25);
  if (type === "pregnancy") add(20);
  if (type === "mental") add(18);
  if (type === "pediatric") add(22);

  if (/unconscious|faint|passed out|बेहो/.test(s)) add(30);
  if (/breath|shortness|सांस/.test(s)) add(22);
  if (/chest pain|सीने/.test(s)) add(26);
  if (/bleed|blood|खून/.test(s)) add(20);
  if (/seizure|fit|दौरा/.test(s)) add(25);
  if (/burn|जल/.test(s)) add(18);
  if (/pregnan|labor|delivery|प्रसव|गर्भ/.test(s)) add(18);
  if (/suicid|self harm|आत्म/.test(s)) add(30);
  if (/child|baby|बच्च/.test(s)) add(12);

  const out = clamp(score, 0, 100);
  const level =
    out >= 75 ? "critical" : out >= 50 ? "high" : out >= 25 ? "medium" : "low";
  return { score: out, level };
}

async function queryNearbyOverpass(lat, lon, emergencyType) {
  const kinds = ["hospital", "clinic"];
  if (emergencyType === "accident") kinds.push("blood_bank");
  if (emergencyType === "cardiac") kinds.push("hospital");
  const radiusMeters = 8000;
  const q = buildOverpassQuery(lat, lon, radiusMeters, kinds);
  const cacheKey = `medicare_overpass_${Math.round(lat * 1000) / 1000}_${Math.round(lon * 1000) / 1000
    }_${kinds.join(",")}`;
  const cached = getStoredJson(cacheKey, null);
  if (
    cached &&
    Date.now() - cached.savedAt < 60_000 &&
    Array.isArray(cached.results)
  )
    return cached.results;

  const r = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
    },
    body: new URLSearchParams({ data: q }),
  });
  if (!r.ok) throw new Error("Map lookup failed");
  const data = await r.json();
  const elements = Array.isArray(data.elements) ? data.elements : [];
  const results = elements
    .map(normalizeOverpass)
    .filter((x) => typeof x.lat === "number" && typeof x.lon === "number")
    .map((x) => ({
      ...x,
      distanceKm: Math.round(haversineKm(lat, lon, x.lat, x.lon) * 100) / 100,
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 12);

  setStoredJson(cacheKey, { savedAt: Date.now(), results });
  return results;
}

function renderNearbyCards(emergencyType, results) {
  if (!results.length) {
    return `<div class="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600">No nearby facilities found.</div>`;
  }
  return results
    .map((it) => {
      const caps = inferCapabilities(emergencyType, it);
      const wait = predictWaitMinutes(it, emergencyType);
      const tel = it.phone ? String(it.phone).replace(/[^\d+]/g, "") : "";
      const callBtn = tel
        ? `<a class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold hover:bg-slate-50" href="tel:${safe(
          tel
        )}"><i class="fa-solid fa-phone mr-1"></i>Call</a>`
        : `<button class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-400" type="button" disabled>Call</button>`;
      const dirUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
        `${it.lat},${it.lon}`
      )}&travelmode=driving`;
      const dirBtn = `<a class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold hover:bg-slate-50" target="_blank" rel="noreferrer" href="${safe(
        dirUrl
      )}"><i class="fa-solid fa-diamond-turn-right mr-1"></i>Directions</a>`;

      return `
        <div class="rounded-2xl border border-slate-200 bg-white p-4">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <div class="truncate text-sm font-bold text-slate-900">${safe(
        it.name || "Unnamed"
      )}</div>
              <div class="mt-1 text-xs text-slate-600">
                ${safe(it.distanceKm)} km${it.address ? ` • ${safe(it.address)}` : ""
        }
              </div>
              <div class="mt-2 flex flex-wrap gap-1.5">
                ${caps
          .map(
            (c) =>
              `<span class="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">${safe(
                c
              )}</span>`
          )
          .join("")}
              </div>
            </div>
            <div class="text-right">
              <div class="text-xs font-semibold text-slate-600">ETA wait</div>
              <div class="mt-1 text-sm font-bold text-slate-900">${safe(
            wait
          )} min</div>
            </div>
          </div>
          <div class="mt-3 flex items-center justify-end gap-2">
            ${callBtn}
            ${dirBtn}
          </div>
        </div>
      `;
    })
    .join("");
}

function renderNationalIntegrationModal() {
  return `
    <div class="grid gap-4">
      <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div class="text-sm font-semibold text-slate-700">One-tap calling (India)</div>
        <div class="mt-3 flex flex-wrap gap-2">
          <a class="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500" href="tel:108">Call 108</a>
          <a class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50" href="tel:112">Call 112</a>
          <a class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50" href="tel:102">Call 102</a>
          <a class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50" href="tel:104">Call 104</a>
        </div>
        <div class="mt-3 text-sm text-slate-600">
          Numbers vary by state; use official services.
        </div>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-white p-4">
        <div class="font-bold text-slate-900">Government directories</div>
        <div class="mt-3 grid gap-2 sm:grid-cols-2">
          <a class="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold hover:bg-slate-100" href="https://www.mohfw.gov.in/" target="_blank" rel="noreferrer">MoHFW</a>
          <a class="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold hover:bg-slate-100" href="https://abdm.gov.in/" target="_blank" rel="noreferrer">ABDM</a>
          <a class="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold hover:bg-slate-100" href="https://pmjay.gov.in/" target="_blank" rel="noreferrer">PM-JAY</a>
          <a class="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold hover:bg-slate-100" href="https://ndma.gov.in/" target="_blank" rel="noreferrer">NDMA</a>
        </div>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div class="font-bold text-slate-900">Blood banks nearby (map lookup)</div>
        <div class="mt-3 flex flex-wrap gap-2">
          <button id="bloodLocateBtn" type="button" class="rounded-xl bg-gradient-to-r from-sky-700 to-emerald-400 px-4 py-2 text-sm font-semibold text-white hover:opacity-95">Use location</button>
          <a class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50" href="https://www.google.com/maps/search/?api=1&query=blood%20bank" target="_blank" rel="noreferrer">Open maps</a>
        </div>
        <div id="bloodResults" class="mt-3 grid gap-3"></div>
      </div>
    </div>
  `;
}

async function deriveKey(passphrase, saltBytes) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(passphrase),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: saltBytes, iterations: 120000, hash: "SHA-256" },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

function randomBytes(len) {
  const b = new Uint8Array(len);
  crypto.getRandomValues(b);
  return b;
}

function b64(bytes) {
  let s = "";
  bytes.forEach((x) => (s += String.fromCharCode(x)));
  return btoa(s);
}

function unb64(str) {
  const raw = atob(str);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function encryptText(passphrase, plaintext) {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = await deriveKey(passphrase, salt);
  const enc = new TextEncoder();
  const ct = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    enc.encode(plaintext)
  );
  return { salt: b64(salt), iv: b64(iv), ct: b64(new Uint8Array(ct)) };
}

async function decryptText(passphrase, payload) {
  const salt = unb64(payload.salt);
  const iv = unb64(payload.iv);
  const ct = unb64(payload.ct);
  const key = await deriveKey(passphrase, salt);
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
  return new TextDecoder().decode(pt);
}

function renderVaultModal() {
  const vault = getStoredJson("medicare_vault_index", []);
  const access = getStoredJson("medicare_vault_access", null) || {
    code: String(Math.floor(100000 + Math.random() * 900000)),
    createdAt: new Date().toISOString(),
  };
  setStoredJson("medicare_vault_access", access);
  const qrUrl = `https://chart.googleapis.com/chart?cht=qr&chs=240x240&chl=${encodeURIComponent(
    `MediCare Emergency Access: ${access.code}`
  )}`;

  return `
    <div class="grid gap-4">
      <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div class="font-bold text-slate-900">Emergency access code</div>
            <div class="mt-1 text-sm text-slate-600">
              Share this code with a doctor in emergencies.
            </div>
            <div class="mt-3 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3">
              <div class="text-xl font-bold tracking-widest text-slate-900">${safe(
    access.code
  )}</div>
              <button id="vaultCopyCode" type="button" class="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50">Copy</button>
            </div>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white p-3 text-center">
            <div class="text-xs font-semibold text-slate-600">QR (demo)</div>
            <img class="mx-auto mt-2 h-40 w-40" alt="QR" src="${safe(qrUrl)}" />
          </div>
        </div>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-white p-4">
        <div class="font-bold text-slate-900">Store documents (encrypted on this device)</div>
        <div class="mt-2 text-sm text-slate-600">
          Use a passphrase each time to encrypt/decrypt. Keep it safe.
        </div>
        <div class="mt-4 grid gap-3 sm:grid-cols-2">
          <input id="vaultPass" type="password" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-400" placeholder="Passphrase" />
          <select id="vaultType" class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-sky-400">
            <option value="prescription">Prescription</option>
            <option value="lab_report">Lab report</option>
            <option value="history">Medical history</option>
            <option value="allergy">Allergies</option>
            <option value="chronic">Chronic conditions</option>
            <option value="insurance">Insurance</option>
          </select>
        </div>
        <textarea id="vaultText" rows="4" class="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-400" placeholder="Paste notes or summary text..."></textarea>
        <div class="mt-3 flex flex-wrap gap-2">
          <button id="vaultSave" type="button" class="rounded-xl bg-gradient-to-r from-sky-700 to-emerald-400 px-4 py-2 text-sm font-semibold text-white hover:opacity-95">Encrypt & Save</button>
          <button id="vaultExport" type="button" class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50">Download vault index</button>
        </div>
        <div id="vaultStatus" class="mt-3 text-sm text-slate-600"></div>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div class="flex items-center justify-between">
          <div class="font-bold text-slate-900">Saved items</div>
          <button id="vaultRefresh" type="button" class="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-slate-50">Refresh</button>
        </div>
        <div id="vaultList" class="mt-3 grid gap-3">
          ${vault.length
      ? vault
        .slice(0, 8)
        .map(
          (x) => `
            <div class="rounded-xl border border-slate-200 bg-white p-4">
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <div class="truncate text-sm font-bold text-slate-900">${safe(
            x.label || x.type
          )}</div>
                  <div class="mt-1 text-xs text-slate-600">${safe(
            x.type
          )} • ${safe(x.createdAt || "")}</div>
                </div>
                <button class="vault-open rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-slate-50" data-id="${safe(
            x.id
          )}" type="button">Decrypt</button>
              </div>
            </div>
          `
        )
        .join("")
      : `<div class="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">No items yet.</div>`
    }
        </div>
      </div>
    </div>
  `;
}

function renderDoctorsModal() {
  const doctors = [
    {
      name: "Dr. A. Sharma",
      spec: "Cardiology",
      exp: 12,
      verified: true,
      avail: "Now",
    },
    {
      name: "Dr. R. Iyer",
      spec: "Trauma & Emergency",
      exp: 9,
      verified: true,
      avail: "15 min",
    },
    {
      name: "Dr. N. Khan",
      spec: "Obstetrics",
      exp: 10,
      verified: true,
      avail: "30 min",
    },
    {
      name: "Dr. P. Roy",
      spec: "Pediatrics",
      exp: 8,
      verified: false,
      avail: "1 hr",
    },
  ];
  const caregivers = [
    { name: "Home Nurse", type: "Nursing", eta: "45 min" },
    { name: "Physiotherapist", type: "Rehab", eta: "60 min" },
    { name: "Elderly Care Visit", type: "Home visit", eta: "Next day" },
  ];

  return `
    <div class="grid gap-4">
      <div class="rounded-2xl border border-slate-200 bg-white p-4">
        <div class="font-bold text-slate-900">Verified doctors (demo)</div>
        <div class="mt-3 grid gap-3">
          ${doctors
      .map(
        (d) => `
            <div class="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <div class="truncate text-sm font-bold text-slate-900">${safe(
          d.name
        )}</div>
                  <div class="mt-1 text-xs text-slate-600">${safe(
          d.spec
        )} • ${safe(d.exp)} yrs</div>
                </div>
                <div class="text-right">
                  <div class="text-xs font-semibold text-slate-600">Availability</div>
                  <div class="mt-1 text-sm font-bold text-slate-900">${safe(
          d.avail
        )}</div>
                </div>
              </div>
              <div class="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div class="text-xs">
                  ${d.verified
            ? `<span class="rounded-full bg-emerald-100 px-2.5 py-1 font-semibold text-emerald-800"><i class="fa-solid fa-badge-check mr-1"></i>Verified</span>`
            : `<span class="rounded-full bg-amber-100 px-2.5 py-1 font-semibold text-amber-800">Pending verification</span>`
          }
                </div>
                <button class="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800" type="button">Book second opinion</button>
              </div>
            </div>
          `
      )
      .join("")}
        </div>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div class="font-bold text-slate-900">Caregiver services (demo)</div>
        <div class="mt-3 grid gap-3">
          ${caregivers
      .map(
        (c) => `
            <div class="rounded-xl border border-slate-200 bg-white p-4">
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <div class="truncate text-sm font-bold text-slate-900">${safe(
          c.name
        )}</div>
                  <div class="mt-1 text-xs text-slate-600">${safe(c.type)}</div>
                </div>
                <div class="text-right text-sm font-bold text-slate-900">${safe(
          c.eta
        )}</div>
              </div>
              <div class="mt-3 flex justify-end">
                <button class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold hover:bg-slate-50" type="button">Schedule</button>
              </div>
            </div>
          `
      )
      .join("")}
        </div>
      </div>
    </div>
  `;
}

function renderWellnessModal() {
  const state = getStoredJson("medicare_wellness", {
    reminders: [
      { id: "bp", label: "Blood pressure check", days: 30, enabled: true },
      { id: "sugar", label: "Blood sugar check", days: 45, enabled: false },
      { id: "vax", label: "Vaccination tracker", days: 180, enabled: true },
      {
        id: "mental",
        label: "Mental wellness check-in",
        days: 7,
        enabled: true,
      },
    ],
  });

  return `
    <div class="grid gap-4">
      <div class="rounded-2xl border border-slate-200 bg-white p-4">
        <div class="font-bold text-slate-900">Health check reminders (demo)</div>
        <div class="mt-3 grid gap-2">
          ${state.reminders
      .map(
        (r) => `
            <label class="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
              <span class="font-semibold text-slate-800">${safe(r.label)}</span>
              <span class="flex items-center gap-3">
                <span class="text-xs text-slate-600">every ${safe(
          r.days
        )}d</span>
                <input class="wellness-toggle h-4 w-4" type="checkbox" data-id="${safe(
          r.id
        )}" ${r.enabled ? "checked" : ""} />
              </span>
            </label>
          `
      )
      .join("")}
        </div>
        <div class="mt-3 flex flex-wrap gap-2">
          <button id="wellnessSave" type="button" class="rounded-xl bg-gradient-to-r from-sky-700 to-emerald-400 px-4 py-2 text-sm font-semibold text-white hover:opacity-95">Save</button>
          <button id="wellnessSpeak" type="button" class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50">Read aloud</button>
        </div>
        <div id="wellnessStatus" class="mt-3 text-sm text-slate-600"></div>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div class="font-bold text-slate-900">Lifestyle suggestions (demo)</div>
        <div class="mt-3 grid gap-2 text-sm text-slate-700">
          <div class="rounded-xl border border-slate-200 bg-white p-4">Sleep: aim for 7–8 hours. Avoid screens 30 minutes before bed.</div>
          <div class="rounded-xl border border-slate-200 bg-white p-4">Stress: try 4-7-8 breathing for 2 minutes.</div>
          <div class="rounded-xl border border-slate-200 bg-white p-4">Diet: add one fruit + one protein portion daily.</div>
        </div>
      </div>
    </div>
  `;
}

function renderAssistantModal() {
  const saved = getStoredJson("medicare_assistant_state", {
    type: "cardiac",
    symptoms: "",
    lang: getLocaleLang(),
  });
  const lang = detectLangFromText(saved.symptoms || "");
  return `
    <div class="grid gap-4">
      <div class="rounded-2xl border border-slate-200 bg-white p-4">
        <div class="font-bold text-slate-900">Symptom checker (risk classification)</div>
        <div class="mt-3 grid gap-3 sm:grid-cols-2">
          <select id="assistType" class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-sky-400">
            <option value="cardiac" ${saved.type === "cardiac" ? "selected" : ""
    }>Chest pain</option>
            <option value="accident" ${saved.type === "accident" ? "selected" : ""
    }>Accident / trauma</option>
            <option value="burns" ${saved.type === "burns" ? "selected" : ""
    }>Burns</option>
            <option value="pregnancy" ${saved.type === "pregnancy" ? "selected" : ""
    }>Pregnancy</option>
            <option value="mental" ${saved.type === "mental" ? "selected" : ""
    }>Mental crisis</option>
            <option value="pediatric" ${saved.type === "pediatric" ? "selected" : ""
    }>Pediatric</option>
          </select>
          <input id="assistSymptoms" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-400" value="${safe(
      saved.symptoms || ""
    )}" placeholder="${lang === "hi" ? "लक्षण लिखें…" : "Type symptoms…"
    }" />
        </div>
        <div class="mt-3 flex flex-wrap gap-2">
          <button id="assistRun" type="button" class="rounded-xl bg-gradient-to-r from-sky-700 to-emerald-400 px-4 py-2 text-sm font-semibold text-white hover:opacity-95">Check risk</button>
          <button id="assistVoice" type="button" class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50">Voice</button>
          <button id="assistSpeak" type="button" class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50">Speak</button>
        </div>
        <div id="assistOut" class="mt-3"></div>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div class="font-bold text-slate-900">First-aid chatbot (offline demo)</div>
        <div class="mt-3 flex gap-2">
          <input id="chatInput" class="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-sky-400" placeholder="Ask: burns, bleeding, CPR..." />
          <button id="chatSend" type="button" class="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">Send</button>
        </div>
        <div id="chatLog" class="mt-3 grid gap-2 text-sm"></div>
      </div>
    </div>
  `;
}

function renderInsuranceModal() {
  const docs = getStoredJson("medicare_insurance_docs", []);
  return `
    <div class="grid gap-4">
      <div class="rounded-2xl border border-slate-200 bg-white p-4">
        <div class="font-bold text-slate-900">Cashless + PM-JAY (demo)</div>
        <div class="mt-2 text-sm text-slate-600">
          Check official eligibility and hospitals:
        </div>
        <div class="mt-3 flex flex-wrap gap-2">
          <a class="rounded-xl bg-gradient-to-r from-sky-700 to-emerald-400 px-4 py-2 text-sm font-semibold text-white hover:opacity-95" href="https://pmjay.gov.in/" target="_blank" rel="noreferrer">PM-JAY portal</a>
          <a class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50" href="https://www.google.com/maps/search/?api=1&query=cashless%20hospital" target="_blank" rel="noreferrer">Find cashless hospitals</a>
        </div>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div class="font-bold text-slate-900">Treatment cost estimator (demo)</div>
        <div class="mt-3 grid gap-3 sm:grid-cols-2">
          <select id="costType" class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-sky-400">
            <option value="opd">OPD consultation</option>
            <option value="er">Emergency visit</option>
            <option value="icu">ICU day</option>
            <option value="surgery">Minor surgery</option>
          </select>
          <input id="costDays" type="number" min="1" value="1" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-400" />
        </div>
        <div class="mt-3 flex gap-2">
          <button id="costCalc" type="button" class="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">Estimate</button>
          <a class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50" href="upi://pay?pa=demo@upi&pn=MediCare&tn=Healthcare" target="_blank" rel="noreferrer">Pay (UPI demo)</a>
        </div>
        <div id="costOut" class="mt-3 text-sm text-slate-700"></div>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-white p-4">
        <div class="font-bold text-slate-900">Insurance document storage (local)</div>
        <div class="mt-3 flex gap-2">
          <input id="insDocName" class="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-400" placeholder="Document name" />
          <button id="insSave" type="button" class="rounded-xl bg-gradient-to-r from-sky-700 to-emerald-400 px-4 py-2 text-sm font-semibold text-white hover:opacity-95">Save</button>
        </div>
        <div id="insList" class="mt-3 grid gap-2">
          ${docs.length
      ? docs
        .slice(0, 10)
        .map(
          (d) =>
            `<div class="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"><span class="font-semibold text-slate-900">${safe(
              d.name
            )}</span> <span class="text-xs text-slate-600">• ${safe(
              d.createdAt
            )}</span></div>`
        )
        .join("")
      : `<div class="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">No docs saved.</div>`
    }
        </div>
      </div>
    </div>
  `;
}

function renderAccessibilityModal() {
  return `
    <div class="grid gap-4">
      <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div class="font-bold text-slate-900">Voice navigation (demo)</div>
        <div class="mt-2 text-sm text-slate-600">
          Use text-to-speech to read critical instructions.
        </div>
        <div class="mt-3 flex flex-wrap gap-2">
          <button id="accReadEmergency" type="button" class="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">Read emergency guidance</button>
          <button id="accLargeText" type="button" class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50">Toggle large-text</button>
          <button id="accContrast" type="button" class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50">Toggle contrast</button>
        </div>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-white p-4">
        <div class="font-bold text-slate-900">Offline emergency access</div>
        <div class="mt-2 text-sm text-slate-600">
          This demo keeps first-aid guidance on-device; maps/QR depend on network.
        </div>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div class="font-bold text-slate-900">Low-bandwidth mode (demo)</div>
        <div class="mt-2 text-sm text-slate-700">
          Tips: reduce images, avoid heavy map embeds, cache results, keep CTAs simple.
        </div>
      </div>
    </div>
  `;
}

function renderCommunityModal() {
  const feed = getStoredJson("medicare_public_feed", [
    {
      id: "a1",
      tag: "Alert",
      title: "Heatwave advisory",
      body: "Hydrate, avoid noon travel, check elderly.",
    },
    {
      id: "a2",
      tag: "Outbreak",
      title: "Seasonal flu rise",
      body: "Mask in crowded clinics; test early if fever persists.",
    },
    {
      id: "a3",
      tag: "Drive",
      title: "Vaccination camp nearby",
      body: "Check local PHC schedules and carry ID.",
    },
    {
      id: "a4",
      tag: "Donors",
      title: "Blood donor network",
      body: "Connect with verified donors (demo).",
    },
  ]);

  return `
    <div class="grid gap-4">
      <div class="rounded-2xl border border-slate-200 bg-white p-4">
        <div class="font-bold text-slate-900">Verified health alerts (demo feed)</div>
        <div class="mt-3 grid gap-3">
          ${feed
      .map(
        (x) => `
            <div class="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div class="flex items-center justify-between gap-3">
                <div class="text-xs font-semibold text-slate-600">${safe(
          x.tag
        )}</div>
                <button class="feed-save rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-slate-50" data-id="${safe(
          x.id
        )}" type="button">Save</button>
              </div>
              <div class="mt-2 text-sm font-bold text-slate-900">${safe(
          x.title
        )}</div>
              <div class="mt-1 text-sm text-slate-700">${safe(x.body)}</div>
            </div>
          `
      )
      .join("")}
        </div>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div class="font-bold text-slate-900">Authority links</div>
        <div class="mt-3 grid gap-2 sm:grid-cols-2">
          <a class="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold hover:bg-slate-50" href="https://ndma.gov.in/" target="_blank" rel="noreferrer">NDMA</a>
          <a class="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold hover:bg-slate-50" href="https://www.mohfw.gov.in/" target="_blank" rel="noreferrer">MoHFW</a>
        </div>
      </div>
    </div>
  `;
}

function renderTrustModal() {
  const ratings = getStoredJson("medicare_ratings", {});
  return `
    <div class="grid gap-4">
      <div class="rounded-2xl border border-slate-200 bg-white p-4">
        <div class="font-bold text-slate-900">Hospital & doctor ratings (demo)</div>
        <div class="mt-3 grid gap-3 sm:grid-cols-2">
          ${["Hospital A", "Hospital B", "Dr. A. Sharma", "Dr. R. Iyer"]
      .map((name) => {
        const k = `rate:${name}`;
        const v = ratings[k] || 0;
        return `
                <div class="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div class="text-sm font-bold text-slate-900">${safe(
          name
        )}</div>
                  <div class="mt-2 flex items-center gap-2">
                    <input class="rate-input w-full" type="range" min="0" max="5" step="1" data-key="${safe(
          k
        )}" value="${safe(v)}" />
                    <span class="text-sm font-bold text-slate-900">${safe(
          v
        )}/5</span>
                  </div>
                </div>
              `;
      })
      .join("")}
        </div>
        <div class="mt-3 flex flex-wrap gap-2">
          <button id="ratingsSave" type="button" class="rounded-xl bg-gradient-to-r from-sky-700 to-emerald-400 px-4 py-2 text-sm font-semibold text-white hover:opacity-95">Save ratings</button>
          <button id="ratingsFraud" type="button" class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50">Run fraud check</button>
        </div>
        <div id="ratingsStatus" class="mt-3 text-sm text-slate-600"></div>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div class="font-bold text-slate-900">Consent & privacy (demo)</div>
        <div class="mt-2 text-sm text-slate-700">
          Always collect minimal data, require explicit consent for sharing, and keep audit trails.
        </div>
      </div>
    </div>
  `;
}

function companion() {
  const largeBtn = qs("#companionLargeText");
  const contrastBtn = qs("#companionHighContrast");
  const disasterBtn = qs("#companionDisasterMode");
  const banner = qs("#disasterBanner");

  const applyToggle = (cls, key) => {
    const next = !document.body.classList.contains(cls);
    document.body.classList.toggle(cls, next);
    localStorage.setItem(key, next ? "1" : "0");
    return next;
  };

  if (localStorage.getItem("medicare_large_text") === "1")
    document.body.classList.add("companion-large-text");
  if (localStorage.getItem("medicare_contrast") === "1")
    document.body.classList.add("companion-high-contrast");
  if (localStorage.getItem("medicare_disaster") === "1") {
    document.body.classList.add("companion-disaster");
    if (banner) banner.classList.remove("hidden");
  }

  largeBtn?.addEventListener("click", () => {
    applyToggle("companion-large-text", "medicare_large_text");
  });
  contrastBtn?.addEventListener("click", () => {
    applyToggle("companion-high-contrast", "medicare_contrast");
  });
  disasterBtn?.addEventListener("click", () => {
    const on = applyToggle("companion-disaster", "medicare_disaster");
    if (banner) banner.classList.toggle("hidden", !on);
    if (on) {
      const qa = qsa("a[href^='tel:']")[0];
      if (qa) qa.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });

  qs("#companionModalBackdrop")?.addEventListener("click", (e) => {
    if (e.target && e.target.id === "companionModalBackdrop")
      closeCompanionModal();
  });
  qsa(".companion-close").forEach((b) =>
    b.addEventListener("click", closeCompanionModal)
  );
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCompanionModal();
  });

  const registry = {
    emergency_ai: {
      title: "Smart Emergency Intelligence",
      subtitle: "Severity, voice input, language detection, wait-time (demo).",
      render: renderEmergencyAiModal,
    },
    india_emergency: {
      title: "National Emergency Integration",
      subtitle: "One-tap calling + blood banks nearby (demo).",
      render: renderNationalIntegrationModal,
    },
    vault: {
      title: "Personal Health Vault",
      subtitle: "Encrypted local storage + emergency access code (demo).",
      render: renderVaultModal,
    },
    doctors: {
      title: "Doctor & Caregiver Ecosystem",
      subtitle: "Verification + availability + caregivers (demo).",
      render: renderDoctorsModal,
    },
    wellness: {
      title: "Preventive Healthcare & Wellness",
      subtitle: "Reminders, trackers, lifestyle suggestions (demo).",
      render: renderWellnessModal,
    },
    assistant: {
      title: "AI Health Assistant",
      subtitle: "Symptom checker + offline first-aid chatbot (demo).",
      render: renderAssistantModal,
    },
    insurance: {
      title: "Insurance & Payments",
      subtitle: "Cashless, documents, claims, cost estimate (demo).",
      render: renderInsuranceModal,
    },
    accessibility: {
      title: "Accessibility & Inclusion",
      subtitle: "Voice + large-text + low-bandwidth guidance (demo).",
      render: renderAccessibilityModal,
    },
    community: {
      title: "Community & Public Health",
      subtitle: "Verified alerts and campaigns (demo).",
      render: renderCommunityModal,
    },
    trust: {
      title: "Admin, Analytics & Trust",
      subtitle: "Ratings, fraud rules, privacy/consent (demo).",
      render: renderTrustModal,
    },
  };

  qsa(".companion-open").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-feature") || "";
      const def = registry[key];
      if (!def) return;
      openCompanionModal(def.title, def.subtitle, def.render(), null);
      wireCompanionModal(key);
    });
  });
}

function wireCompanionModal(key) {
  if (key === "emergency_ai") wireEmergencyAi();
  if (key === "india_emergency") wireBloodBankLookup();
  if (key === "vault") wireVault();
  if (key === "wellness") wireWellness();
  if (key === "assistant") wireAssistant();
  if (key === "insurance") wireInsurance();
  if (key === "accessibility") wireAccessibility();
  if (key === "trust") wireTrust();
  if (key === "community") wireCommunity();
}

function setModalStatus(id, text) {
  const el = qs(id);
  if (!el) return;
  el.textContent = text || "";
}

function wireEmergencyAi() {
  const status = qs("#emAiStatus");
  const resultsBox = qs("#emAiResults");
  const symptomsEl = qs("#emAiSymptoms");
  const typeEl = qs("#emAiType");
  const locateBtn = qs("#emAiLocateBtn");
  const voiceBtn = qs("#emAiVoiceBtn");
  const analyzeBtn = qs("#emAiAnalyzeBtn");
  const speakBtn = qs("#emAiSpeakBtn");

  let coords = null;

  const saveState = () => {
    setStoredJson("medicare_companion_emergency_ai", {
      symptoms: symptomsEl?.value || "",
      type: typeEl?.value || "cardiac",
      lang: detectLangFromText(symptomsEl?.value || ""),
    });
  };

  const analyze = async () => {
    saveState();
    const symptoms = symptomsEl?.value || "";
    const type = typeEl?.value || "cardiac";
    const lang = detectLangFromText(symptoms);
    const { score, level } = scoreEmergency(symptoms, type);
    const label = level.toUpperCase();
    const color =
      level === "critical"
        ? "border-rose-200 bg-rose-50 text-rose-900"
        : level === "high"
          ? "border-amber-200 bg-amber-50 text-amber-900"
          : level === "medium"
            ? "border-sky-200 bg-sky-50 text-sky-900"
            : "border-emerald-200 bg-emerald-50 text-emerald-900";

    if (status)
      status.innerHTML = `<div class="rounded-xl border px-4 py-3 text-sm ${safe(
        color
      )}"><span class="font-bold">${safe(label)}</span> risk • score ${safe(
        score
      )}/100</div>`;

    if (!coords) {
      if (resultsBox)
        resultsBox.innerHTML = `<div class="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600">${lang === "hi"
            ? "नज़दीकी अस्पताल देखने के लिए लोकेशन दें।"
            : "Provide location to suggest nearby facilities."
          }</div>`;
      return;
    }

    if (resultsBox)
      resultsBox.innerHTML = `<div class="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600">${lang === "hi"
          ? "मैप से खोज रहे हैं..."
          : "Searching nearby facilities..."
        }</div>`;

    try {
      const results = await queryNearbyOverpass(coords.lat, coords.lon, type);
      const sorted = results
        .map((r) => ({
          ...r,
          score:
            (r.kind === "hospital" ? 30 : r.kind === "clinic" ? 15 : 10) +
            (inferCapabilities(type, r).includes("Trauma unit") ? 10 : 0) +
            (inferCapabilities(type, r).includes("Cardiology") ? 10 : 0) -
            r.distanceKm * 2,
        }))
        .sort((a, b) => b.score - a.score);
      if (resultsBox) resultsBox.innerHTML = renderNearbyCards(type, sorted);
    } catch {
      if (resultsBox)
        resultsBox.innerHTML = `<div class="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">${lang === "hi"
            ? "मैप सेवा उपलब्ध नहीं है।"
            : "Map service unavailable."
          }</div>`;
    }
  };

  locateBtn?.addEventListener("click", async () => {
    if (!navigator.geolocation) {
      if (status) status.textContent = "Geolocation not supported.";
      return;
    }
    if (status) status.textContent = "Getting location…";
    await new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          coords = {
            lat: Math.round(pos.coords.latitude * 1000) / 1000,
            lon: Math.round(pos.coords.longitude * 1000) / 1000,
          };
          if (status)
            status.textContent = `Location: ${coords.lat}, ${coords.lon}`;
          resolve();
        },
        () => {
          if (status) status.textContent = "Location permission denied.";
          resolve();
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
      );
    });
  });

  voiceBtn?.addEventListener("click", async () => {
    const rec = speechRecognition();
    if (!rec) {
      if (status) status.textContent = "Voice input not supported.";
      return;
    }
    if (status) status.textContent = "Listening…";
    rec.lang = getLocaleLang() === "hi" ? "hi-IN" : "en-IN";
    rec.onresult = (e) => {
      const text = e.results?.[0]?.[0]?.transcript || "";
      if (symptomsEl) symptomsEl.value = text;
      const lang = detectLangFromText(text);
      if (status)
        status.textContent =
          lang === "hi" ? "टेक्स्ट भर दिया गया।" : "Captured voice text.";
    };
    rec.onerror = () => {
      if (status) status.textContent = "Voice input failed.";
    };
    rec.onend = () => { };
    rec.start();
  });

  analyzeBtn?.addEventListener("click", analyze);
  speakBtn?.addEventListener("click", () => {
    const text = `${typeEl?.value || "emergency"} ${symptomsEl?.value || ""
      }`.trim();
    if (!text) return;
    speechSynthesisSpeak(text);
  });
}

function wireBloodBankLookup() {
  const btn = qs("#bloodLocateBtn");
  const out = qs("#bloodResults");
  btn?.addEventListener("click", async () => {
    if (!navigator.geolocation) {
      if (out)
        out.innerHTML = `<div class="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">Geolocation not supported.</div>`;
      return;
    }
    if (out)
      out.innerHTML = `<div class="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">Getting location…</div>`;
    await new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const coords = {
            lat: Math.round(pos.coords.latitude * 1000) / 1000,
            lon: Math.round(pos.coords.longitude * 1000) / 1000,
          };
          try {
            const results = await queryNearbyOverpass(
              coords.lat,
              coords.lon,
              "accident"
            );
            const blood = results
              .filter((x) => x.kind === "blood_bank")
              .slice(0, 8);
            if (out) out.innerHTML = renderNearbyCards("accident", blood);
          } catch {
            if (out)
              out.innerHTML = `<div class="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">Map lookup failed.</div>`;
          }
          resolve();
        },
        () => {
          if (out)
            out.innerHTML = `<div class="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">Location permission denied.</div>`;
          resolve();
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
      );
    });
  });
}

function downloadText(filename, text) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function wireVault() {
  qs("#vaultCopyCode")?.addEventListener("click", async () => {
    const access = getStoredJson("medicare_vault_access", null);
    if (!access?.code) return;
    try {
      await navigator.clipboard.writeText(String(access.code));
    } catch { }
  });

  qs("#vaultSave")?.addEventListener("click", async () => {
    const pass = qs("#vaultPass")?.value || "";
    const type = qs("#vaultType")?.value || "note";
    const text = qs("#vaultText")?.value || "";
    if (!pass) {
      setModalStatus("#vaultStatus", "Enter a passphrase.");
      return;
    }
    if (!text.trim()) {
      setModalStatus("#vaultStatus", "Enter text to store.");
      return;
    }
    if (!("crypto" in window) || !crypto.subtle) {
      setModalStatus(
        "#vaultStatus",
        "Encryption not supported on this browser."
      );
      return;
    }
    try {
      const enc = await encryptText(pass, text);
      const id = `v_${Math.random().toString(16).slice(2)}${Date.now().toString(
        16
      )}`;
      const index = getStoredJson("medicare_vault_index", []);
      const item = {
        id,
        type,
        label: text.slice(0, 40),
        createdAt: new Date().toISOString(),
      };
      setStoredJson(`medicare_vault_item_${id}`, enc);
      setStoredJson("medicare_vault_index", [item, ...index].slice(0, 50));
      setModalStatus("#vaultStatus", "Saved.");
    } catch {
      setModalStatus("#vaultStatus", "Failed to encrypt/save.");
    }
  });

  qs("#vaultExport")?.addEventListener("click", () => {
    const index = getStoredJson("medicare_vault_index", []);
    downloadText("medicare_vault_index.json", JSON.stringify(index, null, 2));
  });

  const refresh = () => {
    const container = qs("#vaultList");
    if (!container) return;
    const vault = getStoredJson("medicare_vault_index", []);
    container.innerHTML = vault.length
      ? vault
        .slice(0, 8)
        .map(
          (x) => `
        <div class="rounded-xl border border-slate-200 bg-white p-4">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <div class="truncate text-sm font-bold text-slate-900">${safe(
            x.label || x.type
          )}</div>
              <div class="mt-1 text-xs text-slate-600">${safe(x.type)} • ${safe(
            x.createdAt || ""
          )}</div>
            </div>
            <button class="vault-open rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-slate-50" data-id="${safe(
            x.id
          )}" type="button">Decrypt</button>
          </div>
        </div>
      `
        )
        .join("")
      : `<div class="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">No items yet.</div>`;

    qsa(".vault-open").forEach((b) => {
      b.addEventListener("click", async () => {
        const id = b.getAttribute("data-id");
        if (!id) return;
        const pass = qs("#vaultPass")?.value || "";
        if (!pass) {
          setModalStatus("#vaultStatus", "Enter passphrase to decrypt.");
          return;
        }
        try {
          const enc = getStoredJson(`medicare_vault_item_${id}`, null);
          if (!enc) {
            setModalStatus("#vaultStatus", "Encrypted payload missing.");
            return;
          }
          const pt = await decryptText(pass, enc);
          const body = qs("#companionModalBody");
          if (!body) return;
          const pre = document.createElement("pre");
          pre.className =
            "mt-3 whitespace-pre-wrap rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-800";
          pre.textContent = pt;
          body.appendChild(pre);
          setModalStatus("#vaultStatus", "Decrypted below.");
        } catch {
          setModalStatus(
            "#vaultStatus",
            "Failed to decrypt (wrong passphrase?)."
          );
        }
      });
    });
  };

  qs("#vaultRefresh")?.addEventListener("click", refresh);
  refresh();
}

function wireWellness() {
  qs("#wellnessSave")?.addEventListener("click", () => {
    const state = getStoredJson("medicare_wellness", { reminders: [] });
    const next = state.reminders.map((r) => {
      const chk = qs(`.wellness-toggle[data-id="${CSS.escape(r.id)}"]`);
      return { ...r, enabled: Boolean(chk?.checked) };
    });
    setStoredJson("medicare_wellness", { reminders: next });
    setModalStatus("#wellnessStatus", "Saved.");
  });

  qs("#wellnessSpeak")?.addEventListener("click", () => {
    const state = getStoredJson("medicare_wellness", { reminders: [] });
    const on = state.reminders
      .filter((r) => r.enabled)
      .map((r) => r.label)
      .join(", ");
    speechSynthesisSpeak(
      on ? `Enabled reminders: ${on}` : "No reminders enabled."
    );
  });
}

function wireAssistant() {
  const out = qs("#assistOut");
  const typeEl = qs("#assistType");
  const symptomsEl = qs("#assistSymptoms");

  const saveState = (next) => {
    const current = getStoredJson("medicare_assistant_state", {
      type: "cardiac",
      symptoms: "",
      lang: getLocaleLang(),
    });
    const merged = { ...current, ...next };
    merged.lang = detectLangFromText(merged.symptoms || "");
    setStoredJson("medicare_assistant_state", merged);
  };

  typeEl?.addEventListener("change", () => {
    saveState({ type: typeEl.value || "cardiac" });
  });
  symptomsEl?.addEventListener("input", () => {
    saveState({ symptoms: symptomsEl.value || "" });
  });

  qs("#assistRun")?.addEventListener("click", () => {
    const type = typeEl?.value || "cardiac";
    const symptoms = symptomsEl?.value || "";
    saveState({ type, symptoms });
    const lang = detectLangFromText(symptoms);
    const { score, level } = scoreEmergency(symptoms, type);
    const dict =
      lang === "hi"
        ? {
          level: {
            critical: "बहुत गंभीर",
            high: "उच्च",
            medium: "मध्यम",
            low: "कम",
          },
          msg: {
            critical: "तुरंत आपातकालीन सहायता लें। 112/108 पर कॉल करें।",
            high: "जोखिम अधिक है। नज़दीकी ER जाएँ और SOS साझा करें।",
            medium: "मध्यम जोखिम। जल्द डॉक्टर से सलाह लें।",
            low: "कम जोखिम। निगरानी करें और गाइडेंस अपनाएँ।",
          },
          score: "स्कोर",
          risk: "जोखिम",
        }
        : {
          level: {
            critical: "CRITICAL",
            high: "HIGH",
            medium: "MEDIUM",
            low: "LOW",
          },
          msg: {
            critical: "Seek emergency care now. Call 112/108.",
            high: "High risk. Go to nearest ER and share SOS.",
            medium: "Moderate risk. Consult a doctor soon.",
            low: "Low risk. Monitor and follow guidance.",
          },
          score: "score",
          risk: "risk",
        };
    const color =
      level === "critical"
        ? "border-rose-200 bg-rose-50 text-rose-900"
        : level === "high"
          ? "border-amber-200 bg-amber-50 text-amber-900"
          : level === "medium"
            ? "border-sky-200 bg-sky-50 text-sky-900"
            : "border-emerald-200 bg-emerald-50 text-emerald-900";
    if (out)
      out.innerHTML = `<div class="rounded-xl border px-4 py-3 text-sm ${safe(
        color
      )}"><div class="font-bold">${safe(
        dict.level[level] || String(level).toUpperCase()
      )} ${safe(dict.risk)}</div><div class="mt-1">${safe(
        dict.msg[level] || ""
      )}</div><div class="mt-2 text-xs">${safe(dict.score)} ${safe(
        score
      )}/100</div></div>`;
  });

  qs("#assistVoice")?.addEventListener("click", () => {
    const rec = speechRecognition();
    const statusEl = qs("#assistOut");
    if (!rec) {
      if (statusEl) statusEl.textContent = "Voice input not supported.";
      return;
    }
    if (statusEl) statusEl.textContent = "Listening…";
    rec.lang = getLocaleLang() === "hi" ? "hi-IN" : "en-IN";
    rec.onresult = (e) => {
      const text = e.results?.[0]?.[0]?.transcript || "";
      if (symptomsEl) symptomsEl.value = text;
      saveState({ symptoms: text });
      if (statusEl) statusEl.textContent = "Captured voice text.";
    };
    rec.onerror = () => {
      if (statusEl) statusEl.textContent = "Voice input failed.";
    };
    rec.start();
  });

  qs("#assistSpeak")?.addEventListener("click", () => {
    const text = qs("#assistOut")?.textContent || "";
    if (text) speechSynthesisSpeak(text);
  });

  const log = qs("#chatLog");
  const chatKey = "medicare_firstaid_chat";
  const push = (who, text, persist = true) => {
    if (!log) return;
    const row = document.createElement("div");
    row.className =
      who === "me"
        ? "rounded-xl border border-slate-200 bg-white p-3 text-slate-900"
        : "rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-900";
    row.innerHTML = `<div class="text-xs font-semibold text-slate-600">${safe(
      who === "me" ? "You" : "Assistant"
    )}</div><div class="mt-1">${safe(text)}</div>`;
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
    if (!persist) return;
    const history = getStoredJson(chatKey, []);
    const next = [
      ...history,
      { who: who === "me" ? "me" : "bot", text: String(text || "") },
    ].slice(-40);
    setStoredJson(chatKey, next);
  };

  const answer = (q) => {
    const s = String(q || "").toLowerCase();
    const lang = detectLangFromText(q);
    if (/burn|जल/.test(s))
      return lang === "hi"
        ? "जले हिस्से को 20 मिनट ठंडे बहते पानी से ठंडा करें, साफ कपड़े से ढकें, तेल/टूथपेस्ट न लगाएँ।"
        : "Cool burn with running water 20 minutes, cover with clean cloth, avoid oils.";
    if (/bleed|blood|खून/.test(s))
      return lang === "hi"
        ? "साफ कपड़े से लगातार दबाव दें, संभव हो तो ऊपर उठाएँ, ज़्यादा रक्तस्राव हो तो आपातकाल कॉल करें।"
        : "Apply firm pressure with clean cloth, elevate if possible, call emergency for heavy bleeding.";
    if (/cpr|resuscit/.test(s))
      return lang === "hi"
        ? "आपातकाल कॉल करें, 100–120/मिनिट छाती पर दबाव दें, पूरी री-कॉइल होने दें।"
        : "Call emergency, start chest compressions 100–120/min, allow full recoil.";
    if (/chest|सीने/.test(s))
      return lang === "hi"
        ? "बैठ जाएँ, तंग कपड़े ढीले करें, तेज दर्द/सांस फूलने पर तुरंत आपातकाल कॉल करें।"
        : "Sit down, loosen tight clothing, call emergency if severe, avoid exertion.";
    if (/stroke|paralysis|फालिज/.test(s))
      return lang === "hi"
        ? "FAST टेस्ट: चेहरा टेढ़ा, हाथ में कमजोरी, बोलने में दिक्कत—तुरंत आपातकाल कॉल करें।"
        : "FAST test: face droop, arm weakness, speech trouble—call emergency immediately.";
    return lang === "hi"
      ? "आपातकाल में 112/108 पर कॉल करें। लक्षण और लोकेशन साझा करें।"
      : "For emergencies call 112/108. Share symptoms and location. Use nearby hospital suggestions.";
  };

  const send = () => {
    const input = qs("#chatInput");
    const text = input?.value || "";
    if (!text.trim()) return;
    push("me", text);
    const a = answer(text);
    push("bot", a);
    if (input) input.value = "";
  };

  qs("#chatSend")?.addEventListener("click", send);
  qs("#chatInput")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") send();
  });

  const history = getStoredJson(chatKey, []);
  history.forEach((m) => push(m.who, m.text, false));
  if (!history.length) {
    push(
      "bot",
      getLocaleLang() === "hi"
        ? "मैं ऑफ़लाइन फर्स्ट-एड गाइडेंस दे सकता हूँ। पूछें: burns, bleeding, CPR…"
        : "I can help with offline first-aid guidance. Ask: burns, bleeding, CPR…"
    );
  }
}

function wireInsurance() {
  qs("#costCalc")?.addEventListener("click", () => {
    const type = qs("#costType")?.value || "opd";
    const days = clamp(Number(qs("#costDays")?.value || "1"), 1, 30);
    const base =
      type === "opd"
        ? 800
        : type === "er"
          ? 2500
          : type === "icu"
            ? 15000
            : 45000;
    const total = base * days;
    const out = qs("#costOut");
    if (out)
      out.textContent = `Estimated: ₹${total.toLocaleString("en-IN")} (demo).`;
  });

  qs("#insSave")?.addEventListener("click", () => {
    const name = qs("#insDocName")?.value || "";
    if (!name.trim()) return;
    const docs = getStoredJson("medicare_insurance_docs", []);
    const next = [
      { name: name.trim(), createdAt: new Date().toISOString() },
      ...docs,
    ].slice(0, 25);
    setStoredJson("medicare_insurance_docs", next);
    const list = qs("#insList");
    if (list)
      list.innerHTML = next
        .slice(0, 10)
        .map(
          (d) =>
            `<div class="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"><span class="font-semibold text-slate-900">${safe(
              d.name
            )}</span> <span class="text-xs text-slate-600">• ${safe(
              d.createdAt
            )}</span></div>`
        )
        .join("");
    const inp = qs("#insDocName");
    if (inp) inp.value = "";
  });
}

function wireAccessibility() {
  qs("#accReadEmergency")?.addEventListener("click", () => {
    speechSynthesisSpeak(
      "Emergency guidance: call 112 or 108, share location, keep airway open, apply pressure to bleeding, cool burns with water."
    );
  });
  qs("#accLargeText")?.addEventListener("click", () => {
    document.body.classList.toggle("companion-large-text");
    localStorage.setItem(
      "medicare_large_text",
      document.body.classList.contains("companion-large-text") ? "1" : "0"
    );
  });
  qs("#accContrast")?.addEventListener("click", () => {
    document.body.classList.toggle("companion-high-contrast");
    localStorage.setItem(
      "medicare_contrast",
      document.body.classList.contains("companion-high-contrast") ? "1" : "0"
    );
  });
}

function wireTrust() {
  qsa(".rate-input").forEach((r) => {
    r.addEventListener("input", () => {
      const v = r.value;
      const parent = r.closest("div");
      const label = parent?.querySelector("span.text-sm.font-bold");
      if (label) label.textContent = `${v}/5`;
    });
  });

  qs("#ratingsSave")?.addEventListener("click", () => {
    const ratings = getStoredJson("medicare_ratings", {});
    qsa(".rate-input").forEach((r) => {
      const k = r.getAttribute("data-key");
      if (!k) return;
      ratings[k] = Number(r.value || "0");
    });
    setStoredJson("medicare_ratings", ratings);
    setModalStatus("#ratingsStatus", "Saved.");
  });

  qs("#ratingsFraud")?.addEventListener("click", () => {
    const ratings = getStoredJson("medicare_ratings", {});
    const values = Object.values(ratings).map((x) => Number(x) || 0);
    const avg = values.length
      ? values.reduce((a, b) => a + b, 0) / values.length
      : 0;
    const suspicious = avg >= 4.8 && values.length >= 4;
    setModalStatus(
      "#ratingsStatus",
      suspicious
        ? "Fraud flag: unusually high ratings cluster (demo rule)."
        : "No fraud flags detected (demo rule)."
    );
  });
}

function wireCommunity() {
  qsa(".feed-save").forEach((b) => {
    b.addEventListener("click", () => {
      const id = b.getAttribute("data-id");
      if (!id) return;
      const saved = getStoredJson("medicare_saved_alerts", []);
      if (!saved.includes(id))
        setStoredJson("medicare_saved_alerts", [id, ...saved].slice(0, 20));
      b.textContent = "Saved";
    });
  });
}

async function boot() {
  setYear();
  mobileMenu();
  smoothAnchorScroll();
  demoTabs();
  companion();
  pricingToggle();
  faqAccordion();
  await hydrateStats();
  counterOnVisible();
}

boot();
