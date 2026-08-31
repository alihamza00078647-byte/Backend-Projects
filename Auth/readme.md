# MERN-AUTH 🔐

A production-grade authentication system built with **Node.js, Express, and MongoDB**, implementing industry-standard security patterns including JWT-based authorization, refresh token rotation, session management, and OTP-based email verification.

---

## ✨ Features

- 🔑 **JWT Authorization** — stateless authentication using signed tokens
- 🔄 **Access & Refresh Tokens** — short-lived access tokens (15 min) paired with long-lived refresh tokens (7 days)
- 🗄️ **Session Management** — refresh tokens tracked in the database via sessions, enabling revocation (something plain JWTs can't do on their own)
- 🚫 **Token Blacklisting** — sessions can be marked as revoked, instantly invalidating a refresh token even before it expires
- 🔁 **Refresh Token Rotation** — a new refresh token is issued on every refresh, and the old one is invalidated, reducing the impact of a leaked token
- 🚪 **Logout** — revokes the current session only
- 🌐 **Logout All Devices** — revokes every active session for a user in one call
- 📧 **OTP-Based Email Verification** — new accounts must verify their email via a one-time password before logging in
- 🔒 **Password Hashing** — all passwords and refresh tokens are hashed with bcrypt before being stored
- 🍪 **httpOnly Cookies** — refresh tokens are stored in `httpOnly`, `secure`, `sameSite=strict` cookies, never exposed to client-side JavaScript

---

## 🛠️ Tech Stack

| Layer               | Technology            |
|----------------------|------------------------|
| Runtime               | Node.js                |
| Framework               | Express.js            |
| Database                 | MongoDB + Mongoose     |
| Authentication             | JWT (jsonwebtoken)   |
| Password / Token Hashing     | bcrypt              |
| Email Delivery                | Nodemailer         |
| Module System                   | ES Modules (ESM)  |

---

## 📂 Project Structure

```
Auth/
├── src/
│   ├── config/
│   │   ├── config.js          # centralized env variable access
│   │   └── database.js        # MongoDB connection logic
│   │
│   ├── controllers/
│   │   └── userController.js  # auth route handlers
│   │
│   ├── models/
│   │   ├── userModel.js
│   │   ├── sessionModel.js
│   │   └── otpModel.js
│   │
│   ├── routes/
│   │   └── userRoutes.js
│   │
│   ├── middlewares/
│   │   └── authMiddleware.js
│   │
│   ├── services/
│   │   └── email.service.js   # nodemailer integration
│   │
│   ├── utils/
│   │   └── utils.js           # OTP generation, HTML templates
│   │
│   ├── app.js
│   └── server.js
│
├── .env
├── .env.example
├── .gitignore
└── package.json
```

---

## 🔐 Authentication Flow

### Authorization
Every protected route checks for a valid **access token** sent in the `Authorization` header (`Bearer <token>`). If the token is missing, invalid, or expired, the request is rejected with a `401 Unauthorized`.

### JWT (Access & Refresh Tokens)
Two tokens are issued on successful login:
- **Access Token** — short-lived (15 minutes), sent with every API request to prove identity
- **Refresh Token** — long-lived (7 days), stored in an `httpOnly` cookie, used only to obtain a new access token once the old one expires

Keeping the access token short-lived limits the damage if it's ever intercepted, while the refresh token allows the user to stay logged in without re-entering credentials.

### OTP-Based Auth
On registration, a 6-digit OTP is generated, hashed with bcrypt, and stored in the database alongside a reference to the user. The plain OTP is emailed to the user via Nodemailer. The account remains unverified — and login is blocked — until the correct OTP is submitted and verified against the stored hash.

### Sessions
Rather than trusting refresh tokens purely at face value, each refresh token is tied to a **session document** in MongoDB (containing the hashed token, user ID, IP address, and user agent). This makes it possible to see, and individually revoke, every device a user is logged in from.

### Token Blacklisting
Since JWTs can't be "deleted" once issued, revocation is handled at the session level: each session has a `revoke` boolean. Logging out — or an admin/security action — sets this flag to `true`, and any refresh attempt using that session's token is rejected, even if the token itself hasn't expired yet.

### Logout
Revokes only the **current session** (the device/browser the request came from), clears the refresh token cookie, and leaves all other active sessions untouched.

### Logout All
Finds every non-revoked session belonging to the user and marks them all as revoked in a single operation — effectively signing the user out of every device at once (useful after a suspected compromise or password change).

### Rotate Tokens
On every successful `/refresh` call, a **new** refresh token is generated and its hash replaces the old one on the session document — the previous refresh token becomes unusable immediately. This limits how long a stolen refresh token remains valid, since using it also naturally rotates it out from under an attacker on the legitimate user's next request.

---

## ⚙️ Getting Started

```bash
git clone https://github.com/your-username/MERN-AUTH.git
cd MERN-AUTH/Auth
npm install
npm run dev
```

---

## 🔑 Environment Variables

Create a `.env` file in the root with the following:

```
PORT=5000
MONGODB_URI=
JWT_SECRET=
GOOGLE_USER=
GOOGLE_APP_PASSWORD=
```

---

## 📡 API Endpoints

| Method | Endpoint              | Description                          | Auth Required |
|--------|-------------------------|---------------------------------------|----------------|
| POST   | `/api/auth/register`     | Register a new user, sends OTP email | No             |
| POST   | `/api/auth/verify-email`  | Verify account using OTP            | No             |
| POST   | `/api/auth/login`          | Login and receive tokens           | No             |
| GET    | `/api/auth/me`               | Get current authenticated user   | Yes (Access Token) |
| POST   | `/api/auth/refresh`           | Rotate refresh token, get new access token | Yes (Refresh Cookie) |
| POST   | `/api/auth/logout`             | Revoke current session         | Yes (Refresh Cookie) |
| POST   | `/api/auth/logout-all`          | Revoke all sessions           | Yes (Refresh Cookie) |

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).