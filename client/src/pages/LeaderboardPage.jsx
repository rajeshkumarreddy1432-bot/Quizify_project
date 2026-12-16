import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { leaderboardApi } from '../services/api';

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [subjects, setSubjects] = useState(['All']);
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    leaderboardApi
      .list(selectedSubject)
      .then((data) => {
        if (cancelled) return;
        setEntries(data.leaderboard || []);
        if (Array.isArray(data.subjects)) {
          setSubjects(['All', ...data.subjects]);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedSubject]);

  const topThree = entries.slice(0, 3);

  return (
    <div className="container page-section">
      <div className="filter-bar">
        <div>
          <span className="badge badge-subject" style={{ marginBottom: '0.45rem' }}>
            Student Rankings
          </span>
          <h1 style={{ margin: 0 }}>QUIZIFY Leaderboard</h1>
        </div>

        <div className="pill-group" role="tablist" aria-label="Filter leaderboard by subject">
          {subjects.map((subject) => (
            <button
              key={subject}
              type="button"
              className={`filter-pill ${selectedSubject === subject ? 'active' : ''}`}
              onClick={() => setSelectedSubject(subject)}
            >
              {subject}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card">Loading leaderboard rankings...</div>
      ) : entries.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem 1.25rem' }}>
          <h3>No leaderboard records yet</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>
            Once students complete quizzes, top performers will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="grid-3" style={{ marginBottom: '1.75rem' }}>
            {topThree.map((entry, idx) => (
              <div
                key={entry.userId}
                className="card"
                style={{
                  background: idx === 0 ? 'var(--gradient-soft)' : '#ffffff',
                  borderColor: idx === 0 ? 'var(--purple-500)' : 'var(--border-color)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span className="badge badge-purple">Rank #{idx + 1}</span>
                  <strong>{entry.totalPoints} pts</strong>
                </div>
                <h3 style={{ marginBottom: '0.25rem' }}>{entry.name}</h3>
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  Avg Score: <strong>{entry.averagePercentage}%</strong> • Quizzes: {entry.attemptsCount}
                </p>
              </div>
            ))}
          </div>

          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Student</th>
                  <th>Quizzes Completed</th>
                  <th>Total Points</th>
                  <th>Average Score</th>
                  <th>Best Score</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry, idx) => {
                  const isCurrentUser = entry.userId === user?._id;
                  return (
                    <tr key={entry.userId} className={isCurrentUser ? 'highlight-row' : ''}>
                      <td><strong>#{idx + 1}</strong></td>
                      <td>
                        {entry.name}{' '}
                        {isCurrentUser && <span className="badge badge-purple">You</span>}
                      </td>
                      <td>{entry.attemptsCount}</td>
                      <td><strong>{entry.totalPoints}</strong></td>
                      <td>{entry.averagePercentage}%</td>
                      <td>{entry.bestPercentage}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
