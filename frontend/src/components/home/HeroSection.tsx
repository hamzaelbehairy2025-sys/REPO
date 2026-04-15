'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { ArrowRight, Sparkles, ShieldCheck, Zap } from 'lucide-react';

const floatingCubes = [
  { size: 40, x: '10%', y: '20%', delay: 0, opacity: 0.3 },
  { size: 24, x: '85%', y: '15%', delay: 0.5, opacity: 0.2 },
  { size: 56, x: '80%', y: '65%', delay: 1, opacity: 0.15 },
  { size: 32, x: '5%', y: '70%', delay: 1.5, opacity: 0.25 },
  { size: 20, x: '50%', y: '85%', delay: 0.8, opacity: 0.2 },
  { size: 48, x: '92%', y: '40%', delay: 0.3, opacity: 0.12 },
];

export default function HeroSection() {
  const t = useTranslations('hero');

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="absolute inset-0 bg-green-glow" />
        <div className="absolute inset-0 grid-pattern opacity-40" />

        {/* Radial glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                        w-[800px] h-[600px] bg-brand-600/5 rounded-full blur-3xl" />
      </div>

      {/* Floating cubes (decorative) */}
      {floatingCubes.map((cube, i) => (
        <motion.div
          key={i}
          className="absolute hidden lg:block"
          style={{ left: cube.x, top: cube.y }}
          animate={{ y: [0, -12, 0], rotate: [0, 5, -5, 0] }}
          transition={{ duration: 4 + i * 0.5, repeat: Infinity, delay: cube.delay, ease: 'easeInOut' }}
        >
          <div
            className="rounded-xl border border-brand-600/20 bg-brand-600/5 backdrop-blur-sm
                       shadow-inner"
            style={{
              width: cube.size,
              height: cube.size,
              opacity: cube.opacity,
            }}
          />
        </motion.div>
      ))}

      <div className="relative container-main pt-24 pb-16 z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full
                       bg-brand-600/10 border border-brand-600/30 mb-8"
          >
            <Sparkles className="w-4 h-4 text-brand-400 animate-glow-pulse" />
            <span className="text-sm text-brand-300 font-medium">{t('badge')}</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-display font-black text-5xl sm:text-6xl lg:text-7xl
                       text-white mb-6 leading-[1.08] tracking-tight"
          >
            {t('title')}{' '}
            <span className="text-gradient glow-text">{t('titleHighlight')}</span>
            {t('titleEnd') && (
              <>
                <br />
                <span className="text-surface-300">{t('titleEnd')}</span>
              </>
            )}
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-lg sm:text-xl text-surface-400 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            {t('subtitle')}
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          >
            <Link href="/products" className="btn-primary btn-lg group">
              <Zap className="w-5 h-5" />
              {t('cta')}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link href="/products?type=custom" className="btn-secondary btn-lg">
              {t('ctaSecondary')}
            </Link>
          </motion.div>

          {/* Trust badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="flex flex-wrap items-center justify-center gap-6 text-sm text-surface-500"
          >
            {[
              { icon: ShieldCheck, label: '30-Day Money Back' },
              { icon: Zap, label: 'Instant Download' },
              { icon: Sparkles, label: 'Premium Support' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-1.5">
                <Icon className="w-4 h-4 text-brand-500" />
                <span>{label}</span>
              </div>
            ))}
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-20 pt-12
                       border-t border-surface-800/60"
          >
            {[
              { value: '2,500+', label: t('statsServers') },
              { value: '15,000+', label: t('statsCustomers') },
              { value: '4.9/5', label: t('statsRating') },
              { value: '24/7', label: t('statsSupport') },
            ].map(({ value, label }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + i * 0.1 }}
                className="text-center"
              >
                <div className="font-display font-black text-3xl sm:text-4xl text-gradient mb-1">
                  {value}
                </div>
                <div className="text-sm text-surface-500">{label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
