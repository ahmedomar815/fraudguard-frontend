import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) navigate('/overview', { replace: true });
  }, [isAuthenticated, navigate]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim(), password, rememberMe);
      const destination = location.state?.from?.pathname || '/overview';
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'Unable to sign in. Check your credentials and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="login-page"><NavBrand/><section className="login-card"><h1>Welcome back</h1><p>Sign in with your FraudGuard analyst account.</p><form onSubmit={handleSubmit}>
    <label className="sr-only" htmlFor="email">Email address</label><input className="control" id="email" type="email" autoComplete="username" required value={email} onChange={event=>setEmail(event.target.value)} placeholder="Email address"/>
    <div className="password-field"><label className="sr-only" htmlFor="password">Password</label><input className="control" id="password" type={showPassword?'text':'password'} autoComplete="current-password" required value={password} onChange={event=>setPassword(event.target.value)} placeholder="Password"/><button type="button" className="password-toggle" onClick={()=>setShowPassword(value=>!value)} aria-label={showPassword?'Hide password':'Show password'}>◉</button></div>
    <div className="login-options"><label><input type="checkbox" checked={rememberMe} onChange={event=>setRememberMe(event.target.checked)}/> Remember me</label><span className="login-help-text">Contact your administrator if you need access.</span></div>
    {error&&<p className="login-error" role="alert">{error}</p>}
    <button className="button button-lime login-submit" type="submit" disabled={submitting}>{submitting?'Signing in…':'Log in'}</button>
  </form><div className="login-footnote">Secure sign-in · Connected to FraudGuard API</div></section></main>;
}

function NavBrand(){return <div className="login-brand"><span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M20 3 34 8v10c0 9-6 15-14 19C12 33 6 27 6 18V8z"/><path d="M13 20h14M15 15h10M15 25h10"/></svg></span><span>Fraud<span>Guard</span></span></div>}
