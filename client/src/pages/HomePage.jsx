import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const SUBJECT_HIGHLIGHTS = [
  { name: 'Mathematics', detail: 'Algebra, Calculus & Logic', color: 'badge-subject' },
  { name: 'Computer Science', detail: 'JavaScript, Data Structures & Web', color: 'badge-purple' },
  { name: 'Physics', detail: 'Mechanics, Optics & Electricity', color: 'badge-subject' },
  { name: 'English', detail: 'Grammar, Vocabulary & Comprehension', color: 'badge-purple' },
];

export default function HomePage() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <div>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="hero-badge">Interactive Learning Platform</span>
            <h1>QUIZIFY – Making Learning Interactive</h1>
            <p>
              Practice subject-wise multiple-choice quizzes, get instant automatic score
              calculations with detailed explanations, track your progress, and climb the
              student leaderboard.
            </p>
            <div className="hero-cta">
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" className="btn hero-btn-light">
                    Go to Student Dashboard
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" className="btn hero-btn-outline">
                      Open Admin Dashboard
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <Link to="/register" className="btn hero-btn-light">
                    Get Started Free
                  </Link>
                  <Link to="/login" className="btn hero-btn-outline">
                    Student / Admin Login
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="hero-preview-card" aria-label="Sample quiz interface preview">
            <div className="hero-preview-header">
              <span>Computer Science • Question 3 of 5</span>
              <span>08:42 left</span>
            </div>
            <h3 style={{ color: '#ffffff', marginBottom: '1rem', fontSize: '1.08rem' }}>
              Which HTTP status code indicates a resource was successfully created?
            </h3>
            <div className="preview-option">A. 200 OK</div>
            <div className="preview-option selected">B. 201 Created</div>
            <div className="preview-option">C. 400 Bad Request</div>
            <div className="preview-option">D. 404 Not Found</div>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 2.25rem' }}>
            <h2>Why Students & Educators Love QUIZIFY</h2>
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>
              Built from the ground up with real-time scoring, persistent quiz history, and an
              intuitive quiz builder for admins.
            </p>
          </div>

          <div className="grid-3" style={{ marginBottom: '2.75rem' }}>
            <div className="card card-hover">
              <span className="badge badge-subject" style={{ marginBottom: '0.75rem' }}>01 • Subject-Wise</span>
              <h3>Organized Subject Quizzes</h3>
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                Browse quizzes filtered by Mathematics, Computer Science, Physics, English, and more
                with clear difficulty tags.
              </p>
            </div>
            <div className="card card-hover">
              <span className="badge badge-purple" style={{ marginBottom: '0.75rem' }}>02 • Instant Grading</span>
              <h3>Automatic Score Calculation</h3>
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                Submit your answers and immediately see your score, percentage, and question-by-question
                explanations.
              </p>
            </div>
            <div className="card card-hover">
              <span className="badge badge-subject" style={{ marginBottom: '0.75rem' }}>03 • Compete & Grow</span>
              <h3>Quiz History & Leaderboard</h3>
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                Review every past attempt anytime and compare rankings across global or subject-specific
                leaderboards.
              </p>
            </div>
          </div>

          <div className="card" style={{ background: 'var(--gradient-soft)' }}>
            <h3 style={{ marginBottom: '1rem' }}>Popular Learning Tracks</h3>
            <div className="grid-4">
              {SUBJECT_HIGHLIGHTS.map((item) => (
                <div key={item.name} className="card" style={{ padding: '1rem' }}>
                  <span className={`badge ${item.color}`} style={{ marginBottom: '0.5rem' }}>
                    {item.name}
                  </span>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
