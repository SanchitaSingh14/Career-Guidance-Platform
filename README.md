# AscendPath — Career Guidance & Online Learning Platform

**AscendPath** is a full-stack EdTech & Career Guidance platform combining course marketplaces, real-time WebRTC live classrooms, chapter-wise recorded lectures, career roadmaps, Razorpay payment verification, and role-based portals (Student, Instructor, Admin).

## Tech Stack
- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend**: Next.js Route Handlers (REST + Server-Sent Events)
- **Database**: Built-in SQLite (`node:sqlite`, zero native compilation) + Production PostgreSQL/Supabase schema (`supabase/schema.sql`)
- **Auth**: HMAC-SHA256 signed HTTP-only cookies + `scrypt` password hashing (Supabase Auth ready)
- **Live Classes**: WebRTC (`RTCPeerConnection` + `getUserMedia` / `getDisplayMedia` screen sharing) with SSE real-time signaling, Live Chat, Q&A, and Attendance tracking
- **Payments**: Razorpay Order API + Backend HMAC-SHA256 signature verification (`POST /api/payments/verify`) + GST Invoices

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Demo Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Student** | `aarav.sharma@ascendpath.in` | `Student@123` |
| **Instructor** | `rohan.kulkarni@ascendpath.in` | `Instructor@123` |
| **Admin** | `admin@ascendpath.in` | `Admin@123` |

## Environment Variables (Optional for Production)
Copy `.env.example` to `.env.local` to connect live Supabase Auth/Postgres/Storage and live Razorpay keys. Without external keys, the platform runs completely locally with SQLite persistence and cryptographically signed Razorpay sandbox verification.
