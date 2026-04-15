'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { CheckCircle2, Download, Package, ArrowRight, Loader2 } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useCartStore } from '@/store/cartStore';
import api from '@/lib/api';

export default function CheckoutSuccessPage() {
  const t = useTranslations('checkout');
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const { clearCart } = useCartStore();
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    clearCart();
    if (sessionId) {
      api.payments.getSession(sessionId)
        .then((res: any) => setSession(res?.data || res))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [sessionId]);

  return (
    <>
      <Navbar />
      <main className="pt-20 min-h-screen flex items-center">
        <div className="container-main py-16 max-w-2xl mx-auto text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="flex justify-center mb-8"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-brand-500/20 rounded-full blur-2xl animate-pulse" />
              <CheckCircle2 className="relative w-24 h-24 text-brand-400" strokeWidth={1.5} />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h1 className="font-display font-black text-4xl sm:text-5xl text-white mb-4">
              {t('success')}
            </h1>
            <p className="text-surface-400 text-lg mb-8 leading-relaxed">
              {t('successDesc')}
            </p>

            {loading ? (
              <div className="flex justify-center mb-8">
                <Loader2 className="w-6 h-6 animate-spin text-brand-400" />
              </div>
            ) : session && (
              <div className="card p-6 text-left mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <Package className="w-5 h-5 text-brand-400" />
                  <h3 className="font-semibold text-white">Order Details</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-surface-500">Total Paid</span>
                    <span className="text-brand-400 font-bold">
                      ${((session.amount_total || 0) / 100).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-surface-500">Payment Status</span>
                    <span className="text-brand-400 capitalize">{session.payment_status}</span>
                  </div>
                  {session.customer_email && (
                    <div className="flex justify-between">
                      <span className="text-surface-500">Receipt sent to</span>
                      <span className="text-surface-300">{session.customer_email}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/orders" className="btn-primary btn-lg group">
                <Download className="w-5 h-5" />
                {t('viewOrders')}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link href="/products" className="btn-secondary btn-lg">
                {t('continueShopping')}
              </Link>
            </div>
          </motion.div>
        </div>
      </main>
      <Footer />
    </>
  );
}
