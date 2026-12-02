import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Leaf } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { listPlants } from '../services/catalogApi';
import { useData } from '../hooks/useData';
import { useDebounce } from '../hooks/useDebounce';
import PlantFilters from '../components/PlantFilters';
import PlantCard from '../components/PlantCard';
import Loading from '../components/Loading';
import { EmptyState, ErrorNotice } from '../components/Notice';

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestKey = searchParams.toString();
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const debouncedSearch = useDebounce(search, 350);
  const sort = searchParams.get('sort') || 'common';
  const pageSize = searchParams.get('pageSize') || '12';

  useEffect(() => { setSearch(searchParams.get('q') || ''); }, [searchParams.get('q')]);
  useEffect(() => {
    if ((searchParams.get('q') || '') === debouncedSearch) return;
    const next = new URLSearchParams(searchParams);
    if (debouncedSearch) next.set('q', debouncedSearch); else next.delete('q');
    next.set('page', '1');
    setSearchParams(next, { replace: true });
  }, [debouncedSearch, searchParams, setSearchParams]);

  const fetchPage = useCallback((signal) => listPlants(new URLSearchParams(requestKey), signal), [requestKey]);
  const { data, loading, error } = useData(fetchPage, requestKey);
  const paramsForFilters = useMemo(() => new URLSearchParams(searchParams), [requestKey]);
  const updateParams = useCallback((next) => {
    next.set('page', '1');
    setSearchParams(next);
  }, [setSearchParams]);
  const setSort = (value) => { const next = new URLSearchParams(searchParams); next.set('sort', value); next.set('order', 'asc'); updateParams(next); };
  const setPageSize = (value) => { const next = new URLSearchParams(searchParams); next.set('pageSize', value); updateParams(next); };
  const goPage = (value) => { const next = new URLSearchParams(searchParams); next.set('page', String(value)); setSearchParams(next); window.scrollTo({ top: 260, behavior: 'smooth' }); };

  return <div className="catalog-page content-page"><div className="page-heading-row"><div><span className="eyebrow"><Leaf size={13} /> THE SEED BANK / 03</span><h1>Find your <em>community.</em></h1><p>Search seed accessions by name or match them to the conditions on your site.</p></div><div className="catalog-count"><strong>{data?.total ?? '—'}</strong><span>seed accessions<br />in the starter bank</span></div></div>
    <PlantFilters params={paramsForFilters} search={search} onSearch={setSearch} sort={sort} onSort={setSort} pageSize={pageSize} onPageSize={setPageSize} onChange={updateParams} />
    {error && <ErrorNotice>{error.message}</ErrorNotice>}
    <div className="results-heading"><div><span className="eyebrow">ACCESSIONS</span><h2>{loading && !data ? 'Gathering field notes…' : `${data?.total ?? 0} ${data?.total === 1 ? 'result' : 'results'}`}</h2></div><span className="results-page">Page {data?.page ?? 1} of {data?.totalPages ?? 1}</span></div>
    {loading && !data ? <Loading label="Searching the seed bank" /> : data?.items.length ? <><div className="plant-grid">{data.items.map((plant) => <PlantCard key={plant.id} plant={plant} />)}</div><div className="pagination"><button className="page-button" disabled={data.page <= 1} onClick={() => goPage(data.page - 1)}><ArrowLeft size={15} /> Previous</button><div className="page-numbers">{Array.from({ length: Math.min(5, data.totalPages) }, (_, index) => { const number = Math.min(Math.max(1, data.page - 2) + index, data.totalPages); return <button className={number === data.page ? 'page-number current' : 'page-number'} key={number} onClick={() => goPage(number)}>{number}</button>; })}</div><button className="page-button" disabled={data.page >= data.totalPages} onClick={() => goPage(data.page + 1)}>Next <ArrowRight size={15} /></button></div></> : <EmptyState eyebrow="NO MATCHING ACCESSIONS" title="Try a different field note.">Clear a filter or change your search to find a wider range of seed bank records.<button className="button button-dark" onClick={() => { setSearch(''); setSearchParams({ page: '1', pageSize }); }}>Clear search <ArrowRight size={15} /></button></EmptyState>}
    <p className="data-caveat">Catalog traits are illustrative class-project seed-bank data. Confirm provenance and ecological suitability before any real-world planting.</p>
  </div>;
}
