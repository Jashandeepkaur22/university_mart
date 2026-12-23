# University Mart

A MERN application for managing universities, their departments and products.

**Stack:** MongoDB, Express.js, React.js, Node.js, JWT, bcrypt, Multer

## Run it

**Backend** (needs MongoDB running locally)

```bash
cd backend
npm install
cp .env.example .env          # then set JWT_SECRET
npm run create-admin -- admin@example.com yourPassword
npm start                     # http://localhost:8081
```

**Frontend**

```bash
cd frontend
npm install
npm start                     # http://localhost:3000
```

**Tests:** `cd backend && npm test` (no database needed)

## How login works

1. **Register:** the password is hashed with bcrypt before it is saved. Everyone registers as `user`; the role is never read from the request.
2. **Login:** bcrypt compares the password with the hash. If it matches, the server signs a JWT holding the user's `id` and `role`. It expires after 1 day.
3. **Requests:** the frontend stores the token and `axiosInstance` sends it as `Authorization: Bearer <token>`.
4. **`verifyToken`** checks the signature and expiry. A bad or missing token gets **401**.
5. **`allowRoles("admin")`** checks the role. A logged-in user without the right role gets **403**.

`ProtectedRoute` in React only hides admin pages. The real protection is in the backend.

## API

| Route | GET | POST, PUT, DELETE |
| --- | --- | --- |
| `/university`, `/department`, `/product` | Public | Admin only |
| `/productDetails` | Public | - |
| `/register`, `/login` | - | Public (POST) |
| `/password`, `/editprofile` | - | Logged-in user (PUT) |
