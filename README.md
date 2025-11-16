# Week4 CRUD (Express + Appwrite + Vanilla JS)

โปรเจกต์ตัวอย่าง Full-Stack CRUD สำหรับ “รายการงาน (Todo/Item)” ด้วย:
- Backend: Node.js + Express
- Data: Appwrite Databases
- Frontend: HTML + Vanilla JS (ผ่าน Express)

---

## ภาพรวม
ระบบนี้ติดต่อ Appwrite ผ่าน Server SDK ฝั่ง Node.js แล้วแปลงผลลัพธ์เป็นรูปแบบที่หน้าเว็บใช้ พร้อม UI ที่แก้ไขงานแบบ Modal และแจ้งเตือน (Notification) สั้น ๆ

---

## สถาปัตยกรรมโดยย่อ
Browser (fetch) → Express API → Appwrite Databases
แต่ละ document เก็บฟิลด์ตามสคีมาด้านล่าง

---

## โครงสร้างโฟลเดอร์
```
src/
  server.js              (บูต Express + ตรวจ ENV)
  config/appwrite.js     (สร้าง Client และ Databases instance)
  models/item.model.js   (เมธอด CRUD ครอบ Appwrite)
  controllers/item.controller.js
  routes/item.route.js
  middlewares/error.handler.js
public/
  index.html
  app.js
package.json
README.md
LICENSE.md
```

---

## สคีมาข้อมูล (Collection)
| ฟิลด์ | ชนิด | จำเป็น | หมายเหตุ |
|-------|------|--------|----------|
| id | integer | ใช่ | ลำดับ (มีความเสี่ยงชนกันเมื่อเอกสารมากขึ้น) |
| title | string | ใช่ | หัวเรื่องงาน (ควรจำกัด ≤ 100 ตัวอักษร) |
| description | string | ไม่ | รายละเอียด (ควรจำกัด ≤ 500) |
| dueDate | datetime/null | ไม่ | วันครบกำหนด |
| isCompleted | boolean | ไม่ | ค่าเริ่มต้น false |
| priority | enum | ไม่ | low / medium / high / urgent |
| $id | string | ระบบ | ID เอกสารของ Appwrite |
| $createdAt / $updatedAt | ISO string | ระบบ | เวลาสร้าง/แก้ไขล่าสุด |

---

## ตัวแปรแวดล้อม (Environment Variables)
```
APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
APPWRITE_PROJECT_ID=xxxxxxxx
APPWRITE_API_KEY=xxxxxxxx
APPWRITE_DATABASE_ID=your_db
APPWRITE_COLLECTION_ID=your_collection   # ถ้าเว้นอาจใช้ 'todo'
PORT=3001
```
หากขาดค่าจำเป็น ระบบจะหยุดทำงานทันทีเพื่อป้องกันข้อผิดพลาด

---

## วิธีเริ่มต้น
1. สร้าง Project + Database + Collection ใน Appwrite ให้ตรงสคีมา
2. ตั้งค่า .env หรือระบบจัดการ ENV ของแพลตฟอร์ม
3. ติดตั้งแพ็กเกจ: `npm install`
4. รัน: `npm run prod` (หรือ `node src/server.js`)
5. เปิด:
   - UI: `http://localhost:3001`
   - API: `http://localhost:3001/api/items`
   - Health: `http://localhost:3001/health`

---

## Endpoint
| Method | Path | ใช้ทำอะไร |
|--------|------|-----------|
| GET | /api/items | ดึงรายการทั้งหมด |
| POST | /api/items | สร้างรายการใหม่ |
| PUT | /api/items/:id | แก้ไข (ใช้ Appwrite $id) |
| DELETE | /api/items/:id | ลบ |
| GET | /health | ตรวจสถานะและแสดงข้อมูลเบื้องต้น |

ตัวอย่างสร้าง (JSON):
```
{
  "title": "ทดสอบ",
  "description": "รายละเอียดเพิ่มเติม",
  "priority": "medium",
  "dueDate": null
}
```
