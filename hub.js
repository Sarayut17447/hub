/* HUB: อ่านรายการระบบจาก systems.json แล้วแสดงเป็นการ์ด
 * เพิ่มระบบใหม่ = เพิ่ม 1 รายการใน systems.json (status: "ready" | "dev") */
"use strict";

const ICONS = {
  pin: '<path d="M12 22s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/>',
  doc: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  app: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
};
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
const STATUS = { ready: "พร้อมใช้งาน", dev: "กำลังพัฒนา" };
const FILTERS = [["all", "ทั้งหมด"], ["ready", "พร้อมใช้งาน"], ["dev", "กำลังพัฒนา"]];

const state = { systems: [], filter: "all", query: "" };
const $ = (sel) => document.querySelector(sel);

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/** ลิงก์ต้องเป็น http(s) เท่านั้น (กัน javascript: ใน systems.json) */
function safeUrl(url) {
  try {
    const u = new URL(url, location.href);
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
  } catch {
    return null;
  }
}

function normalize(item) {
  return {
    id: String(item.id || item.title || ""),
    title: String(item.title || "ไม่มีชื่อ"),
    description: String(item.description || ""),
    icon: Object.hasOwn(ICONS, item.icon) ? item.icon : "app",
    url: safeUrl(item.url),
    status: item.status === "dev" ? "dev" : "ready",
    tags: Array.isArray(item.tags) ? item.tags.map(String) : [],
    dataNote: String(item.dataNote || ""),
  };
}

function matches(s) {
  if (state.filter !== "all" && s.status !== state.filter) return false;
  const q = state.query.trim().toLowerCase();
  if (!q) return true;
  return [s.title, s.description, ...s.tags].some((t) => t.toLowerCase().includes(q));
}

function card(s) {
  const ready = s.status === "ready" && s.url;
  return `<article class="card">
    <div class="card-top">
      <span class="icon"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[s.icon]}</svg></span>
      <span class="badge ${s.status}">${STATUS[s.status]}</span>
    </div>
    <h2>${esc(s.title)}</h2>
    <p>${esc(s.description)}</p>
    ${s.dataNote ? `<p class="data-note"><span aria-hidden="true">🔒</span> ${esc(s.dataNote)}</p>` : ""}
    ${s.tags.length ? `<div class="tags">${s.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>` : ""}
    ${ready
      ? `<a class="go" href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="เข้าใช้งาน ${esc(s.title)} (เปิดแท็บใหม่)">เข้าใช้งาน ${ARROW}</a>`
      : `<span class="go disabled" aria-disabled="true">กำลังพัฒนา</span>`}
  </article>`;
}

function render() {
  const counts = { all: state.systems.length, ready: 0, dev: 0 };
  state.systems.forEach((s) => { counts[s.status] += 1; });
  $("#chips").innerHTML = FILTERS
    .filter(([key]) => key === "all" || counts[key] > 0 || state.filter === key)
    .map(([key, label]) => `<button type="button" class="chip" data-filter="${key}" aria-pressed="${state.filter === key}">${label} <b>${counts[key]}</b></button>`)
    .join("");

  const shown = state.systems.filter(matches);
  $("#grid").innerHTML = shown.length
    ? shown.map(card).join("")
    : `<div class="empty"><strong>${state.systems.length ? "ไม่พบระบบที่ค้นหา" : "ยังไม่มีระบบ"}</strong>
        <span>${state.systems.length ? "ลองคำอื่น หรือกด “ทั้งหมด”" : "เพิ่มระบบได้ในไฟล์ systems.json"}</span></div>`;
}

async function load() {
  try {
    const res = await fetch("systems.json", { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    state.systems = (Array.isArray(data) ? data : []).map(normalize);
  } catch (err) {
    console.error(err);
    $("#grid").innerHTML = `<div class="empty"><strong>โหลดรายการระบบไม่ได้</strong><span>ลองรีเฟรชหน้านี้อีกครั้ง</span></div>`;
    return;
  }
  render();
}

document.addEventListener("click", (e) => {
  const chip = e.target.closest("[data-filter]");
  if (!chip) return;
  state.filter = chip.dataset.filter;
  render();
});
$("#q").addEventListener("input", (e) => { state.query = e.target.value; render(); });
document.addEventListener("keydown", (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "");
  if ((e.key === "/" && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) {
    e.preventDefault();
    $("#q").focus();
  }
  if (e.key === "Escape" && document.activeElement === $("#q")) {
    $("#q").value = "";
    state.query = "";
    render();
    $("#q").blur();
  }
});

load();
