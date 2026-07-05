# ByTechX Auth Backend

A secure, modular, production-ready JWT authentication backend service built with Node.js, Express, and MongoDB Atlas. 

---

## Folder Structure

```
backend/
├── src/
│   ├── config/
│   │   └── db.js               # MongoDB connection and reconnection config
│   ├── controllers/
│   │   └── authController.js   # Logic for login & profile endpoints
│   ├── middleware/
│   │   ├── authMiddleware.js   # JWT verification middleware
│   │   ├── errorHandler.js     # Centralized error handler
│   │   └── rateLimiter.js      # Express IP rate limiting definition
│   ├── models/
│   │   └── User.js             # Mongoose User model with pre-save encryption hook
│   ├── routes/
│   │   └── authRoutes.js       # Auth routing mappings
│   ├── utils/
│   │   └── logger.js           # Logger utility
│   ├── validators/
│   │   └── authValidator.js    # Joi request validation middleware
│   ├── app.js                  # Main Express app wrapper with security configs (Helmet/CORS)
│   └── server.js               # Database connection and admin auto-seeding
├── .env.example                # Config template
└── package.json                # Project configurations & dependency versions
```

---

## Installation & Setup

### Prerequisites
- Node.js (v16.0.0 or higher)
- NPM or Yarn
- A MongoDB Atlas cluster (or local MongoDB database running on `mongodb://127.0.0.1:27017/`)

### Setup Instructions
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install the dependencies:
   ```bash
   npm install
   ```
3. Copy the environment variables template to create your `.env` file:
   ```bash
   cp .env.example .env
   ```
4. Open the newly created `.env` file and configure your variables:
   - **`MONGODB_URI`**: Paste your MongoDB Atlas cluster URI here.
   - **`JWT_SECRET`**: Set a strong random secret key.
   - **`ADMIN_EMAIL`**: Set your preferred admin email.
   - **`ADMIN_PASSWORD`**: Set a secure password for the admin account.
   - **`CORS_ORIGIN`**: Set your frontend host origin (e.g., `http://localhost:3000` or `*`).

---

## Running the Server

- **Start in development mode (with hot-reloading via nodemon):**
  ```bash
  npm run dev
  ```
- **Start in production mode:**
  ```bash
  npm start
  ```

Upon starting the server, Mongoose will establish a secure connection to MongoDB, and the database will automatically seed the default admin account with your `.env` credentials if it doesn't exist yet.

---

## API Endpoints

### 1. Authenticate / Login Admin
- **URL:** `/api/auth/login`
- **Method:** `POST`
- **Request Body:**
  ```json
  {
    "email": "admin@example.com",
    "password": "ChangeThisStrongPassword"
  }
  ```
- **Rate Limiting:** Limited to 5 requests per 15 minutes per IP.
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Login successful",
    "token": "JWT_HEADER_PAYLOAD_SIGNATURE_TOKEN",
    "user": {
      "id": "60d0fe4f5311236168a109a1",
      "email": "admin@example.com",
      "role": "admin"
    }
  }
  ```
- **Error Response (401 Unauthorized):**
  ```json
  {
    "success": false,
    "message": "Invalid email or password"
  }
  ```

### 2. Retrieve Authenticated User Profile
- **URL:** `/api/auth/profile`
- **Method:** `GET`
- **Headers Required:** `Authorization: Bearer <JWT_TOKEN>`
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "user": {
      "id": "60d0fe4f5311236168a109a1",
      "email": "admin@example.com",
      "role": "admin"
    }
  }
  ```
- **Error Response (401 Unauthorized / Expired):**
  ```json
  {
    "success": false,
    "message": "Not authorized, token invalid or expired"
  }
  ```
