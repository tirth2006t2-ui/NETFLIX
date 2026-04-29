import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from '../api/axios'; // assuming axios is configured here

const Payment = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const { email, plan } = location.state || {};

  useEffect(() => {
    if (!email || !plan) {
      navigate('/');
    }
  }, [email, plan, navigate]);

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    setLoading(true);
    setError('');

    const res = await loadRazorpayScript();

    if (!res) {
      setError('Razorpay SDK failed to load. Are you online?');
      setLoading(false);
      return;
    }

    try {
      // Create order
      const result = await axios.post('/payment/create-order', {
        amount: plan.price
      });

      if (!result.data.success) {
        setError('Server error. Please try again.');
        setLoading(false);
        return;
      }

      const { amount, order_id, currency, key_id } = result.data;

      // Mock Bypass for local testing without real keys
      if (key_id === 'rzp_test_mock_key_id') {
        alert('Mock Payment Successful! (No real Razorpay keys provided)');
        navigate('/signup', { state: { email, paymentSuccess: true, paymentId: 'pay_mock_' + Date.now() } });
        return;
      }

      const options = {
        key: key_id,
        amount: amount.toString(),
        currency: currency,
        name: 'Netflix Clone',
        description: `${plan.id} Plan Subscription`,
        image: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg',
        order_id: order_id,
        handler: function (response) {
          // On payment success, go to signup and pass email
          navigate('/signup', { state: { email, paymentSuccess: true, paymentId: response.razorpay_payment_id } });
        },
        prefill: {
          email: email,
        },
        theme: {
          color: '#e50914',
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', function (response) {
        setError(response.error.description || 'Payment failed.');
      });
      paymentObject.open();

    } catch (err) {
      console.error(err);
      setError('Could not initiate payment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!plan) return null;

  return (
    <div className="min-h-screen bg-white text-[#333] pt-24 pb-12 px-4 md:px-12 font-sans flex justify-center">
      <div className="max-w-[500px] w-full text-center">
        <div className="mb-8">
          <p className="text-sm font-medium mb-1">STEP 2 OF 3</p>
          <h1 className="text-3xl font-bold text-black mb-4">Set up your payment</h1>
          <p className="text-lg">Your membership starts as soon as you set up payment.</p>
          <p className="font-bold text-lg mt-2">No commitments.<br/>Cancel online anytime.</p>
        </div>

        <div className="bg-gray-100 border border-gray-300 rounded-md p-4 flex justify-between items-center mb-6 text-left">
          <div>
            <p className="font-bold text-gray-800">₹{plan.price}/month</p>
            <p className="text-sm text-gray-600">{plan.id} Plan</p>
          </div>
          <button 
            onClick={() => navigate('/plan-selection', { state: { email } })}
            className="text-blue-600 font-bold hover:underline"
          >
            Change
          </button>
        </div>

        {error && (
          <div className="bg-red-100 text-red-600 p-3 rounded mb-6 text-sm">
            {error}
          </div>
        )}

        <button 
          onClick={handlePayment}
          disabled={loading}
          className="w-full bg-[#e50914] text-white font-medium text-xl py-4 rounded hover:bg-red-700 transition duration-200 shadow-md disabled:opacity-50"
        >
          {loading ? 'Processing...' : 'Pay Now'}
        </button>
        
        <p className="text-xs text-gray-500 mt-6 text-left">
          By clicking the "Pay Now" button, you agree to our Terms of Use and Privacy Statement. This is a secure 256-bit SSL encrypted payment.
        </p>
      </div>
    </div>
  );
};

export default Payment;
