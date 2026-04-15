'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingCart, User, Menu, X, ChevronDown,
  LogOut, Settings, Package, Shield, Globe, Sword,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { localeNames, locales } from '@/i18n/i18n.config';
import toast from 'react-hot-toast';

export default function Navbar() {
  const t = useTranslations('nav');
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const { user, isAuthenticated, isAdmin, logout } = useAuthStore();
  const { totalItems, toggleCart } = useCartStore();
  const cartCount = totalItems();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const userMenuRef = useRef<HTMLDivElement>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node))
        setUserMenuOpen(false);
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node))
        setLangMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    await logout();
    setUserMenuOpen(false);
    toast.success(t('logout') || 'Logged out');
    router.push('/');
  };

  const switchLocale = (newLocale: string) => {
    const segments = pathname.split('/');
    if (locales.includes(segments[1] as any)) {
      segments[1] = newLocale;
    } else {
      segments.splice(1, 0, newLocale);
    }
    router.push(segments.join('/') || '/');
    setLangMenuOpen(false);
  };

  const navLinks = [
    { href: '/products', label: t('products') },
    { href: '/products?type=custom', label: t('services') },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-surface-950/95 backdrop-blur-xl border-b border-surface-800/60 shadow-xl shadow-black/20'
          : 'bg-transparent'
      }`}
    >
      <div className="container-main">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center
                            group-hover:bg-brand-500 transition-colors shadow-glow-green">
              <Sword className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-lg text-white">
              Minecraft<span className="text-brand-400">Market</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                  ${pathname === link.href
                    ? 'text-brand-400 bg-brand-600/10'
                    : 'text-surface-400 hover:text-surface-100 hover:bg-surface-800'
                  }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {/* Language switcher */}
            <div ref={langMenuRef} className="relative">
              <button
                onClick={() => setLangMenuOpen(!langMenuOpen)}
                className="btn-ghost btn-icon rounded-lg flex items-center gap-1.5"
                aria-label="Change language"
              >
                <Globe className="w-4 h-4" />
                <span className="hidden sm:block text-xs font-medium uppercase">{locale}</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${langMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {langMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-52 card py-1 max-h-72 overflow-y-auto z-50"
                  >
                    <div className="px-3 py-1.5 text-xs font-semibold text-surface-500 uppercase tracking-wider">
                      Language / Idioma
                    </div>
                    {locales.map((loc) => (
                      <button
                        key={loc}
                        onClick={() => switchLocale(loc)}
                        className={`w-full text-left px-3 py-2 text-sm flex items-center justify-between
                          hover:bg-surface-800 transition-colors rounded-md mx-1 my-0.5
                          ${locale === loc ? 'text-brand-400 bg-brand-600/10' : 'text-surface-300'}`}
                      >
                        <span>{localeNames[loc]}</span>
                        {locale === loc && (
                          <div className="w-1.5 h-1.5 rounded-full bg-brand-400" />
                        )}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Cart */}
            <button
              onClick={toggleCart}
              className="btn-ghost btn-icon rounded-lg relative"
              aria-label={t('cart')}
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-brand-500 text-white
                             text-[10px] font-bold rounded-full flex items-center justify-center
                             shadow-glow-green"
                >
                  {cartCount > 9 ? '9+' : cartCount}
                </motion.span>
              )}
            </button>

            {/* Auth */}
            {isAuthenticated ? (
              <div ref={userMenuRef} className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-xl
                             bg-surface-800 border border-surface-700
                             hover:border-surface-600 transition-all duration-200"
                >
                  <div className="w-7 h-7 rounded-lg bg-brand-600/20 border border-brand-600/30
                                  flex items-center justify-center overflow-hidden">
                    {user?.avatar ? (
                      <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-4 h-4 text-brand-400" />
                    )}
                  </div>
                  <span className="text-sm text-surface-200 hidden sm:block max-w-[100px] truncate">
                    {user?.username || user?.email?.split('@')[0]}
                  </span>
                  {isAdmin && (
                    <Shield className="w-3 h-3 text-amber-400 hidden sm:block" />
                  )}
                  <ChevronDown className={`w-3 h-3 text-surface-400 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-52 card py-1 z-50"
                    >
                      <div className="px-3 py-2 border-b border-surface-800">
                        <p className="text-sm font-medium text-surface-200 truncate">
                          {user?.username || user?.firstName || 'User'}
                        </p>
                        <p className="text-xs text-surface-500 truncate">{user?.email}</p>
                        {isAdmin && (
                          <span className="badge-orange text-[10px] mt-1">Admin</span>
                        )}
                      </div>

                      <div className="py-1">
                        {isAdmin && (
                          <Link
                            href="/admin"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 text-sm text-amber-400
                                       hover:bg-surface-800 transition-colors"
                          >
                            <Shield className="w-4 h-4" />
                            {t('admin')}
                          </Link>
                        )}
                        <Link
                          href="/orders"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-sm text-surface-300
                                     hover:bg-surface-800 transition-colors"
                        >
                          <Package className="w-4 h-4" />
                          {t('myOrders')}
                        </Link>
                        <Link
                          href="/profile"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-sm text-surface-300
                                     hover:bg-surface-800 transition-colors"
                        >
                          <Settings className="w-4 h-4" />
                          {t('profile')}
                        </Link>
                      </div>

                      <div className="border-t border-surface-800 py-1">
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-2 px-3 py-2 text-sm text-red-400
                                     hover:bg-red-500/10 transition-colors w-full text-left"
                        >
                          <LogOut className="w-4 h-4" />
                          {t('logout')}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link href="/auth/login" className="btn-primary py-2 px-4 text-sm">
                {t('login')}
              </Link>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden btn-ghost btn-icon rounded-lg"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-t border-surface-800 bg-surface-950/98 backdrop-blur-xl"
          >
            <div className="container-main py-4 flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-3 rounded-xl text-surface-300 hover:text-white
                             hover:bg-surface-800 transition-colors font-medium"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
