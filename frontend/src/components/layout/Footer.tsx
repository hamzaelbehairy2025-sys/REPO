'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Sword, Github, MessageSquare, Twitter } from 'lucide-react';

export default function Footer() {
  const t = useTranslations('footer');
  const year = new Date().getFullYear();

  const links = {
    products: [
      { href: '/products?type=premade', label: t('premadeServers') },
      { href: '/products?type=custom', label: t('customServices') },
      { href: '/products?type=plugin', label: t('plugins') },
      { href: '/products?type=map', label: t('maps') },
    ],
    support: [
      { href: '/faq', label: t('faq') },
      { href: '/contact', label: t('contact') },
      { href: 'https://discord.gg/minecraft', label: t('discord'), external: true },
      { href: '/refunds', label: t('refunds') },
    ],
    legal: [
      { href: '/terms', label: t('terms') },
      { href: '/privacy', label: t('privacy') },
      { href: '/cookies', label: t('cookies') },
    ],
  };

  return (
    <footer className="border-t border-surface-800/60 bg-surface-950/80 mt-24">
      {/* Top glow line */}
      <div className="h-px bg-gradient-to-r from-transparent via-brand-600/40 to-transparent" />

      <div className="container-main py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2.5 mb-4 group w-fit">
              <div className="w-9 h-9 bg-brand-600 rounded-xl flex items-center justify-center
                              group-hover:bg-brand-500 transition-colors shadow-glow-green">
                <Sword className="w-5 h-5 text-white" />
              </div>
              <span className="font-display font-bold text-xl text-white">
                Minecraft<span className="text-brand-400">Market</span>
              </span>
            </Link>
            <p className="text-surface-400 text-sm leading-relaxed max-w-xs mb-6">
              {t('tagline')}
            </p>
            <div className="flex items-center gap-3">
              {[
                { icon: MessageSquare, href: 'https://discord.gg', label: 'Discord' },
                { icon: Twitter, href: 'https://twitter.com', label: 'Twitter' },
                { icon: Github, href: 'https://github.com', label: 'GitHub' },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-xl bg-surface-800 border border-surface-700
                             flex items-center justify-center text-surface-400
                             hover:text-brand-400 hover:border-brand-700/50
                             hover:bg-brand-600/10 transition-all duration-200"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Products */}
          <div>
            <h4 className="text-sm font-semibold text-surface-200 mb-4 uppercase tracking-wider">
              {t('products')}
            </h4>
            <ul className="space-y-2.5">
              {links.products.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-surface-400 hover:text-brand-400 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-sm font-semibold text-surface-200 mb-4 uppercase tracking-wider">
              {t('support')}
            </h4>
            <ul className="space-y-2.5">
              {links.support.map((link) => (
                <li key={link.href}>
                  {link.external ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-surface-400 hover:text-brand-400 transition-colors"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-sm text-surface-400 hover:text-brand-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-sm font-semibold text-surface-200 mb-4 uppercase tracking-wider">
              {t('legal')}
            </h4>
            <ul className="space-y-2.5">
              {links.legal.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-surface-400 hover:text-brand-400 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-surface-800/40">
        <div className="container-main py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-surface-500">
            © {year} MinecraftMarket. {t('rights')}.
          </p>
          <p className="text-xs text-surface-600">{t('madeWith')} ❤️</p>
        </div>
      </div>
    </footer>
  );
}
