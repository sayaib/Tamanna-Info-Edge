
# Tamanna Info Edge

A complete business management system for Banking, CSC, and LIC services built with MERN stack.

## Features

- **User Roles**: Admin (full access) and Employee (limited access)
- **Banking Module**: Deposits, withdrawals, fund transfers, KYC, APY, PMJJBY, PMSBY, loans
- **CSC Module**: PAN apply, Aadhaar work, Voter work, other services
- **LIC Module**: Policy management, premium tracking, due date reminders
- **Customer Management**: Complete customer profiles with document storage
- **Employee Management**: Employee records, attendance tracking
- **Reports**: Daily, monthly, transaction, service, and income reports
- **Navy Blue & Gold UI Theme**
- **Secure JWT Authentication**

## Tech Stack

- **Backend**: Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs
- **Frontend**: React.js, React Router, Axios, Vite

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (running locally on port 27017)

## Installation & Setup

### 1. Backend Setup

```bash
cd backend
npm install
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

### 3. Seed Initial Admin User

```bash
cd backend
node seedAdmin.js
```

This creates an admin user with:
- Email: `admin@tamannainfoedge.com`
- Password: `admin123`

## Running the Application

### Start MongoDB

Make sure MongoDB is running locally on port 27017.

### Start Backend (Terminal 1)

```bash
cd backend
npm start
```

Backend will run on `http://localhost:5000`

### Start Frontend (Terminal 2)

```bash
cd frontend
npm run dev
```

Frontend will run on `http://localhost:3000`

## Usage

1. Open your browser and go to `http://localhost:3000`
2. Login with the admin credentials:
   - Email: `admin@tamannainfoedge.com`
   - Password: `admin123`
3. You can now manage all modules from the dashboard!

## Project Structure

```
ajij/
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── .env
│   ├── server.js
│   ├── seedAdmin.js
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── context/
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```
