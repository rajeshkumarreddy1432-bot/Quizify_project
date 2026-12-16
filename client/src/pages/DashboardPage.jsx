import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import QuizCard from '../components/QuizCard';
import { useAuth } from '../context/AuthContext';
import { attemptApi, quizApi } from '../services/api';

export default function DashboardPage() {
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState([]);
  const [stats, setStats] = useState({ totalAttempts: 0, averagePercentage: 0, bestPercentage: 0, totalPoints: 0 });
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      setLoading(true);
      setError('');
      try {
        const [quizData, historyData] = await Promise.all([
          quizApi.list(),
          attemptApi.myHistory(),
        ]);
        if (!cancelled) {
          setQuizzes(quizData.quizzes || []);
          if (historyData.stats) {
            setStats(historyData.stats);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, []);

  const subjects = useMemo(() => {
    const unique = Array.from(new Set(quizzes.map((q) => q.subject))).sort();
    return ['All', ...unique];
  }, [quizzes]);

  const filteredQuizzes = useMemo(() => {
    return quizzes.filter((quiz) => {
      const matchesSubject = selectedSubject === 'All' || quiz.subject === selectedSubject;
      const term = search.trim().toLowerCase();
      const matchesSearch =
        !term ||
        quiz.title.toLowerCase().includes(term) ||
        quiz.subject.toLowerCase().includes(term) ||
        (quiz.description || '').toLowerCase().includes(term);
      return matchesSubject && matchesSearch;
    });
  }, [quizzes, selectedSubject, search]);

  return (
    <div className="container page-section">
      <div
        className="card"
        style={{
          background: 'var(--gradient-hero)',
          color: '#ffffff',
          marginBottom: '1.75rem',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
        }}
      >
        <div>
          <span className="hero-badge" style={{ marginBottom: '0.5rem' }}>Student Dashboard</span>
          <h1 style={{ color: '#ffffff', marginBottom: '0.25rem', fontSize: '1.85rem' }}>
            Welcome back, {user?.name}!
          </h1>
          <p style={{ margin: 0, color: 'rgba(255, 255, 255, 0.88)' }}>
            Choose a subject below to test your skills and earn points.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <Link to="/history" className="btn hero-btn-light btn-sm">
            My History
          </Link>
          <Link to="/leaderboard" className="btn hero-btn-outline btn-sm">
            Leaderboard
          </Link>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className="stat-label">Quizzes Taken</div>
          <div className="stat-value">{stats.totalAttempts}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Average Score</div>
          <div className="stat-value">{stats.averagePercentage}%</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Best Score</div>
          <div className="stat-value">{stats.bestPercentage}%</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Correct Answers</div>
          <div className="stat-value">{stats.totalPoints}</div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="filter-bar">
        <div className="pill-group" role="tablist" aria-label="Filter quizzes by subject">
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

        <input
          type="search"
          className="form-input"
          style={{ maxWidth: '280px' }}
          placeholder="Search quizzes or subjects..."
          aria-label="Search quizzes"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="card">Loading quizzes...</div>
      ) : filteredQuizzes.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem 1.25rem' }}>
          <h3>No matching quizzes found</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>
            Try selecting a different subject filter or clearing your search query.
          </p>
        </div>
      ) : (
        <div className="quiz-grid">
          {filteredQuizzes.map((quiz) => (
            <QuizCard key={quiz._id} quiz={quiz} />
          ))}
        </div>
      )}
    </div>
  );
}
