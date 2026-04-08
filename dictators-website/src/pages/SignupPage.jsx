import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const SignupPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      await register({
        displayName: displayName.trim() || undefined,
        email,
        password,
      });
      navigate('/simulator?resume=1', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign up failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dictator-void text-white flex items-center justify-center px-6">
      <div className="w-full max-w-md border border-dictator-chrome/20 rounded-2xl bg-[#111] p-8">
        <p className="font-mono text-[10px] uppercase tracking-widest text-dictator-chrome mb-3">Account</p>
        <h1 className="font-heading text-3xl font-bold mb-6">Create Account</h1>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="font-mono text-xs text-dictator-chrome uppercase tracking-widest">Display Name</label>
            <input
              type="text"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              className="mt-2 w-full rounded-lg bg-black/30 border border-dictator-chrome/20 px-3 py-2"
            />
          </div>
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
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <p className="mt-6 text-sm text-dictator-chrome">
          Already have an account?{' '}
          <Link to="/login" className="text-white underline underline-offset-4">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default SignupPage;
