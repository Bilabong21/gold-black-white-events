import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { signUpAdmin } from '../lib/admin-auth';

export default function AdminSignup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [picture, setPicture] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file?.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => setPicture(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!picture) {
      setError('A profile picture is required.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const result = await signUpAdmin({ name, email, password, picture });
    setLoading(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    // Account created and approved — go straight into the console
    navigate('/');
  };

  return (
    <div className="auth-page">
      <section className="auth-showcase">
        <div className="auth-logo"><ShieldCheck size={25} /></div>
        <p className="eyebrow">BRCSA ADMINISTRATION</p>
        <h1>Set up your administrator account.</h1>
        <p>
          Create your account to access the console.
          You can add moderators from inside the console.
        </p>
      </section>

      <section className="auth-card-wrap">
        <form className="auth-card" onSubmit={handleSubmit}>
          <div className="auth-icon"><ShieldCheck size={22} /></div>
          <h1>Create admin account</h1>
          <p>Fill in your details to get started.</p>

          {error && <div className="auth-error">{error}</div>}

          <label>
            Full name
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              required
              placeholder="Your full name"
              autoFocus
            />
          </label>

          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={e => { setEmail(e.target.value); setError(''); }}
              required
              placeholder="your@email.com"
            />
          </label>

          <label>
            Password
            <div style={{ position: 'relative' }}>
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={e => { setPassword(e.target.value); setError(''); }}
                required
                placeholder="At least 8 characters"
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

          <label>
            Confirm password
            <input
              type={showPw ? 'text' : 'password'}
              value={confirm}
              onChange={e => { setConfirm(e.target.value); setError(''); }}
              required
              placeholder="Repeat your password"
            />
          </label>

          <label>
            Profile picture <span className="required">Required</span>
            <input type="file" accept="image/*" onChange={handlePhoto} />
            {picture && (
              <img
                src={picture}
                alt="Profile preview"
                style={{ marginTop: 8, width: 64, height: 64, borderRadius: '50%', objectFit: 'cover', border: '2px solid #D4AF37' }}
              />
            )}
          </label>

          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? 'Creating account…' : <>Create account <ArrowRight size={17} /></>}
          </button>

          <div className="auth-links">
            <p>Already have an account? <Link to="/login">Sign in</Link></p>
          </div>
        </form>
      </section>
    </div>
  );
}
