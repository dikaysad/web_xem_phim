# Email Verification System - API Documentation

## Overview
This system implements a complete email verification workflow for user registration with automatic cleanup of unverified accounts.

## Features
- ✅ 6-digit random verification code generation (non-repeating digits)
- ✅ Email verification with 10-minute expiration
- ✅ Account status tracking (verified/unverified)
- ✅ Automatic deletion of unverified accounts after 10 minutes
- ✅ Protected login for verified accounts only
- ✅ Clear error messages for unverified account attempts

## Setup

### 1. Install Dependencies
```bash
npm install
```

Required packages will be installed:
- `nodemailer`: For sending verification emails
- `node-schedule`: For running scheduled cleanup tasks

### 2. Configure Environment Variables
Create a `.env` file based on `.env.example`:

```env
# Email Configuration (Gmail example)
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password  # Generate at https://myaccount.google.com/apppasswords

# MongoDB
MONGODB_URI=mongodb://localhost:27017/cinestream

# JWT Secrets
JWT_SECRET=your-secret-key
JWT_ACCESS_SECRET=your-access-secret
JWT_REFRESH_SECRET=your-refresh-secret

# Server
PORT=5000
```

**Note for Gmail Users:**
1. Enable 2-Step Verification in your Google Account
2. Generate an App Password at: https://myaccount.google.com/apppasswords
3. Use the 16-character password in `EMAIL_PASSWORD`

## API Endpoints

### 1. Register User
**POST** `/api/users/register`

Request:
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

Response (201):
```json
{
  "message": "Registration successful! Please check your email for verification code.",
  "user": {
    "id": "user_id_here",
    "username": "john_doe",
    "email": "john@example.com",
    "isVerified": false
  }
}
```

**What happens:**
- Account is created with `isVerified: false`
- 6-digit verification code is generated
- Verification code is sent to user's email
- Verification code expires in 10 minutes

---

### 2. Verify Email Code
**POST** `/api/users/verify-email`

Request:
```json
{
  "email": "john@example.com",
  "code": "123456"
}
```

Response (200):
```json
{
  "message": "Email verified successfully! You can now login.",
  "user": {
    "id": "user_id_here",
    "username": "john_doe",
    "email": "john@example.com",
    "isVerified": true
  }
}
```

Error Response (400):
```json
{
  "message": "Invalid verification code"
}
```

```json
{
  "message": "Verification code has expired"
}
```

**What happens:**
- Checks if email exists
- Validates the 6-digit code
- Checks if code has not expired (10 minutes)
- If valid: marks account as verified, clears the verification code
- Account is now eligible for login

---

### 3. Login
**POST** `/api/users/login`

Request:
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**If Account is Verified:**

Response (200):
```json
{
  "user": {
    "id": "user_id_here",
    "username": "john_doe",
    "email": "john@example.com"
  },
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc..."
}
```

**If Account is NOT Verified:**

Response (403):
```json
{
  "message": "Account not verified. Please check your email for verification code.",
  "error": "ACCOUNT_NOT_VERIFIED",
  "user": {
    "id": "user_id_here",
    "username": "john_doe",
    "email": "john@example.com",
    "isVerified": false
  }
}
```

---

## User Flow Diagram

```
1. User Registers
   ↓
2. System generates 6-digit code & sends email
   Account status: isVerified = false
   ↓
3. User checks email & receives code
   ↓
4a. User submits code within 10 minutes
    System verifies code
    Account status: isVerified = true
    ✅ User can now login
    ↓
4b. User does NOT submit code within 10 minutes
    Scheduled job runs every minute
    Account is automatically DELETED
    ❌ User must register again
```

## Database Changes

### User Model Updates
New fields added:
```javascript
{
  isVerified: Boolean,              // Account verification status
  verificationCode: String,         // 6-digit code (null after verified)
  verificationCodeExpires: Date,    // Expiration timestamp (10 minutes)
  createdAt: Date                   // Account creation time
}
```

## Background Cleanup Job

The cleanup service runs every minute:
- Scans for unverified accounts where `verificationCodeExpires` is in the past
- Automatically deletes expired accounts
- Logs deleted accounts count

Console Output Example:
```
[2026-05-15T10:30:00.000Z] Cleanup job: Deleted 3 unverified account(s)
```

## Error Handling

### During Registration
- Email already exists → 400: "User already exists"
- Email sending fails → 400: "Failed to send verification email"

### During Verification
- Email not found → 400: "User not found"
- Code is incorrect → 400: "Invalid verification code"
- Code expired → 400: "Verification code has expired"
- Account already verified → 400: "Account is already verified"

### During Login
- Account not verified → 403: Returns verification pending message
- Invalid credentials → 401: "Invalid credentials"

## Testing Guide

### Using cURL

1. **Register:**
```bash
curl -X POST http://localhost:5000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123"
  }'
```

2. **Verify Code:** (Check email for code)
```bash
curl -X POST http://localhost:5000/api/users/verify-email \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "code": "123456"
  }'
```

3. **Login:**
```bash
curl -X POST http://localhost:5000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Using Postman

Import these endpoints:
- `POST {{baseUrl}}/api/users/register`
- `POST {{baseUrl}}/api/users/verify-email`
- `POST {{baseUrl}}/api/users/login`

Set `baseUrl` to `http://localhost:5000`

## Files Modified/Created

### Created:
- `services/email.service.js` - Email and verification code handling
- `services/cleanup.service.js` - Scheduled cleanup job
- `.env.example` - Environment configuration template
- `VERIFICATION_API.md` - This documentation

### Modified:
- `models/user.model.js` - Added verification fields
- `services/user.service.js` - Updated register and login logic
- `controllers/user.controller.js` - Added verifyEmailCode endpoint
- `routes/user.route.js` - Added verify-email route
- `server.js` - Start cleanup job on server start
- `package.json` - Added nodemailer and node-schedule

## Troubleshooting

### Email not sending
1. Check `.env` configuration
2. For Gmail: Verify App Password is correct
3. Check server console for error messages
4. Ensure 2-Step Verification is enabled on Gmail

### Accounts not auto-deleting
1. Ensure MongoDB is connected
2. Check server console for cleanup job logs
3. Verify system clock is synchronized

### Cannot login after verification
1. Check `isVerified` field is true in database
2. Verify correct password is being used
3. Check MongoDB connection

## Security Notes
- Verification codes are random and non-repeating
- Codes expire after 10 minutes
- Verification codes are cleared from database after use
- Expired accounts are automatically removed
- Passwords are hashed using bcryptjs
- JWT tokens for authenticated sessions

## Future Enhancements
- Resend verification code endpoint
- Custom verification code length
- Configurable expiration time
- Email templates customization
- SMS verification option
- Two-factor authentication (2FA)
