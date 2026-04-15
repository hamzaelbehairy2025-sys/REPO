'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Sword } from 'lucide-react';
import AuthModal from '@/components/auth/AuthModal';
import { useAuthStore } from '@/store/authStore';
import Navbar from '@/components/layout/Navbar';

export default function LoginPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated) router.replace('/');
  }, [isAuthenticated, router]);

  return (
    <>
      <Navbar />
      <main className="min-h-screen flex items-center justify-center pt-16 relative">
        {/* Background */}
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="absolute inset-0 bg-green-glow opacity-50" />
        <div className="absolute inset-0 grid-pattern opacity-30" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 w-full max-w-md mx-auto px-4"
        >
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl
                            bg-brand-600 shadow-glow-green mb-4">
              <Sword className="w-8 h-8 text-white" />
            </div>
            <h1 className="font-display font-bold text-2xl text-white">
              Welcome back
            </h1>
            <p className="text-surface-400 text-sm mt-1">
              Sign in to your MinecraftMarket account
            </p>
          </div>

          {/* Inline auth modal (not as overlay but as inline card) */}
          <div className="card overflow-hidden">
            <AuthModal
              isOpen={true}
              onClose={() => router.push('/')}
              defaultTab="login"
            />
          </div>
        </motion.div>
      </main>
    </>
  );
}
