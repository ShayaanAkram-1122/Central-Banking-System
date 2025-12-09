# Central Bank System - Backend Server

This is the backend server for the Central Bank System, built with Node.js, Express, and PostgreSQL.

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up PostgreSQL Database

1. Make sure PostgreSQL is installed and running on your system
2. Create a new database:

```sql
CREATE DATABASE central_bank_db;
```

### 3. Configure Environment Variables

Create a `.env` file in the server directory (copy from `.env.example`):

```env
DB_USER=postgres
DB_HOST=localhost
DB_NAME=central_bank_db
DB_PASSWORD=your_postgres_password
DB_PORT=5432

JWT_SECRET=your-secret-key-change-in-production
PORT=5000
```

### 4. Run the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:5000` by default.

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/signup` - User signup
- `POST /api/auth/admin/login` - Admin login
- `POST /api/auth/admin/signup` - Admin signup
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Account
- `GET /api/account` - Get user account details (requires auth)
- `PUT /api/account` - Update account details (requires auth)

### Transactions
- `GET /api/transactions` - Get transactions (requires auth)
- `POST /api/transactions` - Create new transaction (requires auth)
- `GET /api/transactions/beneficiaries` - Get beneficiaries (requires auth)
- `POST /api/transactions/beneficiaries` - Add beneficiary (requires auth)

### Banks
- `GET /api/banks` - Get all banks (requires auth)
- `POST /api/banks` - Add new bank (requires auth)

### Profile
- `GET /api/profile` - Get user profile (requires auth)
- `PUT /api/profile` - Update profile (requires auth)
- `PUT /api/profile/password` - Change password (requires auth)

## Authentication

Most endpoints require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <your-token>
```

## Database Schema

The database will be automatically initialized when the server starts. It includes:

- `users` - User accounts
- `admins` - Admin accounts
- `banks` - Registered banks
- `transactions` - Transaction history
- `beneficiaries` - Saved beneficiary accounts

## Notes

- The database schema is automatically created on first run
- Default banks and transactions are seeded automatically
- Password hashing uses bcrypt
- JWT tokens expire after 7 days

