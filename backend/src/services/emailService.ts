import nodemailer from 'nodemailer';
import { logger } from '../utils/logger';

interface EmailOptions {
  to: string;
  subject: string;
  template: string;
  data: any;
}

// Create transporter
const transporter = nodemailer.createTransporter({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Email templates
const templates = {
  welcome: (data: any) => ({
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #00B9F7;">Welcome to Helper!</h2>
        <p>Hi ${data.name},</p>
        <p>Thank you for joining Helper - your trusted service provider platform.</p>
        <p>You can now book services at your doorstep with just a few clicks.</p>
        <p>Best regards,<br>The Helper Team</p>
      </div>
    `,
    text: `Welcome to Helper! Hi ${data.name}, Thank you for joining Helper - your trusted service provider platform.`
  }),
  
  booking_confirmation: (data: any) => ({
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #00B9F7;">Booking Confirmation</h2>
        <p>Hi ${data.name},</p>
        <p>Your booking for <strong>${data.service}</strong> has been confirmed.</p>
        <p><strong>Booking ID:</strong> ${data.bookingId}</p>
        <p><strong>Service:</strong> ${data.service}</p>
        <p><strong>Location:</strong> ${data.location}</p>
        <p>We will connect you with a suitable helper soon.</p>
        <p>Best regards,<br>The Helper Team</p>
      </div>
    `,
    text: `Booking Confirmation: Your booking for ${data.service} has been confirmed. Booking ID: ${data.bookingId}`
  }),

  helper_assigned: (data: any) => ({
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #00B9F7;">Helper Assigned!</h2>
        <p>Hi ${data.userName},</p>
        <p>Great news! A helper has been assigned to your booking.</p>
        <p><strong>Helper:</strong> ${data.helperName}</p>
        <p><strong>Service:</strong> ${data.service}</p>
        <p><strong>Contact:</strong> ${data.helperPhone}</p>
        <p>You can now chat with your helper through the Helper app.</p>
        <p>Best regards,<br>The Helper Team</p>
      </div>
    `,
    text: `Helper Assigned! ${data.helperName} has been assigned to your ${data.service} booking.`
  })
};

export const sendEmail = async (options: EmailOptions): Promise<void> => {
  try {
    const template = templates[options.template as keyof typeof templates];
    if (!template) {
      throw new Error(`Template ${options.template} not found`);
    }

    const { html, text } = template(options.data);

    const mailOptions = {
      from: `Helper <${process.env.SMTP_USER}>`,
      to: options.to,
      subject: options.subject,
      html,
      text
    };

    await transporter.sendMail(mailOptions);
    logger.info(`Email sent to ${options.to}: ${options.subject}`);
  } catch (error) {
    logger.error('Email sending error:', error);
    throw error;
  }
};