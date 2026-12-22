# HUB · หน้าศูนย์รวมระบบงาน

หน้ารวมระบบที่พัฒนาไว้ กด "เข้าใช้งาน" แล้วไปที่ระบบนั้นได้ทันที

เว็บ: https://sarayut17447.github.io/hub/

## เพิ่มระบบใหม่

เพิ่ม 1 รายการใน `systems.json` แล้ว push ขึ้น `main` (GitHub Actions อัปเว็บให้เอง)

```json
{
  "id": "my-system",
  "title": "ชื่อระบบ",
  "description": "ระบบนี้ทำอะไร 1-2 บรรทัด",
  "icon": "pin",
  "url": "https://sarayut17447.github.io/my-system/",
  "status": "ready",
  "tags": ["คำค้น", "หมวด"],
  "dataNote": "ข้อมูลอะไรออกนอกเครื่องผู้ใช้ ไปที่ไหน (ไม่มี = เขียนว่าไฟล์ไม่ออกจากเครื่อง)"
}
```

- `status`: `ready` = พร้อมใช้งาน (มีปุ่มเข้าใช้งาน), `dev` = กำลังพัฒนา (ปุ่ม "กำลังพัฒนา" กดไม่ได้)
- `icon`: `pin`, `chart`, `table`, `doc`, `tag`, `app`
- `url` ต้องขึ้นต้นด้วย `https://` หรือ `http://`
- `dataNote`: ต้องเขียนตามจริง แสดงบนการ์ดพร้อม 🔒
- ระบบที่ต้องใช้รหัสผ่านทีม: ขึ้นบน Cloudflare Pages พร้อม `functions/_middleware.js` (คัดจาก GeoFinder) และตั้งค่าลับ `TEAM_PASSWORD`

เทสต์: `node --test tests/`

## ดูบนเครื่อง

```powershell
python -m http.server 8766    # เปิด http://127.0.0.1:8766/
```
