import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';

function renderWithRouter(initialEntries = ['/']) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={initialEntries}>
        <AppRoutes />
      </MemoryRouter>
    </AuthProvider>
  );
}

function jsonResponse(body, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  });
}

describe('QUIZIFY Frontend', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('renders the QUIZIFY hero branding and toggles the mobile menu button', async () => {
    const user = userEvent.setup();
    renderWithRouter(['/']);

    expect(
      screen.getByRole('heading', { name: /QUIZIFY – Making Learning Interactive/i })
    ).toBeInTheDocument();

    const menuBtn = screen.getByRole('button', { name: /Toggle navigation menu/i });
    expect(menuBtn).toHaveAttribute('aria-expanded', 'false');
    await user.click(menuBtn);
    expect(menuBtn).toHaveAttribute('aria-expanded', 'true');
  });

  it('validates password mismatch and registers a student via /api/auth/register', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn((url) => {
      if (url === '/api/auth/register') {
        return jsonResponse({
          token: 'fake-jwt',
          user: { _id: 'u1', name: 'Riya Patel', email: 'riya@example.com', role: 'student' },
        });
      }
      if (url === '/api/quizzes') {
        return jsonResponse({ quizzes: [] });
      }
      if (url === '/api/attempts/my') {
        return jsonResponse({
          attempts: [],
          stats: { totalAttempts: 0, averagePercentage: 0, bestPercentage: 0, totalPoints: 0 },
        });
      }
      return jsonResponse({});
    });
    vi.stubGlobal('fetch', fetchMock);

    renderWithRouter(['/register']);

    await user.type(screen.getByLabelText(/Full Name/i), 'Riya Patel');
    await user.type(screen.getByLabelText(/Email Address/i), 'riya@example.com');
    await user.type(screen.getByLabelText(/^Password$/i), 'secret123');
    await user.type(screen.getByLabelText(/Confirm Password/i), 'different');
    await user.click(screen.getByRole('button', { name: /Create Student Account/i }));

    expect(screen.getByText(/Passwords do not match/i)).toBeInTheDocument();

    await user.clear(screen.getByLabelText(/Confirm Password/i));
    await user.type(screen.getByLabelText(/Confirm Password/i), 'secret123');
    await user.click(screen.getByRole('button', { name: /Create Student Account/i }));

    await waitFor(() => {
      expect(screen.getByText(/Welcome back, Riya Patel!/i)).toBeInTheDocument();
    });
  });

  it('filters quizzes by subject on the Student Dashboard', async () => {
    const user = userEvent.setup();
    localStorage.setItem('quizify_token', 'student-token');

    vi.stubGlobal(
      'fetch',
      vi.fn((url) => {
        if (url === '/api/auth/me') {
          return jsonResponse({
            user: { _id: 'u1', name: 'Aarav', email: 'aarav@example.com', role: 'student' },
          });
        }
        if (url === '/api/quizzes') {
          return jsonResponse({
            quizzes: [
              {
                _id: 'q1',
                title: 'Algebra Basics',
                subject: 'Mathematics',
                difficulty: 'Beginner',
                timeLimitMinutes: 10,
                questionCount: 5,
              },
              {
                _id: 'q2',
                title: 'React Essentials',
                subject: 'Computer Science',
                difficulty: 'Intermediate',
                timeLimitMinutes: 15,
                questionCount: 8,
              },
            ],
          });
        }
        if (url === '/api/attempts/my') {
          return jsonResponse({
            attempts: [],
            stats: { totalAttempts: 2, averagePercentage: 85, bestPercentage: 90, totalPoints: 17 },
          });
        }
        return jsonResponse({});
      })
    );

    renderWithRouter(['/dashboard']);

    await waitFor(() => {
      expect(screen.getByText('Algebra Basics')).toBeInTheDocument();
      expect(screen.getByText('React Essentials')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Mathematics' }));
    expect(screen.getByText('Algebra Basics')).toBeInTheDocument();
    expect(screen.queryByText('React Essentials')).not.toBeInTheDocument();
  });

  it('allows answering questions and displays automatic score results', async () => {
    const user = userEvent.setup();
    localStorage.setItem('quizify_token', 'student-token');

    vi.stubGlobal(
      'fetch',
      vi.fn((url) => {
        if (url === '/api/auth/me') {
          return jsonResponse({
            user: { _id: 'u1', name: 'Aarav', email: 'aarav@example.com', role: 'student' },
          });
        }
        if (url === '/api/quizzes/q1') {
          return jsonResponse({
            quiz: {
              _id: 'q1',
              title: 'JS Quick Check',
              subject: 'Computer Science',
              timeLimitMinutes: 5,
              questions: [
                {
                  questionText: 'Which keyword declares a constant in JavaScript?',
                  options: ['var', 'const', 'let', 'static'],
                },
              ],
            },
          });
        }
        if (url === '/api/quizzes/q1/submit') {
          return jsonResponse({
            attempt: {
              _id: 'att-1',
              quizTitle: 'JS Quick Check',
              subject: 'Computer Science',
              score: 1,
              totalQuestions: 1,
              percentage: 100,
              timeTakenSeconds: 12,
            },
            review: [
              {
                questionText: 'Which keyword declares a constant in JavaScript?',
                options: ['var', 'const', 'let', 'static'],
                selectedOptionIndex: 1,
                correctOptionIndex: 1,
                isCorrect: true,
                explanation: 'const creates a read-only reference.',
              },
            ],
          });
        }
        return jsonResponse({});
      })
    );

    renderWithRouter(['/quiz/q1']);

    await waitFor(() => {
      expect(
        screen.getByText(/Which keyword declares a constant in JavaScript\?/i)
      ).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /const/i }));
    await user.click(screen.getByRole('button', { name: /Submit Quiz/i }));

    await waitFor(() => {
      expect(screen.getByText('100%')).toBeInTheDocument();
      expect(screen.getByText(/const creates a read-only reference/i)).toBeInTheDocument();
    });
  });

  it('supports creating and deleting quizzes on the Admin Dashboard', async () => {
    const user = userEvent.setup();
    localStorage.setItem('quizify_token', 'admin-token');
    vi.stubGlobal('confirm', vi.fn(() => true));

    let quizzesDb = [];

    vi.stubGlobal(
      'fetch',
      vi.fn((url, options = {}) => {
        if (url === '/api/auth/me') {
          return jsonResponse({
            user: { _id: 'admin1', name: 'Prof. Admin', email: 'admin@example.com', role: 'admin' },
          });
        }
        if (url === '/api/quizzes' && (!options.method || options.method === 'GET')) {
          return jsonResponse({ quizzes: quizzesDb });
        }
        if (url === '/api/quizzes' && options.method === 'POST') {
          const payload = JSON.parse(options.body);
          const created = {
            _id: 'new-q-1',
            ...payload,
            questionCount: payload.questions.length,
          };
          quizzesDb = [created];
          return jsonResponse({ quiz: created }, 201);
        }
        if (url === '/api/quizzes/new-q-1' && options.method === 'DELETE') {
          quizzesDb = [];
          return jsonResponse({ message: 'Quiz deleted' });
        }
        return jsonResponse({});
      })
    );

    renderWithRouter(['/admin']);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Manage Subject Quizzes/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /\+ Create New Quiz/i }));

    await user.type(screen.getByLabelText(/Quiz Title/i), 'Physics Motion');
    await user.clear(screen.getByLabelText(/Subject/i));
    await user.type(screen.getByLabelText(/Subject/i), 'Physics');
    await user.type(screen.getByLabelText(/Question Prompt/i), 'What is the SI unit of force?');
    await user.type(screen.getByPlaceholderText('Option A'), 'Newton');
    await user.type(screen.getByPlaceholderText('Option B'), 'Joule');
    await user.type(screen.getByPlaceholderText('Option C'), 'Watt');
    await user.type(screen.getByPlaceholderText('Option D'), 'Pascal');

    await user.click(screen.getByRole('button', { name: /^Create Quiz$/i }));

    await waitFor(() => {
      expect(screen.getByText('Physics Motion')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Delete/i }));

    await waitFor(() => {
      expect(screen.queryByText('Physics Motion')).not.toBeInTheDocument();
    });
  });

  it('logs in an admin user and supports editing an existing quiz', async () => {
    const user = userEvent.setup();
    let quizTitle = 'Old Quiz Title';

    vi.stubGlobal(
      'fetch',
      vi.fn((url, options = {}) => {
        if (url === '/api/auth/login' && options.method === 'POST') {
          return jsonResponse({
            token: 'admin-jwt',
            user: { _id: 'admin1', name: 'Prof. Admin', email: 'admin@quizify.edu', role: 'admin' },
          });
        }
        if (url === '/api/quizzes' && (!options.method || options.method === 'GET')) {
          return jsonResponse({
            quizzes: [
              {
                _id: 'q-edit-1',
                title: quizTitle,
                subject: 'Physics',
                difficulty: 'Beginner',
                timeLimitMinutes: 10,
                questionCount: 1,
              },
            ],
          });
        }
        if (url === '/api/quizzes/q-edit-1/admin') {
          return jsonResponse({
            quiz: {
              _id: 'q-edit-1',
              title: quizTitle,
              subject: 'Physics',
              difficulty: 'Beginner',
              timeLimitMinutes: 10,
              description: 'Basics',
              questions: [
                {
                  questionText: 'Unit of force?',
                  options: ['Newton', 'Joule', 'Watt', 'Ohm'],
                  correctOptionIndex: 0,
                  explanation: 'SI unit is Newton.',
                },
              ],
            },
          });
        }
        if (url === '/api/quizzes/q-edit-1' && options.method === 'PUT') {
          const body = JSON.parse(options.body);
          quizTitle = body.title;
          return jsonResponse({ quiz: { _id: 'q-edit-1', ...body, questionCount: 1 } });
        }
        return jsonResponse({});
      })
    );

    renderWithRouter(['/login']);

    await user.type(screen.getByLabelText(/Email Address/i), 'admin@quizify.edu');
    await user.type(screen.getByLabelText(/Password/i), 'admin123');
    await user.click(screen.getByRole('button', { name: /Sign In/i }));

    await waitFor(() => {
      expect(screen.getByText('Old Quiz Title')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Edit/i }));
    const titleInput = await screen.findByLabelText(/Quiz Title/i);
    await user.clear(titleInput);
    await user.type(titleInput, 'Updated Physics Title');
    await user.click(screen.getByRole('button', { name: /Update Quiz/i }));

    await waitFor(() => {
      expect(screen.getByText('Updated Physics Title')).toBeInTheDocument();
    });
  });

  it('renders student quiz history and subject-filtered leaderboard', async () => {
    const user = userEvent.setup();
    localStorage.setItem('quizify_token', 'student-token');

    vi.stubGlobal(
      'fetch',
      vi.fn((url) => {
        if (url === '/api/auth/me') {
          return jsonResponse({
            user: { _id: 'u1', name: 'Aarav', email: 'aarav@example.com', role: 'student' },
          });
        }
        if (url === '/api/attempts/my') {
          return jsonResponse({
            attempts: [
              {
                _id: 'att-10',
                quizTitle: 'Algebra Basics',
                subject: 'Mathematics',
                score: 4,
                totalQuestions: 5,
                percentage: 80,
                timeTakenSeconds: 40,
                completedAt: '2026-12-20T10:00:00.000Z',
              },
            ],
            stats: { totalAttempts: 1, averagePercentage: 80, bestPercentage: 80, totalPoints: 4 },
          });
        }
        if (url === '/api/leaderboard') {
          return jsonResponse({
            leaderboard: [
              { userId: 'u1', name: 'Aarav', attemptsCount: 1, totalPoints: 4, averagePercentage: 80, bestPercentage: 80 },
            ],
            subjects: ['Mathematics'],
          });
        }
        if (url === '/api/leaderboard?subject=Mathematics') {
          return jsonResponse({
            leaderboard: [
              { userId: 'u1', name: 'Aarav', attemptsCount: 1, totalPoints: 4, averagePercentage: 80, bestPercentage: 80 },
            ],
            subjects: ['Mathematics'],
          });
        }
        return jsonResponse({});
      })
    );

    renderWithRouter(['/history']);

    await waitFor(() => {
      expect(screen.getByText('Algebra Basics')).toBeInTheDocument();
      expect(screen.getByText('4 / 5')).toBeInTheDocument();
    });

    await user.click(screen.getAllByRole('link', { name: /^Leaderboard$/i })[0]);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /QUIZIFY Leaderboard/i })).toBeInTheDocument();
      expect(screen.getByText('You')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Mathematics' }));
    await waitFor(() => {
      expect(screen.getByText('4 pts')).toBeInTheDocument();
    });
  });
});
