# Personal Expense Tracker API

A REST API built with Node.js, Express, MongoDB, and Mongoose. Each authenticated user can manage only their own expenses.

## Requirements

- Node.js and npm
- MongoDB Community Server running locally (MongoDB Compass can connect to the same server)

## Start

1. Open this project folder in Terminal.
2. Install packages: `npm install`
3. Start MongoDB locally. In Compass, connect to `mongodb://127.0.0.1:27017`.
4. Start the API: `npm run dev` (or `npm start`).
5. The API runs at `http://localhost:3000`.

The default database is `expense-tracker`. It appears in Compass after the first document is created. The default MongoDB URL is `mongodb://127.0.0.1:27017/expense-tracker`. To use different settings, set `MONGODB_URL`, `JWT_SECRET`, or `PORT` in your terminal before starting the server. The built-in JWT secret is for local coursework only.

## Postman setup

Use `http://localhost:3000` as the base URL. For private routes, set **Authorization → Bearer Token** to the token returned by sign-up or login. Send JSON bodies with `Content-Type: application/json`.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/users` | No | Create account and return `{ user, token }` |
| POST | `/login` | No | Log in and return `{ user, token }` |
| GET | `/profile` | Yes | Get the signed-in user's profile |
| PATCH | `/profile` | Yes | Update `username`, `age`, `monthlyBudget`, or `password` |
| DELETE | `/profile` | Yes | Delete account and its expenses |
| DELETE | `/logout` | Yes | Revoke the current token |
| DELETE | `/logoutAll` | Yes | Revoke all tokens |
| POST | `/expenses` | Yes | Create an expense |
| GET | `/expenses` | Yes | List only the signed-in user's expenses |
| GET | `/expenses/:id` | Yes | Get one owned expense |
| PATCH | `/expenses/:id` | Yes | Update one owned expense |
| DELETE | `/expenses/:id` | Yes | Delete one owned expense |

### Example sign-up JSON

```json
{
  "username": "Sayed",
  "email": "sayed@example.com",
  "password": "StrongPass1!",
  "age": 42,
  "monthlyBudget": 1500
}
```

### Example expense JSON

```json
{
  "title": "Grocery shopping",
  "amount": 72.5,
  "category": "food",
  "notes": "Weekly groceries",
  "isPaid": true
}
```

The server sets `owner` from the authenticated user; do not send it from Postman. Expense update fields are `title`, `amount`, `category`, `notes`, and `isPaid` only.

## Required checks

1. Sign up User A and User B, keeping their tokens separately.
2. Confirm neither user response nor `/profile` contains `password` or `tokens`.
3. Use User A's token to create two expenses.
4. Try to read, patch, and delete User A's expense with User B's token. Each request should return 404.
5. Patch User A's password, then log in with the new password.
6. Test `/logout`: only the token used for that request should stop working. Test `/logoutAll`: every token for that account should stop working.

## Validation and protection

User passwords are hashed before saving. JWTs are stored per user and checked against the active token list. Every expense lookup, update, and deletion uses both the expense ID and the authenticated user's ID. Invalid or absent authentication returns 401; inaccessible or missing expenses return 404.
