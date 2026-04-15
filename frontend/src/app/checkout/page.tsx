'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { ShoppingCart, Shield, Zap, Package, Trash2, Loader2, Lock } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/cart/CartDrawer';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import AuthModal from '@/components/auth/AuthModal';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import Image from 'next/image';

export default function CheckoutPage() {
  const t = useTranslations('checkout');
  const tc = useTranslations('cart');
  const { items, totalPrice, removeItem, clearCart } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const router = useRouter();

  const handleCheckout = async () => {
    if (!isAuthenticated) { setShowAuth(true); return; }
    if (!items.length) { toast.error('Cart is empty'); return; }

    setLoading(true);
    try {
      const cartItems = items.map((i) => ({ productId: i.productId, quantity: i.quantity }));
      const res = await api.payments.createCheckout(cartItems) as any;
      const { url } = res?.data || res;
      if (url) {
        window.location.href = url;
      }
    } catch (e: any) {
      toast.error(e.message || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <CartDrawer />
      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} />
      <main className="pt-20 min-h-screen">
        <div className="container-main py-10 max-w-5xl">
          <h1 className="font-display font-bold text-3xl text-white mb-8">{t('title')}</h1>

          {items.length === 0 ? (
            <div className="text-center py-24">
              <div className="text-5xl mb-4">🛒</div>
              <h2 className="font-display font-bold text-xl text-surface-300 mb-4">{tc('empty')}</h2>
              <Link href="/products" className="btn-primary">{tc('browseProducts')}</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
              {/* Items */}
              <div className="lg:col-span-3 space-y-3">
                <h2 className="font-semibold text-surface-300 mb-4">
                  {t('orderSummary')} ({items.length} {items.length === 1 ? tc('item') : tc('items')})
                </h2>
                {items.map((item) => (
                  <motion.div
                    key={item.productId}
                    layout
                    className="card flex gap-4 p-4"
                  >
                    <div className="w-20 h-16 rounded-xl overflow-hidden bg-surface-800 flex-shrink-0">
                      {item.image ? (
                        <Image src={item.image} alt={item.title} width={80} height={64} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-6 h-6 text-surface-600" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-surface-100 truncate">{item.title}</p>
                      <p className="text-xs text-surface-500 mt-0.5">{item.type} · qty: {item.quantity}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className="font-bold text-brand-400">${(item.price * item.quantity).toFixed(2)}</span>
                      <button onClick={() => removeItem(item.productId)} className="text-surface-600 hover:text-red-400 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Summary */}
              <div className="lg:col-span-2">
                <div className="card p-6 sticky top-24">
                  <h3 className="font-display font-semibold text-lg text-white mb-5">{t('payment')}</h3>

                  <div className="space-y-3 mb-5">
                    <div className="flex justify-between text-sm">
                      <span className="text-surface-400">{tc('subtotal')}</span>
                      <span className="text-surface-200">${totalPrice().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-surface-400">Tax</span>
                      <span className="text-surface-200">$0.00</span>
                    </div>
                    <div className="h-px bg-surface-800" />
                    <div className="flex justify-between">
                      <span className="font-semibold text-white">{tc('total')}</span>
                      <span className="font-display font-bold text-xl text-brand-400">
                        ${totalPrice().toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={handleCheckout}
                    disabled={loading}
                    className="btn-primary w-full justify-center py-4 text-base mb-3"
                  >
                    {loading ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> {t('processing')}</>
                    ) : (
                      <><Lock className="w-4 h-4" /> {t('payNow')}</>
                    )}
                  </button>

                  {!isAuthenticated && (
                    <p className="text-xs text-amber-400 text-center mb-3">
                      ⚠️ You'll need to sign in before checkout
                    </p>
                  )}

                  <div className="flex flex-col gap-1.5 mt-4 pt-4 border-t border-surface-800">
                    <div className="flex items-center gap-2 text-xs text-surface-500">
                      <Shield className="w-3 h-3 text-brand-500" />
                      {t('securePayment')}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-surface-500">
                      <Zap className="w-3 h-3 text-brand-500" />
                      {t('moneyBack')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
