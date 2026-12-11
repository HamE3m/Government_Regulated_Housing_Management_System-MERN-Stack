# Government-Regulated Housing Management System

A full-stack MERN housing management platform for tenants, landlords, and auditors. The system manages buildings, apartments, rental listings, utility data, maintenance requests, complaints, legal documents, rent payments, reviews, inspections, expenses, announcements, and notifications.


## Features

### Tenants
- Browse and filter apartment listings
- Submit complaints and maintenance requests
- Track rent payment history
- View DESCO utility balance and usage
- Upload and view legal documents
- Submit and manage building reviews
- Receive in-app notifications

### Landlords
- Create and manage buildings and apartments
- Publish, update, and remove rental listings
- Assign tenants to apartments
- Track income and expenses
- Link apartments to DESCO accounts
- Publish announcements
- Manage complaints and maintenance requests
- Upload legal documents
- Review inspections and notifications

### Auditors
- View pending building registrations
- Verify or reject buildings
- Record building inspections

## Tech Stack

| Component | Technology |
|---|---|
| Frontend | React 19, Vite 8, Chakra UI, React Router |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| File Uploads | Multer |
| HTTP Client | Axios and Fetch |
| Payments | bKash Tokenized Checkout (sandbox) |
| Password Security | bcryptjs |

## Project Structure

```text
.
├── backend
│   ├── src
│   │   ├── config
│   │   ├── controllers
│   │   ├── middleware
│   │   ├── models
│   │   ├── routes
│   │   ├── services
│   │   └── server.js
│   └── package.json
├── frontend
│   ├── src
│   │   ├── components
│   │   ├── pages
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── package.json
└── package-lock.json
```

## Prerequisites

- Node.js 18 or newer
- npm 9 or newer
- MongoDB Atlas or a local MongoDB instance
- bKash sandbox credentials (only needed to test payments)

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/HamE3m/Government_Regulated_Housing_Management_System-MERN-Stack.git
cd Government_Regulated_Housing_Management_System-MERN-Stack
```

### 2. Install dependencies

```bash
npm install
```

Run this once from the project root. The project uses npm workspaces, so it installs dependencies for both the backend and the frontend.


## Running Locally

### Start the backend

```bash
cd backend
npm run dev
```

The API runs at `http://localhost:5001`.

### Start the frontend

Open another terminal:

```bash
cd frontend
npm run dev
```

Open the Vite URL shown in the terminal, normally `http://localhost:5173`.

The frontend currently calls `http://localhost:5001` directly, so keep the backend on port `5001`.

## Available Scripts

### Backend

| Command | Purpose |
|---|---|
| `npm run dev` | Run the API with nodemon |
| `npm start` | Run the API with Node.js |

### Frontend

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## API Overview

The backend exposes REST endpoints under `/api`.

| Base Path | Purpose |
|---|---|
| `/api/tenants` | Tenant registration and login |
| `/api/landlords` | Landlord registration and login |
| `/api/auditors` | Auditor registration and login |
| `/api/buildings` | Building management |
| `/api/apartments` | Apartment management and listings |
| `/api/expenses` | Landlord expense tracking |
| `/api/payment` | bKash payments and payment history |
| `/api/desco` | Utility balance and electricity usage |
| `/api/documents` | Document uploads and downloads |
| `/api/complaints` | Complaint management |
| `/api/maintenance` | Maintenance requests |
| `/api/inspections` | Property inspections |
| `/api/reviews` | Building reviews |
| `/api/notifications` | User notifications |

Uploaded documents are limited to PDF, JPG, and PNG files, with a maximum size of 10 MB per file.

## Payment Testing (bKash Sandbox)

Payments run against the bKash sandbox. The payment module obtains a token through the configured grant-token URL.

- Payment callback: `http://localhost:5001/api/payment/callback`
- After a successful payment, tenants are redirected to `http://localhost:5173/TenantDashboard`

Use only sandbox credentials and test accounts during development.