import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <strong>QUIZIFY</strong> – Making Learning Interactive
        </div>
        <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
          <Link to="/">Home</Link>
          <Link to="/dashboard">Student Dashboard</Link>
          <Link to="/leaderboard">Leaderboard</Link>
          <Link to="/admin">Admin Dashboard</Link>
        </div>
      </div>
    </footer>
  );
}
