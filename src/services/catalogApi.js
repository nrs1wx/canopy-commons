import { seedPlants } from '../data/seedPlants';

// Extended asynchronous Fake API backed by IndexedDB. The UI sends the same query
// parameters a remote endpoint would accept; filtering, sorting and pagination live here.
const DB_NAME = 'canopy-commons-api';
const DB_VERSION = 1;
const STORE = 'plant-accessions';
const responseCache = new Map();
let databasePromise;
let seedPromise;

function openDatabase() {
  if (!('indexedDB' in window)) return Promise.reject(new Error('This browser does not support the Canopy offline catalog.'));
  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(STORE)) database.createObjectStore(STORE, { keyPath: 'id' });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Could not open the local catalog.'));
    });
  }
  return databasePromise;
}

function runTransaction(mode, operation) {
  return openDatabase().then((database) => new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE, mode);
    const store = transaction.objectStore(STORE);
    const result = operation(store);
    transaction.oncomplete = () => resolve(result?.result);
    transaction.onerror = () => reject(transaction.error || new Error('Catalog request failed.'));
    transaction.onabort = () => reject(transaction.error || new Error('Catalog request was cancelled.'));
  }));
}

async function ensureSeeded() {
  if (!seedPromise) {
    seedPromise = runTransaction('readonly', (store) => store.count()).then(async (count) => {
      if (count >= 100) return;
      await runTransaction('readwrite', (store) => {
        seedPlants.forEach((plant) => store.put(plant));
      });
    }).catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}

function asParams(query) {
  return query instanceof URLSearchParams ? new URLSearchParams(query) : new URLSearchParams(query || {});
}

function matches(plant, params) {
  const q = (params.get('q') || '').trim().toLowerCase();
  const textMatch = !q || `${plant.common} ${plant.scientific} ${plant.ecoregion} ${plant.accession}`.toLowerCase().includes(q);
  const fields = ['habitat', 'sunlight', 'moisture', 'soil', 'flowerColor', 'difficulty', 'ecoregion'];
  return textMatch && fields.every((field) => !params.get(field) || params.get(field) === plant[field]);
}

async function pause(signal) {
  await new Promise((resolve) => window.setTimeout(resolve, 180));
  if (signal?.aborted) throw new DOMException('Request cancelled', 'AbortError');
}

/** List schema: { items, total, page, pageSize, totalPages }. */
export async function listPlants(query = new URLSearchParams(), signal) {
  const params = asParams(query);
  await ensureSeeded();
  await pause(signal);
  const cacheKey = params.toString();
  const cached = responseCache.get(cacheKey);
  if (cached && Date.now() - cached.at < 20_000) return cached.value;

  const allPlants = await runTransaction('readonly', (store) => store.getAll());
  const filtered = allPlants.filter((plant) => matches(plant, params));
  const sort = params.get('sort') || 'common';
  const order = params.get('order') === 'desc' ? -1 : 1;
  filtered.sort((a, b) => {
    const left = a[sort] ?? '';
    const right = b[sort] ?? '';
    return (typeof left === 'number' && typeof right === 'number'
      ? left - right
      : String(left).localeCompare(String(right))) * order;
  });

  const total = filtered.length;
  const pageSize = Math.min(48, Math.max(1, Number(params.get('pageSize')) || 12));
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(totalPages, Math.max(1, Number(params.get('page')) || 1));
  const value = { items: filtered.slice((page - 1) * pageSize, page * pageSize), total, page, pageSize, totalPages };
  responseCache.set(cacheKey, { at: Date.now(), value });
  if (responseCache.size > 120) responseCache.delete(responseCache.keys().next().value);
  return value;
}

/** Details schema: one seed accession with at least seven useful site and ecology fields. */
export async function getPlant(id, signal) {
  await ensureSeeded();
  await pause(signal);
  if (!id || !/^lot-\d{3}$/.test(id)) return null;
  return (await runTransaction('readonly', (store) => store.get(id))) || null;
}

export async function listAllPlants(signal) {
  const result = await listPlants(new URLSearchParams({ page: '1', pageSize: '48' }), signal);
  const pages = await Promise.all(Array.from({ length: Math.ceil(result.total / 48) - 1 }, (_, index) =>
    listPlants(new URLSearchParams({ page: String(index + 2), pageSize: '48' }), signal)));
  return [...result.items, ...pages.flatMap((page) => page.items)];
}
