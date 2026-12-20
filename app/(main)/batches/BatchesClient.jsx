'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight, FilterX, Search, SlidersHorizontal } from 'lucide-react';
import { BatchCard } from '@/components/BatchCard';
import { EmptyState, Spinner } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import { CATEGORIES, DISTRICTS } from '@/lib/constants';

const SORTS = [
  { value: 'latest', label: 'Newest first' },
  { value: 'harvest', label: 'Harvest Date: Soonest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
];

export const BatchesClient = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useMemo(() => Object.fromEntries(searchParams.entries()), [searchParams]);

  const [searchInput, setSearchInput] = useState(params.search || '');
  const [data, setData] = useState({ batches: [], total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setSearchInput(params.search || '');
  }, [params.search]);

  const updateParams = useCallback(
    (changes) => {
      const next = new URLSearchParams(searchParams.toString());
      Object.entries(changes).forEach(([k, v]) => {
        if (v === '' || v === undefined || v === null) next.delete(k);
        else next.set(k, String(v));
      });
      const qs = next.toString();
      router.push(qs ? `/batches?${qs}` : '/batches', { scroll: false });
    },
    [router, searchParams]
  );

  const queryString = useMemo(() => {
    const q = new URLSearchParams();
    if (params.search) q.set('search', params.search);
    if (params.category) q.set('category', params.category);
    if (params.district) q.set('district', params.district);
    if (params.sort) q.set('sort', params.sort);
    q.set('page', params.page || '1');
    q.set('limit', '9');
    return q.toString();
  }, [params]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError('');
    apiFetch(`/api/batches?${queryString}`, { auth: false })
      .then((res) => {
        if (alive) setData(res);
      })
      .catch((err) => {
        if (alive) setError(err.message || 'Could not load harvests');
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [queryString]);

  const onSearch = (e) => {
    e.preventDefault();
    updateParams({ search: searchInput.trim(), page: 1 });
  };

  const clearFilters = () => {
    setSearchInput('');
    router.push('/batches', { scroll: false });
  };

  const hasFilters = Boolean(params.search || params.category || params.district || params.sort);
  const page = Number(data.page || params.page || 1);
  const totalPages = Number(data.totalPages || 1);

  return (
    <div className="grain min-h-[70vh] py-10 sm:py-14">
      <div className="container-x">
        <div className="max-w-2xl">
          <p className="eyebrow">Harvest marketplace</p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-forest sm:text-5xl">Harvest Batches</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            Browse every open harvest lot across Bangladesh. Search by crop or title, filter by category and district, and pre-order straight from the farmer group.
          </p>
        </div>

        {/* Filters */}
        <div className="card mt-8 p-4 sm:p-5">
          <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr_1fr_1fr_auto]">
            <form onSubmit={onSearch} className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                className="input pl-10 pr-20"
                placeholder="Search by batch title or crop..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                aria-label="Search batches"
              />
              <button type="submit" className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-forest px-3 py-1.5 text-xs font-bold text-white hover:bg-forest-light">
                Search
              </button>
            </form>

            <select
              className="input"
              value={params.category || ''}
              onChange={(e) => updateParams({ category: e.target.value, page: 1 })}
              aria-label="Filter by category"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>

            <select
              className="input"
              value={params.district || ''}
              onChange={(e) => updateParams({ district: e.target.value, page: 1 })}
              aria-label="Filter by district"
            >
              <option value="">All Districts</option>
              {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>

            <select
              className="input"
              value={params.sort || 'latest'}
              onChange={(e) => updateParams({ sort: e.target.value === 'latest' ? '' : e.target.value, page: 1 })}
              aria-label="Sort batches"
            >
              {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>

            <button
              type="button"
              onClick={clearFilters}
              disabled={!hasFilters}
              className="btn-outline whitespace-nowrap"
              title="Clear all filters"
            >
              <FilterX className="h-4 w-4" /> Clear
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs font-semibold text-muted">
            <span className="inline-flex items-center gap-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {loading ? 'Searching harvests...' : `${data.total} harvest batch${data.total === 1 ? '' : 'es'} found`}
            </span>
            {params.search && <span>Search: “{params.search}”</span>}
          </div>
        </div>

        {/* Results */}
        <div className="mt-8">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="overflow-hidden rounded-2xl border border-line bg-paper">
                  <div className="skeleton h-48 rounded-none" />
                  <div className="space-y-3 p-5">
                    <div className="skeleton h-3 w-24" />
                    <div className="skeleton h-6 w-4/5" />
                    <div className="skeleton h-3 w-1/2" />
                    <div className="skeleton h-10 w-full rounded-xl" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <EmptyState
              title="Could not load harvests"
              text={error}
              action={<button onClick={() => updateParams({ page: page })} className="btn-primary">Try again</button>}
            />
          ) : data.batches.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No matching harvests"
              text="Try a different crop, category or district, or clear the filters to see all open batches."
              action={<button type="button" onClick={clearFilters} className="btn-primary">Clear Filters</button>}
            />
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {data.batches.map((b, i) => (
                  <BatchCard key={b._id} batch={b} index={i} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => updateParams({ page: page - 1 })}
                    className="btn-outline btn-sm"
                  >
                    <ChevronLeft className="h-4 w-4" /> Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => updateParams({ page: n })}
                      className={`h-9 w-9 rounded-full text-sm font-bold transition ${
                        n === page ? 'bg-forest text-white' : 'border border-line bg-paper text-forest hover:bg-sand'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => updateParams({ page: page + 1 })}
                    className="btn-outline btn-sm"
                  >
                    Next <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
              {loading && <div className="sr-only"><Spinner /> Loading</div>}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
