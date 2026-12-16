import { Link } from 'react-router-dom';

const DIFFICULTY_BADGE = {
  Beginner: 'badge-success',
  Intermediate: 'badge-warning',
  Advanced: 'badge-danger',
};

export default function QuizCard({ quiz }) {
  const difficultyClass = DIFFICULTY_BADGE[quiz.difficulty] || 'badge-purple';
  const questionCount = quiz.questionCount ?? quiz.questions?.length ?? 0;

  return (
    <article className="card card-hover" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
        <span className="badge badge-subject">{quiz.subject}</span>
        <span className={`badge ${difficultyClass}`}>{quiz.difficulty}</span>
      </div>

      <div>
        <h3 style={{ marginBottom: '0.4rem', fontSize: '1.14rem' }}>{quiz.title}</h3>
        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
          {quiz.description || 'Test your knowledge with interactive multiple-choice questions.'}
        </p>
      </div>

      <div
        style={{
          marginTop: 'auto',
          paddingTop: '0.85rem',
          borderTop: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
        }}
      >
        <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', fontWeight: 600 }}>
          {questionCount} Questions • {quiz.timeLimitMinutes} min
        </div>
        <Link to={`/quiz/${quiz._id}`} className="btn btn-primary btn-sm">
          Start Quiz
        </Link>
      </div>
    </article>
  );
}
