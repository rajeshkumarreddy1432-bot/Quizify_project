import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { attemptApi } from '../services/api';

export default function HistoryPage() {
  const [attempts, setAttempts] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    attemptApi
      .myHistory()
      .then((data) => {
        if (!cancelled) {
          setAttempts(data.attempts || []);
          setStats(data.stats || null);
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
  }, []);

  return (
    <div className="container page-section">
      <div className="filter-bar">
        <div>
          <span className="badge badge-purple" style={{ marginBottom: '0.45rem' }}>
            Performance Tracking
          </span>
          <h1 style={{ margin: 0 }}>My Quiz History</h1>
        </div>
        <Link to="/dashboard" className="btn btn-primary btn-sm">
          Take Another Quiz
        </Link>
      </div>

      {stats && (
        <div className="grid-4" style={{ marginBottom: '1.75rem' }}>
          <div className="stat-card">
            <div className="stat-label">Total Attempts</div>
            <div className="stat-value">{stats.totalAttempts}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Average Score</div>
            <div className="stat-value">{stats.averagePercentage}%</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Best Percentage</div>
            <div className="stat-value">{stats.bestPercentage}%</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Points</div>
            <div className="stat-value">{stats.totalPoints}</div>
          </div>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card">Loading your quiz history...</div>
      ) : attempts.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem 1.25rem' }}>
          <h3>No quiz attempts yet</h3>
          <p style={{ color: 'var(--text-muted)' }}>
            Complete a quiz from the dashboard and your scores will appear here automatically.
          </p>
          <Link to="/dashboard" className="btn btn-primary">
            Browse Quizzes
          </Link>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Quiz Title</th>
                <th>Subject</th>
                <th>Score</th>
                <th>Percentage</th>
                <th>Time Taken</th>
                <th>Completed</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((attempt) => (
                <tr key={attempt._id}>
                  <td><strong>{attempt.quizTitle}</strong></td>
                  <td>
                    <span className="badge badge-subject">{attempt.subject}</span>
                  </td>
                  <td>
                    {attempt.score} / {attempt.totalQuestions}
                  </td>
                  <td>
                    <span className={`badge ${attempt.percentage >= 60 ? 'badge-success' : 'badge-warning'}`}>
                      {attempt.percentage}%
                    </span>
                  </td>
                  <td>{attempt.timeTakenSeconds}s</td>
                  <td>{new Date(attempt.completedAt).toLocaleDateString()}</td>
                  <td>
                    <Link to={`/results/${attempt._id}`} className="btn btn-secondary btn-sm">
                      Review
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
