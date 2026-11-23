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

Create a `.env` file in the project root and configure the required environment variables according to your application configuration.

These may include:
- MongoDB connection string
- Session secret
- Email/SMTP configuration
- Application port

**Important:** Never commit your `.env` file or expose credentials in a public repository.

### 5. Run the Application

```bash
npm run dev
```

Open the application in your browser using the local address configured by the application.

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
