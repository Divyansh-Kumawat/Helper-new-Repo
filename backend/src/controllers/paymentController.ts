import { Request, Response } from 'express';
import Stripe from 'stripe';
import Booking from '../models/Booking';
import User from '../models/User';
import Helper from '../models/Helper';
import { logger } from '../utils/logger';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16'
});

// Create payment intent
export const createPaymentIntent = async (req: Request, res: Response) => {
  try {
    const { bookingId, amount } = req.body;
    const userId = req.user?.userId;

    // Verify booking exists and belongs to user
    const booking = await Booking.findOne({ _id: bookingId, userId });
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount * 100, // Convert to cents
      currency: 'inr',
      metadata: {
        bookingId: bookingId,
        userId: userId!
      }
    });

    logger.info(`Payment intent created for booking ${bookingId}: ${paymentIntent.id}`);

    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    });
  } catch (error) {
    logger.error('Create payment intent error:', error);
    res.status(500).json({ message: 'Server error creating payment intent' });
  }
};

// Handle payment webhook
export const handlePaymentWebhook = async (req: Request, res: Response) => {
  try {
    const sig = req.headers['stripe-signature'] as string;
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

    let event;

    try {
      event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    } catch (err: any) {
      logger.error('Webhook signature verification failed:', err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
      case 'payment_intent.succeeded':
        const paymentIntent = event.data.object;
        await handleSuccessfulPayment(paymentIntent);
        break;
      
      case 'payment_intent.payment_failed':
        const failedPayment = event.data.object;
        await handleFailedPayment(failedPayment);
        break;

      default:
        logger.info(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    logger.error('Payment webhook error:', error);
    res.status(500).json({ message: 'Webhook error' });
  }
};

// Handle successful payment
const handleSuccessfulPayment = async (paymentIntent: any) => {
  try {
    const { bookingId, userId } = paymentIntent.metadata;

    // Update booking payment status
    const booking = await Booking.findById(bookingId);
    if (booking) {
      booking.pricing.paymentStatus = 'paid';
      booking.pricing.finalAmount = paymentIntent.amount / 100; // Convert from cents
      await booking.save();

      // Update helper earnings
      if (booking.helperId) {
        const helper = await Helper.findById(booking.helperId);
        if (helper) {
          const commission = 0.1; // 10% platform commission
          const helperEarning = (paymentIntent.amount / 100) * (1 - commission);
          
          helper.earnings.total += helperEarning;
          helper.earnings.monthly += helperEarning;
          await helper.save();

          // Update helper's user wallet
          const helperUser = await User.findById(helper.userId);
          if (helperUser) {
            helperUser.wallet += helperEarning;
            await helperUser.save();
          }
        }
      }

      logger.info(`Payment successful for booking ${bookingId}`);
    }
  } catch (error) {
    logger.error('Handle successful payment error:', error);
  }
};

// Handle failed payment
const handleFailedPayment = async (paymentIntent: any) => {
  try {
    const { bookingId } = paymentIntent.metadata;

    const booking = await Booking.findById(bookingId);
    if (booking) {
      booking.pricing.paymentStatus = 'pending';
      await booking.save();
    }

    logger.warn(`Payment failed for booking ${bookingId}`);
  } catch (error) {
    logger.error('Handle failed payment error:', error);
  }
};

// Process wallet payment
export const processWalletPayment = async (req: Request, res: Response) => {
  try {
    const { bookingId, amount } = req.body;
    const userId = req.user?.userId;

    // Verify booking
    const booking = await Booking.findOne({ _id: bookingId, userId });
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check user wallet balance
    const user = await User.findById(userId);
    if (!user || user.wallet < amount) {
      return res.status(400).json({ message: 'Insufficient wallet balance' });
    }

    // Deduct from user wallet
    user.wallet -= amount;
    await user.save();

    // Update booking
    booking.pricing.paymentStatus = 'paid';
    booking.pricing.finalAmount = amount;
    await booking.save();

    // Update helper earnings
    if (booking.helperId) {
      const helper = await Helper.findById(booking.helperId);
      if (helper) {
        const commission = 0.1; // 10% platform commission
        const helperEarning = amount * (1 - commission);
        
        helper.earnings.total += helperEarning;
        helper.earnings.monthly += helperEarning;
        await helper.save();

        // Update helper's user wallet
        const helperUser = await User.findById(helper.userId);
        if (helperUser) {
          helperUser.wallet += helperEarning;
          await helperUser.save();
        }
      }
    }

    logger.info(`Wallet payment processed for booking ${bookingId}`);

    res.json({
      message: 'Payment processed successfully',
      remainingBalance: user.wallet
    });
  } catch (error) {
    logger.error('Process wallet payment error:', error);
    res.status(500).json({ message: 'Server error processing payment' });
  }
};