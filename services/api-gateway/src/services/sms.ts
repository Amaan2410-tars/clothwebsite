import twilio from 'twilio';
import { createLogger } from '../utils/logger';

const logger = createLogger();

const twilioClient = process.env.TWILIO_ACCOUNT_SID
  ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  : null;

export const sendOTP = async (phone: string, otp: string): Promise<void> => {
  if (!twilioClient || !process.env.TWILIO_PHONE_NUMBER) {
    // In development, just log
    logger.info(`[MOCK SMS] OTP for ${phone}: ${otp}`);
    return;
  }

  try {
    await twilioClient.messages.create({
      body: `Your LittleBigStore OTP is ${otp}. Valid for 10 minutes.`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phone,
    });
    logger.info(`OTP sent to ${phone}`);
  } catch (error) {
    logger.error('Failed to send SMS:', error);
    throw error;
  }
};

export const verifyOTP = async (phone: string, otp: string): Promise<boolean> => {
  // OTP verification is handled in the controller using the in-memory store
  // In production, you might use a service like Twilio Verify
  return true;
};

