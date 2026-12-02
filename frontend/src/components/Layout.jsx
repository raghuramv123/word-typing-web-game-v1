import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { useSettings } from '../settings.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  const { settings, update } = useSettings();
  const navigate = useNavigate();

  return (
    <>
      <header className="topbar">
        <NavLink to="/" className="brand">
          Word<span>Fall</span>
        </NavLink>
        <nav>
          <NavLink to="/fall">Falling Words</NavLink>
          <NavLink to="/meaning">Word &amp; Meaning</NavLink>
          <NavLink to="/history">My Scores</NavLink>
          <NavLink to="/settings">Settings</NavLink>
          {user.role === 'ADMIN' && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <div className="who">
          <button
            className={'btn small ghost icon' + (settings.musicEnabled ? '' : ' off')}
            title={settings.musicEnabled ? 'Turn music off' : 'Turn music on'}
            aria-label={settings.musicEnabled ? 'Turn music off' : 'Turn music on'}
            onClick={() => update({ musicEnabled: !settings.musicEnabled })}
          >
            🎵
          </button>
          <button
            className={'btn small ghost icon' + (settings.soundEnabled ? '' : ' off')}
            title={settings.soundEnabled ? 'Turn sound effects off' : 'Turn sound effects on'}
            aria-label={settings.soundEnabled ? 'Turn sound effects off' : 'Turn sound effects on'}
            onClick={() => update({ soundEnabled: !settings.soundEnabled })}
          >
            🔊
          </button>
          <span>
            {user.username}
            {user.role === 'ADMIN' ? ' (admin)' : ''}
          </span>
          <button
            className="btn small ghost"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            Log out
          </button>
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </>
  );
}
