'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import {
  Pencil, Trash2, Eye, Star, ToggleLeft, ToggleRight,
  Loader2, Plus, Search, Package,
} from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export function AdminProducts() {
  const t = useTranslations('admin');
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products', search, page],
    queryFn: () => api.products.list({ search, page, limit: 15, status: undefined }) as any,
  });

  const products = data?.data?.items || data?.items || [];
  const total = data?.data?.total || data?.total || 0;

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await api.products.delete(id);
      toast.success('Product deleted');
      qc.invalidateQueries({ queryKey: ['admin-products'] });
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setDeleting(null);
    }
  };

  const handleToggleFeatured = async (id: string) => {
    try {
      await api.products.toggleFeatured(id);
      qc.invalidateQueries({ queryKey: ['admin-products'] });
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const handleStatusToggle = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    try {
      await api.products.updateStatus(id, newStatus);
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success(`Product ${newStatus}`);
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display font-bold text-xl text-white">{t('products')}</h2>
          <p className="text-sm text-surface-500">{total} products total</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input pl-10 max-w-md"
          placeholder="Search products..."
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-brand-400" />
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16">
          <Package className="w-12 h-12 text-surface-600 mx-auto mb-3" />
          <p className="text-surface-400">No products found</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-800">
                  {['Product', 'Type', 'Price', 'Sales', 'Rating', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold text-surface-500 uppercase
                                           tracking-wider px-4 py-3 first:pl-5 last:pr-5">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-800/40">
                {products.map((product: any) => (
                  <tr key={product.id} className="hover:bg-surface-800/30 transition-colors">
                    <td className="px-4 py-3 pl-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-surface-700 flex-shrink-0">
                          {product.images?.[0]?.url ? (
                            <img src={product.images[0].url} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="w-5 h-5 text-surface-600" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-surface-100 truncate max-w-[200px]">
                            {product.title}
                          </p>
                          <p className="text-xs text-surface-500 truncate max-w-[200px]">
                            {product.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="badge-surface text-[10px]">{product.type}</span>
                    </td>
                    <td className="px-4 py-3 text-sm font-bold text-brand-400">
                      ${parseFloat(product.price).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-sm text-surface-300">{product.salesCount}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 text-xs text-amber-400">
                        <Star className="w-3 h-3 fill-current" />
                        {product.averageRating?.toFixed(1) || '—'}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleStatusToggle(product.id, product.status)}
                        className={`flex items-center gap-1.5 text-xs font-medium transition-colors
                          ${product.status === 'active' ? 'text-brand-400' : 'text-surface-500'}`}
                      >
                        {product.status === 'active'
                          ? <ToggleRight className="w-4 h-4" />
                          : <ToggleLeft className="w-4 h-4" />}
                        {product.status}
                      </button>
                    </td>
                    <td className="px-4 py-3 pr-5">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleToggleFeatured(product.id)}
                          title="Toggle featured"
                          className={`btn-icon rounded-lg p-1.5 transition-colors
                            ${product.isFeatured ? 'text-amber-400 bg-amber-400/10' : 'text-surface-600 hover:text-amber-400'}`}
                        >
                          <Star className="w-3.5 h-3.5" />
                        </button>
                        <a
                          href={`/products/${product.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-icon rounded-lg p-1.5 text-surface-600 hover:text-blue-400 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </a>
                        <button
                          onClick={() => handleDelete(product.id, product.title)}
                          disabled={deleting === product.id}
                          className="btn-icon rounded-lg p-1.5 text-surface-600 hover:text-red-400 transition-colors"
                        >
                          {deleting === product.id
                            ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            : <Trash2 className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminOrders() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-all-orders'],
    queryFn: () => api.orders.adminAll({ limit: 20 }) as any,
  });
  const orders = data?.data?.items || data?.items || [];

  return (
    <div>
      <h2 className="font-display font-bold text-xl text-white mb-6">Orders</h2>
      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-brand-400" /></div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-800">
                  {['Order', 'Customer', 'Items', 'Total', 'Status', 'Date'].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold text-surface-500
                                           uppercase tracking-wider px-4 py-3 first:pl-5">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-800/40">
                {orders.map((order: any) => (
                  <tr key={order.id} className="hover:bg-surface-800/30 transition-colors">
                    <td className="px-4 py-3 pl-5 font-mono text-xs text-surface-300">
                      #{order.orderNumber}
                    </td>
                    <td className="px-4 py-3 text-sm text-surface-300">
                      {order.user?.email || order.userId.slice(0, 8) + '…'}
                    </td>
                    <td className="px-4 py-3 text-sm text-surface-400">{order.items?.length}</td>
                    <td className="px-4 py-3 text-sm font-bold text-brand-400">
                      ${parseFloat(order.total).toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge text-[10px]
                        ${order.status === 'completed' ? 'badge-green'
                        : order.status === 'pending' ? 'badge-orange'
                        : 'badge-surface'}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-surface-500">
                      {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminUsers() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => api.users.list({ limit: 20 }) as any,
  });
  const users = data?.data?.items || data?.items || [];

  return (
    <div>
      <h2 className="font-display font-bold text-xl text-white mb-6">Users</h2>
      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-brand-400" /></div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-800">
                  {['User', 'Role', 'Provider', 'Orders', 'Joined'].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold text-surface-500
                                           uppercase tracking-wider px-4 py-3 first:pl-5">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-800/40">
                {users.map((user: any) => (
                  <tr key={user.id} className="hover:bg-surface-800/30 transition-colors">
                    <td className="px-4 py-3 pl-5">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-surface-700 flex items-center
                                        justify-center overflow-hidden">
                          {user.avatar ? (
                            <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-xs text-surface-400">
                              {(user.username || user.email)?.[0]?.toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-surface-200">
                            {user.username || user.firstName || 'User'}
                          </p>
                          <p className="text-xs text-surface-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge text-[10px] ${user.role === 'admin' ? 'badge-orange' : 'badge-surface'}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-surface-400 capitalize">{user.provider}</td>
                    <td className="px-4 py-3 text-sm text-surface-400">{user.orderCount || 0}</td>
                    <td className="px-4 py-3 text-xs text-surface-500">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminProducts;
