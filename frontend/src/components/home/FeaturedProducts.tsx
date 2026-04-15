'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { ArrowRight, Loader2 } from 'lucide-react';
import ProductCard from '@/components/product/ProductCard';
import api from '@/lib/api';

export default function FeaturedProducts() {
  const t = useTranslations('products');

  const { data, isLoading } = useQuery({
    queryKey: ['featured-products'],
    queryFn: () => api.products.featured(8) as any,
  });

  const products = data?.data || data || [];

  return (
    <section className="section">
      <div className="container-main">
        <div className="flex items-end justify-between mb-10">
          <div>
            <div className="inline-flex items-center gap-2 badge-green mb-3">⭐ Featured</div>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-white">
              {t('title')}
            </h2>
            <p className="text-surface-400 mt-2">{t('subtitle')}</p>
          </div>
          <Link href="/products" className="hidden sm:flex btn-outline btn-sm items-center gap-2">
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-brand-400" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {products.slice(0, 8).map((product: any, i: number) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}

        <div className="text-center mt-10 sm:hidden">
          <Link href="/products" className="btn-outline">
            View All Products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
