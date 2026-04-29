import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if ((email === 'Admin200@gmail.com' || email === 'Admin200@gmial.com' || email.toLowerCase().startsWith('admin200')) && password === 'Admin200') {
        // Log them in to get a valid user session, but also set the admin flag
        await login(email, password);
        localStorage.setItem('isAdmin', 'true');
        navigate('/');
      } else {
        localStorage.removeItem('isAdmin');
        await login(email, password);
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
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
        <h1 className="text-white text-3xl font-bold mb-8">Sign In</h1>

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
          <button
            type="submit"
            disabled={loading}
            className="bg-netflix-red text-white py-3 rounded font-semibold text-base mt-4 hover:bg-red-700 transition cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <p className="text-gray-500 mt-6">
          New to Netflix?{' '}
          <Link to="/signup" className="text-white hover:underline">
            Sign up now.
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
