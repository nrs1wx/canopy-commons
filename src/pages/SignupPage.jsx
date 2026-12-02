import { useState } from 'react';
import { ArrowRight, Check, LockKeyhole, Sprout } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { firebaseReady } from '../services/firebase';
import { ErrorNotice } from '../components/Notice';

const passwordRules = [
  { label: 'At least 8 characters', test: (value) => value.length >= 8 },
  { label: 'One number', test: (value) => /\d/.test(value) },
  { label: 'One special character', test: (value) => /[^A-Za-z0-9]/.test(value) },
];

export default function SignupPage() {
  const [name, setName] = useState(''); const [email, setEmail] = useState('');
  const [password, setPassword] = useState(''); const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const { signUp } = useAuth(); const navigate = useNavigate();
  const validPassword = passwordRules.every((rule) => rule.test(password));
  const submit = async (event) => {
    event.preventDefault(); setError('');
    if (!validPassword) return setError('Choose a password with at least 8 characters, one number and one special character.');
    if (password !== confirmation) return setError('The passwords do not match.');
    setBusy(true);
    try { await signUp({ name: name.trim(), email: email.trim(), password }); navigate('/dashboard', { replace: true }); }
    catch (signupError) { setError(signupError.message); }
    finally { setBusy(false); }
  };
  return <div className="auth-page"><section className="auth-card"><div className="auth-emblem"><Sprout size={23} /></div><span className="eyebrow">MAKE A LITTLE ROOM</span><h1>Begin your<br /><em>field journal.</em></h1><p className="auth-intro">Create a private workspace for your plots, accessions and restoration plans.</p>{!firebaseReady && <div className="notice notice-info"><p>Firebase setup is required before account creation. Add your project credentials to <code>.env</code>.</p></div>}{error && <ErrorNotice>{error}</ErrorNotice>}<form className="form-stack" onSubmit={submit}><label className="form-field"><span>Your name</span><input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required minLength={2} placeholder="Name" /></label><label className="form-field"><span>Email address</span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required placeholder="you@example.com" /></label><label className="form-field"><span>Password</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" required minLength={8} placeholder="Create a password" /></label><div className="password-rules">{passwordRules.map((rule) => <span className={rule.test(password) ? 'rule-met' : ''} key={rule.label}><Check size={13} /> {rule.label}</span>)}</div><label className="form-field"><span>Confirm password</span><input type="password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="new-password" required placeholder="Repeat password" /></label><button className="button button-dark button-full" disabled={busy}>{busy ? 'Creating workspace…' : 'Create account'} <ArrowRight size={16} /></button></form><p className="auth-switch">Already have a workspace? <Link to="/login">Sign in</Link></p><div className="auth-privacy"><LockKeyhole size={14} /> Your personal records are stored under your account.</div></section><aside className="auth-aside auth-aside-signup"><span className="eyebrow">SMALL PATCHES MATTER</span><p>Make space for a more diverse, more resilient community of plants.</p><span className="auth-quote-credit">ONE SITE AT A TIME</span><div className="auth-aside-graphic"><i /><i /><i /><span>field<br />notes</span></div></aside></div>;
}
