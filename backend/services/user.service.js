import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import EmailService from './email.service.js';

const ACCESS_TOKEN_EXPIRES_IN = '15m';
const REFRESH_TOKEN_EXPIRES_IN = '7d';
const VERIFICATION_CODE_EXPIRES_IN = 2 * 60 * 1000; // 2 minutes

class UserService {
  async register(userData) {
    const { username, email, password } = userData;

    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      throw new Error('User already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const verificationCode = EmailService.generateVerificationCode();

    const user = new User({
      username,
      email,
      password: hashedPassword,
      isVerified: false,
      verificationCode,
      verificationCodeExpires: new Date(Date.now() + VERIFICATION_CODE_EXPIRES_IN)
    });

    await user.save();

    // Send verification email
    await EmailService.sendVerificationEmail(email, verificationCode);

    const isPlaceholder = !process.env.EMAIL_USER || 
                          process.env.EMAIL_USER.includes('your_email') || 
                          !process.env.EMAIL_PASSWORD || 
                          process.env.EMAIL_PASSWORD.includes('your_app_password');

    return {
      message: 'Registration successful! Please check your email for verification code.',
      user: { 
        id: user._id, 
        username: user.username, 
        email: user.email,
        isVerified: user.isVerified 
      },
      ...(isPlaceholder && { devCode: verificationCode })
    };
  }

  async login(credentials) {
    const { email, password } = credentials;

    const user = await User.findOne({ email });
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Check if account is verified
    if (!user.isVerified) {
      const isPlaceholder = !process.env.EMAIL_USER || 
                            process.env.EMAIL_USER.includes('your_email') || 
                            !process.env.EMAIL_PASSWORD || 
                            process.env.EMAIL_PASSWORD.includes('your_app_password');
      return {
        message: 'Account not verified. Please check your email for verification code.',
        error: 'ACCOUNT_NOT_VERIFIED',
        user: { 
          id: user._id, 
          username: user.username, 
          email: user.email,
          isVerified: user.isVerified 
        },
        ...(isPlaceholder && { devCode: user.verificationCode })
      };
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    const accessToken = this.generateAccessToken(user._id);
    const refreshToken = this.generateRefreshToken(user._id);
    user.refreshTokens.push(refreshToken);
    await user.save();

    return {
      user: { id: user._id, username: user.username, email: user.email },
      accessToken,
      refreshToken
    };
  }

  async refreshToken(token) {
    if (!token) {
      throw new Error('Refresh token is required');
    }

    const decoded = this.verifyRefreshToken(token);
    const user = await User.findById(decoded.userId);
    if (!user || !user.refreshTokens.includes(token)) {
      throw new Error('Invalid refresh token');
    }

    const accessToken = this.generateAccessToken(user._id);
    return { accessToken };
  }

  async logout(token) {
    if (!token) {
      throw new Error('Refresh token is required');
    }

    const decoded = this.verifyRefreshToken(token);
    const user = await User.findById(decoded.userId);
    if (!user) {
      throw new Error('Invalid refresh token');
    }

    user.refreshTokens = user.refreshTokens.filter((refreshToken) => refreshToken !== token);
    await user.save();

    return { message: 'Logged out successfully' };
  }

  async verifyEmailCode(email, code) {
    const user = await User.findOne({ email });
    if (!user) {
      throw new Error('User not found');
    }

    if (user.isVerified) {
      throw new Error('Account is already verified');
    }

    // Check if code has expired
    if (!user.verificationCodeExpires || new Date() > user.verificationCodeExpires) {
      throw new Error('Verification code has expired');
    }

    // Check if code matches
    if (user.verificationCode !== code) {
      throw new Error('Invalid verification code');
    }

    // Mark user as verified and clear verification code
    user.isVerified = true;
    user.verificationCode = null;
    user.verificationCodeExpires = null;
    await user.save();

    return {
      message: 'Email verified successfully! You can now login.',
      user: { 
        id: user._id, 
        username: user.username, 
        email: user.email,
        isVerified: user.isVerified 
      }
    };
  }

  async getUserById(userId) {
    const user = await User.findById(userId).select('-password');
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  generateAccessToken(userId) {
    return jwt.sign({ userId }, process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || 'access-secret', {
      expiresIn: ACCESS_TOKEN_EXPIRES_IN
    });
  }

  generateRefreshToken(userId) {
    return jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || 'refresh-secret', {
      expiresIn: REFRESH_TOKEN_EXPIRES_IN
    });
  }

  verifyAccessToken(token) {
    return jwt.verify(token, process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || 'access-secret');
  }

  verifyRefreshToken(token) {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || 'refresh-secret');
  }
}

export default new UserService();