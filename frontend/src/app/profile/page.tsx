'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { User, Mail, Globe, Clock, Save, Loader2, Camera } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/cart/CartDrawer';
import { useAuthStore } from '@/store/authStore';
import { localeNames, locales } from '@/i18n/i18n.config';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { isAuthenticated, user, fetchMe } = useAuthStore();
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) router.replace('/auth/login');
  }, [isAuthenticated]);

  const { register, handleSubmit, reset, formState: { isDirty } } = useForm({
    defaultValues: {
      username: user?.username || '',
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      language: 'en',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        username: user.username || '',
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        language: 'en',
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
    }
  }, [user]);

  const onSubmit = async (data: any) => {
    setSaving(true);
    try {
      await api.users.updateMe(data);
      await fetchMe();
      toast.success('Profile updated successfully!');
    } catch (e: any) {
      toast.error(e.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Navbar />
      <CartDrawer />
      <main className="pt-20 min-h-screen">
        <div className="container-main py-10 max-w-3xl">
          <h1 className="font-display font-bold text-2xl text-white mb-8">Profile Settings</h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Avatar card */}
            <div className="lg:col-span-1">
              <div className="card p-6 text-center">
                <div className="relative w-24 h-24 mx-auto mb-4">
                  <div className="w-24 h-24 rounded-2xl bg-brand-600/20 border-2 border-brand-600/30
                                  flex items-center justify-center overflow-hidden">
                    {user?.avatar ? (
                      <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-10 h-10 text-brand-400" />
                    )}
                  </div>
                  <button className="absolute -bottom-1 -right-1 w-7 h-7 rounded-lg
                                     bg-brand-600 flex items-center justify-center
                                     hover:bg-brand-500 transition-colors">
                    <Camera className="w-3.5 h-3.5 text-white" />
                  </button>
                </div>

                <h3 className="font-display font-semibold text-white">
                  {user?.username || user?.firstName || 'User'}
                </h3>
                <p className="text-sm text-surface-500 mt-1 break-all">{user?.email}</p>

                <div className="mt-4 pt-4 border-t border-surface-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-surface-500">Role</span>
                    <span className={`badge ${user?.role === 'admin' ? 'badge-orange' : 'badge-surface'}`}>
                      {user?.role}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-surface-500">Member since</span>
                    <span className="text-surface-400">
                      {user?.createdAt ? new Date(user.createdAt).getFullYear() : '—'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="lg:col-span-2">
              <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-5">
                <h3 className="font-semibold text-white mb-2">Personal Information</h3>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">First Name</label>
                    <input {...register('firstName')} className="input" placeholder="John" />
                  </div>
                  <div>
                    <label className="label">Last Name</label>
                    <input {...register('lastName')} className="input" placeholder="Doe" />
                  </div>
                </div>

                <div>
                  <label className="label">Username</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
                    <input {...register('username')} className="input pl-10" placeholder="minecraft_pro" />
                  </div>
                </div>

                <div>
                  <label className="label">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
                    <input
                      value={user?.email || ''}
                      disabled
                      className="input pl-10 opacity-50 cursor-not-allowed"
                    />
                  </div>
                  <p className="text-xs text-surface-600 mt-1">Email cannot be changed</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">
                      <Globe className="w-3.5 h-3.5 inline mr-1" />
                      Language
                    </label>
                    <select {...register('language')} className="input">
                      {locales.map((loc) => (
                        <option key={loc} value={loc}>{localeNames[loc]}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">
                      <Clock className="w-3.5 h-3.5 inline mr-1" />
                      Timezone
                    </label>
                    <input {...register('timezone')} className="input" placeholder="UTC" />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={saving || !isDirty}
                    className="btn-primary"
                  >
                    {saving ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
                    ) : (
                      <><Save className="w-4 h-4" /> Save Changes</>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
