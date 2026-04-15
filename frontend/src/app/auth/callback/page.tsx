'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2, Sword } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function AuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setTokenAndUser } = useAuthStore();

  useEffect(() => {
    const token = searchParams.get('token');
    const refresh = searchParams.get('refresh');
    const error = searchParams.get('error');

    if (error) {
      toast.error('Authentication failed. Please try again.');
      router.replace('/auth/login');
      return;
    }

    if (token) {
      // Store tokens
      localStorage.setItem('access_token', token);
      if (refresh) localStorage.setItem('refresh_token', refresh);

      // Fetch user profile
      api.auth.me()
        .then((res: any) => {
          const user = res?.data || res;
          setTokenAndUser(token, user);
          toast.success('Welcome to MinecraftMarket!');
          router.replace('/');
        })
        .catch(() => {
          toast.error('Failed to load profile');
          router.replace('/auth/login');
        });
    } else {
      router.replace('/auth/login');
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-surface-950 gap-6">
      <div className="w-16 h-16 rounded-2xl bg-brand-600 flex items-center justify-center
                      shadow-glow-green animate-pulse">
        <Sword className="w-8 h-8 text-white" />
      </div>
      <div className="flex items-center gap-3">
        <Loader2 className="w-5 h-5 animate-spin text-brand-400" />
        <p className="text-surface-400 font-medium">Completing sign in...</p>
      </div>
    </div>
  );
}
