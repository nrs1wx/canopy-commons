import { useCallback, useState } from 'react';
import { ArrowRight, MapPin, Plus, Save, Trash2, X } from 'lucide-react';
import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { createRecord, deleteRecord, listRecords, updateRecord } from '../services/userData';
import { useData } from '../hooks/useData';
import Loading from '../components/Loading';
import { EmptyState, ErrorNotice } from '../components/Notice';

const emptySite = { name: '', habitat: 'Dry steppe', sunlight: 'full', moisture: 'low', soil: 'sandy loam', sizeM2: '', notes: '' };

function SiteForm({ initial, onCancel, onSave, saving }) {
  const [form, setForm] = useState(initial || emptySite);
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const submit = (event) => {
    event.preventDefault();
    const size = Number(form.sizeM2);
    if (form.name.trim().length < 2 || !Number.isFinite(size) || size <= 0) return;
    onSave({ ...form, name: form.name.trim(), sizeM2: size, notes: form.notes.trim() });
  };
  return <form className="site-form" onSubmit={submit}>
    <div className="modal-head"><div><span className="eyebrow">FIELD PROFILE</span><h2>{initial ? 'Update this site' : 'Describe your site'}</h2></div><button type="button" className="icon-button" onClick={onCancel} aria-label="Close"><X /></button></div>
    <label className="form-field"><span>Site name</span><input value={form.name} onChange={(event) => set('name', event.target.value)} required minLength={2} maxLength={64} placeholder="North slope patch" /></label>
    <div className="form-two-col"><label className="form-field"><span>Habitat type</span><select value={form.habitat} onChange={(event) => set('habitat', event.target.value)}>{['Dry steppe', 'Meadow edge', 'Foothill meadow', 'Foothill scrub', 'River margin', 'Woodland edge'].map((value) => <option key={value}>{value}</option>)}</select></label><label className="form-field"><span>Sunlight</span><select value={form.sunlight} onChange={(event) => set('sunlight', event.target.value)}><option value="full">Full sun</option><option value="part">Part sun</option><option value="shade">Shade</option></select></label></div>
    <div className="form-two-col"><label className="form-field"><span>Moisture</span><select value={form.moisture} onChange={(event) => set('moisture', event.target.value)}>{['low', 'medium', 'high'].map((value) => <option key={value}>{value}</option>)}</select></label><label className="form-field"><span>Soil texture</span><select value={form.soil} onChange={(event) => set('soil', event.target.value)}>{['sandy loam', 'loam', 'rocky', 'clay loam'].map((value) => <option key={value}>{value}</option>)}</select></label></div>
    <label className="form-field"><span>Area (m²)</span><input type="number" min="1" max="100000" value={form.sizeM2} onChange={(event) => set('sizeM2', event.target.value)} required placeholder="e.g. 48" /></label>
    <label className="form-field"><span>Notes <small>optional</small></span><textarea rows="3" maxLength="500" value={form.notes} onChange={(event) => set('notes', event.target.value)} placeholder="Drainage, neighboring plants, seasonal observations…" /></label>
    <div className="form-actions"><button type="button" className="button button-quiet" onClick={onCancel}>Cancel</button><button className="button button-dark" disabled={saving}>{saving ? 'Saving…' : 'Save site'} <Save size={15} /></button></div>
  </form>;
}

export default function SitesPage() {
  const { user } = useAuth();
  const [revision, setRevision] = useState(0); const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false); const [notice, setNotice] = useState(''); const [errorText, setErrorText] = useState('');
  const fetchSites = useCallback(() => listRecords(user.uid, 'sites'), [user.uid, revision]);
  const { data: sites, loading, error } = useData(fetchSites, `sites-${user.uid}-${revision}`);
  const save = async (site) => {
    setSaving(true); setErrorText(''); setNotice('');
    try {
      if (editing?.id) await updateRecord(user.uid, 'sites', editing.id, site);
      else await createRecord(user.uid, 'sites', site);
      setEditing(null); setRevision((value) => value + 1); setNotice(editing?.id ? 'Site profile updated.' : 'Site profile saved.');
    } catch (saveError) { setErrorText(saveError.message); }
    finally { setSaving(false); }
  };
  const remove = async (site) => {
    if (!window.confirm(`Delete “${site.name}”? Saved plans that reference this site will remain in your history.`)) return;
    try { await deleteRecord(user.uid, 'sites', site.id); setRevision((value) => value + 1); setNotice('Site profile deleted.'); }
    catch (deleteError) { setErrorText(deleteError.message); }
  };
  return <div className="content-page workspace-page"><div className="page-heading-row"><div><span className="eyebrow"><MapPin size={13} /> YOUR FIELD MAP / 04</span><h1>Places to <em>grow.</em></h1><p>Describe the conditions at each site. Your planting planner uses this profile to score seed accessions.</p></div><button className="button button-dark" onClick={() => setEditing({ ...emptySite })}><Plus size={16} /> Add a site</button></div>
    {notice && <div className="notice notice-success" role="status">{notice}</div>}{errorText && <ErrorNotice>{errorText}</ErrorNotice>}{error && <ErrorNotice>{error.message}</ErrorNotice>}
    {loading && !sites ? <Loading label="Loading your field map" /> : sites?.length ? <div className="site-grid">{sites.map((site, index) => <article className="site-card" key={site.id}><div className={`site-illustration site-illustration-${index % 3}`}><span className="site-illustration-index">SITE / {String(index + 1).padStart(2, '0')}</span><span className="site-hill site-hill-back" /><span className="site-hill site-hill-front" /><span className="site-pin"><MapPin size={16} /></span></div><div className="site-card-body"><div className="site-card-title"><div><span className="eyebrow">{site.habitat}</span><h2>{site.name}</h2></div><button className="icon-button" aria-label={`Delete ${site.name}`} onClick={() => remove(site)}><Trash2 size={16} /></button></div><div className="site-traits"><span>{site.sunlight === 'full' ? 'Full sun' : site.sunlight === 'part' ? 'Part sun' : 'Shade'}</span><span>{site.moisture} moisture</span><span>{site.soil}</span><span>{site.sizeM2} m²</span></div>{site.notes && <p className="site-notes">{site.notes}</p>}<div className="site-card-actions"><button className="text-button" onClick={() => setEditing(site)}>Edit profile</button><Link to={`/planner?site=${site.id}`} className="arrow-link">Plan this site <ArrowRight size={14} /></Link></div></div></article>)}</div> : <EmptyState eyebrow="NO SITES ON YOUR MAP" title="Start with a patch of ground.">Create a site profile to describe its light, soil and moisture. Then build a seed mix against those conditions.<button className="button button-dark" onClick={() => setEditing({ ...emptySite })}>Add your first site <Plus size={15} /></button></EmptyState>}
    {editing && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditing(null); }}><div className="modal-dialog" role="dialog" aria-modal="true" aria-label="Site profile"><SiteForm key={editing.id || 'new'} initial={editing.id ? editing : null} onCancel={() => setEditing(null)} onSave={save} saving={saving} /></div></div>}
  </div>;
}
