import React, { useState } from 'react';
import { useDb } from '../hooks/useDb';
import { toast } from './Toast';
import { Mail, Lock, User as UserIcon, Phone, Gift, ArrowRight, ShieldCheck, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface AuthModalProps {
  id?: string;
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
}

export default function AuthModal({
  id = 'auth-modal',
  isOpen,
  onClose,
  initialMode = 'login',
}: AuthModalProps) {
  const { loginUser, registerUser } = useDb();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  
  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [referralInput, setReferralInput] = useState('');
  const [registerRole, setRegisterRole] = useState<'customer' | 'partner'>('customer');
  
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('Email wajib diisi.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const res = loginUser(email, password);
      setLoading(false);
      if (res.success) {
        toast.success(`Selamat datang kembali, ${res.user?.name}!`);
        onClose();
      } else {
        toast.error(res.error || 'Login gagal.');
      }
    }, 600);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !name || !phone || !password) {
      toast.error('Semua kolom wajib diisi.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const res = registerUser({
        email,
        password,
        name,
        phone,
        role: registerRole,
        referralCodeInput: referralInput || undefined
      });
      setLoading(false);
      if (res.success) {
        toast.success(
          registerRole === 'partner'
            ? `Registrasi berhasil! Selamat datang di BarberHub Mitra, ${res.user?.name}! Barbershop Anda telah otomatis terdaftar.`
            : `Registrasi berhasil! Selamat datang, ${res.user?.name}!`
        );
        if (referralInput) {
          toast.success('Kode referral diterapkan! Anda mendapat 100 koin loyalitas awal.');
        }
        onClose();
      } else {
        toast.error(res.error || 'Registrasi gagal.');
      }
    }, 600);
  };

  const handleForgot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('Email wajib diisi.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success('Instruksi pemulihan kata sandi telah dikirim ke email Anda.');
      setMode('login');
    }, 600);
  };

  const autofillAccount = (role: 'customer' | 'member' | 'partner' | 'admin') => {
    if (role === 'customer') {
      setEmail('customer2@gmail.com');
      setPassword('password123');
    } else if (role === 'member') {
      setEmail('user@barberhub.com'); // This is user-cust-1 (Bronze Member by default)
      setPassword('password123');
    } else if (role === 'partner') {
      setEmail('partner1@barberhub.com');
      setPassword('password123');
    } else if (role === 'admin') {
      setEmail('admin@barberhub.com');
      setPassword('password123');
    }
    toast.success(`Akun demo ${role} terisi otomatis!`);
  };

  return (
    <div id={id} className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Backdrop */}
      <motion.div 
        id={`${id}-backdrop`} 
        onClick={onClose} 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs" 
      />

      {/* Card */}
      <motion.div 
        id={`${id}-card`} 
        initial={{ opacity: 0, scale: 0.94, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 350 }}
        className="relative bg-white dark:bg-zinc-900 w-full max-w-md rounded-2xl shadow-2xl border border-zinc-100 dark:border-zinc-800 overflow-hidden z-10 flex flex-col p-6 md:p-8"
      >
        <button
          id={`${id}-close-btn`}
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors"
        >
          <XIcon />
        </button>

        {/* Title */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-amber-500 text-zinc-950 font-black text-xl mb-3">
            BH
          </div>
          <h2 id={`${id}-title`} className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            {mode === 'login' ? 'Masuk ke BarberHub' : mode === 'register' ? 'Daftar Akun Baru' : 'Lupa Kata Sandi'}
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            {mode === 'login' ? 'Akses booking barbershop terdekat Anda' : mode === 'register' ? 'Bergabunglah dengan ekosistem barbershop terbesar' : 'Masukkan email Anda untuk memulihkan sandi'}
          </p>
        </div>

        {/* Dynamic Form */}
        {mode === 'login' && (
          <form id={`${id}-login-form`} onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">EMAIL</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-zinc-400" />
                <input
                  id={`${id}-login-email`}
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-zinc-800 dark:text-zinc-100"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1.5">
                <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">KATA SANDI</label>
                <button
                  id={`${id}-to-forgot`}
                  type="button"
                  onClick={() => setMode('forgot')}
                  className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline"
                >
                  Lupa sandi?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-zinc-400" />
                <input
                  id={`${id}-login-password`}
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-zinc-800 dark:text-zinc-100"
                />
              </div>
            </div>

            <button
              id={`${id}-login-submit`}
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-zinc-950 font-bold rounded-xl shadow-lg shadow-zinc-900/10 dark:shadow-amber-500/10 transition-colors flex items-center justify-center gap-2 text-sm"
            >
              {loading ? 'Menghubungkan...' : 'Masuk Sekarang'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {mode === 'register' && (
          <form id={`${id}-register-form`} onSubmit={handleRegister} className="space-y-3.5">
            {/* Role Switcher */}
            <div className="bg-zinc-100 dark:bg-zinc-800/80 p-1 rounded-xl flex gap-1 mb-2">
              <button
                id="register-role-customer-btn"
                type="button"
                onClick={() => setRegisterRole('customer')}
                className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all ${
                  registerRole === 'customer'
                    ? 'bg-white dark:bg-zinc-700 text-zinc-950 dark:text-white shadow-xs'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                👤 Pelanggan (Customer)
              </button>
              <button
                id="register-role-partner-btn"
                type="button"
                onClick={() => setRegisterRole('partner')}
                className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all ${
                  registerRole === 'partner'
                    ? 'bg-amber-500 text-zinc-950 shadow-xs'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                💈 Pemilik Barber (Mitra)
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">NAMA LENGKAP</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
                <input
                  id={`${id}-register-name`}
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-sm bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-zinc-800 dark:text-zinc-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">EMAIL</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
                <input
                  id={`${id}-register-email`}
                  type="email"
                  required
                  placeholder="johndoe@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-sm bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-zinc-800 dark:text-zinc-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">NOMOR TELEPON</label>
              <div className="relative">
                <Phone className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
                <input
                  id={`${id}-register-phone`}
                  type="tel"
                  required
                  placeholder="0812XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-sm bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-zinc-800 dark:text-zinc-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">KATA SANDI</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
                <input
                  id={`${id}-register-password`}
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-sm bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-zinc-800 dark:text-zinc-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">KODE REFERRAL (OPSIONAL)</label>
              <div className="relative">
                <Gift className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
                <input
                  id={`${id}-register-referral`}
                  type="text"
                  placeholder="BRHB-XXXXXX"
                  value={referralInput}
                  onChange={(e) => setReferralInput(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-sm bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-zinc-800 dark:text-zinc-100"
                />
              </div>
            </div>

            <button
              id={`${id}-register-submit`}
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 dark:bg-amber-500 dark:hover:bg-amber-600 text-zinc-950 font-bold rounded-xl shadow-lg shadow-amber-500/10 transition-colors text-sm"
            >
              {loading ? 'Memproses Akun...' : 'Daftar Sekarang'}
            </button>
          </form>
        )}

        {mode === 'forgot' && (
          <form id={`${id}-forgot-form`} onSubmit={handleForgot} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">EMAIL AKUN</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-zinc-400" />
                <input
                  id={`${id}-forgot-email`}
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-zinc-800 dark:text-zinc-100"
                />
              </div>
            </div>

            <button
              id={`${id}-forgot-submit`}
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-zinc-950 font-bold rounded-xl shadow-lg transition-colors text-sm"
            >
              {loading ? 'Mengirim...' : 'Kirim Instruksi Pemulihan'}
            </button>
          </form>
        )}

        {/* Quick Demo Autofill section */}
        <div className="mt-6 pt-5 border-t border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-1.5 mb-2.5">
            <ShieldCheck className="w-4 h-4 text-amber-500" />
            <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">Demo Autofill</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              id={`${id}-demo-customer`}
              type="button"
              onClick={() => autofillAccount('customer')}
              className="text-[11px] text-left p-1.5 bg-zinc-50 dark:bg-zinc-800 hover:bg-amber-500 hover:text-zinc-950 dark:hover:bg-amber-500 dark:hover:text-zinc-950 rounded-lg text-zinc-600 dark:text-zinc-300 font-medium transition-colors border border-zinc-100 dark:border-zinc-800"
            >
              👤 Cust Standard
            </button>
            <button
              id={`${id}-demo-member`}
              type="button"
              onClick={() => autofillAccount('member')}
              className="text-[11px] text-left p-1.5 bg-zinc-50 dark:bg-zinc-800 hover:bg-amber-500 hover:text-zinc-950 dark:hover:bg-amber-500 dark:hover:text-zinc-950 rounded-lg text-zinc-600 dark:text-zinc-300 font-medium transition-colors border border-zinc-100 dark:border-zinc-800"
            >
              🌟 Cust Member
            </button>
            <button
              id={`${id}-demo-partner`}
              type="button"
              onClick={() => autofillAccount('partner')}
              className="text-[11px] text-left p-1.5 bg-zinc-50 dark:bg-zinc-800 hover:bg-amber-500 hover:text-zinc-950 dark:hover:bg-amber-500 dark:hover:text-zinc-950 rounded-lg text-zinc-600 dark:text-zinc-300 font-medium transition-colors border border-zinc-100 dark:border-zinc-800"
            >
              💈 Mitra Partner
            </button>
            <button
              id={`${id}-demo-admin`}
              type="button"
              onClick={() => autofillAccount('admin')}
              className="text-[11px] text-left p-1.5 bg-zinc-50 dark:bg-zinc-800 hover:bg-amber-500 hover:text-zinc-950 dark:hover:bg-amber-500 dark:hover:text-zinc-950 rounded-lg text-zinc-600 dark:text-zinc-300 font-medium transition-colors border border-zinc-100 dark:border-zinc-800"
            >
              ⚙️ Admin Platform
            </button>
          </div>
        </div>

        {/* Footer Link Switcher */}
        <div className="text-center mt-5">
          {mode === 'login' && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Belum punya akun?{' '}
              <button
                id={`${id}-switch-to-register`}
                onClick={() => setMode('register')}
                className="font-bold text-amber-600 dark:text-amber-400 hover:underline"
              >
                Daftar Mitra / Customer
              </button>
            </p>
          )}
          {mode === 'register' && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Sudah punya akun?{' '}
              <button
                id={`${id}-switch-to-login`}
                onClick={() => setMode('login')}
                className="font-bold text-amber-600 dark:text-amber-400 hover:underline"
              >
                Masuk ke akun
              </button>
            </p>
          )}
          {mode === 'forgot' && (
            <button
              id={`${id}-back-to-login`}
              onClick={() => setMode('login')}
              className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center justify-center gap-1 mx-auto mt-2"
            >
              Kembali ke Login
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}

const XIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
  </svg>
);
