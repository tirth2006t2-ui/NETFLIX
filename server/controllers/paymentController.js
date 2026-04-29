const Razorpay = require('razorpay');

// Create Razorpay instance
// In a real app, these keys should be in .env. We use test keys or mock them if not present.
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_mock_key_id',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'rzp_test_mock_secret',
});

exports.createOrder = async (req, res) => {
  try {
    const { amount } = req.body;
    
    if (!amount) {
      return res.status(400).json({ message: 'Amount is required' });
    }

    const options = {
      amount: amount * 100, // Razorpay expects amount in paise (1 INR = 100 paise)
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
    };

    let order_id;
    const isMock = !process.env.RAZORPAY_KEY_ID;

    if (isMock) {
      order_id = `order_mock_${Date.now()}`;
    } else {
      const order = await razorpay.orders.create(options);
      order_id = order.id;
    }
    
    res.json({
      success: true,
      order_id: order_id,
      amount: options.amount,
      currency: options.currency,
      key_id: razorpay.key_id
    });
  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    res.status(500).json({ message: 'Could not create order', error });
  }
};
