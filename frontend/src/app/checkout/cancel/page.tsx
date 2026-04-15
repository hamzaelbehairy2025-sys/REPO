'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { XCircle, ShoppingCart, ArrowLeft } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function CheckoutCancelPage() {
  const t = useTranslations('checkout');

  return (
    <>
      <Navbar />
      <main className="pt-20 min-h-screen flex items-center">
        <div className="container-main py-16 max-w-xl mx-auto text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="flex justify-center mb-8"
          >
            <XCircle className="w-24 h-24 text-surface-500" strokeWidth={1.5} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="font-display font-bold text-4xl text-white mb-4">{t('cancel')}</h1>
            <p className="text-surface-400 mb-8">{t('cancelDesc')}</p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/checkout" className="btn-primary">
                <ShoppingCart className="w-4 h-4" />
                Try Again
              </Link>
              <Link href="/products" className="btn-secondary">
                <ArrowLeft className="w-4 h-4" />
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
