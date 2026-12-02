import { useState } from 'react';
import { ArrowRight, LockKeyhole, Sprout } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { firebaseReady } from '../services/firebase';
import { ErrorNotice } from '../components/Notice';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try { await signIn(email.trim(), password); navigate(location.state?.from || '/dashboard', { replace: true }); }
    catch (loginError) { setError(loginError.message); }
    finally { setBusy(false); }
  };
  return <div className="auth-page"><section className="auth-card"><div className="auth-emblem"><Sprout size={23} /></div><span className="eyebrow">WELCOME BACK</span><h1>Return to your<br /><em>living landscape.</em></h1><p className="auth-intro">Sign in to revisit your sites, saved accessions and planting plans.</p>{!firebaseReady && <div className="notice notice-info"><p>Firebase setup is required for accounts. Copy <code>.env.example</code> to <code>.env</code> and add your web app credentials.</p></div>}{error && <ErrorNotice>{error}</ErrorNotice>}<form className="form-stack" onSubmit={submit}><label className="form-field"><span>Email address</span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required placeholder="you@example.com" /></label><label className="form-field"><span>Password</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required placeholder="Your password" /></label><button className="button button-dark button-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={16} /></button></form><p className="auth-switch">New to the studio? <Link to="/signup">Create an account</Link></p><div className="auth-privacy"><LockKeyhole size={14} /> Your saved sites and plans are private to your account.</div></section><aside className="auth-aside"><span className="eyebrow">A PLACE TO KEEP GROWING</span><p>“The right plant in the right place is where restoration becomes possible.”</p><span className="auth-quote-credit">FIELD NOTE / 01</span><div className="auth-aside-graphic"><i /><i /><i /><span>local<br />roots</span></div></aside></div>;
}
