import { useState, useContext, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const Signup = () => {
  const location = useLocation();
  const { email: initialEmail, paymentSuccess } = location.state || {};

  const [email, setEmail] = useState(initialEmail || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  // Prevent direct access to signup if not paid in this flow
  // (In a real app, you might have a generic signup too, but per requirements we restrict it here)
  useEffect(() => {
    if (!paymentSuccess && location.pathname === '/signup') {
      navigate('/');
    }
  }, [paymentSuccess, navigate, location.pathname]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      await register(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{
        backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.7)), url('https://assets.nflxext.com/ffe/siteui/vlv3/ab4b0b22-2ddf-4d48-ae88-c201ae0267e2/0efe6360-4f6d-4b10-bda2-c1571c1246d6/IN-en-20231016-popsignuptwoithweeks-perspective_alpha_website_large.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      <div className="bg-black/75 p-16 rounded-md w-full max-w-md">
        <p className="text-sm font-medium mb-1 text-gray-400">STEP 3 OF 3</p>
        <h1 className="text-white text-3xl font-bold mb-8">Create Password</h1>
        <p className="text-gray-300 mb-6">Just a few more steps and you're done! We hate paperwork, too.</p>

        {error && (
          <div className="bg-orange-500/90 text-white p-3 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="bg-[#333] text-white rounded px-5 py-4 text-base outline-none focus:bg-[#454545] transition"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="bg-[#333] text-white rounded px-5 py-4 text-base outline-none focus:bg-[#454545] transition"
          />
          <input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className="bg-[#333] text-white rounded px-5 py-4 text-base outline-none focus:bg-[#454545] transition"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-netflix-red text-white py-3 rounded font-semibold text-base mt-4 hover:bg-red-700 transition cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <p className="text-gray-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-white hover:underline">
            Sign in.
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
