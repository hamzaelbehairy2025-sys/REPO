'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import {
  Package, ShoppingBag, Users, DollarSign,
  TrendingUp, ArrowUpRight, Loader2,
} from 'lucide-react';
import api from '@/lib/api';
import { format } from 'date-fns';

export default function AdminOverview() {
  const t = useTranslations('admin');

  const { data: productStats } = useQuery({
    queryKey: ['admin-product-stats'],
    queryFn: () => api.products.stats() as any,
  });
  const { data: orderStats } = useQuery({
    queryKey: ['admin-order-stats'],
    queryFn: () => api.orders.stats() as any,
  });
  const { data: userStats } = useQuery({
    queryKey: ['admin-user-stats'],
    queryFn: () => api.users.stats() as any,
  });

  const pStats = productStats?.data || productStats || {};
  const oStats = orderStats?.data || orderStats || {};
  const uStats = userStats?.data || userStats || {};

  const cards = [
    {
      title: t('totalRevenue'),
      value: `$${parseFloat(oStats.revenue || 0).toFixed(2)}`,
      icon: DollarSign,
      color: 'text-brand-400',
      bg: 'bg-brand-600/10',
      border: 'border-brand-600/20',
      change: '+12.5%',
    },
    {
      title: t('totalOrders'),
      value: oStats.total || 0,
      icon: ShoppingBag,
      color: 'text-blue-400',
      bg: 'bg-blue-600/10',
      border: 'border-blue-600/20',
      change: `${oStats.completed || 0} completed`,
    },
    {
      title: t('totalProducts'),
      value: pStats.total || 0,
      icon: Package,
      color: 'text-purple-400',
      bg: 'bg-purple-600/10',
      border: 'border-purple-600/20',
      change: `${pStats.active || 0} active`,
    },
    {
      title: t('totalUsers'),
      value: uStats.total || 0,
      icon: Users,
      color: 'text-amber-400',
      bg: 'bg-amber-600/10',
      border: 'border-amber-600/20',
      change: `${uStats.active || 0} active`,
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display font-bold text-2xl text-white">{t('overview')}</h1>
        <p className="text-surface-400 text-sm mt-1">
          Welcome back, Admin. Here's what's happening.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-10">
        {cards.map(({ title, value, icon: Icon, color, bg, border, change }, i) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className={`card p-5 border ${border}`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <div className="flex items-center gap-1 text-xs text-brand-400">
                <TrendingUp className="w-3 h-3" />
                {change}
              </div>
            </div>
            <p className="text-surface-400 text-sm mb-1">{title}</p>
            <p className={`font-display font-black text-3xl ${color}`}>{value}</p>
          </motion.div>
        ))}
      </div>

      {/* Recent Orders + Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="card">
          <div className="flex items-center justify-between p-5 border-b border-surface-800">
            <h3 className="font-semibold text-white">{t('recentOrders')}</h3>
            <ShoppingBag className="w-4 h-4 text-surface-500" />
          </div>
          <div className="divide-y divide-surface-800/50">
            {oStats.recentOrders?.slice(0, 6).map((order: any) => (
              <div key={order.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-sm font-medium text-surface-200">
                    #{order.orderNumber}
                  </p>
                  <p className="text-xs text-surface-500">
                    {order.createdAt ? format(new Date(order.createdAt), 'MMM d, h:mm a') : ''}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-brand-400">
                    ${parseFloat(order.total).toFixed(2)}
                  </p>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full
                    ${order.status === 'completed' ? 'bg-brand-600/20 text-brand-400'
                    : order.status === 'pending' ? 'bg-amber-600/20 text-amber-400'
                    : 'bg-surface-700 text-surface-400'}`}
                  >
                    {order.status}
                  </span>
                </div>
              </div>
            )) || (
              <div className="px-5 py-8 text-center text-surface-500 text-sm">
                No orders yet
              </div>
            )}
          </div>
        </div>

        {/* Top Products */}
        <div className="card">
          <div className="flex items-center justify-between p-5 border-b border-surface-800">
            <h3 className="font-semibold text-white">{t('topProducts')}</h3>
            <Package className="w-4 h-4 text-surface-500" />
          </div>
          <div className="divide-y divide-surface-800/50">
            {pStats.topProducts?.slice(0, 6).map((product: any, i: number) => (
              <div key={product.id} className="flex items-center gap-3 px-5 py-3">
                <span className="text-xs font-mono text-surface-600 w-5">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-surface-200 truncate">{product.title}</p>
                  <p className="text-xs text-surface-500">{product.salesCount} sales</p>
                </div>
                <p className="text-sm font-bold text-brand-400">${parseFloat(product.price).toFixed(2)}</p>
              </div>
            )) || (
              <div className="px-5 py-8 text-center text-surface-500 text-sm">
                No products yet
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
