import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { apiFetch, formatDuration } from '../lib/api';

const StatsPage = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [summary, setSummary] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login', { replace: true, state: { from: '/stats' } });
      return;
    }

    if (!user) {
      return;
    }

    const loadSummary = async () => {
      setFetching(true);
      setError('');
      try {
        const data = await apiFetch('/api/stats/summary');
        setSummary(data.summary ?? null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load stats');
      } finally {
        setFetching(false);
      }
    };

    void loadSummary();
  }, [user, loading, navigate]);

  const cards = [
    { label: 'Total Solves', value: summary?.totalSolves ?? 0 },
    { label: 'Best Time', value: summary?.bestTimeMs !== null && summary?.bestTimeMs !== undefined ? formatDuration(summary.bestTimeMs) : '--' },
    { label: 'Average Time', value: summary?.averageTimeMs !== null && summary?.averageTimeMs !== undefined ? formatDuration(summary.averageTimeMs) : '--' },
    { label: 'Last Solve', value: summary?.lastSolveAt ? new Date(summary.lastSolveAt).toLocaleString() : '--' },
  ];

  return (
    <div className="min-h-screen bg-dictator-void text-white px-6 py-10">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-8">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-dictator-chrome">Personal Analytics</p>
            <h1 className="font-heading text-3xl font-bold">Solve Stats</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/solves" className="px-4 py-2 rounded-full border border-dictator-chrome/30 font-mono text-xs uppercase tracking-widest">History</Link>
            <Link to="/simulator?resume=1" className="px-4 py-2 rounded-full bg-dictator-red font-mono text-xs uppercase tracking-widest">Simulator</Link>
          </div>
        </div>

        {fetching && <p className="text-dictator-chrome">Loading stats...</p>}
        {error && <p className="text-dictator-red">{error}</p>}

        {!fetching && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cards.map((card) => (
              <article key={card.label} className="rounded-xl border border-dictator-chrome/20 bg-[#111] p-6">
                <p className="font-mono text-[10px] uppercase tracking-widest text-dictator-chrome mb-2">{card.label}</p>
                <p className="text-2xl font-heading text-white break-words">{card.value}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StatsPage;
