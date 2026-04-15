'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Package, Download, Clock, CheckCircle2, XCircle,
  RefreshCw, Loader2, ExternalLink, ShoppingBag,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/cart/CartDrawer';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import { format } from 'date-fns';

const STATUS_CONFIG: Record<string, { icon: any; className: string; label: string }> = {
  pending:    { icon: Clock,         className: 'badge-orange',  label: 'Pending' },
  processing: { icon: RefreshCw,     className: 'badge-blue',    label: 'Processing' },
  completed:  { icon: CheckCircle2,  className: 'badge-green',   label: 'Completed' },
  cancelled:  { icon: XCircle,       className: 'badge-red',     label: 'Cancelled' },
  refunded:   { icon: RefreshCw,     className: 'badge-surface', label: 'Refunded' },
};

export default function OrdersPage() {
  const t = useTranslations('orders');
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) router.replace('/auth/login');
  }, [isAuthenticated]);

  const { data, isLoading } = useQuery({
    queryKey: ['my-orders'],
    queryFn: () => api.orders.myOrders() as any,
    enabled: isAuthenticated,
  });

  const orders = data?.data?.items || data?.items || [];

  return (
    <>
      <Navbar />
      <CartDrawer />
      <main className="pt-20 min-h-screen">
        <div className="container-main py-10 max-w-4xl">
          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-brand-600/20 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-brand-400" />
            </div>
            <div>
              <h1 className="font-display font-bold text-2xl text-white">{t('title')}</h1>
              <p className="text-sm text-surface-500">{orders.length} orders total</p>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-brand-400" />
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-20">
              <Package className="w-16 h-16 text-surface-700 mx-auto mb-4" />
              <h3 className="font-display font-semibold text-xl text-surface-300 mb-2">
                {t('noOrders')}
              </h3>
              <p className="text-surface-500 mb-6">{t('noOrdersDesc')}</p>
              <Link href="/products" className="btn-primary">Browse Products</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order: any, i: number) => {
                const statusConf = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
                const StatusIcon = statusConf.icon;

                return (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="card overflow-hidden"
                  >
                    {/* Order header */}
                    <div className="flex items-center justify-between p-5 border-b border-surface-800">
                      <div className="flex items-center gap-3">
                        <div className={`${statusConf.className} flex items-center gap-1.5`}>
                          <StatusIcon className="w-3 h-3" />
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-surface-200">
                            {t('orderNumber')}{order.orderNumber}
                          </p>
                          <p className="text-xs text-surface-500">
                            {order.createdAt ? format(new Date(order.createdAt), 'MMM d, yyyy · h:mm a') : '—'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-display font-bold text-lg text-brand-400">
                          ${parseFloat(order.total).toFixed(2)}
                        </p>
                        <p className="text-xs text-surface-500">{order.items?.length} {t('items')}</p>
                      </div>
                    </div>

                    {/* Order items */}
                    <div className="divide-y divide-surface-800/50">
                      {order.items?.map((item: any) => (
                        <div key={item.id} className="flex items-center gap-4 px-5 py-3">
                          <div className="w-10 h-10 rounded-lg bg-surface-800 flex items-center justify-center flex-shrink-0">
                            {item.productSnapshot?.image ? (
                              <img
                                src={item.productSnapshot.image}
                                alt={item.productSnapshot.title}
                                className="w-full h-full object-cover rounded-lg"
                              />
                            ) : (
                              <Package className="w-5 h-5 text-surface-600" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-surface-200 truncate">
                              {item.productSnapshot?.title || item.product?.title || 'Product'}
                            </p>
                            <p className="text-xs text-surface-500">
                              Qty: {item.quantity} · ${parseFloat(item.price).toFixed(2)} each
                            </p>
                          </div>
                          {order.status === 'completed' && item.downloadUrl && (
                            <a
                              href={item.downloadUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-outline btn-sm flex items-center gap-1.5 flex-shrink-0"
                            >
                              <Download className="w-3 h-3" />
                              {t('download')}
                            </a>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Order footer */}
                    <div className="flex items-center justify-between px-5 py-3 bg-surface-900/50">
                      <div className="flex items-center gap-2 text-xs text-surface-500">
                        {order.paymentStatus === 'paid' ? (
                          <><CheckCircle2 className="w-3 h-3 text-brand-400" /> Payment confirmed</>
                        ) : (
                          <><Clock className="w-3 h-3 text-amber-400" /> Awaiting payment</>
                        )}
                      </div>
                      <Link
                        href={`/orders/${order.id}`}
                        className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 transition-colors"
                      >
                        {t('viewOrder')} <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
