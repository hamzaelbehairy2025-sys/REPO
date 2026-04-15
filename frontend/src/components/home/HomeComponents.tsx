'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import { Shield, Zap, HeadphonesIcon, RefreshCw, ArrowRight, Wrench } from 'lucide-react';
import api from '@/lib/api';

export function StatsSection() {
  return (
    <section className="py-12 border-y border-surface-800/40">
      <div className="container-main">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { emoji: '⚔️', count: '500+', label: 'Premade Servers' },
            { emoji: '🔧', count: '200+', label: 'Custom Services' },
            { emoji: '⭐', count: '4.9/5', label: 'Avg. Rating' },
            { emoji: '🌍', count: '50+', label: 'Countries' },
          ].map(({ emoji, count, label }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <div className="text-3xl mb-2">{emoji}</div>
              <div className="font-display font-black text-2xl text-brand-400">{count}</div>
              <div className="text-sm text-surface-500 mt-1">{label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CategoryGrid() {
  const { data } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.categories.list() as any,
  });
  const categories = data?.data || data || [];

  return (
    <section className="section">
      <div className="container-main">
        <div className="text-center mb-12">
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-white mb-3">
            Browse by Category
          </h2>
          <p className="text-surface-400">Find the perfect server setup for your playstyle</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {categories.slice(0, 10).map((cat: any, i: number) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <Link
                href={`/products?categoryId=${cat.id}`}
                className="card-hover flex flex-col items-center gap-3 p-5 text-center group"
              >
                <span className="text-3xl group-hover:scale-110 transition-transform duration-200">
                  {cat.icon || '🎮'}
                </span>
                <span className="text-sm font-semibold text-surface-300 group-hover:text-brand-300 transition-colors">
                  {cat.name}
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function WhyChooseUs() {
  const features = [
    { icon: Shield, title: 'Secure Payments', desc: 'All transactions protected by Stripe. Your payment data is never stored.', color: 'text-brand-400' },
    { icon: Zap, title: 'Instant Delivery', desc: 'Download your server setup immediately after purchase. No waiting.', color: 'text-amber-400' },
    { icon: HeadphonesIcon, title: '24/7 Support', desc: 'Our team is always ready to help you set up and configure your server.', color: 'text-blue-400' },
    { icon: RefreshCw, title: '30-Day Refunds', desc: "Not satisfied? Get a full refund within 30 days, no questions asked.", color: 'text-purple-400' },
  ];

  return (
    <section className="section bg-surface-900/30">
      <div className="container-main">
        <div className="text-center mb-12">
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-white mb-3">
            Why Choose MinecraftMarket?
          </h2>
          <p className="text-surface-400 max-w-xl mx-auto">
            We're the most trusted marketplace for Minecraft server setups
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ icon: Icon, title, desc, color }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="card p-6 text-center"
            >
              <div className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl
                              bg-surface-800 mb-4 ${color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="font-display font-semibold text-white mb-2">{title}</h3>
              <p className="text-sm text-surface-400 leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CustomServiceCTA() {
  return (
    <section className="section">
      <div className="container-main">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br
                     from-brand-900/60 via-surface-900 to-surface-900
                     border border-brand-700/30 p-10 md:p-16 text-center"
        >
          {/* Glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32
                          bg-brand-500/10 blur-3xl rounded-full" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 badge-green mb-6">
              <Wrench className="w-3.5 h-3.5" />
              Custom Development
            </div>
            <h2 className="font-display font-black text-3xl sm:text-5xl text-white mb-4">
              Need Something{' '}
              <span className="text-gradient">Unique?</span>
            </h2>
            <p className="text-surface-400 max-w-xl mx-auto mb-8 text-lg leading-relaxed">
              Our expert developers will build your dream Minecraft server from scratch.
              Custom gamemodes, plugins, maps — anything you can imagine.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/products?type=custom" className="btn-primary btn-lg group">
                View Custom Services
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link href="/contact" className="btn-secondary btn-lg">
                Contact Us
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default function HomeComponents() { return null; }
