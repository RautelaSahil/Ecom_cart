import { useState } from 'react';
import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function AuthModal({ isOpen, onClose }) {
  const { login, register } = useStore();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') await login(email, password);
      else await register(name, email, password);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(isAdmin) {
    setMode('login');
    setError('');
    setEmail(isAdmin ? 'admin@atelier.dev' : 'alex@atelier.dev');
    setPassword(isAdmin ? 'admin1234' : 'password123');
  }

  return (
    <div className="overlay center" onClick={onClose}>
      <div className="modal narrow" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-header">
          <h2>{mode === 'login' ? 'Sign In to Atelier' : 'Create Account'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          <div style={{ display: 'flex', gap: 8 }}>
            {['login', 'register'].map((m) => (
              <button
                key={m}
                type="button"
                className={`pill ${mode === m ? 'active' : ''}`}
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => { setMode(m); setError(''); }}
              >
                {m === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          {error && <div className="alert-error">{error}</div>}

          {mode === 'register' && (
            <div className="field">
              <label htmlFor="auth-name">Full Name</label>
              <input id="auth-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Aarav Sharma" />
            </div>
          )}

          <div className="field">
            <label htmlFor="auth-email">Email</label>
            <input id="auth-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="alex@atelier.dev" />
          </div>

          <div className="field">
            <label htmlFor="auth-password">Password</label>
            <input id="auth-password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 6 characters" />
          </div>

          <button type="submit" className="btn btn-primary" style={{ height: 42 }} disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In & Sync Cart' : 'Create Account'}
          </button>

          <div style={{ marginTop: 4, paddingTop: 12, borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>Quick demo credentials:</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-secondary" style={{ flex: 1, height: 34, fontSize: 12 }} onClick={() => fillDemo(false)}>Fill Customer</button>
              <button type="button" className="btn btn-secondary" style={{ flex: 1, height: 34, fontSize: 12 }} onClick={() => fillDemo(true)}>Fill Admin</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
