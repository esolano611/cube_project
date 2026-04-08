import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const nextRoute = location.state?.from ?? '/simulator?resume=1';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      await login({ email, password });
      navigate(nextRoute, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dictator-void text-white flex items-center justify-center px-6">
      <div className="w-full max-w-md border border-dictator-chrome/20 rounded-2xl bg-[#111] p-8">
        <p className="font-mono text-[10px] uppercase tracking-widest text-dictator-chrome mb-3">Account</p>
        <h1 className="font-heading text-3xl font-bold mb-6">Sign In</h1>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="font-mono text-xs text-dictator-chrome uppercase tracking-widest">Email</label>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="mt-2 w-full rounded-lg bg-black/30 border border-dictator-chrome/20 px-3 py-2"
            />
          </div>
          <div>
            <label className="font-mono text-xs text-dictator-chrome uppercase tracking-widest">Password</label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={8}
              className="mt-2 w-full rounded-lg bg-black/30 border border-dictator-chrome/20 px-3 py-2"
            />
          </div>

          {error && <p className="text-sm text-dictator-red">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-dictator-red text-white font-mono text-xs uppercase tracking-widest disabled:opacity-60"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-sm text-dictator-chrome">
          Need an account?{' '}
          <Link to="/signup" className="text-white underline underline-offset-4">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
