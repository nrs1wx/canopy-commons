import { Search, SlidersHorizontal, X } from 'lucide-react';

const options = {
  habitat: ['Dry steppe', 'Meadow edge', 'Foothill meadow', 'Foothill scrub', 'River margin', 'Woodland edge'],
  sunlight: ['full', 'part'],
  moisture: ['low', 'medium', 'high'],
  soil: ['sandy loam', 'loam', 'rocky', 'clay loam'],
  flowerColor: ['white', 'yellow', 'violet', 'blue', 'pink', 'red', 'silver', 'green'],
  difficulty: ['Easy', 'Steady', 'Specialist'],
  ecoregion: ['Ili foothills', 'Northern Tian Shan', 'Saryarka steppe', 'River terrace'],
};

const labels = { habitat: 'Habitat', sunlight: 'Light', moisture: 'Moisture', soil: 'Soil', flowerColor: 'Bloom colour', difficulty: 'Care level', ecoregion: 'Seed origin' };

export default function PlantFilters({ params, onChange, search, onSearch, sort, onSort, pageSize, onPageSize }) {
  const activeCount = [...params.keys()].filter((key) => !['q', 'sort', 'order', 'page', 'pageSize'].includes(key)).length;
  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    next.set('page', '1');
    onChange(next);
  };
  const clear = () => {
    const next = new URLSearchParams();
    if (search) next.set('q', search);
    next.set('sort', sort);
    next.set('pageSize', pageSize);
    onChange(next);
  };
  return <section className="filter-panel" aria-label="Seed bank search and filters">
    <div className="filter-panel-top"><div><span className="eyebrow"><SlidersHorizontal size={13} /> Field search</span><h2>Find a good fit</h2></div><span className="filter-count">{activeCount ? `${activeCount} filters on` : '7 field filters'}</span></div>
    <label className="search-field"><Search size={18} /><input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search by common name, Latin name, or seed origin" aria-label="Search the seed bank" />{search && <button type="button" aria-label="Clear search" onClick={() => onSearch('')}><X size={16} /></button>}</label>
    <div className="filter-grid">
      {Object.entries(options).map(([key, values]) => <label className="select-field" key={key}><span>{labels[key]}</span><select value={params.get(key) || ''} onChange={(event) => setFilter(key, event.target.value)}><option value="">Any {labels[key].toLowerCase()}</option>{values.map((value) => <option value={value} key={value}>{value === 'full' ? 'Full sun' : value === 'part' ? 'Part sun' : value}</option>)}</select></label>)}
      <label className="select-field"><span>Sort by</span><select value={sort} onChange={(event) => onSort(event.target.value)}><option value="common">Common name</option><option value="heightCm">Mature height</option><option value="collectionYear">Collection year</option><option value="ecoregion">Seed origin</option></select></label>
      <label className="select-field"><span>Per page</span><select value={pageSize} onChange={(event) => onPageSize(event.target.value)}><option value="12">12 accessions</option><option value="24">24 accessions</option><option value="48">48 accessions</option></select></label>
    </div>
    {activeCount > 0 && <button className="clear-filters" onClick={clear}><X size={14} /> Clear filters</button>}
  </section>;
}
