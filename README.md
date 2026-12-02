# ระบบสารสนเทศเพื่อการประเมินสมรรถนะครู (Frontend)

วิทยาลัยอาชีวศึกษานครปฐม — React 19 + Vite + TailwindCSS v4 + TanStack Query

## การติดตั้งและรันพัฒนา

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

แอปจะรันที่ `http://127.0.0.1:5173` (รองรับ CORS จาก Backend ค่าเริ่มต้น `http://127.0.0.1:3000`)

## ตัวแปรสภาพแวดล้อม

| ตัวแปร | คำอธิบาย | ค่าเริ่มต้น |
| --- | --- | --- |
| `VITE_API_BASE_URL` | URL ของ Backend API | `http://127.0.0.1:3000/api` |
| `VITE_USE_MOCK` | เปิดใช้ข้อมูลจำลอง (`true` / `false`) | `false` |

## โครงสร้างโปรเจกต์

```text
frontend/
├─ src/
│  ├─ api/          # Axios instance + API แยกตามโดเมน
│  ├─ components/   # ui/, layout/, charts/, forms/
│  ├─ contexts/     # AuthContext
│  ├─ hooks/        # Custom hooks
│  ├─ pages/        # student/, admin/, reports/, auth/
│  ├─ routes/       # AppRoutes, ProtectedRoute
│  ├─ utils/        # scoreLevel, format
│  ├─ App.jsx
│  └─ main.jsx
├─ .env.example
└─ README.md
```

## ความปลอดภัย (Production Deployment)

- ให้ให้บริการผ่าน **HTTPS** เท่านั้น
- ตั้งค่า HTTP Security Headers ที่ Reverse Proxy / Web Server:
  - `Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; frame-ancestors 'none'; object-src 'none';`
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
- ไม่เก็บ Token การยืนยันตัวตนใน `localStorage` / `sessionStorage` (ใช้ HttpOnly Cookie จาก Backend ร่วมกับ Double-Submit CSRF Token)
