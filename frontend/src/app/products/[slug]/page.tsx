'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import {
  ShoppingCart, Star, Users, Download, Shield, ChevronLeft,
  Check, Share2, Zap, Package, Loader2, ArrowRight,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/cart/CartDrawer';
import ProductCard from '@/components/product/ProductCard';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const t = useTranslations('product');
  const tp = useTranslations('products');
  const router = useRouter();
  const { addItem, hasItem } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  const [activeImage, setActiveImage] = useState(0);
  const [activeTab, setActiveTab] = useState<'description' | 'specs' | 'reviews'>('description');
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', content: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => api.products.get(slug) as any,
    enabled: !!slug,
  });

  const { data: relatedData } = useQuery({
    queryKey: ['related', data?.data?.id],
    queryFn: () => api.products.related(data.data.id, 4) as any,
    enabled: !!data?.data?.id,
  });

  const product = data?.data || data;
  const related = relatedData?.data || relatedData || [];
  const alreadyInCart = product && hasItem(product.id);

  const handleAddToCart = () => {
    if (!product) return;
    const effectivePrice = product.isOnSale && product.salePrice ? product.salePrice : product.price;
    addItem({
      productId: product.id,
      title: product.title,
      price: effectivePrice,
      image: product.images?.[0]?.url,
      type: product.type,
    });
    toast.success(t('addedToCart'));
  };

  const handleBuyNow = () => {
    handleAddToCart();
    router.push('/checkout');
  };

  const handleSubmitReview = async () => {
    if (!isAuthenticated) { toast.error('Please sign in to leave a review'); return; }
    setSubmittingReview(true);
    try {
      await api.products.createReview(product.id, reviewForm);
      toast.success('Review submitted!');
      setReviewForm({ rating: 5, title: '', content: '' });
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (isLoading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center pt-16">
          <Loader2 className="w-10 h-10 animate-spin text-brand-400" />
        </div>
      </>
    );
  }

  if (!product) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex flex-col items-center justify-center pt-16 gap-4">
          <div className="text-5xl">🔍</div>
          <h1 className="font-display font-bold text-2xl text-white">Product not found</h1>
          <Link href="/products" className="btn-primary">Browse Products</Link>
        </div>
      </>
    );
  }

  const effectivePrice = product.isOnSale && product.salePrice ? product.salePrice : product.price;

  return (
    <>
      <Navbar />
      <CartDrawer />
      <main className="pt-20 min-h-screen">
        <div className="container-main py-10">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-surface-500 mb-8">
            <Link href="/" className="hover:text-brand-400 transition-colors">Home</Link>
            <span>/</span>
            <Link href="/products" className="hover:text-brand-400 transition-colors">{tp('title')}</Link>
            <span>/</span>
            <span className="text-surface-300 truncate max-w-[200px]">{product.title}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
            {/* Left — Images */}
            <div className="lg:col-span-3">
              {/* Main image */}
              <div className="relative aspect-video rounded-2xl overflow-hidden bg-surface-800 mb-4">
                {product.images?.[activeImage]?.url ? (
                  <Image
                    src={product.images[activeImage].url}
                    alt={product.title}
                    fill
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Package className="w-20 h-20 text-surface-600" />
                  </div>
                )}
                {product.isOnSale && (
                  <div className="absolute top-4 left-4 badge-red">🔥 On Sale</div>
                )}
              </div>

              {/* Thumbnail strip */}
              {product.images?.length > 1 && (
                <div className="flex gap-2 overflow-x-auto no-scrollbar">
                  {product.images.map((img: any, i: number) => (
                    <button
                      key={i}
                      onClick={() => setActiveImage(i)}
                      className={`relative w-20 h-14 rounded-xl overflow-hidden flex-shrink-0
                                 border-2 transition-all duration-200
                                 ${activeImage === i ? 'border-brand-500' : 'border-surface-700 hover:border-surface-500'}`}
                    >
                      <Image src={img.url} alt={`${product.title} ${i + 1}`} fill className="object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {/* Tabs */}
              <div className="mt-8">
                <div className="flex gap-1 bg-surface-800 rounded-xl p-1 mb-6">
                  {(['description', 'specs', 'reviews'] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all
                        ${activeTab === tab ? 'bg-surface-700 text-white' : 'text-surface-500 hover:text-surface-300'}`}
                    >
                      {tab === 'description' ? t('description')
                        : tab === 'specs' ? t('specifications')
                        : `${t('reviews')} (${product.reviewCount || 0})`}
                    </button>
                  ))}
                </div>

                {activeTab === 'description' && (
                  <div className="prose prose-invert prose-sm max-w-none text-surface-300 leading-relaxed whitespace-pre-wrap">
                    {product.description}
                  </div>
                )}

                {activeTab === 'specs' && product.specifications && (
                  <div className="space-y-3">
                    {Object.entries(product.specifications).map(([key, val]: [string, any]) => (
                      <div key={key} className="flex items-start gap-4 py-3 border-b border-surface-800 last:border-0">
                        <span className="text-sm text-surface-500 w-32 flex-shrink-0 capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                        <span className="text-sm text-surface-200">
                          {Array.isArray(val) ? val.join(', ') : String(val)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'reviews' && (
                  <div>
                    {product.reviews?.length === 0 ? (
                      <p className="text-surface-500 text-sm">{t('noReviews')}</p>
                    ) : (
                      <div className="space-y-4 mb-8">
                        {product.reviews?.map((review: any) => (
                          <div key={review.id} className="card p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <div className="flex gap-0.5">
                                {Array.from({ length: 5 }, (_, i) => (
                                  <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-surface-600'}`} />
                                ))}
                              </div>
                              <span className="text-sm font-medium text-surface-200">{review.title}</span>
                              {review.isVerifiedPurchase && (
                                <span className="badge-green text-[10px]"><Check className="w-2.5 h-2.5" /> {t('verifiedPurchase')}</span>
                              )}
                            </div>
                            <p className="text-sm text-surface-400">{review.content}</p>
                            <p className="text-xs text-surface-600 mt-2">
                              {review.user?.username} · {new Date(review.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Write Review */}
                    {isAuthenticated && (
                      <div className="card p-5">
                        <h4 className="font-semibold text-white mb-4">{t('writeReview')}</h4>
                        <div className="space-y-3">
                          <div className="flex gap-1">
                            {Array.from({ length: 5 }, (_, i) => (
                              <button
                                key={i}
                                onClick={() => setReviewForm({ ...reviewForm, rating: i + 1 })}
                              >
                                <Star className={`w-6 h-6 transition-colors ${i < reviewForm.rating ? 'fill-amber-400 text-amber-400' : 'text-surface-600 hover:text-amber-300'}`} />
                              </button>
                            ))}
                          </div>
                          <input
                            className="input"
                            placeholder={t('reviewTitle')}
                            value={reviewForm.title}
                            onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                          />
                          <textarea
                            className="input resize-none"
                            rows={4}
                            placeholder={t('reviewContent')}
                            value={reviewForm.content}
                            onChange={(e) => setReviewForm({ ...reviewForm, content: e.target.value })}
                          />
                          <button
                            onClick={handleSubmitReview}
                            disabled={submittingReview || !reviewForm.content}
                            className="btn-primary text-sm"
                          >
                            {submittingReview ? <Loader2 className="w-4 h-4 animate-spin" /> : t('submitReview')}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right — Purchase panel */}
            <div className="lg:col-span-2">
              <div className="sticky top-24">
                {/* Category */}
                {product.category && (
                  <div className="badge-green mb-3">
                    {product.category.icon} {product.category.name}
                  </div>
                )}

                <h1 className="font-display font-bold text-2xl sm:text-3xl text-white mb-3 leading-tight">
                  {product.title}
                </h1>

                {/* Rating */}
                <div className="flex items-center gap-3 mb-5">
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < Math.round(product.averageRating) ? 'fill-amber-400 text-amber-400' : 'text-surface-600'}`} />
                    ))}
                  </div>
                  <span className="text-sm text-surface-400">
                    {product.averageRating > 0 ? product.averageRating.toFixed(1) : 'No ratings'} · {product.reviewCount} {t('reviews')} · {product.salesCount} {tp('sales')}
                  </span>
                </div>

                {/* Price */}
                <div className="card p-5 mb-5">
                  <div className="flex items-baseline gap-3 mb-4">
                    <span className="font-display font-black text-4xl text-brand-400">
                      ${effectivePrice.toFixed(2)}
                    </span>
                    {product.isOnSale && product.salePrice && (
                      <span className="text-xl text-surface-500 line-through">${product.price.toFixed(2)}</span>
                    )}
                  </div>

                  {/* Buttons */}
                  <div className="flex flex-col gap-3">
                    <button
                      onClick={handleBuyNow}
                      className="btn-primary w-full justify-center py-3.5 text-base"
                    >
                      <Zap className="w-5 h-5" />
                      {tp('buyNow')}
                    </button>
                    <button
                      onClick={handleAddToCart}
                      className={`btn-secondary w-full justify-center py-3 ${alreadyInCart ? 'border-brand-600 text-brand-400' : ''}`}
                    >
                      {alreadyInCart ? <Check className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
                      {alreadyInCart ? 'In Cart' : tp('addToCart')}
                    </button>
                  </div>

                  {/* Trust signals */}
                  <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-surface-800">
                    {[
                      { icon: Shield, text: '30-day money-back guarantee' },
                      { icon: Download, text: 'Instant download after purchase' },
                      { icon: Users, text: 'Dedicated setup support' },
                    ].map(({ icon: Icon, text }) => (
                      <div key={text} className="flex items-center gap-2 text-xs text-surface-500">
                        <Icon className="w-3.5 h-3.5 text-brand-500" />
                        {text}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick specs */}
                <div className="card p-4 space-y-3">
                  {product.serverVersion && (
                    <div className="flex justify-between text-sm">
                      <span className="text-surface-500">Version</span>
                      <span className="text-surface-200 font-medium">{product.serverVersion.replace(/_/g, ' ')}</span>
                    </div>
                  )}
                  {product.specifications?.players && (
                    <div className="flex justify-between text-sm">
                      <span className="text-surface-500">{t('specifications')} (Players)</span>
                      <span className="text-surface-200 font-medium">{product.specifications.players}</span>
                    </div>
                  )}
                  {product.fileName && (
                    <div className="flex justify-between text-sm">
                      <span className="text-surface-500">{t('format')}</span>
                      <span className="text-surface-200 font-medium">ZIP</span>
                    </div>
                  )}
                  {product.fileSize && (
                    <div className="flex justify-between text-sm">
                      <span className="text-surface-500">{t('fileSize')}</span>
                      <span className="text-surface-200 font-medium">
                        {(product.fileSize / (1024 * 1024)).toFixed(1)} MB
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Related Products */}
          {related.length > 0 && (
            <div className="mt-20">
              <h2 className="font-display font-bold text-2xl text-white mb-6">{t('related')}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {related.map((p: any, i: number) => (
                  <ProductCard key={p.id} product={p} index={i} />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
