// Create this file: backend/testRazorpay.js
import Razorpay from 'razorpay';
import dotenv from 'dotenv';

dotenv.config();

console.log('Testing Razorpay Connection...');
console.log('Key ID:', process.env.RAZORPAY_KEY_ID);
console.log('Key Secret:', process.env.RAZORPAY_KEY_SECRET ? 'EXISTS' : 'MISSING');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Test order creation
async function testOrder() {
  try {
    const order = await razorpay.orders.create({
      amount: 50000, // 500 INR in paise
      currency: 'INR',
      receipt: 'test_receipt_1',
    });
    
    console.log('✅ SUCCESS! Order created:', order.id);
    console.log('Order details:', order);
  } catch (error) {
    console.error('❌ FAILED! Error:', error.message);
    console.error('Error details:', error);
  }
}

testOrder();