import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, LockKeyhole, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { signInAdmin } from '../lib/admin-auth';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await signInAdmin(email, password);
    setLoading(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    navigate('/');
  };

  return (
    <div className="auth-page">
      <section className="auth-showcase">
        <div className="auth-logo"><ShieldCheck size={25} /></div>
        <p className="eyebrow">BRCSA ADMINISTRATION</p>
        <h1>Manage your church community with care.</h1>
        <p>Review events, support secretaries and keep every church branch connected.</p>
      </section>

      <section className="auth-card-wrap">
        <form className="auth-card" onSubmit={handleSubmit}>
          <div className="auth-icon"><LockKeyhole size={22} /></div>
          <h1>Welcome back</h1>
          <p>Sign in with your email and password.</p>

          {error && <div className="auth-error">{error}</div>}

          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={e => { setEmail(e.target.value); setError(''); }}
              placeholder="your@email.com"
              required
              autoFocus
            />
          </label>

          <label>
            Password
            <div style={{ position: 'relative' }}>
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={e => { setPassword(e.target.value); setError(''); }}
                placeholder="Your password"
                required
                style={{ paddingRight: '2.5rem', width: '100%', boxSizing: 'border-box' }}
              />
              <button
                type="button"
                onClick={() => setShowPw(v => !v)}
                style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#888', padding: 0 }}
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : <>Sign in <ArrowRight size={17} /></>}
          </button>

          <div className="auth-footer">
            First time here? <Link to="/signup">Create your account</Link>
          </div>
        </form>
      </section>
    </div>
  );
}
