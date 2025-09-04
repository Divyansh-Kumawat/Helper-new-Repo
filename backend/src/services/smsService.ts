import twilio from 'twilio';
import { logger } from '../utils/logger';

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

interface SMSOptions {
  to: string;
  message: string;
}

export const sendSMS = async (options: SMSOptions): Promise<boolean> => {
  try {
    if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
      logger.warn('Twilio credentials not configured');
      return false;
    }

    const message = await client.messages.create({
      body: options.message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: options.to
    });

    logger.info(`SMS sent to ${options.to}: ${message.sid}`);
    return true;
  } catch (error) {
    logger.error('SMS sending error:', error);
    return false;
  }
};

// Send OTP
export const sendOTP = async (phone: string, otp: string): Promise<boolean> => {
  const message = `Your Helper verification code is: ${otp}. Valid for 10 minutes. Do not share this code with anyone.`;
  return await sendSMS({ to: phone, message });
};

// Send booking notification
export const sendBookingNotification = async (phone: string, serviceName: string, helperName: string): Promise<boolean> => {
  const message = `Helper Update: ${helperName} has accepted your ${serviceName} request. You can now chat with them through the Helper app.`;
  return await sendSMS({ to: phone, message });
};

// Send service reminder
export const sendServiceReminder = async (phone: string, serviceName: string, time: string): Promise<boolean> => {
  const message = `Helper Reminder: Your ${serviceName} is scheduled for ${time}. The helper will arrive shortly.`;
  return await sendSMS({ to: phone, message });
};