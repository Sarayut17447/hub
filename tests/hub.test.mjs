// The hub tells users the truth about where their data goes.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const systems = JSON.parse(read("systems.json"));

test("every system says what it sends out", () => {
  for (const s of systems) assert.ok(typeof s.dataNote === "string" && s.dataNote.trim(), s.id);
});

test("no card claims files are never uploaded", () => {
  for (const s of systems) assert.ok(!s.description.includes("ไฟล์ไม่ถูกอัปโหลด"), s.id);
});

test("page has the data safety section and locks itself down", () => {
  const page = read("index.html");
  for (const part of ["Content-Security-Policy", "no-referrer", "ความปลอดภัยของข้อมูล", "รหัสผ่านทีม"]) {
    assert.ok(page.includes(part), part);
  }
});

test("page makes no email-login claim", () => {
  assert.ok(!read("index.html").includes("@cpall.co.th"));
});

test("dataNote is escaped on the card", () => {
  assert.match(read("hub.js"), /esc\(s\.dataNote\)/);
});
