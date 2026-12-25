# Mess Management System (MMS)

A full-stack web application designed to digitize and streamline hostel mess operations through QR-code-based meal tracking, automated wallet management, and centralized administration.

## Overview

The **Mess Management System (MMS)** simplifies the daily operations of a hostel mess by providing a centralized platform for administrators, mess staff, and students.

The system enables administrators to manage student records, monitor meal consumption, handle wallet recharges, and generate reports. Mess staff can record meal consumption through QR code scanning, while students can access their wallet balance and meal history.

By replacing manual record-keeping with a digital workflow, MMS improves operational efficiency, transparency, and accuracy.

## Key Features

### Admin Dashboard
- Manage student records (Add, View, Edit, and Delete).
- Monitor student wallet balances.
- Recharge student wallets.
- Track daily meal consumption.
- View complete meal logs.
- Generate student-wise meal reports.
- View recharge history.
- Export reports in PDF and Excel formats.
- Access dashboard statistics.

### Staff Dashboard
- Dedicated staff login and dashboard.
- QR-code-based student identification.
- Record meal consumption by selecting the meal type.
- Automatically deduct meal charges from student wallets.
- Manual student identification as a fallback.

### Student Dashboard
- Secure student login.
- View current wallet balance.
- Access meal consumption history.
- Monitor account and transaction details.

## How It Works

1. **Student Registration:** The administrator registers students and creates their accounts.
2. **QR Code Identification:** Each student is identified through their unique QR code.
3. **Meal Recording:** Mess staff scans the student's QR code and selects the meal type.
4. **Wallet Deduction:** The system deducts the corresponding meal charge from the student's wallet.
5. **Transaction Logging:** Meal consumption and wallet transactions are stored in MongoDB.
6. **Report Generation:** Administrators can monitor meal records, student-wise expenses, and recharge history.

## Technology Stack

| Category | Technologies |
|---|---|
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Frontend | EJS, HTML5, JavaScript |
| Styling | Tailwind CSS |
| QR Code Scanning | HTML5 QR Code (`html5-qrcode`) |
| Authentication | Session-based authentication |
| Reporting | PDF and Excel generation |
| Notifications | Email integration |

## System Architecture

The application follows a client-server architecture.

- **Frontend:** EJS templates, HTML, JavaScript, and Tailwind CSS provide the user interface.
- **Backend:** Node.js and Express.js handle application logic, authentication, routing, and business operations.
- **Database:** MongoDB stores student details, meal logs, wallet information, and transaction records.
- **QR Scanner:** HTML5 QR Code enables camera-based student identification.
- **Reporting:** The application generates downloadable PDF and Excel reports.

## User Roles

| Role | Responsibilities |
|---|---|
| Admin | Student management, wallet management, meal monitoring, and report generation |
| Mess Staff | QR scanning and meal consumption recording |
| Student | View wallet balance and meal history |

## Installation and Setup

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- MongoDB (local installation or MongoDB Atlas)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Prajwa1-Dev/MMS
```

### 2. Navigate to the Project Directory

```bash
cd MMS
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your configuration:

```bash
cp .env.example .env
```

Required variables:
- `MONGO_URI` — MongoDB connection string (local or MongoDB Atlas)
- `SESSION_SECRET` — Long random string for session cookies

Optional variables:
- `PORT` (default `3000`)
- `TIMEZONE` (default `Asia/Kolkata`, used for meal windows and monthly cron summaries)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` — Email notifications and OTP reset
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_NUMBER` — WhatsApp integration

**Important:** Never commit your `.env` file or expose credentials in a public repository.

### 5. Create Initial Admin and Staff Accounts

```bash
ADMIN_USERNAME=admin ADMIN_PASSWORD="your-strong-password" node scripts/createAdmin.js
STAFF_USERNAME=staff1 STAFF_NAME="Scanner Operator" STAFF_PASSWORD="your-strong-password" node scripts/createStaff.js
```

### 6. Run the Application

For development (auto-restarts server and watches Tailwind CSS):

```bash
npm run dev
```

For production:

```bash
npm run build
npm start
```

Open `http://localhost:3000` in your browser. Health check is available at `/health`.

### 7. Deploying Live

This is a dynamic Node.js + Express + MongoDB application, so it **cannot** be hosted on GitHub Pages (static hosting only). Deploy it to a Node.js host with a MongoDB Atlas database:

- **Render:** Use the included `render.yaml` Blueprint (or create a Web Service with Build Command `npm install && npm run build`, Start Command `npm start`, Health Check Path `/health`), and set `MONGO_URI` and optional `SMTP_*` environment variables.
- **Docker / Railway / Fly.io:** Deploy using the included `Dockerfile` with `MONGO_URI` and `SESSION_SECRET` set.

> QR-code scanning requires camera permission and a secure context, such as localhost or HTTPS.

## Core Functionalities

- Role-based access and session management.
- Centralized meal consumption records.
- QR-based student identification.
- Automated wallet deductions.
- Wallet recharge and transaction tracking.
- Daily and student-wise meal reporting.
- PDF and Excel report generation.
- Email notifications.

## Project Objective

The primary objective of MMS is to replace traditional manual mess management with a reliable digital system that simplifies meal tracking, automates financial transactions, and provides administrators with better control over mess operations.

## Future Enhancements

- Online payment gateway integration.
- Mobile application for students.
- Advanced analytics and consumption insights.
- Automated meal notifications.
- Enhanced audit logs and transaction security.

## Author

**Prajwal R Mashewadi**

Computer Science and Business Systems (CSBS)  
Visvesvaraya Technological University (VTU), Belagavi

---

*Developed as a full-stack web development project to simplify and automate hostel mess management.*
