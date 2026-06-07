import express from 'express';
import UserController from '../controllers/user.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';

const router = express.Router();

// Register
router.post('/register', UserController.register);

// Verify email code
router.post('/verify-email', UserController.verifyEmailCode);

// Login
router.post('/login', UserController.login);

// Refresh access token
router.post('/refresh', UserController.refreshToken);

// Logout
router.post('/logout', UserController.logout);

// Get user profile (protected)
router.get('/profile', authMiddleware, UserController.getProfile);

export default router;