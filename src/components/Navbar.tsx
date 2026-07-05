import React, { useState, useEffect } from 'react';
import { useDb } from '../hooks/useDb';
import { toast } from './Toast';
import AuthModal from './AuthModal';
import { 
  Scissors, Menu, X, Sun, Moon, LogIn, LogOut, 
  Wallet, Award, Bell, User as UserIcon, HelpCircle, 
  Settings, ChevronDown, Check, Coins, Home
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Navbar() {
  const { 
    currentUser, 
    currentView, 
    navigateTo, 
    logout, 
    darkMode, 
    setDarkMode,
    notifications,
    markNotificationsRead,
    topUpBalance
  } = useDb();

  // Sync current user's avatar to sessionStorage when it changes
  useEffect(() => {
    if (currentUser) {
      if (currentUser.avatar) {
        sessionStorage.setItem('user_avatar', currentUser.avatar);
      } else {
        sessionStorage.removeItem('user_avatar');
      }
    } else {
      sessionStorage.removeItem('user_avatar');
    }
  }, [currentUser]);

  // Retrieve user's avatar with support for session storage, current state, and default placeholder
  const getAvatarUrl = () => {
    const sessionAvatar = sessionStorage.getItem('user_avatar');
    if (sessionAvatar) return sessionAvatar;
    if (currentUser?.avatar) return currentUser.avatar;
    return 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200';
  };

  // Generate consistent vibrant color based on name hash
  const getInitialsAndColor = (name: string) => {
    const words = name.trim().split(/\s+/);
    let initials = '';
    if (words.length > 0 && words[0]) {
      initials += words[0].charAt(0);
      if (words.length > 1 && words[1]) {
        initials += words[1].charAt(0);
      }
    }
    initials = initials.toUpperCase();

    const colors = [
      'bg-gradient-to-br from-amber-400 to-orange-500 text-white',
      'bg-gradient-to-br from-emerald-400 to-teal-600 text-white',
      'bg-gradient-to-br from-rose-400 to-red-600 text-white',
      'bg-gradient-to-br from-cyan-400 to-blue-600 text-white',
      'bg-gradient-to-br from-indigo-400 to-violet-600 text-white',
      'bg-gradient-to-br from-pink-400 to-rose-600 text-white',
      'bg-gradient-to-br from-violet-400 to-purple-600 text-white',
      'bg-gradient-to-br from-orange-400 to-amber-600 text-white'
    ];

    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const colorIndex = Math.abs(hash) % colors.length;

    return {
      initials: initials || '?',
      colorClass: colors[colorIndex]
    };
  };

  // Render avatar with support for initials fallback if user.avatar is missing/empty
  const renderUserAvatar = (className: string) => {
    if (!currentUser) return null;

    const avatar = currentUser.avatar || sessionStorage.getItem('user_avatar');

    if (avatar && avatar.trim() !== '') {
      return (
        <img
          src={avatar}
          alt={currentUser.name}
          referrerPolicy="no-referrer"
          className={`${className} object-cover`}
        />
      );
    }

    const { initials, colorClass } = getInitialsAndColor(currentUser.name);
    return (
      <div className={`${className} flex items-center justify-center font-black ${colorClass} select-none`}>
        <span className="text-xs md:text-sm tracking-wider">{initials}</span>
      </div>
    );
  };

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [topUpModalOpen, setTopUpModalOpen] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('50000');

  const unreadNotifs = notifications.filter(n => n.userId === currentUser?.id && !n.isRead);

  const toggleTheme = () => {
    setDarkMode(!darkMode);
    toast.info(`Mode ${!darkMode ? 'Gelap' : 'Terang'} aktif`);
  };

  const handleOpenAuth = (mode: 'login' | 'register') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    toast.success('Anda telah keluar dari akun.');
  };

  const handleTopUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const amount = parseInt(topUpAmount, 10);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Jumlah top up tidak valid.');
      return;
    }
    const success = topUpBalance(currentUser.id, amount);
    if (success) {
      toast.success(`Top up sebesar Rp${amount.toLocaleString('id-ID')} berhasil dilakukan!`);
      setTopUpModalOpen(false);
    } else {
      toast.error('Top up gagal.');
    }
  };

  // Nav items based on role
  const getNavItems = () => {
    if (!currentUser) {
      return [
        { name: 'Home', view: 'landing' },
        { name: 'Cari Barbershop', view: 'search_map' },
        { name: 'Tentang Kami', view: 'landing', hash: '#about' },
        { name: 'FAQ', view: 'landing', hash: '#faq' },
      ];
    } else if (currentUser.role === 'customer') {
      return [
        { name: 'Beranda', view: 'landing' },
        { name: 'Dashboard', view: 'customer_dashboard' },
        { name: 'Booking Online', view: 'search_map' },
        { name: 'Riwayat & Antrean', view: 'customer_dashboard', tab: 'bookings' },
        { name: 'Favorit', view: 'customer_dashboard', tab: 'favorites' },
        { name: 'Loyalty & Referral', view: 'customer_dashboard', tab: 'membership' },
      ];
    } else if (currentUser.role === 'partner') {
      return [
        { name: 'Beranda', view: 'landing' },
        { name: 'Dashboard Mitra', view: 'partner_dashboard' },
        { name: 'Kelola Layanan', view: 'partner_dashboard', tab: 'services' },
        { name: 'Kelola Capster', view: 'partner_dashboard', tab: 'capsters' },
        { name: 'Promosi', view: 'partner_dashboard', tab: 'campaigns' },
      ];
    } else if (currentUser.role === 'admin') {
      return [
        { name: 'Beranda', view: 'landing' },
        { name: 'Dashboard Admin', view: 'admin_dashboard' },
        { name: 'Mitra Barbershop', view: 'admin_dashboard', tab: 'mitra' },
        { name: 'Manajemen Pengguna', view: 'admin_dashboard', tab: 'users' },
        { name: 'Promosi & Banner', view: 'admin_dashboard', tab: 'vouchers' },
      ];
    }
    return [];
  };

  const navItems = getNavItems();

  const handleNavItemClick = (item: any) => {
    setMobileMenuOpen(false);
    if (item.hash) {
      navigateTo('landing');
      setTimeout(() => {
        const el = document.querySelector(item.hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    } else {
      navigateTo(item.view, item.tab ? { activeTab: item.tab } : {});
    }
  };

  return (
    <>
      <nav id="main-navbar" className="sticky top-0 z-40 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-b border-zinc-100 dark:border-zinc-800/80 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 md:h-20">
            {/* Logo */}
            <div className="flex items-center">
              <button
                id="navbar-logo-btn"
                onClick={() => navigateTo(currentUser ? (currentUser.role === 'customer' ? 'customer_dashboard' : currentUser.role === 'partner' ? 'partner_dashboard' : 'admin_dashboard') : 'landing')}
                className="flex items-center gap-2.5 focus:outline-none shrink-0 group"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-500 text-zinc-950 flex items-center justify-center font-black text-lg shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform duration-200">
                  <Scissors className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div className="text-left leading-none">
                  <span className="text-lg font-black tracking-tight text-zinc-900 dark:text-zinc-50">
                    Barber<span className="text-amber-500">Hub</span>
                  </span>
                  <span className="block text-[9px] font-bold tracking-widest text-zinc-400 uppercase mt-0.5">
                    Premium Platform
                  </span>
                </div>
              </button>

              {/* Desktop Nav Items */}
              <div className="hidden lg:flex ml-10 space-x-1">
                {navItems.map((item, idx) => (
                  <button
                    key={idx}
                    id={`nav-item-${idx}`}
                    onClick={() => handleNavItemClick(item)}
                    className={`px-4 py-2 text-sm font-semibold rounded-xl transition-colors ${
                      currentView === item.view
                        ? 'text-amber-600 dark:text-amber-400 bg-amber-50/50 dark:bg-amber-950/20'
                        : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'
                    }`}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions / Right navbar */}
            <div className="flex items-center gap-2 md:gap-3">
              {/* Wallet / Balance (Customer only) */}
              {currentUser && currentUser.role === 'customer' && (
                <button
                  id="navbar-wallet-btn"
                  onClick={() => setTopUpModalOpen(true)}
                  className="hidden sm:flex items-center gap-2 bg-zinc-50 dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700/80 px-3.5 py-2 rounded-xl border border-zinc-100 dark:border-zinc-700/50 transition-all duration-200"
                >
                  <Wallet className="w-4 h-4 text-amber-500" />
                  <div className="text-left">
                    <span className="block text-[9px] font-bold text-zinc-400 uppercase leading-none">Saldo Pay</span>
                    <span className="text-xs font-black text-zinc-800 dark:text-zinc-200 leading-none mt-1 inline-block">
                      Rp{(currentUser?.balance ?? 0).toLocaleString('id-ID')}
                    </span>
                  </div>
                </button>
              )}

              {/* Points (Customer only) */}
              {currentUser && currentUser.role === 'customer' && (
                <div className="hidden md:flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 px-3 py-2 rounded-xl">
                  <Coins className="w-4 h-4 text-amber-500" />
                  <div className="text-left">
                    <span className="block text-[9px] font-bold text-amber-600 dark:text-amber-400 uppercase leading-none">Poin Loyal</span>
                    <span className="text-xs font-black text-amber-700 dark:text-amber-400 leading-none mt-1 inline-block">
                      {currentUser.points} Pts
                    </span>
                  </div>
                </div>
              )}

              {/* Dark Mode toggle */}
              <button
                id="theme-toggle-btn"
                onClick={toggleTheme}
                className="p-2.5 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 rounded-xl transition-colors"
                title="Ganti Tema"
              >
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              {/* Notifications */}
              {currentUser && (
                <div className="relative">
                  <button
                    id="notifications-toggle-btn"
                    onClick={() => {
                      setNotifDropdownOpen(!notifDropdownOpen);
                      setUserDropdownOpen(false);
                      if (!notifDropdownOpen) markNotificationsRead(currentUser.id);
                    }}
                    className="relative p-2.5 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 rounded-xl transition-colors"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadNotifs.length > 0 && (
                      <span className="absolute top-1 right-1 flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
                      </span>
                    )}
                  </button>

                  {/* Notifications dropdown */}
                  <AnimatePresence>
                    {notifDropdownOpen && (
                      <div id="notifications-dropdown" className="absolute right-0 mt-3 w-80 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-2xl shadow-2xl z-50 overflow-hidden py-1">
                        <div className="px-4 py-3 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center bg-zinc-50/50 dark:bg-zinc-900/50">
                          <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100">Notifikasi</span>
                          <span className="text-[10px] bg-amber-500 text-zinc-950 font-bold px-2 py-0.5 rounded-full">
                            Semua Dibaca
                          </span>
                        </div>
                        <div className="max-h-80 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800/50">
                          {notifications.filter(n => n.userId === currentUser.id).length === 0 ? (
                            <div className="p-8 text-center text-xs text-zinc-400">
                              Belum ada notifikasi baru
                            </div>
                          ) : (
                            notifications
                              .filter(n => n.userId === currentUser.id)
                              .slice(0, 5)
                              .map((notif) => (
                                <div key={notif.id} className={`p-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors ${!notif.isRead ? 'bg-amber-50/20 dark:bg-amber-500/5' : ''}`}>
                                  <p className="font-bold text-xs text-zinc-800 dark:text-zinc-200">{notif.title}</p>
                                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{notif.message}</p>
                                  <span className="text-[9px] text-zinc-400 block mt-2">{notif.date}</span>
                                </div>
                              ))
                          )}
                        </div>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* User Dropdown / Auth CTA */}
              {currentUser ? (
                <div className="relative">
                  <button
                    id="user-profile-menu-btn"
                    onClick={() => {
                      setUserDropdownOpen(!userDropdownOpen);
                      setNotifDropdownOpen(false);
                    }}
                    className="flex items-center gap-1 hover:opacity-90 transition-opacity p-0.5"
                  >
                    {renderUserAvatar("w-8 h-8 md:w-10 md:h-10 rounded-xl ring-2 ring-zinc-100 dark:ring-zinc-800")}
                    <ChevronDown className="w-3.5 h-3.5 md:w-4 md:h-4 text-zinc-500 hidden sm:block" />
                  </button>

                  {/* Dropdown Menu */}
                  <AnimatePresence>
                    {userDropdownOpen && (
                      <div id="user-dropdown-menu" className="absolute right-0 mt-3 w-56 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-2xl shadow-2xl z-50 overflow-hidden py-1">
                        <div className="p-4 border-b border-zinc-100 dark:border-zinc-800">
                          <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100 line-clamp-1">{currentUser.name}</p>
                          <p className="text-xs text-zinc-400 mt-0.5 truncate">{currentUser.email}</p>
                          {currentUser.isMember && (
                            <span className="inline-block bg-amber-500 text-zinc-950 text-[9px] font-black tracking-widest uppercase px-2 py-0.5 rounded-md mt-2">
                              {currentUser.membershipLevel} Member
                            </span>
                          )}
                        </div>

                        {/* Dropdown Links */}
                        <div className="p-1 border-b border-zinc-100 dark:border-zinc-800">
                          <button
                            id="profile-menu-item-landing"
                            onClick={() => {
                              setUserDropdownOpen(false);
                              navigateTo('landing');
                            }}
                            className="w-full text-left px-3.5 py-2.5 text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 rounded-xl transition-colors flex items-center gap-2.5 font-semibold"
                          >
                            <Home className="w-4 h-4 text-zinc-400" />
                            Halaman Beranda
                          </button>

                          <button
                            id="profile-menu-item-dashboard"
                            onClick={() => {
                              setUserDropdownOpen(false);
                              navigateTo(currentUser.role === 'customer' ? 'customer_dashboard' : currentUser.role === 'partner' ? 'partner_dashboard' : 'admin_dashboard');
                            }}
                            className="w-full text-left px-3.5 py-2.5 text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 rounded-xl transition-colors flex items-center gap-2.5 font-semibold"
                          >
                            <UserIcon className="w-4 h-4 text-zinc-400" />
                            Dashboard Utama
                          </button>
                          
                          {currentUser.role === 'customer' && (
                            <button
                              id="profile-menu-item-topup"
                              onClick={() => {
                                setUserDropdownOpen(false);
                                setTopUpModalOpen(true);
                              }}
                              className="w-full text-left px-3.5 py-2.5 text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 rounded-xl transition-colors flex items-center gap-2.5 font-semibold"
                            >
                              <Wallet className="w-4 h-4 text-zinc-400" />
                              Top Up Saldo
                            </button>
                          )}
                        </div>

                        <div className="p-1">
                          <button
                            id="profile-menu-item-logout"
                            onClick={handleLogout}
                            className="w-full text-left px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition-colors flex items-center gap-2.5 font-bold"
                          >
                            <LogOut className="w-4 h-4" />
                            Keluar Akun
                          </button>
                        </div>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 md:gap-2.5">
                  <button
                    id="nav-login-btn"
                    onClick={() => handleOpenAuth('login')}
                    className="text-xs md:text-sm font-bold text-zinc-800 dark:text-zinc-200 px-3 py-2 md:px-4 md:py-2.5 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-colors"
                  >
                    Masuk
                  </button>
                  <button
                    id="nav-register-btn"
                    onClick={() => handleOpenAuth('register')}
                    className="hidden sm:inline-flex text-xs md:text-sm font-black bg-zinc-950 hover:bg-zinc-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-zinc-950 px-4 py-2 md:px-4.5 md:py-2.5 rounded-xl shadow-lg shadow-zinc-950/15 dark:shadow-amber-500/10 transition-all duration-200 items-center justify-center"
                  >
                    Daftar Mitra
                  </button>
                </div>
              )}

              {/* Hamburger Button for Mobile */}
              <button
                id="hamburger-btn"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 bg-zinc-50 dark:bg-zinc-800 rounded-xl"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              id="mobile-drawer"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden border-t border-zinc-100 dark:border-zinc-800/80 bg-white dark:bg-zinc-900 px-4 py-6 divide-y divide-zinc-100 dark:divide-zinc-800/50 space-y-4"
            >
              <div className="space-y-1 pb-4">
                {navItems.map((item, idx) => (
                  <button
                    key={idx}
                    id={`mobile-nav-item-${idx}`}
                    onClick={() => handleNavItemClick(item)}
                    className="w-full text-left px-4 py-3 text-sm font-bold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 rounded-xl"
                  >
                    {item.name}
                  </button>
                ))}
              </div>

              {currentUser && (
                <div className="pt-4 space-y-3.5">
                  <div className="flex items-center gap-3 px-4 pb-2 border-b border-zinc-100 dark:border-zinc-800/50">
                    {renderUserAvatar("w-10 h-10 rounded-xl ring-2 ring-zinc-100 dark:ring-zinc-800")}
                    <div className="text-left">
                      <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{currentUser.name}</p>
                      <p className="text-xs text-zinc-450 dark:text-zinc-500">{currentUser.email}</p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center px-4">
                    <div className="flex items-center gap-2">
                      <Wallet className="w-4 h-4 text-amber-500" />
                      <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Saldo Pay</span>
                    </div>
                    <span className="text-sm font-black text-zinc-900 dark:text-zinc-100">
                      Rp{(currentUser?.balance ?? 0).toLocaleString('id-ID')}
                    </span>
                  </div>

                  <div className="flex justify-between items-center px-4">
                    <div className="flex items-center gap-2">
                      <Coins className="w-4 h-4 text-amber-500" />
                      <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Poin Loyal</span>
                    </div>
                    <span className="text-sm font-black text-amber-600 dark:text-amber-400">
                      {currentUser.points} Pts
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 px-2">
                    <button
                      id="mobile-wallet-btn"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setTopUpModalOpen(true);
                      }}
                      className="py-2.5 text-xs text-center font-bold bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-700 dark:text-zinc-200"
                    >
                      Top Up Saldo
                    </button>
                    <button
                      id="mobile-logout-btn"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        handleLogout();
                      }}
                      className="py-2.5 text-xs text-center font-bold bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-xl"
                    >
                      Keluar Akun
                    </button>
                  </div>
                </div>
              )}

              {!currentUser && (
                <div className="pt-4 grid grid-cols-2 gap-2.5 px-2">
                  <button
                    id="mobile-login-btn"
                    onClick={() => handleOpenAuth('login')}
                    className="py-3 text-xs text-center font-bold bg-zinc-50 dark:bg-zinc-800 rounded-xl text-zinc-800 dark:text-zinc-200"
                  >
                    Masuk Akun
                  </button>
                  <button
                    id="mobile-register-btn"
                    onClick={() => handleOpenAuth('register')}
                    className="py-3 text-xs text-center font-black bg-amber-500 text-zinc-950 rounded-xl"
                  >
                    Daftar Mitra
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Global Auth Modal */}
      <AuthModal
        id="global-auth-modal"
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authModalMode}
      />

      {/* Top Up Modal */}
      <AnimatePresence>
        {topUpModalOpen && (
          <div id="topup-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div id="topup-backdrop" onClick={() => setTopUpModalOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-xs" />
            <motion.div
              id="topup-card"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-zinc-900 w-full max-w-sm rounded-2xl shadow-2xl border border-zinc-100 dark:border-zinc-800 p-6 z-10"
            >
              <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-1 flex items-center gap-2">
                <Wallet className="w-5 h-5 text-amber-500" />
                Top Up BarberPay
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-5">
                Isi saldo instan secara dummy untuk mempermudah transaksi booking online.
              </p>

              <form id="topup-form" onSubmit={handleTopUpSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase">PILIH JUMLAH NOMINAL</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['50000', '100000', '150000', '200000', '300000', '500000'].map((val) => (
                      <button
                        key={val}
                        id={`topup-option-${val}`}
                        type="button"
                        onClick={() => setTopUpAmount(val)}
                        className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                          topUpAmount === val
                            ? 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-extrabold shadow-sm'
                            : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-850'
                        }`}
                      >
                        Rp{(parseInt(val, 10) / 1000)}rb
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase">NOMINAL KUSTOM (RP)</label>
                  <input
                    id="topup-custom-amount"
                    type="number"
                    value={topUpAmount}
                    onChange={(e) => setTopUpAmount(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold text-zinc-800 dark:text-zinc-200"
                    placeholder="Masukkan jumlah nominal..."
                  />
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    id="topup-cancel"
                    type="button"
                    onClick={() => setTopUpModalOpen(false)}
                    className="flex-1 py-2.5 text-xs font-bold text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-850 rounded-xl text-center"
                  >
                    Batal
                  </button>
                  <button
                    id="topup-submit"
                    type="submit"
                    className="flex-1 py-2.5 text-xs font-black bg-amber-500 hover:bg-amber-600 text-zinc-950 rounded-xl text-center shadow-lg shadow-amber-500/10"
                  >
                    Konfirmasi Top Up
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
