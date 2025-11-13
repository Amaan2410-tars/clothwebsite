import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { validationResult } from 'express-validator';
import { db } from '../db';
import { createLogger } from '../utils/logger';
import { sendOTP, verifyOTP as verifyOTPService } from '../services/sms';
import { generateOTP } from '../utils/otp';

const logger = createLogger();

// Store OTPs temporarily (in production, use Redis)
const otpStore = new Map<string, { otp: string; expiresAt: number }>();

export const requestOTP = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { phone } = req.body;
    const otp = generateOTP();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

    // Store OTP
    otpStore.set(phone, { otp, expiresAt });

    // Send OTP via SMS (in production)
    try {
      await sendOTP(phone, otp);
    } catch (smsError) {
      logger.warn('SMS sending failed, using mock OTP in development', { phone });
      // In development, log the OTP
      if (process.env.NODE_ENV === 'development') {
        logger.info(`OTP for ${phone}: ${otp}`);
      }
    }

    res.json({
      message: 'OTP sent successfully',
      // In development, return OTP for testing
      ...(process.env.NODE_ENV === 'development' && { otp }),
    });
  } catch (error) {
    logger.error('Request OTP error:', error);
    res.status(500).json({ error: 'Failed to send OTP' });
  }
};

export const verifyOTP = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { phone, otp } = req.body;

    // Verify OTP
    const stored = otpStore.get(phone);
    if (!stored || stored.expiresAt < Date.now()) {
      return res.status(400).json({ error: 'OTP expired or invalid' });
    }

    if (stored.otp !== otp) {
      return res.status(400).json({ error: 'Invalid OTP' });
    }

    // Clear OTP
    otpStore.delete(phone);

    // Find or create user
    let user = await db('users').where({ phone }).first();

    if (!user) {
      // Create new user
      const [newUser] = await db('users')
        .insert({
          phone,
          last_login: new Date(),
        })
        .returning('*');
      user = newUser;
    } else {
      // Update last login
      await db('users').where({ id: user.id }).update({
        last_login: new Date(),
      });
    }

    // Generate JWT
    const token = jwt.sign(
      {
        id: user.id,
        phone: user.phone,
        isAdmin: user.is_admin,
      },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
      },
    });
  } catch (error) {
    logger.error('Verify OTP error:', error);
    res.status(500).json({ error: 'Failed to verify OTP' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, phone, password } = req.body;

    const user = await db('users')
      .where({ email: email || null, phone: phone || null })
      .first();

    if (!user || !user.hashed_password) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValid = await bcrypt.compare(password, user.hashed_password);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Update last login
    await db('users').where({ id: user.id }).update({
      last_login: new Date(),
    });

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        phone: user.phone,
        isAdmin: user.is_admin,
      },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

export const register = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password } = req.body;

    // Check if user exists
    const existing = await db('users').where({ email }).first();
    if (existing) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const [user] = await db('users')
      .insert({
        name,
        email,
        hashed_password: hashedPassword,
        last_login: new Date(),
      })
      .returning('*');

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        isAdmin: user.is_admin,
      },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    logger.error('Register error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
};

