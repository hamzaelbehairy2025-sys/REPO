'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, SlidersHorizontal, X, ChevronDown, Loader2,
  Grid3X3, List, ChevronLeft, ChevronRight,
} from 'lucide-react';
import ProductCard from '@/components/product/ProductCard';
import api from '@/lib/api';

const SORT_OPTIONS = [
  { value: 'createdAt:DESC', label: 'sortNewest' },
  { value: 'createdAt:ASC', label: 'sortOldest' },
  { value: 'price:ASC', label: 'sortPriceAsc' },
  { value: 'price:DESC', label: 'sortPriceDesc' },
  { value: 'salesCount:DESC', label: 'sortPopular' },
  { value: 'averageRating:DESC', label: 'sortRating' },
];

const TYPE_OPTIONS = [
  'premade', 'custom', 'plugin', 'map', 'texture_pack', 'service',
];

export default function ProductsClient() {
  const t = useTranslations('products');
  const searchParams = useSearchParams();
  const router = useRouter();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [sort, setSort] = useState('createdAt:DESC');
  const [type, setType] = useState(searchParams.get('type') || '');
  const [categoryId, setCategoryId] = useState(searchParams.get('categoryId') || '');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [page, setPage] = useState(1);
  const [filterOpen, setFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [sortBy, sortOrder] = sort.split(':');

  const queryParams = {
    search: search || undefined,
    type: type || undefined,
    categoryId: categoryId || undefined,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    sortBy,
    sortOrder,
    page,
    limit: 12,
    status: 'active',
  };

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['products', queryParams],
    queryFn: () => api.products.list(queryParams) as any,
    placeholderData: (prev) => prev,
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.categories.list() as any,
  });

  const products = data?.data?.items || data?.items || [];
  const total = data?.data?.total || data?.total || 0;
  const totalPages = data?.data?.totalPages || data?.totalPages || 1;

  const catList = categories?.data || categories || [];

  const clearFilters = () => {
    setSearch('');
    setType('');
    setCategoryId('');
    setMinPrice('');
    setMaxPrice('');
    setPage(1);
  };

  const hasFilters = search || type || categoryId || minPrice || maxPrice;

  return (
    <div className="container-main py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-white mb-2">
          {t('title')}
        </h1>
        <p className="text-surface-400">{t('subtitle')}</p>
      </div>

      {/* Search & Controls */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder={t('search')}
            className="input pl-10 pr-10"
          />
          {search && (
            <button
              onClick={() => { setSearch(''); setPage(1); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-500 hover:text-surface-300"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sort */}
        <div className="relative">
          <select
            value={sort}
            onChange={(e) => { setSort(e.target.value); setPage(1); }}
            className="input pr-8 appearance-none cursor-pointer min-w-[180px]"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {t(opt.label)}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500 pointer-events-none" />
        </div>

        {/* Filter toggle */}
        <button
          onClick={() => setFilterOpen(!filterOpen)}
          className={`btn-secondary flex items-center gap-2 ${filterOpen ? 'border-brand-600 text-brand-400' : ''}`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          {t('filter')}
          {hasFilters && (
            <span className="w-2 h-2 rounded-full bg-brand-400" />
          )}
        </button>

        {/* View mode */}
        <div className="hidden sm:flex gap-1 bg-surface-800 rounded-xl p-1">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-surface-700 text-white' : 'text-surface-500 hover:text-surface-300'}`}
          >
            <Grid3X3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-surface-700 text-white' : 'text-surface-500 hover:text-surface-300'}`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Panel */}
      <AnimatePresence>
        {filterOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-6"
          >
            <div className="card p-5 grid grid-cols-2 md:grid-cols-4 gap-5">
              {/* Type */}
              <div>
                <label className="label">{t('category')}</label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => { setType(''); setPage(1); }}
                    className={`badge cursor-pointer transition-all ${!type ? 'badge-green' : 'badge-surface hover:bg-surface-700'}`}
                  >
                    {t('allCategories')}
                  </button>
                  {TYPE_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => { setType(type === opt ? '' : opt); setPage(1); }}
                      className={`badge cursor-pointer transition-all text-[10px] ${type === opt ? 'badge-green' : 'badge-surface hover:bg-surface-700'}`}
                    >
                      {t(`type.${opt}`)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="label">Server Type</label>
                <select
                  value={categoryId}
                  onChange={(e) => { setCategoryId(e.target.value); setPage(1); }}
                  className="input text-sm"
                >
                  <option value="">{t('allCategories')}</option>
                  {catList.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                  ))}
                </select>
              </div>

              {/* Price range */}
              <div>
                <label className="label">{t('priceRange')}</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder={t('minPrice')}
                    value={minPrice}
                    onChange={(e) => { setMinPrice(e.target.value); setPage(1); }}
                    className="input text-sm"
                    min="0"
                  />
                  <input
                    type="number"
                    placeholder={t('maxPrice')}
                    value={maxPrice}
                    onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }}
                    className="input text-sm"
                    min="0"
                  />
                </div>
              </div>

              {/* Clear */}
              <div className="flex items-end">
                <button onClick={clearFilters} className="btn-ghost text-sm text-red-400 hover:text-red-300">
                  <X className="w-4 h-4" />
                  Clear Filters
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results count */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-surface-500">
          {isLoading ? t('loading') : `${t('showing')} ${products.length} ${t('of')} ${total} ${t('results')}`}
        </p>
        {isFetching && !isLoading && (
          <Loader2 className="w-4 h-4 animate-spin text-brand-400" />
        )}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton h-80 rounded-2xl" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-24">
          <div className="text-5xl mb-4">🔍</div>
          <h3 className="font-display font-semibold text-xl text-surface-300 mb-2">
            {t('noResults')}
          </h3>
          <p className="text-surface-500">{t('noResultsDesc')}</p>
          {hasFilters && (
            <button onClick={clearFilters} className="btn-secondary mt-6">
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <motion.div
          layout
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5'
              : 'flex flex-col gap-4'
          }
        >
          {products.map((product: any, i: number) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </motion.div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-12">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="btn-secondary btn-icon disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {Array.from({ length: Math.min(7, totalPages) }, (_, i) => {
            const pageNum = totalPages <= 7
              ? i + 1
              : page <= 4 ? i + 1
              : page >= totalPages - 3 ? totalPages - 6 + i
              : page - 3 + i;
            return (
              <button
                key={pageNum}
                onClick={() => setPage(pageNum)}
                className={`w-10 h-10 rounded-xl text-sm font-medium transition-all
                  ${page === pageNum
                    ? 'bg-brand-600 text-white shadow-glow-green'
                    : 'bg-surface-800 text-surface-400 hover:text-white hover:bg-surface-700'
                  }`}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="btn-secondary btn-icon disabled:opacity-40"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
