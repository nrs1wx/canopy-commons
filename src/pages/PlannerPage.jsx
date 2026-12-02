import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Plus, Sprout, Trash2 } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { createRecord, listRecords } from '../services/userData';
import { listAllPlants } from '../services/catalogApi';
import { useData } from '../hooks/useData';
import { useRestorePlanner } from '../hooks/useRestorePlanner';
import Loading from '../components/Loading';
import { EmptyState, ErrorNotice } from '../components/Notice';

export default function PlannerPage() {
  const { user } = useAuth(); const [searchParams, setSearchParams] = useSearchParams();
  const [siteId, setSiteId] = useState(searchParams.get('site') || ''); const [plantId, setPlantId] = useState('');
  const [selectedIds, setSelectedIds] = useState([]); const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(''); const [errorText, setErrorText] = useState('');
  const loadSites = useCallback(() => listRecords(user.uid, 'sites'), [user.uid]);
  const loadPlants = useCallback((signal) => listAllPlants(signal), []);
  const { data: sites, loading: sitesLoading, error: sitesError } = useData(loadSites, `planner-sites-${user.uid}`);
  const { data: plants, loading: plantsLoading, error: plantsError } = useData(loadPlants, 'planner-catalog');
  useEffect(() => {
    if (sites?.length && !sites.some((site) => site.id === siteId)) setSiteId(sites[0].id);
  }, [sites, siteId]);
  useEffect(() => { if (siteId && searchParams.get('site') !== siteId) { const next = new URLSearchParams(searchParams); next.set('site', siteId); setSearchParams(next, { replace: true }); } }, [siteId, searchParams, setSearchParams]);

  const site = sites?.find((candidate) => candidate.id === siteId);
  const accessions = useMemo(() => (plants || []).filter((plant) => selectedIds.includes(plant.id)), [plants, selectedIds]);
  const assessment = useRestorePlanner(site, accessions);
  const addAccession = () => {
    if (!plantId || selectedIds.includes(plantId)) return;
    setSelectedIds((current) => [...current, plantId]); setPlantId(''); setNotice('');
  };
  const savePlan = async () => {
    if (!site || accessions.length < 2) return;
    setSaving(true); setErrorText(''); setNotice('');
    try {
      await createRecord(user.uid, 'plans', {
        siteId: site.id, siteName: site.name, siteHabitat: site.habitat,
        accessionIds: accessions.map((plant) => plant.id),
        accessions: accessions.map((plant) => ({ id: plant.id, common: plant.common, scientific: plant.scientific, bloom: plant.bloom, habitat: plant.habitat })),
        score: assessment.score, fitLabel: assessment.label,
        genusCount: assessment.genusCount, bloomCoverage: assessment.bloomCoverage,
        areaM2: site.sizeM2,
      });
      setNotice(`Plan saved for ${site.name}. Your site dashboard now includes this mix.`);
    } catch (saveError) { setErrorText(saveError.message); }
    finally { setSaving(false); }
  };
  if (sitesLoading || plantsLoading) return <div className="content-page"><Loading label="Preparing your restoration planner" /></div>;
  if (sitesError || plantsError) return <div className="content-page"><ErrorNotice>{sitesError?.message || plantsError?.message}</ErrorNotice></div>;
  if (!sites?.length) return <div className="content-page"><EmptyState eyebrow="A SITE COMES FIRST" title="Add a field profile before planning.">The fit score needs real site conditions to compare with your seed accessions.<Link className="button button-dark" to="/sites">Create a site <ArrowRight size={15} /></Link></EmptyState></div>;
  return <div className="content-page planner-page"><div className="page-heading-row"><div><span className="eyebrow"><Sprout size={13} /> RESTORATION STUDIO / 05</span><h1>Compose a <em>community.</em></h1><p>Connect a real site profile with a diverse mix of seed accessions and review how the pairing performs.</p></div><div className="planner-step">FIELD WORKFLOW <span>02 / 03</span></div></div>
    {notice && <div className="notice notice-success" role="status"><Check size={16} /> {notice}</div>}{errorText && <ErrorNotice>{errorText}</ErrorNotice>}
    <div className="planner-layout"><section className="planner-builder"><div className="planner-section-head"><span className="step-badge">01</span><div><span className="eyebrow">CHOOSE A SITE</span><h2>Where will it grow?</h2></div></div><label className="form-field"><span>Saved site profile</span><select value={siteId} onChange={(event) => setSiteId(event.target.value)}>{sites.map((item) => <option value={item.id} key={item.id}>{item.name} · {item.habitat}</option>)}</select></label>{site && <div className="site-summary"><span>{site.sunlight === 'full' ? 'Full sun' : site.sunlight === 'part' ? 'Part sun' : 'Shade'}</span><span>{site.moisture} moisture</span><span>{site.soil}</span><span>{site.sizeM2} m²</span></div>}
      <div className="planner-section-head planner-second-head"><span className="step-badge">02</span><div><span className="eyebrow">ADD SEED ACCESSIONS</span><h2>Build a mixed planting.</h2></div></div><div className="add-plant-row"><label className="form-field"><span>Seed bank accession</span><select value={plantId} onChange={(event) => setPlantId(event.target.value)}><option value="">Choose a seed accession…</option>{plants.filter((plant) => !selectedIds.includes(plant.id)).map((plant) => <option value={plant.id} key={plant.id}>{plant.common} · {plant.accession} · {plant.ecoregion}</option>)}</select></label><button className="button button-outline" onClick={addAccession} disabled={!plantId}><Plus size={15} /> Add</button></div>
      {accessions.length ? <div className="selected-accessions">{accessions.map((plant) => <div className="selected-plant" key={plant.id}><div className={`mini-bloom mini-${plant.flowerColor}`}><span>✳</span></div><div><strong>{plant.common}</strong><span>{plant.scientific} · {plant.bloom}</span></div><button className="icon-button" aria-label={`Remove ${plant.common}`} onClick={() => setSelectedIds((current) => current.filter((id) => id !== plant.id))}><Trash2 size={15} /></button></div>)}</div> : <p className="selection-empty">Your planting mix will appear here as you add accessions.</p>}
      <button className="button button-dark button-full save-plan-button" onClick={savePlan} disabled={saving || !site || accessions.length < 2}>{saving ? 'Saving plan…' : 'Save this planting plan'} <ArrowRight size={16} /></button><p className="form-hint">Choose at least two accessions to make a community plan.</p>
    </section><aside className="assessment-card"><span className="eyebrow">SITE-FIT REVIEW</span><h2>A community that<br /><em>works together.</em></h2><div className="score-ring" style={{ '--score': `${assessment.score * 3.6}deg` }}><div><strong>{assessment.score}</strong><span>FIT SCORE</span></div></div><span className={`fit-pill fit-${assessment.score >= 86 ? 'high' : assessment.score >= 68 ? 'mid' : 'low'}`}>{assessment.label}</span><p className="assessment-copy">A planning signal based on the site's light, moisture, soil texture and habitat profile.</p><div className="assessment-metrics"><div><strong>{assessment.genusCount}</strong><span>distinct genera</span></div><div><strong>{assessment.bloomCoverage}</strong><span>bloom windows</span></div></div>{assessment.recommendations.length > 0 && <div className="recommendations"><span className="eyebrow">FIELD CHECKS</span>{assessment.recommendations.map((recommendation) => <p key={recommendation}>{recommendation}</p>)}</div>}<p className="assessment-caveat">Illustrative scoring only. Review regional ecology before field use.</p></aside></div>
  </div>;
}
