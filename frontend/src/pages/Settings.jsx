import { useState } from 'react';
import { useSettings } from '../settings.jsx';
import { sound } from '../sound';

function Row({ title, text, checked, onChange }) {
  return (
    <div className="setting-row">
      <div>
        <h4>{title}</h4>
        <p>{text}</p>
      </div>
      <label className="switch">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} aria-label={title} />
        <span />
      </label>
    </div>
  );
}

export default function Settings() {
  const { settings, update } = useSettings();
  const [error, setError] = useState('');

  const change = async (patch) => {
    setError('');
    const err = await update(patch);
    if (err) setError('Saved on this device, but could not save to your account: ' + err);
  };

  return (
    <>
      <h2>Settings</h2>
      <p className="muted">These choices are saved to your account and apply wherever you log in.</p>
      {error && <div className="error">{error}</div>}

      <div className="panel settings-panel">
        <Row
          title="Background music"
          text="Soft, continuous music while you play."
          checked={settings.musicEnabled}
          onChange={(v) => change({ musicEnabled: v })}
        />
        <Row
          title="Sound effects"
          text="Key clicks, word completed, block landing, game over and more."
          checked={settings.soundEnabled}
          onChange={(v) => change({ soundEnabled: v })}
        />
        <div className="row left">
          <button className="btn ghost small" disabled={!settings.soundEnabled} onClick={() => sound.success()}>
            Play a test sound
          </button>
        </div>
      </div>

      <p className="muted small-text">
        Tip: browsers only allow audio after you click or press a key on the page. If you don&apos;t hear music right
        after logging in, click anywhere once.
      </p>
    </>
  );
}
