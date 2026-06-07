# CineStream Backend

Express.js backend with MongoDB and JWT authentication using access + refresh tokens.

## Features

- Register and login users
- Access token for protected API routes
- Refresh token for issuing new access tokens
- Refresh token storage and invalidation
- Protected user profile endpoint

## Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file with values:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/cinestream
   JWT_ACCESS_SECRET=your_access_secret_here
   JWT_REFRESH_SECRET=your_refresh_secret_here
   ```

3. Start MongoDB locally or use a hosted URI.

4. Run the backend:
   ```bash
   npm run dev
   ```

## API Reference

Base URL: `http://localhost:5000/api/users`

### 1) Register a new user

- Endpoint: `POST /register`
- Body (JSON):
  ```json
  {
    "username": "exampleuser",
    "email": "example@example.com",
    "password": "StrongPassword123"
  }
  ```
- Success response:
  ```json
  {
    "user": {
      "id": "<userId>",
      "username": "exampleuser",
      "email": "example@example.com"
    },
    "accessToken": "<jwt-access-token>",
    "refreshToken": "<jwt-refresh-token>"
  }
  ```

### 2) Login user

- Endpoint: `POST /login`
- Body (JSON):
  ```json
  {
    "email": "example@example.com",
    "password": "StrongPassword123"
  }
  ```
- Success response:
  ```json
  {
    "user": {
      "id": "<userId>",
      "username": "exampleuser",
      "email": "example@example.com"
    },
    "accessToken": "<jwt-access-token>",
    "refreshToken": "<jwt-refresh-token>"
  }
  ```

### 3) Refresh access token

- Endpoint: `POST /refresh`
- Body (JSON):
  ```json
  {
    "refreshToken": "<jwt-refresh-token>"
  }
  ```
- Success response:
  ```json
  {
    "accessToken": "<new-jwt-access-token>"
  }
  ```

### 4) Logout and invalidate refresh token

- Endpoint: `POST /logout`
- Body (JSON):
  ```json
  {
    "refreshToken": "<jwt-refresh-token>"
  }
  ```
- Success response:
  ```json
  {
    "message": "Logged out successfully"
  }
  ```

### 5) Get user profile (protected)

- Endpoint: `GET /profile`
- Header:
  ```http
  Authorization: Bearer <jwt-access-token>
  ```
- Success response:
  ```json
  {
    "user": {
      "_id": "<userId>",
      "username": "exampleuser",
      "email": "example@example.com",
      "createdAt": "<timestamp>",
      "__v": 0
    }
  }
  ```

## Notes

- `accessToken` expires in 15 minutes.
- `refreshToken` expires in 7 days.
- Protected routes require the access token in the `Authorization` header.
- Use `POST /refresh` to request a new access token when the current one expires.
