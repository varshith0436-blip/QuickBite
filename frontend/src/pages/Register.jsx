import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../services/api.js';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try { await register(form); navigate('/menu'); }
    catch (reason) { setError(getErrorMessage(reason)); }
    finally { setBusy(false); }
  }

  return <section className="auth-page"><div className="auth-art register-art"><span className="eyebrow">A seat at the table</span><h2>More good<br />food. More <em>good days.</em></h2><p>Create your account to save your details and keep all your orders in one happy place.</p><div className="auth-art-food">🍔 🥤 🍟</div></div><div className="auth-form-wrap"><form className="auth-form" onSubmit={submit}><span className="eyebrow">Join the good side</span><h1>Let’s get started.</h1><p className="muted">Your next favourite meal is waiting.</p>{error && <div className="notice notice-error">{error}</div>}<label>Your name<div className="input-icon"><UserRound size={18} /><input required minLength="2" maxLength="100" autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="What should we call you?" /></div></label><label>Email address<div className="input-icon"><Mail size={18} /><input type="email" required autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" /></div></label><label>Password<div className="input-icon"><LockKeyhole size={18} /><input type={showPassword ? 'text' : 'password'} required minLength="8" maxLength="72" autoComplete="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="At least 8 characters" /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label><button className="button button-primary button-large auth-submit" disabled={busy}>{busy ? 'Creating account…' : <>Create account <ArrowRight size={18} /></>}</button><p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p></form></div></section>;
}
