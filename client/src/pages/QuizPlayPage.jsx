import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { quizApi } from '../services/api';

function formatSeconds(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function QuizPlayPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const totalSecondsRef = useRef(0);
  const submittedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    quizApi
      .getForPlay(id)
      .then((data) => {
        if (cancelled) return;
        const loadedQuiz = data.quiz;
        setQuiz(loadedQuiz);
        setAnswers(new Array(loadedQuiz.questions.length).fill(-1));
        const limitSec = (loadedQuiz.timeLimitMinutes || 10) * 60;
        totalSecondsRef.current = limitSec;
        setSecondsLeft(limitSec);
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
  }, [id]);

  const handleSubmitQuiz = useCallback(async () => {
    if (!quiz || submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    setError('');

    const timeTakenSeconds = Math.max(1, totalSecondsRef.current - secondsLeft);

    try {
      const result = await quizApi.submit(quiz._id, { answers, timeTakenSeconds });
      navigate(`/results/${result.attempt._id}`, { state: { result } });
    } catch (err) {
      submittedRef.current = false;
      setSubmitting(false);
      setError(err.message);
    }
  }, [quiz, answers, secondsLeft, navigate]);

  useEffect(() => {
    if (!quiz || loading) return undefined;
    if (secondsLeft <= 0) {
      handleSubmitQuiz();
      return undefined;
    }

    const timer = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [quiz, loading, secondsLeft, handleSubmitQuiz]);

  if (loading) {
    return (
      <div className="container page-section">
        <div className="card">Loading quiz questions...</div>
      </div>
    );
  }

  if (error && !quiz) {
    return (
      <div className="container page-section">
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  const questions = quiz.questions || [];
  const currentQuestion = questions[currentIndex];
  const answeredCount = answers.filter((a) => a !== -1).length;
  const progressPercent = questions.length
    ? Math.round(((currentIndex + 1) / questions.length) * 100)
    : 0;

  function selectOption(optionIdx) {
    setAnswers((prev) => prev.map((val, idx) => (idx === currentIndex ? optionIdx : val)));
  }

  return (
    <div className="container page-section">
      <div className="quiz-player-shell">
        <div className="quiz-header-bar">
          <div>
            <span className="badge badge-subject" style={{ marginBottom: '0.4rem' }}>
              {quiz.subject}
            </span>
            <h1 style={{ margin: 0, fontSize: '1.55rem' }}>{quiz.title}</h1>
          </div>

          <div className={`timer-badge ${secondsLeft <= 60 ? 'low' : ''}`}>
            <span>Time Left:</span>
            <span>{formatSeconds(secondsLeft)}</span>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="progress-track" aria-label="Quiz progress">
          <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>

        <div className="question-nav-dots" aria-label="Jump to question">
          {questions.map((_, idx) => {
            const isCurrent = idx === currentIndex;
            const isAnswered = answers[idx] !== -1;
            return (
              <button
                key={idx}
                type="button"
                className={`q-dot ${isCurrent ? 'current' : isAnswered ? 'answered' : ''}`}
                onClick={() => setCurrentIndex(idx)}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {currentQuestion && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.65rem' }}>
              <span>
                Question {currentIndex + 1} of {questions.length}
              </span>
              <span>
                {answeredCount} of {questions.length} answered
              </span>
            </div>

            <h2 style={{ fontSize: '1.22rem', marginBottom: '0.5rem' }}>
              {currentQuestion.questionText}
            </h2>

            <div className="option-list">
              {currentQuestion.options.map((optionText, optIdx) => {
                const selected = answers[currentIndex] === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    className={`option-btn ${selected ? 'selected' : ''}`}
                    onClick={() => selectOption(optIdx)}
                  >
                    <span className="option-letter">{String.fromCharCode(65 + optIdx)}</span>
                    <span>{optionText}</span>
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              >
                Previous
              </button>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                {currentIndex < questions.length - 1 ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                  >
                    Next Question
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={submitting}
                    onClick={handleSubmitQuiz}
                  >
                    {submitting ? 'Calculating Score...' : 'Submit Quiz'}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
