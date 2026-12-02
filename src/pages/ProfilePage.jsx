import { useCallback, useMemo, useState } from 'react';
import { ArrowRight, Heart, Leaf, Mail, MapPin, Save, Sprout } from 'lucide-react';
import { Link } from 'react-router';
import { updateProfile } from 'firebase/auth';
import { auth } from '../services/firebase';
import { getUserProfile, listRecords, updateUserProfile } from '../services/userData';
import { listAllPlants } from '../services/catalogApi';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { useData } from '../hooks/useData';
import PlantCard from '../components/PlantCard';
import Loading from '../components/Loading';
import { ErrorNotice } from '../components/Notice';

export default function ProfilePage() {
  const { user } = useAuth(); const { ids, toggle } = useFavorites();
  const [editing, setEditing] = useState(false); const [name, setName] = useState(user.displayName || '');
  const [notice, setNotice] = useState(''); const [errorText, setErrorText] = useState(''); const [saving, setSaving] = useState(false);
  const loadProfile = useCallback(async (signal) => {
    const [profile, sites, plans, plants] = await Promise.all([getUserProfile(user.uid), listRecords(user.uid, 'sites'), listRecords(user.uid, 'plans'), listAllPlants(signal)]);
    return { profile, sites, plans, plants };
  }, [user.uid]);
  const { data, loading, error } = useData(loadProfile, `profile-${user.uid}`);
  const favoritePlants = useMemo(() => (data?.plants || []).filter((plant) => ids.includes(plant.id)), [data, ids]);
  const submit = async (event) => {
    event.preventDefault(); if (name.trim().length < 2) return setErrorText('Use at least two characters for your name.');
    setSaving(true); setErrorText(''); setNotice('');
    try {
      await updateUserProfile(user.uid, { displayName: name.trim() });
      if (auth?.currentUser) await updateProfile(auth.currentUser, { displayName: name.trim() });
      setEditing(false); setNotice('Profile updated.');
    } catch (saveError) { setErrorText(saveError.message); }
    finally { setSaving(false); }
  };
  if (loading && !data) return <div className="content-page"><Loading label="Opening your field journal" /></div>;
  if (error) return <div className="content-page"><ErrorNotice>{error.message}</ErrorNotice></div>;
  return <div className="content-page profile-page"><div className="page-heading-row"><div><span className="eyebrow">YOUR FIELD JOURNAL / 07</span><h1>A record of <em>care.</em></h1><p>Your account, saved accessions, sites and planting history.</p></div><span className="profile-avatar">{(user.displayName || user.email || 'C').slice(0, 1).toUpperCase()}</span></div>{notice && <div className="notice notice-success">{notice}</div>}{errorText && <ErrorNotice>{errorText}</ErrorNotice>}
    <div className="profile-layout"><section className="profile-details-card"><div className="panel-heading"><div><span className="eyebrow">ACCOUNT DETAILS</span><h2>Field steward</h2></div><button className="text-button" onClick={() => { setName(user.displayName || ''); setEditing((value) => !value); }}>{editing ? 'Cancel' : 'Edit profile'}</button></div>{editing ? <form className="form-stack" onSubmit={submit}><label className="form-field"><span>Display name</span><input value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={80} required /></label><button className="button button-dark" disabled={saving}>{saving ? 'Saving…' : 'Save profile'} <Save size={14} /></button></form> : <div className="profile-info"><div><span><Sprout size={15} /> NAME</span><strong>{data.profile?.displayName || user.displayName || 'Field steward'}</strong></div><div><span><Mail size={15} /> EMAIL</span><strong>{data.profile?.email || user.email}</strong></div><div><span><Leaf size={15} /> MEMBER SINCE</span><strong>{data.profile?.createdAt?.toDate ? data.profile.createdAt.toDate().toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : 'Today'}</strong></div></div>}<div className="privacy-note"><span className="privacy-dot" /> Private workspace <span>Saved under your account</span></div></section><section className="profile-activity-card"><span className="eyebrow">YOUR WORK, SO FAR</span><div className="profile-metrics"><div><strong>{data.sites.length}</strong><span>sites mapped</span></div><div><strong>{data.plans.length}</strong><span>planting plans</span></div><div><strong>{ids.length}</strong><span>saved accessions</span></div></div><Link to="/dashboard" className="panel-foot-link">Open your dashboard <ArrowRight size={14} /></Link></section></div>
    <section className="favorite-section"><div className="section-heading"><div><span className="eyebrow"><Heart size={13} /> YOUR PERSONAL SEED BANK</span><h2>Saved <em>accessions.</em></h2></div><Link to="/plants" className="arrow-link">Explore the catalog <ArrowRight size={14} /></Link></div>{favoritePlants.length ? <div className="plant-grid">{favoritePlants.map((plant) => <PlantCard key={plant.id} plant={plant} />)}</div> : <div className="profile-empty"><MapPin size={21} /><div><strong>No saved accessions yet</strong><span>Save accessions from the seed bank to keep them with your account.</span></div><Link to="/plants" className="text-button">Browse accessions <ArrowRight size={13} /></Link></div>}</section>
    <section className="profile-plan-list"><div className="panel-heading"><div><span className="eyebrow">PLANTING HISTORY</span><h2>Recent restoration plans</h2></div><Link to="/planner" className="text-button">New plan <ArrowRight size={13} /></Link></div>{data.plans.length ? data.plans.slice().reverse().slice(0, 4).map((plan) => <div className="profile-plan-row" key={plan.id}><div className="recent-icon"><Sprout size={16} /></div><div><strong>{plan.siteName}</strong><span>{plan.accessions?.length || 0} accessions · {plan.fitLabel}</span></div><strong className="plan-fit-score">{plan.score}/100</strong></div>) : <p className="recent-empty">Plans you save in the restoration studio will appear here.</p>}</section>
  </div>;
}
