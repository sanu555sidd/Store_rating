# StoreRate — Full Stack Store Rating Platform

A complete full-stack web application for store ratings built with:
- **Backend**: Node.js + Express.js
- **Database**: PostgreSQL + Sequelize ORM
- **Frontend**: React.js

---

## Prerequisites

- Node.js v16+
- PostgreSQL 13+
- npm or yarn

---

## Database Setup

1. Create a PostgreSQL database:
```sql
CREATE DATABASE store_rating_db;
```

2. Note your PostgreSQL credentials (host, port, user, password).

---

## Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env
# Edit .env with your DB credentials and a secure JWT_SECRET

# Start development server (auto-syncs DB tables)
npm run dev

# Or start production server
npm start
```

The backend will:
- Connect to PostgreSQL and auto-create all tables
- Create a default admin account on first run:
  - **Email**: admin@storerating.com
  - **Password**: Admin@123

Backend runs on **http://localhost:5000**

---

## Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy and configure environment (optional)
cp .env.example .env
# Default API URL is http://localhost:5000/api (via proxy in package.json)

# Start development server
npm start
```

Frontend runs on **http://localhost:3000**

---

## User Roles & Access

| Role | Login | Signup | Features |
|------|-------|--------|----------|
| **Admin** | ✅ | ❌ (created by other admins) | Dashboard stats, manage users & stores |
| **Normal User** | ✅ | ✅ | Browse stores, submit/update ratings |
| **Store Owner** | ✅ | ❌ (assigned by admin) | View store ratings dashboard |

---

## API Endpoints

### Auth
- `POST /api/auth/register` — Register new user
- `POST /api/auth/login` — Login
- `PUT /api/auth/update-password` — Update password (auth required)
- `GET /api/auth/me` — Get current user

### Users (Admin only)
- `GET /api/users` — List all users (with filters & sorting)
- `GET /api/users/:id` — Get user details
- `POST /api/users` — Create user
- `GET /api/users/dashboard/stats` — Dashboard statistics

### Stores
- `GET /api/stores` — List stores (auth required)
- `POST /api/stores` — Create store (admin only)
- `GET /api/stores/owner/dashboard` — Store owner dashboard

### Ratings (Normal users only)
- `POST /api/ratings` — Submit rating
- `PUT /api/ratings` — Update rating

---

## Form Validations

| Field | Rule |
|-------|------|
| Name | Min 20, Max 60 characters |
| Email | Standard email format |
| Address | Max 400 characters |
| Password | 8-16 chars, 1 uppercase, 1 special character |
| Rating | Integer 1-5 |

---

## Project Structure

```
store-rating-app/
├── backend/
│   ├── src/
│   │   ├── config/database.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── userController.js
│   │   │   ├── storeController.js
│   │   │   └── ratingController.js
│   │   ├── middleware/auth.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Store.js
│   │   │   ├── Rating.js
│   │   │   └── index.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── users.js
│   │   │   ├── stores.js
│   │   │   └── ratings.js
│   │   └── index.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/index.html
│   ├── src/
│   │   ├── components/Layout.js
│   │   ├── context/AuthContext.js
│   │   ├── pages/
│   │   │   ├── LoginPage.js
│   │   │   ├── RegisterPage.js
│   │   │   ├── AdminDashboard.js
│   │   │   ├── AdminUsers.js
│   │   │   ├── AdminStores.js
│   │   │   ├── UserStores.js
│   │   │   ├── StoreOwnerDashboard.js
│   │   │   └── UpdatePassword.js
│   │   ├── utils/api.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   ├── .env.example
│   └── package.json
└── README.md
```
