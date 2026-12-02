import { useCallback, useMemo } from 'react';
import { ArrowRight, ArrowUpRight, Leaf, MapPin, Sprout } from 'lucide-react';
import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { listRecords } from '../services/userData';
import { listAllPlants } from '../services/catalogApi';
import { useData } from '../hooks/useData';
import Loading from '../components/Loading';
import { ErrorNotice } from '../components/Notice';

export default function DashboardPage() {
  const { user } = useAuth();
  const loadWorkspace = useCallback(async (signal) => {
    const [sites, plans, plants] = await Promise.all([listRecords(user.uid, 'sites'), listRecords(user.uid, 'plans'), listAllPlants(signal)]);
    return { sites, plans, plants };
  }, [user.uid]);
  const { data, loading, error } = useData(loadWorkspace, `dashboard-${user.uid}`);
  const analysis = useMemo(() => {
    if (!data) return null;
    const plantById = new Map(data.plants.map((plant) => [plant.id, plant]));
    const plannedPlants = data.plans.flatMap((plan) => plan.accessionIds || []).map((id) => plantById.get(id)).filter(Boolean);
    const averageFit = data.plans.length ? Math.round(data.plans.reduce((sum, plan) => sum + (plan.score || 0), 0) / data.plans.length) : 0;
    const habitats = data.plants.reduce((counts, plant) => ({ ...counts, [plant.habitat]: (counts[plant.habitat] || 0) + 1 }), {});
    const bloomWindows = plannedPlants.reduce((counts, plant) => {
      const month = plant.bloom.split('–')[0]; counts[month] = (counts[month] || 0) + 1; return counts;
    }, {});
    return { catalogTotal: data.plants.length, plannedPlants, averageFit, habitats, bloomWindows };
  }, [data]);
  if (loading && !data) return <div className="content-page"><Loading label="Growing your dashboard" /></div>;
  if (error) return <div className="content-page"><ErrorNotice>{error.message}</ErrorNotice></div>;
  const maxHabitat = Math.max(1, ...Object.values(analysis?.habitats || {}));
  const maxBloom = Math.max(1, ...Object.values(analysis?.bloomWindows || {}));
  return <div className="content-page dashboard-page"><div className="dashboard-welcome"><div><span className="eyebrow">YOUR RESTORATION DESK / 06</span><h1>Good to see you, <em>{user.displayName?.split(' ')[0] || 'field steward'}.</em></h1><p>Here is the shape of your work, gathered in one place.</p></div><Link to="/planner" className="button button-dark"><Sprout size={16} /> New planting plan</Link></div>
    <section className="stat-grid"><article className="stat-card stat-card-dark"><span className="eyebrow">SEED BANK</span><strong>{analysis?.catalogTotal || 0}</strong><span>available accessions</span><Leaf className="stat-watermark" size={57} /></article><article className="stat-card"><span className="eyebrow">YOUR FIELD MAP</span><strong>{data?.sites.length || 0}</strong><span>saved site profiles</span><MapPin className="stat-watermark" size={54} /></article><article className="stat-card"><span className="eyebrow">PLANTING PLANS</span><strong>{data?.plans.length || 0}</strong><span>{analysis?.plannedPlants.length || 0} accession placements</span><Sprout className="stat-watermark" size={57} /></article><article className="stat-card"><span className="eyebrow">AVERAGE SITE FIT</span><strong>{analysis?.averageFit || 0}<small>/100</small></strong><span>across saved plans</span><span className="stat-watermark stat-score-mark">%</span></article></section>
    <div className="dashboard-panels"><section className="data-panel"><div className="panel-heading"><div><span className="eyebrow">SEED BANK MIX</span><h2>Accessions by habitat</h2></div><Link to="/plants" className="icon-link" aria-label="Explore seed bank"><ArrowUpRight size={17} /></Link></div><div className="bar-list">{Object.entries(analysis?.habitats || {}).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([habitat, count]) => <Link className="bar-row" to={`/plants?habitat=${encodeURIComponent(habitat)}`} key={habitat}><span>{habitat}</span><div className="bar-track"><i style={{ width: `${(count / maxHabitat) * 100}%` }} /></div><strong>{count}</strong></Link>)}</div><Link to="/plants" className="panel-foot-link">Explore all accessions <ArrowRight size={14} /></Link></section><section className="data-panel"><div className="panel-heading"><div><span className="eyebrow">YOUR PLANTING WORK</span><h2>Bloom windows in saved mixes</h2></div><Link to="/planner" className="icon-link" aria-label="Build a planting plan"><ArrowUpRight size={17} /></Link></div>{Object.keys(analysis?.bloomWindows || {}).length ? <div className="bloom-chart">{Object.entries(analysis.bloomWindows).sort((a, b) => a[0].localeCompare(b[0])).map(([month, count]) => <div className="bloom-column" key={month}><span className="bloom-value">{count}</span><div><i style={{ height: `${Math.max(12, (count / maxBloom) * 100)}%` }} /></div><span>{month}</span></div>)}</div> : <div className="chart-empty"><Sprout size={20} /><p>Save a plan to see its seasonal coverage here.</p><Link to="/planner">Build your first mix <ArrowRight size={13} /></Link></div>}<span className="panel-foot-note">Counts reflect accession entries across your saved plans.</span></section></div>
    <section className="recent-panel"><div className="panel-heading"><div><span className="eyebrow">RECENT PLANS</span><h2>Keep the work moving.</h2></div><Link to="/planner" className="arrow-link">New plan <ArrowRight size={14} /></Link></div>{data?.plans.length ? <div className="recent-list">{data.plans.slice(-3).reverse().map((plan) => <article className="recent-item" key={plan.id}><div className="recent-icon"><Sprout size={17} /></div><div><strong>{plan.siteName}</strong><span>{plan.accessions?.length || plan.accessionIds?.length || 0} accessions · {plan.fitLabel || 'Site fit'}</span></div><span className="recent-score">{plan.score}<small> / 100</small></span><Link to={`/sites`} className="recent-open" aria-label={`View site for ${plan.siteName}`}><ArrowUpRight size={15} /></Link></article>)}</div> : <p className="recent-empty">No planting plans yet. Add a site and start composing a seed community.</p>}</section>
  </div>;
}
