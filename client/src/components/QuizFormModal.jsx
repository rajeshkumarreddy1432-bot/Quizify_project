import { useState } from 'react';

const EMPTY_QUESTION = () => ({
  questionText: '',
  options: ['', '', '', ''],
  correctOptionIndex: 0,
  explanation: '',
});

const SUBJECT_SUGGESTIONS = [
  'Mathematics',
  'Computer Science',
  'Physics',
  'Chemistry',
  'Biology',
  'English',
  'General Knowledge',
];

export default function QuizFormModal({ initialQuiz, onSave, onClose, saving }) {
  const isEditing = Boolean(initialQuiz?._id);

  const [title, setTitle] = useState(initialQuiz?.title || '');
  const [subject, setSubject] = useState(initialQuiz?.subject || 'Computer Science');
  const [difficulty, setDifficulty] = useState(initialQuiz?.difficulty || 'Beginner');
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(initialQuiz?.timeLimitMinutes || 10);
  const [description, setDescription] = useState(initialQuiz?.description || '');
  const [questions, setQuestions] = useState(
    initialQuiz?.questions?.length
      ? initialQuiz.questions.map((q) => ({
          questionText: q.questionText || '',
          options: [...(q.options || ['', '', '', ''])],
          correctOptionIndex: q.correctOptionIndex ?? 0,
          explanation: q.explanation || '',
        }))
      : [EMPTY_QUESTION()]
  );
  const [error, setError] = useState('');

  function updateQuestion(index, patch) {
    setQuestions((prev) => prev.map((q, i) => (i === index ? { ...q, ...patch } : q)));
  }

  function updateOption(qIndex, optIndex, value) {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIndex) return q;
        const nextOptions = [...q.options];
        nextOptions[optIndex] = value;
        return { ...q, options: nextOptions };
      })
    );
  }

  function addQuestion() {
    setQuestions((prev) => [...prev, EMPTY_QUESTION()]);
  }

  function removeQuestion(index) {
    if (questions.length === 1) {
      setError('A quiz must have at least one multiple-choice question.');
      return;
    }
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!title.trim() || !subject.trim()) {
      setError('Please enter both a quiz title and a subject.');
      return;
    }

    for (let i = 0; i < questions.length; i += 1) {
      const q = questions[i];
      if (!q.questionText.trim()) {
        setError(`Question ${i + 1} needs question text.`);
        return;
      }
      if (q.options.some((opt) => !opt.trim())) {
        setError(`Question ${i + 1} must have all 4 answer options filled in.`);
        return;
      }
    }

    onSave({
      title: title.trim(),
      subject: subject.trim(),
      difficulty,
      timeLimitMinutes: Number(timeLimitMinutes) || 10,
      description: description.trim(),
      questions: questions.map((q) => ({
        questionText: q.questionText.trim(),
        options: q.options.map((opt) => opt.trim()),
        correctOptionIndex: Number(q.correctOptionIndex),
        explanation: q.explanation.trim(),
      })),
    });
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="quiz-modal-title">
      <div className="modal-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 id="quiz-modal-title" style={{ margin: 0 }}>
            {isEditing ? 'Edit Quiz' : 'Create New Quiz'}
          </h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            Close
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="grid-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="quiz-title">Quiz Title</label>
              <input
                id="quiz-title"
                className="form-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Algebra Basics"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="quiz-subject">Subject</label>
              <input
                id="quiz-subject"
                className="form-input"
                list="subject-list"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Mathematics"
                required
              />
              <datalist id="subject-list">
                {SUBJECT_SUGGESTIONS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="quiz-difficulty">Difficulty</label>
              <select
                id="quiz-difficulty"
                className="form-select"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div className="grid-3" style={{ gridTemplateColumns: '1fr 2fr' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="quiz-time">Time Limit (minutes)</label>
              <input
                id="quiz-time"
                type="number"
                min="1"
                max="180"
                className="form-input"
                value={timeLimitMinutes}
                onChange={(e) => setTimeLimitMinutes(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="quiz-desc">Description</label>
              <input
                id="quiz-desc"
                className="form-input"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short summary for students"
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '1rem 0 0.75rem' }}>
            <h3 style={{ margin: 0 }}>Questions ({questions.length})</h3>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addQuestion}>
              + Add Question
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.25rem' }}>
            {questions.map((q, qIdx) => (
              <div
                key={qIdx}
                className="card"
                style={{ background: 'var(--bg-page)', padding: '1rem', borderRadius: '12px' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                  <strong>Question {qIdx + 1}</strong>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeQuestion(qIdx)}
                  >
                    Remove
                  </button>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor={`q-text-${qIdx}`}>Question Prompt</label>
                  <input
                    id={`q-text-${qIdx}`}
                    className="form-input"
                    value={q.questionText}
                    onChange={(e) => updateQuestion(qIdx, { questionText: e.target.value })}
                    placeholder="Enter the question here..."
                    required
                  />
                </div>

                <div className="grid-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.65rem' }}>
                  {q.options.map((opt, optIdx) => (
                    <div key={optIdx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        type="radio"
                        name={`correct-${qIdx}`}
                        aria-label={`Mark option ${optIdx + 1} as correct for question ${qIdx + 1}`}
                        checked={q.correctOptionIndex === optIdx}
                        onChange={() => updateQuestion(qIdx, { correctOptionIndex: optIdx })}
                      />
                      <input
                        className="form-input"
                        value={opt}
                        onChange={(e) => updateOption(qIdx, optIdx, e.target.value)}
                        placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                        required
                      />
                    </div>
                  ))}
                </div>
                <small style={{ display: 'block', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                  Select the radio button next to the correct answer.
                </small>

                <div className="form-group" style={{ marginTop: '0.75rem', marginBottom: 0 }}>
                  <label className="form-label" htmlFor={`q-exp-${qIdx}`}>Explanation (optional)</label>
                  <input
                    id={`q-exp-${qIdx}`}
                    className="form-input"
                    value={q.explanation}
                    onChange={(e) => updateQuestion(qIdx, { explanation: e.target.value })}
                    placeholder="Shown to students after they submit"
                  />
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : isEditing ? 'Update Quiz' : 'Create Quiz'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
