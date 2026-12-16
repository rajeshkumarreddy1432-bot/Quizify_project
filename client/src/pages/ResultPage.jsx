import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { attemptApi } from '../services/api';

function formatDuration(seconds) {
  const mins = Math.floor((seconds || 0) / 60);
  const secs = (seconds || 0) % 60;
  return `${mins}m ${secs}s`;
}

export default function ResultPage() {
  const { attemptId } = useParams();
  const location = useLocation();
  const initialResult = location.state?.result || null;

  const [result, setResult] = useState(initialResult);
  const [loading, setLoading] = useState(!initialResult);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialResult && initialResult.attempt?._id === attemptId) {
      return;
    }

    let cancelled = false;
    setLoading(true);
    attemptApi
      .getById(attemptId)
      .then((data) => {
        if (!cancelled) setResult(data);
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
  }, [attemptId, initialResult]);

  if (loading) {
    return (
      <div className="container page-section">
        <div className="card">Loading your quiz results...</div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="container page-section">
        <div className="alert alert-error">{error || 'Result not found.'}</div>
        <Link to="/dashboard" className="btn btn-primary">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const { attempt, review = [] } = result;
  const passed = attempt.percentage >= 60;

  return (
    <div className="container page-section" style={{ maxWidth: '880px' }}>
      <div
        className="card"
        style={{
          background: 'var(--gradient-hero)',
          color: '#ffffff',
          marginBottom: '1.75rem',
          textAlign: 'center',
          padding: '2.25rem 1.5rem',
        }}
      >
        <span className="hero-badge">{attempt.subject} • Automatic Score Report</span>
        <h1 style={{ color: '#ffffff', marginBottom: '0.4rem' }}>{attempt.quizTitle}</h1>
        <div style={{ fontSize: '3rem', fontWeight: 800, margin: '0.5rem 0' }}>
          {attempt.percentage}%
        </div>
        <p style={{ margin: '0 auto 1.25rem', color: 'rgba(255,255,255,0.9)', maxWidth: '520px' }}>
          You answered <strong>{attempt.score}</strong> out of <strong>{attempt.totalQuestions}</strong>{' '}
          questions correctly in <strong>{formatDuration(attempt.timeTakenSeconds)}</strong>.{' '}
          {passed ? 'Great job!' : 'Keep practicing to boost your mastery!'}
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to="/dashboard" className="btn hero-btn-light">
            Back to Dashboard
          </Link>
          <Link to="/history" className="btn hero-btn-outline">
            View Quiz History
          </Link>
          <Link to="/leaderboard" className="btn hero-btn-outline">
            Check Leaderboard
          </Link>
        </div>
      </div>

      {review.length > 0 && (
        <div>
          <h2 style={{ marginBottom: '1rem' }}>Answer Review</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {review.map((item, idx) => (
              <div key={idx} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', alignItems: 'center', marginBottom: '0.65rem' }}>
                  <strong>Question {idx + 1}</strong>
                  <span className={`badge ${item.isCorrect ? 'badge-success' : 'badge-danger'}`}>
                    {item.isCorrect ? 'Correct' : 'Incorrect'}
                  </span>
                </div>
                <p style={{ fontWeight: 600, marginTop: 0 }}>{item.questionText}</p>

                <div style={{ display: 'grid', gap: '0.45rem', fontSize: '0.93rem' }}>
                  {item.options.map((opt, optIdx) => {
                    const isCorrectOpt = optIdx === item.correctOptionIndex;
                    const isSelectedOpt = optIdx === item.selectedOptionIndex;

                    let style = {
                      padding: '0.55rem 0.8rem',
                      borderRadius: '8px',
                      border: '1px solid var(--border-color)',
                      background: '#ffffff',
                    };

                    if (isCorrectOpt) {
                      style = {
                        ...style,
                        background: 'var(--success-bg)',
                        border: '1px solid var(--success-border)',
                        color: 'var(--success-text)',
                        fontWeight: 600,
                      };
                    } else if (isSelectedOpt && !isCorrectOpt) {
                      style = {
                        ...style,
                        background: 'var(--danger-bg)',
                        border: '1px solid var(--danger-border)',
                        color: 'var(--danger-text)',
                        fontWeight: 600,
                      };
                    }

                    return (
                      <div key={optIdx} style={style}>
                        {String.fromCharCode(65 + optIdx)}. {opt}
                        {isCorrectOpt ? ' (Correct Answer)' : isSelectedOpt ? ' (Your Choice)' : ''}
                      </div>
                    );
                  })}
                </div>

                {item.explanation && (
                  <div className="alert alert-info" style={{ marginTop: '0.75rem', marginBottom: 0 }}>
                    <strong>Explanation:</strong> {item.explanation}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
