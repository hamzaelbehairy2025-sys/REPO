'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Package, ShoppingBag, Users, Upload,
  TrendingUp, DollarSign, Star, BarChart3, Shield, Menu, X,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import { useAuthStore } from '@/store/authStore';
import AdminOverview from '@/components/admin/AdminOverview';
import AdminProducts from '@/components/admin/AdminProducts';
import AdminOrders from '@/components/admin/AdminOrders';
import AdminUsers from '@/components/admin/AdminUsers';
import AdminUploadForm from '@/components/admin/AdminUploadForm';

const TABS = [
  { id: 'overview',  icon: LayoutDashboard, label: 'overview' },
  { id: 'upload',    icon: Upload,          label: 'uploads' },
  { id: 'products',  icon: Package,         label: 'products' },
  { id: 'orders',    icon: ShoppingBag,     label: 'orders' },
  { id: 'users',     icon: Users,           label: 'users' },
];

export default function AdminPage() {
  const t = useTranslations('admin');
  const { isAuthenticated, isAdmin } = useAuthStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) { router.replace('/auth/login'); return; }
    if (!isAdmin) { router.replace('/'); return; }
  }, [isAuthenticated, isAdmin]);

  if (!isAuthenticated || !isAdmin) return null;

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':  return <AdminOverview />;
      case 'upload':    return <AdminUploadForm />;
      case 'products':  return <AdminProducts />;
      case 'orders':    return <AdminOrders />;
      case 'users':     return <AdminUsers />;
      default:          return <AdminOverview />;
    }
  };

  return (
    <>
      <Navbar />
      <div className="pt-16 min-h-screen flex">
        {/* Sidebar */}
        <aside className={`fixed lg:sticky top-16 left-0 h-[calc(100vh-4rem)] z-40
                          w-64 bg-surface-900 border-r border-surface-800 flex flex-col
                          transition-transform duration-300 lg:translate-x-0
                          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          {/* Admin badge */}
          <div className="p-5 border-b border-surface-800">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/30
                              flex items-center justify-center">
                <Shield className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <p className="font-semibold text-white text-sm">{t('dashboard')}</p>
                <p className="text-xs text-amber-400">Administrator</p>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 p-3 space-y-1">
            {TABS.map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                onClick={() => { setActiveTab(id); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm
                           font-medium transition-all duration-200
                           ${activeTab === id
                             ? 'bg-brand-600/20 text-brand-300 border border-brand-600/30'
                             : 'text-surface-400 hover:text-surface-200 hover:bg-surface-800'
                           }`}
              >
                <Icon className="w-4 h-4" />
                {t(label)}
                {id === 'upload' && (
                  <span className="ml-auto badge-green text-[10px]">New</span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        {/* Mobile sidebar backdrop */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main content */}
        <main className="flex-1 min-w-0">
          {/* Mobile header */}
          <div className="lg:hidden flex items-center gap-3 p-4 border-b border-surface-800 bg-surface-900">
            <button onClick={() => setSidebarOpen(true)} className="btn-ghost btn-icon">
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-semibold text-white capitalize">
              {TABS.find((t) => t.id === activeTab)?.label || 'Admin'}
            </span>
          </div>

          <div className="p-6 lg:p-8">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              {renderContent()}
            </motion.div>
          </div>
        </main>
      </div>
    </>
  );
}
