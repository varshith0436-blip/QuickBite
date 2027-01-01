import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../services/api.js';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const user = await login(form);
      navigate(location.state?.from?.pathname || (user.role === 'admin' ? '/admin' : '/menu'), { replace: true });
    } catch (reason) { setError(getErrorMessage(reason)); }
    finally { setBusy(false); }
  }

  return <section className="auth-page"><div className="auth-art"><span className="eyebrow">Come on in</span><h2>Your table<br />is <em>ready.</em></h2><p>Sign in for your favourites, order updates and a little more deliciousness.</p><div className="auth-art-food">🥗 🍕 🍰</div></div><div className="auth-form-wrap"><form className="auth-form" onSubmit={submit}><span className="eyebrow">Welcome back</span><h1>Good to see you.</h1><p className="muted">Log in and let’s get something tasty.</p>{error && <div className="notice notice-error">{error}</div>}<label>Email address<div className="input-icon"><Mail size={18} /><input type="email" autoComplete="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" /></div></label><label>Password<div className="input-icon"><LockKeyhole size={18} /><input type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Your password" /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label><button className="button button-primary button-large auth-submit" disabled={busy}>{busy ? 'Signing in…' : <>Sign in <ArrowRight size={18} /></>}</button><p className="auth-switch">New to QuickBite? <Link to="/register">Create an account</Link></p></form></div></section>;
}
