import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

const QUOTES = [
  { t: 'Well done is better than well said.', a: 'Benjamin Franklin' },
  { t: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', a: 'Will Durant' },
  { t: 'The journey of a thousand miles begins with a single step.', a: 'Lao Tzu' },
  { t: 'It does not matter how slowly you go as long as you do not stop.', a: 'Confucius' },
  { t: 'Genius is one percent inspiration and ninety-nine percent perspiration.', a: 'Thomas Edison' },
  { t: 'The only way to do great work is to love what you do.', a: 'Steve Jobs' },
  { t: 'Words are, of course, the most powerful drug used by mankind.', a: 'Rudyard Kipling' },
  { t: 'The limits of my language mean the limits of my world.', a: 'Ludwig Wittgenstein' },
  { t: 'Fall seven times, stand up eight.', a: 'Japanese proverb' },
  { t: "Don't watch the clock; do what it does. Keep going.", a: 'Sam Levenson' },
  { t: 'An investment in knowledge pays the best interest.', a: 'Benjamin Franklin' },
  { t: 'The expert in anything was once a beginner.', a: 'Helen Hayes' },
  { t: 'Success is the sum of small efforts, repeated day in and day out.', a: 'Robert Collier' },
  { t: 'Accuracy first – speed will follow.', a: '' },
  { t: 'Every mistake is proof that you are trying.', a: '' },
  { t: 'Small steps every day add up to big results.', a: '' },
];

export default function Home() {
  const { user } = useAuth();
  // quote of the day to start with; the button cycles to the next one
  const [qi, setQi] = useState(() => Math.floor(Date.now() / 86400000) % QUOTES.length);
  const quote = QUOTES[qi];

  return (
    <>
      <h2>Welcome, {user.username}</h2>
      <p className="muted">Pick a game. Your scores are saved automatically.</p>

      <blockquote className="quote">
        <p>“{quote.t}”</p>
        {quote.a && <cite>— {quote.a}</cite>}
        <div>
          <button className="btn small ghost" onClick={() => setQi((qi + 1) % QUOTES.length)}>
            Another quote
          </button>
        </div>
      </blockquote>

      <div className="cards">
        <Link to="/fall" className="panel game-card">
          <h3>Falling Words</h3>
          <p>
            Type each falling word, then press <kbd>Space</kbd>. Missed words pile up in the container – when 8 are in,
            it&apos;s game over.
          </p>
        </Link>
        <Link to="/meaning" className="panel game-card">
          <h3>Word &amp; Meaning</h3>
          <p>Choose a root (like “Fid”), then type each word and its meaning to learn the vocabulary.</p>
        </Link>
        <Link to="/history" className="panel game-card">
          <h3>My Scores</h3>
          <p>See your history and best scores.</p>
        </Link>
        <Link to="/settings" className="panel game-card">
          <h3>Settings</h3>
          <p>Turn background music and sound effects on or off.</p>
        </Link>
        {user.role === 'ADMIN' && (
          <Link to="/admin" className="panel game-card">
            <h3>Admin</h3>
            <p>Add roots, words and meanings used by the games.</p>
          </Link>
        )}
      </div>
    </>
  );
}
