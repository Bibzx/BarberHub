import React, { useState, useEffect } from 'react';
import { useDb } from '../hooks/useDb';
import StarRating from '../components/StarRating';
import { toast } from '../components/Toast';
import { 
  User as UserIcon, Calendar, Heart, Award, Gift, Bell, 
  Wallet, Coins, Copy, QrCode, CheckCircle, RefreshCw, 
  Trash2, Star, Edit3, ArrowRight, ShieldCheck, ShoppingBag
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CustomerDashboardProps {
  id?: string;
}

export default function CustomerDashboard({ id = 'customer-dashboard' }: CustomerDashboardProps) {
  const { 
    currentUser, 
    bookings, 
    barbershops, 
    capsters, 
    vouchers, 
    referrals, 
    notifications,
    favoriteShops,
    updateUserProfile,
    upgradeToMember,
    cancelBooking,
    submitReview,
    viewParams,
    navigateTo
  } = useDb();

  // Active tab inside customer dashboard
  const [activeTab, setActiveTab] = useState<'overview' | 'bookings' | 'favorites' | 'membership' | 'referral' | 'profile'>('overview');

  // Review modal state
  const [reviewBookingId, setReviewBookingId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // Profile Edit fields
  const [editName, setEditName] = useState(currentUser?.name || '');
  const [editPhone, setEditPhone] = useState(currentUser?.phone || '');
  const [editEmail, setEditEmail] = useState(currentUser?.email || '');
  const [selectedAvatar, setSelectedAvatar] = useState(currentUser?.avatar || '');

  // Sync tab with navigation params
  useEffect(() => {
    if (viewParams && viewParams.activeTab) {
      setActiveTab(viewParams.activeTab);
    }
  }, [viewParams]);

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center space-y-4">
        <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mx-auto">
          <UserIcon className="w-8 h-8 text-zinc-400" />
        </div>
        <h3 className="text-xl font-bold">Akses Ditolak</h3>
        <p className="text-xs text-zinc-500">Anda harus login sebagai customer terlebih dahulu untuk mengakses dashboard ini.</p>
        <button
          onClick={() => document.getElementById('nav-login-btn')?.click()}
          className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold rounded-xl"
        >
          Masuk Sekarang
        </button>
      </div>
    );
  }

  // Handle Profile Update
  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile(currentUser.id, {
      name: editName,
      phone: editPhone,
      email: editEmail,
      avatar: selectedAvatar
    });
    toast.success('Profil Anda berhasil diperbarui!');
  };

  // Handle Submit Review
  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBookingId) return;
    const success = submitReview(reviewBookingId, reviewRating, reviewComment);
    if (success) {
      toast.success('Ulasan Anda berhasil dikirim! Terima kasih.');
      setReviewBookingId(null);
      setReviewComment('');
      setReviewRating(5);
    } else {
      toast.error('Ulasan gagal terkirim.');
    }
  };

  // Handle join member
  const handleJoinMember = () => {
    const success = upgradeToMember(currentUser.id);
    if (success) {
      toast.success('Selamat! Anda sekarang resmi menjadi Member BarberHub.');
    }
  };

  // Copy referral code simulation
  const handleCopyReferral = () => {
    navigator.clipboard.writeText(currentUser.referralCode);
    toast.success('Kode referral disalin ke clipboard!');
  };

  // Fetch lists
  const userBookings = bookings
    .filter(b => b.customerId === currentUser.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const activeBookings = userBookings.filter(b => b.status === 'pending' || b.status === 'confirmed');
  const pastBookings = userBookings.filter(b => b.status === 'completed' || b.status === 'cancelled');

  const userReferrals = referrals.filter(r => r.referrerId === currentUser.id);

  // Available user vouchers
  const userVouchers = vouchers.filter(v => v.barbershopId === 'global' && (!v.isMemberOnly || currentUser.isMember));

  // Quick select avatars pool
  const avatarPool = [
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
    'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&q=80&w=200',
    'https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&q=80&w=200',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'
  ];

  return (
    <div id={id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-zinc-800 dark:text-zinc-100 min-h-[calc(100vh-20rem)]">
      
      {/* Top Banner Overview Card */}
      <div className="bg-linear-to-r from-zinc-950 to-zinc-900 border border-zinc-850 rounded-3xl p-6 md:p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 mb-8 shadow-md">
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <img src={currentUser.avatar} alt={currentUser.name} className="w-16 h-16 rounded-2xl object-cover ring-2 ring-amber-500/30 shrink-0" />
          <div>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 className="text-xl sm:text-2xl font-black">{currentUser.name}</h1>
              {currentUser.isMember ? (
                <span className="bg-amber-500 text-zinc-950 text-[9px] font-black tracking-widest uppercase px-2.5 py-0.5 rounded-md">
                  {currentUser.membershipLevel} Member
                </span>
              ) : (
                <span className="bg-zinc-800 text-zinc-400 text-[9px] font-bold px-2.5 py-0.5 rounded-md">
                  Standard Account
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-400 mt-1">{currentUser.email} • {currentUser.phone}</p>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 gap-4 shrink-0 w-full sm:w-auto">
          <div className="bg-zinc-900/50 border border-zinc-800/80 p-3.5 rounded-xl text-center">
            <div className="flex items-center justify-center gap-1 text-amber-500">
              <Wallet className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-wider">Saldo Pay</span>
            </div>
            <span className="text-base font-black text-zinc-100 block mt-1">Rp{(currentUser?.balance ?? 0).toLocaleString('id-ID')}</span>
          </div>

          <div className="bg-zinc-900/50 border border-zinc-800/80 p-3.5 rounded-xl text-center">
            <div className="flex items-center justify-center gap-1 text-amber-500">
              <Coins className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-wider">Poin Loyal</span>
            </div>
            <span className="text-base font-black text-zinc-100 block mt-1">{currentUser.points} Pts</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Tabs Menu on Left, active section on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Sidebar Tabs Menu (Desktop) */}
        <div className="lg:col-span-3 flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible pb-3 lg:pb-0 border-b lg:border-b-0 border-zinc-100 dark:border-zinc-800/60 scrollbar-none">
          {[
            { id: 'overview', name: 'Ringkasan Utama', icon: Award },
            { id: 'bookings', name: 'Riwayat Booking', icon: Calendar },
            { id: 'favorites', name: 'Outlet Favorit', icon: Heart },
            { id: 'membership', name: 'Member Digital', icon: ShieldCheck },
            { id: 'referral', name: 'Referral & Hadiah', icon: Gift },
            { id: 'profile', name: 'Pengaturan Profil', icon: UserIcon }
          ].map((tab) => {
            const TabIcon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`cust-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-3 px-4.5 py-3 text-xs sm:text-sm font-bold rounded-xl transition-all text-left shrink-0 w-auto lg:w-full ${
                  isActive
                    ? 'bg-amber-500 text-zinc-950 shadow-lg shadow-amber-500/10'
                    : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                }`}
              >
                <TabIcon className="w-4.5 h-4.5" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </div>

        {/* Content Panel */}
        <div className="lg:col-span-9 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 text-left min-h-120">
          <AnimatePresence mode="wait">
            
            {/* 1. OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <motion.div
                key="tab-overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div>
                  <h2 className="text-xl font-black text-zinc-900 dark:text-white">Selamat Datang di BarberHub!</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">Kelola janji temu dan pantau koin loyalty membership Anda di satu halaman.</p>
                </div>

                {/* QR Code / Digital Ticket Quick Tracker */}
                {activeBookings.length > 0 ? (
                  <div className="bg-amber-500/5 border border-amber-500/20 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="text-left space-y-2 flex-1">
                      <span className="text-[9px] bg-amber-500 text-zinc-950 font-black px-2 py-0.5 rounded uppercase">TIKET AKTIF SEKARANG</span>
                      <h3 className="font-extrabold text-base text-zinc-900 dark:text-white">{activeBookings[0].barbershopName}</h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">Pemesanan layanan <strong>{activeBookings[0].serviceName}</strong> oleh capster {activeBookings[0].capsterName}.</p>
                      <span className="text-xs text-zinc-500 block">🗓️ Jadwal: {activeBookings[0].date} • Jam {activeBookings[0].time}</span>
                      <span className="inline-block text-[10px] bg-amber-500/10 text-amber-600 dark:text-amber-400 font-extrabold px-2.5 py-1 rounded mt-1.5 uppercase">
                        Status: {activeBookings[0].status === 'pending' ? 'Menunggu Konfirmasi' : 'Dikonfirmasi Mitra'}
                      </span>
                    </div>

                    <div className="bg-white dark:bg-zinc-950 p-4 border border-zinc-100 dark:border-zinc-850 rounded-2xl text-center shadow-xs shrink-0">
                      <span className="block text-[8px] text-zinc-400 font-bold uppercase tracking-widest">NOMOR ANTRIAN</span>
                      <span className="text-4xl font-black text-amber-500 tracking-tight block mt-1">{activeBookings[0].queueNumber}</span>
                      <div className="w-20 h-20 mx-auto mt-2 opacity-80 flex items-center justify-center bg-zinc-50 dark:bg-zinc-900 rounded-lg">
                        <QrCode className="w-12 h-12 text-zinc-400" />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-zinc-50 dark:bg-zinc-800/30 p-6 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 text-center space-y-3">
                    <Calendar className="w-8 h-8 text-zinc-400 mx-auto" />
                    <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">Tidak ada booking aktif</h4>
                    <p className="text-xs text-zinc-400 max-w-sm mx-auto">Anda belum memiliki jadwal cukur rambut hari ini. Cari barbershop dapper terdekat di peta sekarang.</p>
                    <button
                      onClick={() => navigateTo('search_map')}
                      className="text-xs font-black bg-amber-500 text-zinc-950 px-4 py-2 rounded-xl shadow-md"
                    >
                      Pesan Sekarang
                    </button>
                  </div>
                )}

                {/* Grid stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Referral Progress promo box */}
                  <div className="bg-zinc-50 dark:bg-zinc-800/20 p-5 rounded-2xl border border-zinc-150 dark:border-zinc-800 space-y-3 flex flex-col justify-between">
                    <div>
                      <h4 className="font-extrabold text-sm text-zinc-900 dark:text-white flex items-center gap-1.5">
                        <Gift className="w-4.5 h-4.5 text-amber-500" />
                        Undang Teman & Klaim Rp25rb
                      </h4>
                      <p className="text-xs text-zinc-500 mt-1">Dapatkan uang tunai saldo BarberPay gratis senilai Rp25.000 untuk setiap teman yang melakukan pesanan pertama.</p>
                    </div>
                    <button
                      onClick={() => setActiveTab('referral')}
                      className="text-xs font-bold text-amber-500 hover:underline text-left mt-2 flex items-center gap-1"
                    >
                      Masuk ke Hub Referral <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Membership upgrade promo box */}
                  <div className="bg-zinc-50 dark:bg-zinc-800/20 p-5 rounded-2xl border border-zinc-150 dark:border-zinc-800 space-y-3 flex flex-col justify-between">
                    <div>
                      <h4 className="font-extrabold text-sm text-zinc-900 dark:text-white flex items-center gap-1.5">
                        <Award className="w-4.5 h-4.5 text-amber-500" />
                        Keanggotaan Member Digital
                      </h4>
                      <p className="text-xs text-zinc-500 mt-1">Gunakan poin loyalitas Anda untuk menaikkan level keanggotaan dan raih koin multiplier up to 2x lipat.</p>
                    </div>
                    <button
                      onClick={() => setActiveTab('membership')}
                      className="text-xs font-bold text-amber-500 hover:underline text-left mt-2 flex items-center gap-1"
                    >
                      Lihat Level Member <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* 2. BOOKINGS TAB */}
            {activeTab === 'bookings' && (
              <motion.div
                key="tab-bookings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-xl font-black text-zinc-900 dark:text-white">Riwayat Booking Online</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">Pantau pesanan yang sedang berjalan, batalkan jadwal, serta berikan ulasan bintang pada pesanan selesai.</p>
                </div>

                {/* Subsections: Active Bookings */}
                <div className="space-y-3">
                  <h3 className="font-extrabold text-xs text-zinc-500 uppercase tracking-wider">Antrean Aktif Saat Ini ({activeBookings.length})</h3>
                  {activeBookings.length === 0 ? (
                    <div className="p-6 bg-zinc-50 dark:bg-zinc-800/20 border border-zinc-150 dark:border-zinc-800 rounded-2xl text-center text-xs text-zinc-400">
                      Tidak ada antrean berjalan sekarang.
                    </div>
                  ) : (
                    activeBookings.map((b) => (
                      <div key={b.id} className="p-4 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="text-left">
                          <span className="text-[8px] bg-amber-500/10 text-amber-600 dark:text-amber-400 font-black px-2 py-0.5 rounded uppercase">{b.bookingCode}</span>
                          <h4 className="font-extrabold text-sm text-zinc-900 dark:text-white mt-1.5">{b.barbershopName}</h4>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Layanan: {b.serviceName} • Barber: {b.capsterName}</p>
                          <span className="text-xs text-zinc-400 block mt-1">⏱️ Jadwal: {b.date} Pukul {b.time}</span>
                        </div>

                        <div className="flex sm:flex-col items-end gap-3 sm:gap-2 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-0 border-zinc-100">
                          <span className="text-xs bg-zinc-100 dark:bg-zinc-800 px-3 py-1 rounded font-bold uppercase text-zinc-600 dark:text-zinc-300">
                            Antrean {b.queueNumber}
                          </span>
                          <button
                            id={`cancel-booking-${b.id}`}
                            onClick={() => {
                              if (window.confirm('Apakah Anda yakin ingin membatalkan pesanan booking ini? Saldo Anda akan dikembalikan secara utuh.')) {
                                cancelBooking(b.id);
                                toast.success('Booking dibatalkan. Saldo dikembalikan.');
                              }
                            }}
                            className="text-xs font-bold text-rose-500 hover:underline flex items-center gap-1 mt-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Batalkan
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Subsections: Past Bookings */}
                <div className="space-y-3 pt-4">
                  <h3 className="font-extrabold text-xs text-zinc-500 uppercase tracking-wider">Riwayat Transaksi Lalu ({pastBookings.length})</h3>
                  {pastBookings.length === 0 ? (
                    <div className="p-6 bg-zinc-50 dark:bg-zinc-800/20 border border-zinc-150 dark:border-zinc-800 rounded-2xl text-center text-xs text-zinc-400">
                      Belum ada riwayat pengerjaan lalu.
                    </div>
                  ) : (
                    pastBookings.map((b) => (
                      <div key={b.id} className="p-4 bg-zinc-50/50 dark:bg-zinc-850/20 border border-zinc-150 dark:border-zinc-800/50 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="text-left">
                          <span className="text-[8px] bg-zinc-200 dark:bg-zinc-800 text-zinc-500 font-bold px-2 py-0.5 rounded uppercase">{b.bookingCode}</span>
                          <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-200 mt-1.5">{b.barbershopName}</h4>
                          <p className="text-xs text-zinc-400 mt-0.5">Layanan: {b.serviceName} • Barber: {b.capsterName}</p>
                          <span className="text-xs text-zinc-400 block">🗓️ Jadwal: {b.date} Pukul {b.time}</span>
                        </div>

                        <div className="text-right shrink-0">
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-md block text-center uppercase ${
                            b.status === 'completed'
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                              : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'
                          }`}>
                            {b.status === 'completed' ? 'Selesai' : 'Dibatalkan'}
                          </span>
                          
                          {/* Review triggering logic */}
                          {b.status === 'completed' && !b.rating && (
                            <button
                              id={`write-review-${b.id}`}
                              onClick={() => {
                                setReviewBookingId(b.id);
                                setReviewRating(5);
                                setReviewComment('');
                              }}
                              className="text-xs font-black text-amber-500 hover:underline block mt-2 text-center"
                            >
                              ⭐ Tulis Ulasan
                            </button>
                          )}

                          {b.rating && (
                            <div className="flex items-center gap-1 justify-end mt-2">
                              <Star className="w-3 h-3 fill-amber-500 stroke-amber-500" />
                              <span className="text-xs font-bold">{b.rating}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {/* 3. FAVORITES TAB */}
            {activeTab === 'favorites' && (
              <motion.div
                key="tab-favorites"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-xl font-black text-zinc-900 dark:text-white">Outlet Favorit Saya</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">Daftar barbershop andalan yang telah Anda simpan.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                  {barbershops.filter(b => favoriteShops.includes(b.id)).length === 0 ? (
                    <div className="col-span-full p-8 bg-zinc-50 dark:bg-zinc-800/20 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-center text-xs text-zinc-400">
                      Anda belum menyimpan barbershop favorit.
                    </div>
                  ) : (
                    barbershops
                      .filter(b => favoriteShops.includes(b.id))
                      .map((shop) => (
                        <div
                          key={shop.id}
                          id={`fav-shop-item-${shop.id}`}
                          onClick={() => navigateTo('search_map', { selectedShopId: shop.id })}
                          className="p-4 bg-zinc-50/50 dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl flex items-center justify-between gap-4 cursor-pointer hover:bg-zinc-100/50"
                        >
                          <div className="flex items-center gap-3">
                            <img src={shop.logo} className="w-11 h-11 rounded-xl object-cover shrink-0" />
                            <div>
                              <h4 className="font-bold text-sm text-zinc-800 dark:text-white line-clamp-1">{shop.name}</h4>
                              <p className="text-[11px] text-zinc-400 line-clamp-1 mt-0.5">{shop.address}</p>
                              <span className="text-[10px] font-bold text-amber-500 block mt-1">★ {shop.rating}</span>
                            </div>
                          </div>
                          <span className="text-xs font-bold text-amber-500">Kunjungi →</span>
                        </div>
                      ))
                  )}
                </div>
              </motion.div>
            )}

            {/* 4. MEMBERSHIP TAB */}
            {activeTab === 'membership' && (
              <motion.div
                key="tab-membership"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-xl font-black text-zinc-900 dark:text-white">Kartu Member Digital</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">Gunakan QR Member digital ini saat kunjungan kasir walk-in mitra untuk menduplikasi perolehan koin loyalitas.</p>
                </div>

                {currentUser.isMember ? (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center pt-2">
                    
                    {/* Visual Card */}
                    <div className="md:col-span-7 bg-zinc-950 text-white rounded-3xl p-6 border border-zinc-800 relative overflow-hidden h-60 flex flex-col justify-between shadow-xl">
                      {/* Glow design */}
                      <div className="absolute inset-0 bg-radial-to-tr from-amber-500/20 via-transparent to-transparent" />
                      
                      <div className="flex justify-between items-start relative z-10">
                        <div>
                          <span className="text-[9px] font-black tracking-widest text-amber-400 uppercase">MEMBER PREMIUM</span>
                          <h3 className="text-lg font-black tracking-tight mt-1">BarberHub Club</h3>
                        </div>
                        <span className="text-[10px] bg-amber-500 text-zinc-950 font-black px-3 py-1 rounded-full uppercase tracking-wider">
                          {currentUser.membershipLevel} level
                        </span>
                      </div>

                      <div className="relative z-10">
                        <span className="block text-[8px] text-zinc-500 font-bold uppercase">Nama Pemilik</span>
                        <span className="text-base font-bold text-zinc-100 block mt-0.5">{currentUser.name}</span>
                        <span className="block text-[9px] text-zinc-400 font-mono mt-1">ID: BH-MBR-{currentUser.id.substring(10)}</span>
                      </div>
                    </div>

                    {/* QR code scanner */}
                    <div className="md:col-span-5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 p-6 rounded-3xl text-center space-y-3">
                      <QrCode className="w-20 h-20 text-zinc-500 dark:text-zinc-400 mx-auto" />
                      <div>
                        <span className="block text-xs font-bold text-zinc-800 dark:text-zinc-200">QR Member Digital</span>
                        <span className="text-[10px] text-zinc-400 block mt-1">Scan di kasir mitra untuk mendapatkan voucher diskon instan & Priority Booking.</span>
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="bg-zinc-50 dark:bg-zinc-800/20 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 text-center space-y-4 max-w-xl mx-auto">
                    <Award className="w-12 h-12 text-amber-500 mx-auto" />
                    <div className="space-y-1">
                      <h3 className="font-extrabold text-base text-zinc-900 dark:text-white">Aktifkan Member BarberHub</h3>
                      <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                        Mulai dapatkan poin loyalitas dari setiap cukuran rambut, tukarkan dengan saldo gratis, dan klaim akses VIP antrean prioritas. Gabung sekarang secara gratis!
                      </p>
                    </div>
                    <button
                      id="join-membership-btn"
                      onClick={handleJoinMember}
                      className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-black px-8 py-3 rounded-xl shadow-md text-xs uppercase"
                    >
                      Aktifkan Member Sekarang
                    </button>
                  </div>
                )}

                {/* Available coupons list */}
                <div className="pt-6 space-y-3">
                  <h3 className="font-extrabold text-xs text-zinc-500 uppercase tracking-wider">Kupon & Voucher Saya ({userVouchers.length})</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {userVouchers.map((v) => (
                      <div key={v.id} className="p-4 bg-zinc-50/50 dark:bg-zinc-800/40 border border-zinc-150 dark:border-zinc-800 rounded-2xl flex justify-between items-center">
                        <div className="text-left">
                          <span className="text-[9px] bg-amber-500 text-zinc-950 font-black px-2 py-0.5 rounded uppercase">{v.code}</span>
                          <h4 className="font-bold text-sm text-zinc-800 dark:text-white mt-1.5">
                            Diskon {v.discountType === 'percentage' ? `${v.discountValue}%` : `Rp${(v.discountValue ?? 0).toLocaleString('id-ID')}`}
                          </h4>
                          <span className="text-[10px] text-zinc-400 block mt-1">Min. belanja: Rp{(v.minPurchase ?? 0).toLocaleString('id-ID')}</span>
                        </div>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(v.code);
                            toast.success(`Kode voucher ${v.code} disalin!`);
                          }}
                          className="bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg"
                        >
                          Salin
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* 5. REFERRAL TAB */}
            {activeTab === 'referral' && (
              <motion.div
                key="tab-referral"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-xl font-black text-zinc-900 dark:text-white">Referral Hub</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">Bagikan kode referral Anda ke teman-teman dan dapatkan saldo gratis senilai Rp25.000 setelah pesanan pertama mereka selesai.</p>
                </div>

                <div className="bg-zinc-50 dark:bg-zinc-950 p-6 rounded-3xl border border-zinc-150 dark:border-zinc-850 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="text-left space-y-1">
                    <span className="text-[8px] text-zinc-400 font-bold uppercase tracking-widest">KODE REFERRAL SAYA</span>
                    <h3 className="text-2xl font-black text-amber-500 tracking-wider uppercase">{currentUser.referralCode}</h3>
                    <p className="text-xs text-zinc-400 leading-normal max-w-sm mt-1">Bagi teman yang mendaftar dengan kode Anda otomatis memperoleh bonus 100 koin loyalitas pertama.</p>
                  </div>
                  <button
                    id="copy-referral-btn"
                    onClick={handleCopyReferral}
                    className="bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-zinc-950 font-black px-6 py-3 rounded-xl text-xs uppercase flex items-center gap-2"
                  >
                    <Copy className="w-4.5 h-4.5" /> Salin Kode
                  </button>
                </div>

                {/* Conversion lists */}
                <div className="pt-4 space-y-3">
                  <h3 className="font-extrabold text-xs text-zinc-500 uppercase tracking-wider">Histori Klaim Referral ({userReferrals.length})</h3>
                  {userReferrals.length === 0 ? (
                    <div className="p-6 bg-zinc-50 dark:bg-zinc-800/20 border border-zinc-150 dark:border-zinc-800 rounded-2xl text-center text-xs text-zinc-400">
                      Belum ada pendaftaran teman melalui kode Anda.
                    </div>
                  ) : (
                    <div className="divide-y divide-zinc-100 dark:divide-zinc-800/50 space-y-3">
                      {userReferrals.map((ref) => (
                        <div key={ref.id} className="pt-3 flex justify-between items-center text-xs">
                          <div className="text-left">
                            <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">{ref.refereeName}</h4>
                            <span className="text-[10px] text-zinc-400">{ref.date} • Melalui Referral Code</span>
                          </div>
                          <span className={`font-bold uppercase px-2.5 py-1 rounded ${
                            ref.status === 'completed'
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                              : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                          }`}>
                            {ref.status === 'completed' ? 'Selesai (+Rp25.000)' : 'Pending Booking'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* 6. PROFILE TAB */}
            {activeTab === 'profile' && (
              <motion.div
                key="tab-profile"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-xl font-black text-zinc-900 dark:text-white">Pengaturan Profil</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">Edit nama tampilan, nomor telepon, alamat email, serta pilih foto avatar kustom Anda.</p>
                </div>

                <form onSubmit={handleUpdateProfile} className="space-y-5 text-left max-w-xl">
                  {/* Select Avatar pool */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase">PILIH FOTO PROFIL</label>
                    <div className="flex gap-3">
                      {avatarPool.map((av, idx) => (
                        <button
                          key={idx}
                          id={`select-avatar-${idx}`}
                          type="button"
                          onClick={() => setSelectedAvatar(av)}
                          className={`w-12 h-12 rounded-xl overflow-hidden ring-offset-2 ring-offset-white dark:ring-offset-zinc-900 transition-all ${
                            selectedAvatar === av ? 'ring-2 ring-amber-500 scale-105' : 'ring-1 ring-zinc-200 hover:scale-102'
                          }`}
                        >
                          <img src={av} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Name field */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase">NAMA LENGKAP</label>
                    <input
                      id="edit-profile-name"
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold"
                    />
                  </div>

                  {/* Phone field */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase">NOMOR TELEPON</label>
                    <input
                      id="edit-profile-phone"
                      type="text"
                      required
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold"
                    />
                  </div>

                  {/* Email field */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase">ALAMAT EMAIL</label>
                    <input
                      id="edit-profile-email"
                      type="email"
                      required
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold"
                    />
                  </div>

                  <button
                    id="save-profile-btn"
                    type="submit"
                    className="bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-zinc-950 font-black px-6 py-3 rounded-xl text-xs uppercase"
                  >
                    Simpan Perubahan Profil
                  </button>
                </form>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>

      {/* Review & Star Rating Modal */}
      <AnimatePresence>
        {reviewBookingId && (
          <div id="review-submission-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div id="review-modal-backdrop" onClick={() => setReviewBookingId(null)} className="fixed inset-0 bg-black/60 backdrop-blur-xs" />
            <motion.div
              id="review-modal-card"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-2xl shadow-2xl border border-zinc-100 dark:border-zinc-800 p-6 z-10"
            >
              <h3 className="text-lg font-black text-zinc-900 dark:text-zinc-100 mb-1">Berikan Ulasan Layanan</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-5">Pengalaman cukur rambut Anda sangat membantu pelanggan lain memilih barbershop & capster yang tepat.</p>

              <form id="review-modal-form" onSubmit={handleReviewSubmit} className="space-y-4">
                {/* Select Rating Stars */}
                <div className="text-center space-y-2 py-2">
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase">RATING BINTANG</label>
                  <div className="flex justify-center">
                    <StarRating
                      id="review-star-selector"
                      rating={reviewRating}
                      interactive={true}
                      size={28}
                      onChange={(rating) => setReviewRating(rating)}
                    />
                  </div>
                </div>

                {/* Review comment field */}
                <div className="space-y-1.5 text-left">
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase">ULASAN KOMENTAR</label>
                  <textarea
                    id="review-comment-textarea"
                    required
                    rows={4}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Potongan rambut sangat rapi, capster ramah sekali, recommended..."
                    className="w-full px-4 py-2.5 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-zinc-800 dark:text-zinc-200 leading-relaxed font-bold"
                  />
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button
                    id="review-modal-cancel"
                    type="button"
                    onClick={() => setReviewBookingId(null)}
                    className="flex-1 py-2.5 text-xs font-bold text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-850 rounded-xl"
                  >
                    Batal
                  </button>
                  <button
                    id="review-modal-submit"
                    type="submit"
                    className="flex-1 py-2.5 text-xs font-black bg-amber-500 hover:bg-amber-600 text-zinc-950 rounded-xl shadow-lg"
                  >
                    Kirim Ulasan Selesai
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
