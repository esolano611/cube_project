import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { apiFetch, formatDuration } from '../lib/api';

const CompletedSolvesPage = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [records, setRecords] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login', { replace: true, state: { from: '/solves' } });
      return;
    }

    if (!user) {
      return;
    }

    const loadRecords = async () => {
      setFetching(true);
      setError('');
      try {
        const data = await apiFetch('/api/solve-records?limit=100');
        setRecords(data.solveRecords ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load solve records');
      } finally {
        setFetching(false);
      }
    };

    void loadRecords();
  }, [user, loading, navigate]);

  return (
    <div className="min-h-screen bg-dictator-void text-white px-6 py-10">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-8">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-dictator-chrome">Personal History</p>
            <h1 className="font-heading text-3xl font-bold">Completed Solves</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/stats" className="px-4 py-2 rounded-full border border-dictator-chrome/30 font-mono text-xs uppercase tracking-widest">Stats</Link>
            <Link to="/simulator?resume=1" className="px-4 py-2 rounded-full bg-dictator-red font-mono text-xs uppercase tracking-widest">Simulator</Link>
          </div>
        </div>

        {fetching && <p className="text-dictator-chrome">Loading solves...</p>}
        {error && <p className="text-dictator-red">{error}</p>}

        {!fetching && !error && records.length === 0 && (
          <div className="rounded-xl border border-dictator-chrome/20 bg-[#111] p-6">
            <p className="text-dictator-chrome">No completed solves yet. Save your first solve from the simulator.</p>
          </div>
        )}

        <div className="space-y-3">
          {records.map((record) => (
            <article key={record.id} className="rounded-xl border border-dictator-chrome/20 bg-[#111] p-4 flex items-center justify-between">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-dictator-chrome">{record.mode}</p>
                <p className="text-sm text-dictator-chrome/80">{new Date(record.completedAt).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-lg text-dictator-red">{formatDuration(record.durationMs)}</p>
                <p className="font-mono text-xs text-dictator-chrome">{record.moveCount} moves</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CompletedSolvesPage;
