'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Mail, Lock, User, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'login' | 'register';
}

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  username: z.string().min(3).max(30).optional(),
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export default function AuthModal({ isOpen, onClose, defaultTab = 'login' }: AuthModalProps) {
  const t = useTranslations('auth');
  const [tab, setTab] = useState<'login' | 'register'>(defaultTab);
  const [showPassword, setShowPassword] = useState(false);
  const { login, register, isLoading } = useAuthStore();

  const loginForm = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });
  const registerForm = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  const handleLogin = async (data: LoginForm) => {
    try {
      await login(data.email, data.password);
      toast.success(t('loginSuccess'));
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Login failed');
    }
  };

  const handleRegister = async (data: RegisterForm) => {
    try {
      await register(data.email, data.password, data.username);
      toast.success(t('registerSuccess'));
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Registration failed');
    }
  };

  const handleOAuth = (provider: 'google' | 'discord') => {
    window.location.href = `${API_URL}/v1/auth/${provider}`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-md z-50"
          />

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="w-full max-w-md card p-0 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="relative p-6 pb-0">
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 btn-ghost btn-icon rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Tabs */}
                <div className="flex gap-1 bg-surface-800 rounded-xl p-1 mb-6">
                  {(['login', 'register'] as const).map((t_) => (
                    <button
                      key={t_}
                      onClick={() => setTab(t_)}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200
                        ${tab === t_
                          ? 'bg-brand-600 text-white shadow-glow-green'
                          : 'text-surface-400 hover:text-surface-200'
                        }`}
                    >
                      {t_ === 'login' ? t('signIn') : t('signUp')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="px-6 pb-6">
                {/* OAuth Buttons */}
                <div className="flex flex-col gap-2.5 mb-6">
                  <button
                    onClick={() => handleOAuth('google')}
                    className="flex items-center justify-center gap-3 w-full py-3 rounded-xl
                               bg-surface-800 border border-surface-700 text-sm font-medium
                               text-surface-200 hover:border-surface-600 hover:bg-surface-700
                               transition-all duration-200"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    {t('google')}
                  </button>

                  <button
                    onClick={() => handleOAuth('discord')}
                    className="flex items-center justify-center gap-3 w-full py-3 rounded-xl
                               bg-[#5865F2]/10 border border-[#5865F2]/30 text-sm font-medium
                               text-indigo-300 hover:bg-[#5865F2]/20 hover:border-[#5865F2]/50
                               transition-all duration-200"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057.101 18.08.114 18.1.136 18.116a19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/>
                    </svg>
                    {t('discord')}
                  </button>
                </div>

                <div className="flex items-center gap-3 mb-6">
                  <div className="flex-1 h-px bg-surface-700" />
                  <span className="text-xs text-surface-500">{t('orContinueWith')}</span>
                  <div className="flex-1 h-px bg-surface-700" />
                </div>

                {/* Login Form */}
                {tab === 'login' && (
                  <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
                    <div>
                      <label className="label">{t('email')}</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
                        <input
                          {...loginForm.register('email')}
                          type="email"
                          className={`input pl-10 ${loginForm.formState.errors.email ? 'input-error' : ''}`}
                          placeholder="you@example.com"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="label">{t('password')}</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
                        <input
                          {...loginForm.register('password')}
                          type={showPassword ? 'text' : 'password'}
                          className="input pl-10 pr-10"
                          placeholder="••••••••"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-500 hover:text-surface-300"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <button type="submit" disabled={isLoading} className="btn-primary w-full py-3 justify-center">
                      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : t('signIn')}
                    </button>
                  </form>
                )}

                {/* Register Form */}
                {tab === 'register' && (
                  <form onSubmit={registerForm.handleSubmit(handleRegister)} className="space-y-4">
                    <div>
                      <label className="label">{t('username')}</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
                        <input
                          {...registerForm.register('username')}
                          className="input pl-10"
                          placeholder="minecraft_player"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="label">{t('email')}</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
                        <input
                          {...registerForm.register('email')}
                          type="email"
                          className={`input pl-10 ${registerForm.formState.errors.email ? 'input-error' : ''}`}
                          placeholder="you@example.com"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="label">{t('password')}</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
                        <input
                          {...registerForm.register('password')}
                          type={showPassword ? 'text' : 'password'}
                          className={`input pl-10 pr-10 ${registerForm.formState.errors.password ? 'input-error' : ''}`}
                          placeholder="Min. 8 characters"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-500 hover:text-surface-300"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {registerForm.formState.errors.password && (
                        <p className="error-text">{t('passwordTooShort')}</p>
                      )}
                    </div>

                    <p className="text-xs text-surface-500">{t('terms')}</p>

                    <button type="submit" disabled={isLoading} className="btn-primary w-full py-3 justify-center">
                      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : t('signUp')}
                    </button>
                  </form>
                )}

                <p className="text-center text-xs text-surface-500 mt-4">
                  {tab === 'login' ? t('noAccount') : t('haveAccount')}{' '}
                  <button
                    onClick={() => setTab(tab === 'login' ? 'register' : 'login')}
                    className="text-brand-400 hover:text-brand-300 font-medium"
                  >
                    {tab === 'login' ? t('signUp') : t('signIn')}
                  </button>
                </p>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
