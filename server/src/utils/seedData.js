import bcrypt from 'bcryptjs';
import Quiz from '../models/Quiz.js';
import User from '../models/User.js';

export const STARTER_QUIZZES = [
  {
    title: 'JavaScript & Web Essentials',
    subject: 'Computer Science',
    description: 'Core JavaScript syntax, HTTP status codes, and browser fundamentals.',
    difficulty: 'Beginner',
    timeLimitMinutes: 10,
    questions: [
      {
        questionText: 'Which keyword declares a block-scoped variable whose reference cannot be reassigned?',
        options: ['var', 'const', 'let', 'function'],
        correctOptionIndex: 1,
        explanation: 'const creates a block-scoped binding that cannot be reassigned.',
      },
      {
        questionText: 'Which HTTP status code indicates a new resource was successfully created?',
        options: ['200 OK', '201 Created', '400 Bad Request', '404 Not Found'],
        correctOptionIndex: 1,
        explanation: '201 Created is returned after a POST request creates a new resource.',
      },
      {
        questionText: 'Which method converts a JavaScript object into a JSON string?',
        options: ['JSON.parse()', 'JSON.stringify()', 'Object.keys()', 'Array.from()'],
        correctOptionIndex: 1,
        explanation: 'JSON.stringify() serializes a JavaScript value into a JSON string.',
      },
    ],
  },
  {
    title: 'Algebra & Equations Challenge',
    subject: 'Mathematics',
    description: 'Linear equations, exponents, and foundational problem solving.',
    difficulty: 'Beginner',
    timeLimitMinutes: 10,
    questions: [
      {
        questionText: 'If 3x + 7 = 22, what is the value of x?',
        options: ['3', '4', '5', '6'],
        correctOptionIndex: 2,
        explanation: 'Subtract 7 from both sides to get 3x = 15, then divide by 3 to get x = 5.',
      },
      {
        questionText: 'What is the value of 2^5?',
        options: ['16', '25', '32', '64'],
        correctOptionIndex: 2,
        explanation: '2 multiplied by itself 5 times equals 32.',
      },
      {
        questionText: 'What is the slope of the line y = 4x - 9?',
        options: ['-9', '4', '9', '-4'],
        correctOptionIndex: 1,
        explanation: 'In slope-intercept form y = mx + b, m is the slope, so m = 4.',
      },
    ],
  },
  {
    title: 'Laws of Motion & Energy',
    subject: 'Physics',
    description: 'Newtonian mechanics, SI units, and kinetic energy concepts.',
    difficulty: 'Intermediate',
    timeLimitMinutes: 12,
    questions: [
      {
        questionText: 'What is the SI unit of force?',
        options: ['Joule', 'Watt', 'Newton', 'Pascal'],
        correctOptionIndex: 2,
        explanation: 'Force is measured in Newtons (N), named after Sir Isaac Newton.',
      },
      {
        questionText: 'According to Newton’s Second Law, Force equals:',
        options: ['Mass × Velocity', 'Mass × Acceleration', 'Work ÷ Time', 'Distance ÷ Time'],
        correctOptionIndex: 1,
        explanation: 'Newton’s Second Law states F = m × a.',
      },
      {
        questionText: 'Which type of energy does a moving object possess because of its motion?',
        options: ['Potential energy', 'Kinetic energy', 'Thermal energy', 'Chemical energy'],
        correctOptionIndex: 1,
        explanation: 'Kinetic energy is the energy of motion (1/2 mv²).',
      },
    ],
  },
  {
    title: 'Grammar & Vocabulary Builder',
    subject: 'English',
    description: 'Parts of speech, synonyms, and clear sentence structure.',
    difficulty: 'Beginner',
    timeLimitMinutes: 8,
    questions: [
      {
        questionText: 'Which word is a synonym for "concise"?',
        options: ['Lengthy', 'Brief', 'Confusing', 'Loud'],
        correctOptionIndex: 1,
        explanation: 'Concise means expressing much in few words; brief.',
      },
      {
        questionText: 'Identify the adverb in: "She solved the difficult puzzle quickly."',
        options: ['solved', 'difficult', 'puzzle', 'quickly'],
        correctOptionIndex: 3,
        explanation: '"Quickly" modifies the verb "solved" and is an adverb.',
      },
    ],
  },
];

// Creates starter admin, student, and subject quizzes only when collections are empty.
export async function seedDatabaseIfEmpty() {
  const userCount = await User.countDocuments();
  let adminUser = await User.findOne({ role: 'admin' });

  if (userCount === 0) {
    const adminHash = await bcrypt.hash('admin123', 10);
    const studentHash = await bcrypt.hash('student123', 10);

    adminUser = await User.create({
      name: 'QUIZIFY Admin',
      email: 'admin@quizify.edu',
      passwordHash: adminHash,
      role: 'admin',
    });

    await User.create({
      name: 'Demo Student',
      email: 'student@quizify.edu',
      passwordHash: studentHash,
      role: 'student',
    });
  }

  const quizCount = await Quiz.countDocuments();
  if (quizCount === 0) {
    await Quiz.insertMany(
      STARTER_QUIZZES.map((quiz) => ({
        ...quiz,
        createdBy: adminUser?._id,
      }))
    );
  }
}
