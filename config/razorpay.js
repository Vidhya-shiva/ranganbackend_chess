import pkg from 'razorpay';
const Razorpay = pkg.default || pkg;
import crypto from 'crypto';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// ✅ Validate Razorpay credentials
if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
  console.error('❌ CRITICAL: Razorpay credentials missing in .env file!');
  console.error('Required: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET');
  throw new Error('Razorpay configuration incomplete');
}

console.log('✅ Razorpay Key ID loaded:', process.env.RAZORPAY_KEY_ID?.substring(0, 10) + '...');

// ✅ Create Razorpay instance
export const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

console.log('✅ Razorpay instance created successfully');

// Validate webhook signature
export const validateWebhookSignature = (webhookBody, webhookSignature) => {
  if (!process.env.RAZORPAY_WEBHOOK_SECRET) {
    console.warn('⚠️ Razorpay webhook secret not configured');
    return false;
  }
  
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
    .update(JSON.stringify(webhookBody))
    .digest('hex');
  
  return expectedSignature === webhookSignature;
};

// ✅ Helper to validate payment signature
export const validatePaymentSignature = (orderId, paymentId, signature) => {
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  
  return expectedSignature === signature;
};