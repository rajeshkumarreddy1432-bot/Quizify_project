import { useEffect, useMemo, useState } from 'react';
import QuizFormModal from '../components/QuizFormModal';
import { quizApi } from '../services/api';

export default function AdminDashboardPage() {
  const [quizzes, setQuizzes] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState(null);

  async function loadQuizzes() {
    setLoading(true);
    setError('');
    try {
      const data = await quizApi.list();
      setQuizzes(data.quizzes || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadQuizzes();
  }, []);

  const subjectCount = useMemo(
    () => new Set(quizzes.map((q) => q.subject)).size,
    [quizzes]
  );

  const totalQuestions = useMemo(
    () => quizzes.reduce((sum, q) => sum + (q.questionCount ?? q.questions?.length ?? 0), 0),
    [quizzes]
  );

  const filteredQuizzes = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return quizzes;
    return quizzes.filter(
      (q) =>
        q.title.toLowerCase().includes(term) ||
        q.subject.toLowerCase().includes(term)
    );
  }, [quizzes, search]);

  function openCreateModal() {
    setEditingQuiz(null);
    setModalOpen(true);
    setSuccess('');
    setError('');
  }

  async function openEditModal(quizId) {
    setError('');
    setSuccess('');
    try {
      const data = await quizApi.getForAdmin(quizId);
      setEditingQuiz(data.quiz);
      setModalOpen(true);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSaveQuiz(payload) {
    setSaving(true);
    setError('');
    try {
      if (editingQuiz?._id) {
        await quizApi.update(editingQuiz._id, payload);
        setSuccess(`Updated quiz "${payload.title}".`);
      } else {
        await quizApi.create(payload);
        setSuccess(`Created quiz "${payload.title}".`);
      }
      setModalOpen(false);
      setEditingQuiz(null);
      await loadQuizzes();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteQuiz(quiz) {
    if (!window.confirm(`Delete quiz "${quiz.title}"? This cannot be undone.`)) {
      return;
    }
    setError('');
    setSuccess('');
    try {
      await quizApi.remove(quiz._id);
      setSuccess(`Deleted quiz "${quiz.title}".`);
      setQuizzes((prev) => prev.filter((item) => item._id !== quiz._id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container page-section">
      <div className="filter-bar">
        <div>
          <span className="badge badge-purple" style={{ marginBottom: '0.45rem' }}>
            Admin Control Center
          </span>
          <h1 style={{ margin: 0 }}>Manage Subject Quizzes</h1>
        </div>

        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          + Create New Quiz
        </button>
      </div>

      <div className="grid-3" style={{ marginBottom: '1.75rem' }}>
        <div className="stat-card">
          <div className="stat-label">Total Quizzes</div>
          <div className="stat-value">{quizzes.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Subjects Covered</div>
          <div className="stat-value">{subjectCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Questions</div>
          <div className="stat-value">{totalQuestions}</div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="filter-bar">
        <h2 style={{ margin: 0, fontSize: '1.2rem' }}>All Quizzes</h2>
        <input
          type="search"
          className="form-input"
          style={{ maxWidth: '280px' }}
          placeholder="Filter quizzes by title or subject..."
          aria-label="Filter admin quizzes"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="card">Loading quizzes...</div>
      ) : filteredQuizzes.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.25rem 1.25rem' }}>
          <h3>No quizzes found</h3>
          <p style={{ color: 'var(--text-muted)' }}>
            Click &ldquo;Create New Quiz&rdquo; to publish your first multiple-choice quiz.
          </p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Subject</th>
                <th>Difficulty</th>
                <th>Questions</th>
                <th>Time Limit</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredQuizzes.map((quiz) => (
                <tr key={quiz._id}>
                  <td><strong>{quiz.title}</strong></td>
                  <td><span className="badge badge-subject">{quiz.subject}</span></td>
                  <td>{quiz.difficulty}</td>
                  <td>{quiz.questionCount ?? quiz.questions?.length ?? 0}</td>
                  <td>{quiz.timeLimitMinutes} min</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openEditModal(quiz._id)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeleteQuiz(quiz)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <QuizFormModal
          initialQuiz={editingQuiz}
          onSave={handleSaveQuiz}
          onClose={() => {
            setModalOpen(false);
            setEditingQuiz(null);
          }}
          saving={saving}
        />
      )}
    </div>
  );
}
