'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { ShoppingCart, Star, Users, Zap, Eye } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import toast from 'react-hot-toast';

interface Product {
  id: string;
  title: string;
  slug: string;
  shortDescription?: string;
  price: number;
  salePrice?: number;
  isOnSale?: boolean;
  type: string;
  status: string;
  images: { url: string; isPrimary?: boolean }[];
  averageRating: number;
  reviewCount: number;
  salesCount: number;
  isFeatured?: boolean;
  specifications?: { players?: string };
  category?: { name: string; icon?: string };
}

interface ProductCardProps {
  product: Product;
  index?: number;
}

const TYPE_COLORS: Record<string, string> = {
  premade:      'badge-green',
  custom:       'badge-purple',
  plugin:       'badge-blue',
  map:          'badge-orange',
  texture_pack: 'badge-surface',
  service:      'badge-orange',
};

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const t = useTranslations('products');
  const tp = useTranslations('product');
  const { addItem, hasItem } = useCartStore();

  const primaryImage =
    product.images?.find((i) => i.isPrimary)?.url || product.images?.[0]?.url;

  const effectivePrice =
    product.isOnSale && product.salePrice ? product.salePrice : product.price;

  const alreadyInCart = hasItem(product.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      productId: product.id,
      title: product.title,
      price: effectivePrice,
      image: primaryImage,
      type: product.type,
    });
    toast.success(tp('addedToCart'));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link href={`/products/${product.slug}`} className="block group">
        <article className="card-hover overflow-hidden h-full flex flex-col">
          {/* Image */}
          <div className="relative aspect-video overflow-hidden bg-surface-800">
            {primaryImage ? (
              <Image
                src={primaryImage}
                alt={product.title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-surface-700 to-surface-900
                              flex items-center justify-center">
                <Zap className="w-12 h-12 text-surface-600" />
              </div>
            )}

            {/* Overlay badges */}
            <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
              {product.isFeatured && (
                <span className="badge-orange text-[10px]">⭐ {t('featured')}</span>
              )}
              {product.isOnSale && (
                <span className="badge-red text-[10px]">🔥 {t('sale')}</span>
              )}
            </div>

            {/* Type badge */}
            <div className="absolute top-3 right-3">
              <span className={`${TYPE_COLORS[product.type] || 'badge-surface'} text-[10px]`}>
                {t(`type.${product.type}`) || product.type}
              </span>
            </div>

            {/* Hover overlay */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30
                            transition-all duration-300 flex items-center justify-center">
              <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300
                               flex items-center gap-1.5 text-xs font-medium text-white
                               bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/30">
                <Eye className="w-3 h-3" />
                {t('viewDetails')}
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="p-4 flex flex-col flex-1 gap-3">
            {/* Category */}
            {product.category && (
              <div className="flex items-center gap-1">
                <span className="text-xs text-surface-500">
                  {product.category.icon} {product.category.name}
                </span>
              </div>
            )}

            {/* Title */}
            <h3 className="font-display font-semibold text-surface-100 leading-snug
                           line-clamp-2 group-hover:text-brand-300 transition-colors">
              {product.title}
            </h3>

            {/* Short description */}
            {product.shortDescription && (
              <p className="text-xs text-surface-400 line-clamp-2 leading-relaxed">
                {product.shortDescription}
              </p>
            )}

            {/* Stats row */}
            <div className="flex items-center gap-3 text-xs text-surface-500 mt-auto">
              {/* Rating */}
              <div className="flex items-center gap-1">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                <span className="text-surface-300 font-medium">
                  {product.averageRating > 0 ? product.averageRating.toFixed(1) : '—'}
                </span>
                {product.reviewCount > 0 && (
                  <span>({product.reviewCount})</span>
                )}
              </div>

              {/* Sales */}
              {product.salesCount > 0 && (
                <>
                  <span>·</span>
                  <span>{product.salesCount} {t('sales')}</span>
                </>
              )}

              {/* Players */}
              {product.specifications?.players && (
                <>
                  <span>·</span>
                  <div className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    <span>{product.specifications.players}</span>
                  </div>
                </>
              )}
            </div>

            {/* Price + Add to cart */}
            <div className="flex items-center justify-between pt-2 border-t border-surface-800">
              <div className="flex items-baseline gap-2">
                <span className="font-display font-bold text-xl text-white">
                  ${effectivePrice.toFixed(2)}
                </span>
                {product.isOnSale && product.salePrice && (
                  <span className="text-sm text-surface-500 line-through">
                    ${product.price.toFixed(2)}
                  </span>
                )}
              </div>

              <motion.button
                whileTap={{ scale: 0.92 }}
                onClick={handleAddToCart}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold
                           transition-all duration-200
                           ${alreadyInCart
                             ? 'bg-brand-600/20 text-brand-400 border border-brand-600/30 cursor-default'
                             : 'bg-brand-600 text-white hover:bg-brand-500 shadow-glow-green hover:shadow-glow-green-lg'
                           }`}
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                {alreadyInCart ? '✓' : t('addToCart')}
              </motion.button>
            </div>
          </div>
        </article>
      </Link>
    </motion.div>
  );
}
