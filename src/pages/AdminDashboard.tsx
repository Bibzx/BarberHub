import React, { useState, useEffect } from 'react';
import { useDb } from '../hooks/useDb';
import { toast } from '../components/Toast';
import { 
  Building2, Users, Calendar, ShieldCheck, Tag, Plus, Trash2, 
  Search, ShieldAlert, PieChart, Activity, ExternalLink, RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AdminDashboardProps {
  id?: string;
}

export default function AdminDashboard({ id = 'admin-dashboard' }: AdminDashboardProps) {
  const { 
    currentUser, 
    users, 
    barbershops, 
    bookings, 
    vouchers,
    adminToggleSuspendUser, 
    adminToggleVerifyMitra,
    addVoucher,
    deleteVoucher,
    viewParams
  } = useDb();

  // Active Admin tab view
  const [activeTab, setActiveTab] = useState<'overview' | 'customers' | 'mitra' | 'promos' | 'monitoring'>('overview');

  // Sync tab with navigation params
  useEffect(() => {
    if (viewParams && viewParams.activeTab) {
      let mappedTab = viewParams.activeTab;
      if (mappedTab === 'users') {
        mappedTab = 'customers';
      } else if (mappedTab === 'vouchers') {
        mappedTab = 'promos';
      }
      if (['overview', 'customers', 'mitra', 'promos', 'monitoring'].includes(mappedTab)) {
        setActiveTab(mappedTab as any);
      }
    } else {
      setActiveTab('overview');
    }
  }, [viewParams]);

  // Search states
  const [searchCust, setSearchCust] = useState('');
  const [searchMitra, setSearchMitra] = useState('');

  // Voucher Creation form
  const [isVoucherModalOpen, setIsVoucherModalOpen] = useState(false);
  const [vCode, setVCode] = useState('');
  const [vType, setVType] = useState<'percentage' | 'fixed'>('percentage');
  const [vVal, setVVal] = useState(20);
  const [vMin, setVMin] = useState(60000);
  const [vMemberOnly, setVMemberOnly] = useState(false);

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center space-y-4">
        <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8 text-rose-500" />
        </div>
        <h3 className="text-xl font-bold">Akses Admin Ditolak</h3>
        <p className="text-xs text-zinc-500">Halaman ini hanya dapat diakses oleh administrator platform BarberHub resmi.</p>
        <button
          onClick={() => document.getElementById('nav-login-btn')?.click()}
          className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold rounded-xl"
        >
          Masuk Admin
        </button>
      </div>
    );
  }

  // Aggregate stats
  const totalCustomersCount = users.filter(u => u.role === 'customer').length;
  const totalPartnersCount = users.filter(u => u.role === 'partner').length;
  const totalShopsCount = barbershops.length;
  const totalBookingsCount = bookings.length;

  const totalVolume = bookings
    .filter(b => b.status === 'completed')
    .reduce((sum, b) => sum + (b.servicePrice ?? (b as any).price ?? 0), 0);

  // Lists filtered by search
  const filteredCustomers = users
    .filter(u => u.role === 'customer')
    .filter(u => u.name.toLowerCase().includes(searchCust.toLowerCase()) || u.email.toLowerCase().includes(searchCust.toLowerCase()));

  const filteredMitra = barbershops
    .filter(b => b.name.toLowerCase().includes(searchMitra.toLowerCase()) || b.address.toLowerCase().includes(searchMitra.toLowerCase()));

  // Handle Voucher submit
  const handleVoucherSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vCode) return;

    addVoucher({
      barbershopId: 'global',
      code: vCode.toUpperCase(),
      discountType: vType,
      discountValue: vVal,
      minPurchase: vMin,
      isMemberOnly: vMemberOnly
    });

    toast.success(`Kupon global ${vCode.toUpperCase()} berhasil diaktifkan platform-wide!`);
    setIsVoucherModalOpen(false);
    setVCode('');
  };

  return (
    <div id={id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-zinc-800 dark:text-zinc-100 min-h-[calc(100vh-20rem)]">
      
      {/* Top Welcome Title */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 text-left">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-8 h-8 text-amber-500 shrink-0" />
            Portal Admin BarberHub
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Monitoring performa ekosistem marketplace barbershop se-Indonesia secara real-time.
          </p>
        </div>
        <span className="text-xs bg-zinc-100 dark:bg-zinc-800 px-4 py-2 rounded-full font-bold">
          Role: Platform Administrator
        </span>
      </div>

      {/* Grid Tabs and content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Sidebar Menu */}
        <div className="lg:col-span-3 flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible pb-3 lg:pb-0 border-b lg:border-b-0 border-zinc-150 dark:border-zinc-800/60 scrollbar-none">
          {[
            { id: 'overview', name: 'Analisis Platform', icon: PieChart },
            { id: 'customers', name: 'Kelola Customer', icon: Users },
            { id: 'mitra', name: 'Verifikasi Mitra', icon: Building2 },
            { id: 'promos', name: 'Voucher Global', icon: Tag },
            { id: 'monitoring', name: 'Monitor Aktivitas', icon: Activity }
          ].map((tab) => {
            const TabIcon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`admin-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-3 px-4.5 py-3 text-xs sm:text-sm font-bold rounded-xl transition-all text-left shrink-0 w-auto lg:w-full ${
                  isActive
                    ? 'bg-amber-500 text-zinc-950 shadow-lg'
                    : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                }`}
              >
                <TabIcon className="w-4.5 h-4.5" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </div>

        {/* Right Content Panel */}
        <div className="lg:col-span-9 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 text-left min-h-120">
          <AnimatePresence mode="wait">
            
            {/* 1. OVERVIEW ANALYTICS */}
            {activeTab === 'overview' && (
              <motion.div
                key="tab-overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-xl font-black text-zinc-900 dark:text-white">Analisis Perkembangan Platform</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">Pantau pertumbuhan volume transaksi dan pengguna bulanan BarberHub.</p>
                </div>

                {/* Platform Summary Counters */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-2xl text-center">
                    <span className="text-[10px] text-zinc-400 font-bold uppercase">Volume Transaksi</span>
                    <span className="text-lg font-black text-emerald-500 block mt-1">Rp{(totalVolume ?? 0).toLocaleString('id-ID')}</span>
                  </div>
                  <div className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-2xl text-center">
                    <span className="text-[10px] text-zinc-400 font-bold uppercase">Total Customer</span>
                    <span className="text-lg font-black text-zinc-800 dark:text-zinc-100 block mt-1">{totalCustomersCount} User</span>
                  </div>
                  <div className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-2xl text-center">
                    <span className="text-[10px] text-zinc-400 font-bold uppercase">Mitra Terdaftar</span>
                    <span className="text-lg font-black text-zinc-800 dark:text-zinc-100 block mt-1">{totalShopsCount} Salon</span>
                  </div>
                  <div className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-2xl text-center">
                    <span className="text-[10px] text-zinc-400 font-bold uppercase">Total Booking</span>
                    <span className="text-lg font-black text-zinc-800 dark:text-zinc-100 block mt-1">{totalBookingsCount} Slip</span>
                  </div>
                </div>

                {/* Charts Placeholder/Progress bar info */}
                <div className="p-5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-2xl space-y-4">
                  <h4 className="font-extrabold text-sm text-zinc-900 dark:text-white">Pertumbuhan Member Loyalitas (KPI)</h4>
                  <div className="space-y-1">
                    <p className="text-xs text-zinc-400">Total member aktif level Bronze-Platinum adalah 48% dari total customer.</p>
                    <div className="w-full bg-zinc-150 dark:bg-zinc-800 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-amber-500 h-full" style={{ width: '48%' }} />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* 2. CUSTOMER MANAGEMENT */}
            {activeTab === 'customers' && (
              <motion.div
                key="tab-customers"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-xl font-black text-zinc-900 dark:text-white">Direktori & Manajemen Customer</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">Kelola suspensi akun customer, monitor saldo BarberPay, serta riwayat klaim koin.</p>
                </div>

                {/* Search customers bar */}
                <div className="relative">
                  <Search className="absolute left-3.5 top-3 w-4.5 h-4.5 text-zinc-400" />
                  <input
                    id="search-cust-input"
                    type="text"
                    placeholder="Cari customer berdasarkan nama, email, nomor HP..."
                    value={searchCust}
                    onChange={(e) => setSearchCust(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-amber-500 font-bold"
                  />
                </div>

                {/* Table representation */}
                <div className="overflow-x-auto">
                  <table id="cust-management-table" className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-zinc-100 dark:border-zinc-800 text-zinc-400 uppercase tracking-wider font-extrabold">
                        <th className="py-3 px-1">Customer</th>
                        <th className="py-3 px-1">Kontak</th>
                        <th className="py-3 px-1">Saldo BarberPay</th>
                        <th className="py-3 px-1">Status</th>
                        <th className="py-3 px-1 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/40">
                      {filteredCustomers.map((c) => (
                        <tr key={c.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-850/10">
                          <td className="py-3 px-1 flex items-center gap-2.5">
                            <img src={c.avatar} className="w-8 h-8 rounded-full object-cover" />
                            <div>
                              <span className="font-bold text-zinc-800 dark:text-zinc-100 block">{c.name}</span>
                              <span className="text-[10px] text-zinc-400">{c.isMember ? `${c.membershipLevel} Member` : 'Standard'}</span>
                            </div>
                          </td>
                          <td className="py-3 px-1">
                            <span className="block">{c.email}</span>
                            <span className="text-zinc-400 block">{c.phone}</span>
                          </td>
                          <td className="py-3 px-1 font-bold text-zinc-700 dark:text-zinc-200">
                            Rp{(c.balance ?? 0).toLocaleString('id-ID')}
                          </td>
                          <td className="py-3 px-1">
                            <span className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase ${
                              c.isSuspended 
                                ? 'bg-rose-500/10 text-rose-500' 
                                : 'bg-emerald-500/10 text-emerald-500'
                            }`}>
                              {c.isSuspended ? 'Suspended' : 'Aktif'}
                            </span>
                          </td>
                          <td className="py-3 px-1 text-right">
                            <button
                              id={`toggle-suspend-${c.id}`}
                              onClick={() => {
                                adminToggleSuspendUser(c.id);
                                toast.success(c.isSuspended ? 'Status suspensi dilepas!' : 'Akun customer ditangguhkan!');
                              }}
                              className={`px-3 py-1 rounded font-bold text-[10px] ${
                                c.isSuspended 
                                  ? 'bg-emerald-500 text-zinc-950' 
                                  : 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/20'
                              }`}
                            >
                              {c.isSuspended ? 'Unsuspend' : 'Suspend'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* 3. MITRA VERIFICATION & MANAGEMENT */}
            {activeTab === 'mitra' && (
              <motion.div
                key="tab-mitra"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-xl font-black text-zinc-900 dark:text-white">Direktori & Verifikasi Mitra</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">Verifikasi outlet mitra baru agar dapat muncul di pencarian map customer.</p>
                </div>

                <div className="relative">
                  <Search className="absolute left-3.5 top-3 w-4.5 h-4.5 text-zinc-400" />
                  <input
                    id="search-mitra-input"
                    type="text"
                    placeholder="Cari barbershop mitra berdasarkan nama atau alamat..."
                    value={searchMitra}
                    onChange={(e) => setSearchMitra(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-amber-500 font-bold"
                  />
                </div>

                <div className="overflow-x-auto">
                  <table id="mitra-management-table" className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-zinc-100 dark:border-zinc-800 text-zinc-400 uppercase tracking-wider font-extrabold">
                        <th className="py-3 px-1">Outlet Salon</th>
                        <th className="py-3 px-1">Lokasi Alamat</th>
                        <th className="py-3 px-1">Rating</th>
                        <th className="py-3 px-1">Status Verifikasi</th>
                        <th className="py-3 px-1 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/40">
                      {filteredMitra.map((b) => (
                        <tr key={b.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-850/10">
                          <td className="py-3 px-1 flex items-center gap-2.5">
                            <img src={b.logo} className="w-8 h-8 rounded-xl object-cover shrink-0" />
                            <span className="font-bold text-zinc-800 dark:text-zinc-100">{b.name}</span>
                          </td>
                          <td className="py-3 px-1 max-w-xs truncate">
                            {b.address}
                          </td>
                          <td className="py-3 px-1 font-bold text-amber-500">
                            ★ {b.rating}
                          </td>
                          <td className="py-3 px-1">
                            <span className={`px-2.5 py-0.5 rounded font-black text-[9px] uppercase tracking-wider ${
                              b.isVerified 
                                ? 'bg-amber-500 text-zinc-950' 
                                : 'bg-zinc-150 dark:bg-zinc-800 text-zinc-400'
                            }`}>
                              {b.isVerified ? 'VERIFIED' : 'BELUM VERIFIKASI'}
                            </span>
                          </td>
                          <td className="py-3 px-1 text-right">
                            <button
                              id={`toggle-verify-shop-${b.id}`}
                              onClick={() => {
                                adminToggleVerifyMitra(b.id);
                                toast.success(b.isVerified ? 'Status verifikasi dilepas.' : 'Barbershop resmi diverifikasi platform!');
                              }}
                              className={`px-3 py-1 rounded font-bold text-[10px] uppercase tracking-wide ${
                                b.isVerified 
                                  ? 'bg-zinc-200 dark:bg-zinc-850 text-zinc-500' 
                                  : 'bg-amber-500 text-zinc-950 font-black'
                              }`}
                            >
                              {b.isVerified ? 'Remove' : 'Verifikasi'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* 4. PLATFORM GLOBAL VOUCHERS */}
            {activeTab === 'promos' && (
              <motion.div
                key="tab-promos"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-xl font-black text-zinc-900 dark:text-white">Kupon Promo Platform-wide</h2>
                    <p className="text-xs text-zinc-400 mt-0.5">Terbitkan kode promosi global yang dapat digunakan oleh seluruh customer di semua barbershop mitra.</p>
                  </div>
                  <button
                    id="admin-add-voucher-btn"
                    onClick={() => setIsVoucherModalOpen(true)}
                    className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-black text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Terbit Kupon Global
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                  {vouchers.filter(v => v.barbershopId === 'global').map((voucher) => (
                    <div key={voucher.id} className="p-4 bg-zinc-50/50 dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl flex justify-between items-center">
                      <div className="text-left space-y-1">
                        <span className="text-[9px] bg-zinc-900 text-white font-extrabold px-2 py-0.5 rounded uppercase">{voucher.code}</span>
                        <h4 className="font-bold text-sm text-zinc-800 dark:text-white mt-1.5">
                          Potongan {voucher.discountType === 'percentage' ? `${voucher.discountValue}%` : `Rp${(voucher.discountValue ?? 0).toLocaleString('id-ID')}`}
                        </h4>
                        <span className="text-[10px] text-zinc-400 block">Min. belanja: Rp{(voucher.minPurchase ?? 0).toLocaleString('id-ID')}</span>
                      </div>
                      <button
                        id={`delete-voucher-${voucher.id}`}
                        onClick={() => {
                          if (window.confirm('Hapus voucher global ini dari platform secara permanen?')) {
                            deleteVoucher(voucher.id);
                            toast.success('Voucher berhasil dihapus.');
                          }
                        }}
                        className="p-2 text-zinc-400 hover:text-rose-500"
                      >
                        <Trash2 className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* 5. MONITORING AKTIVITAS */}
            {activeTab === 'monitoring' && (
              <motion.div
                key="tab-monitoring"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-xl font-black text-zinc-900 dark:text-white">Audit Monitoring Transaksi</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">Audit log transaksi pemesanan antrean aktif dari seluruh pengguna platform.</p>
                </div>

                <div className="overflow-x-auto">
                  <table id="monitoring-transactions-table" className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-zinc-100 dark:border-zinc-800 text-zinc-400 uppercase tracking-wider font-extrabold">
                        <th className="py-3 px-1">ID & Outlet</th>
                        <th className="py-3 px-1">Customer</th>
                        <th className="py-3 px-1">Layanan / Barber</th>
                        <th className="py-3 px-1">Harga</th>
                        <th className="py-3 px-1">Waktu Booking</th>
                        <th className="py-3 px-1 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/40">
                      {bookings.slice(0, 30).map((b) => (
                        <tr key={b.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-850/10 text-[11px]">
                          <td className="py-3 px-1">
                            <span className="font-extrabold text-amber-500 block">{b.bookingCode}</span>
                            <span className="text-zinc-500 block">{b.barbershopName}</span>
                          </td>
                          <td className="py-3 px-1 font-bold">
                            {b.customerName}
                          </td>
                          <td className="py-3 px-1">
                            <span className="block font-semibold">{b.serviceName}</span>
                            <span className="text-zinc-400 block">Oleh: {b.capsterName}</span>
                          </td>
                          <td className="py-3 px-1 font-bold">
                            Rp{(b.servicePrice ?? (b as any).price ?? 0).toLocaleString('id-ID')}
                          </td>
                          <td className="py-3 px-1 text-zinc-400">
                            {b.date} • {b.time}
                          </td>
                          <td className="py-3 px-1 text-right">
                            <span className={`px-2 py-0.5 rounded font-bold text-[9px] uppercase ${
                              b.status === 'completed'
                                ? 'bg-emerald-500/10 text-emerald-500'
                                : b.status === 'pending'
                                ? 'bg-amber-500/10 text-amber-500'
                                : b.status === 'confirmed'
                                ? 'bg-sky-500/10 text-sky-500'
                                : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-400'
                            }`}>
                              {b.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>

      {/* ADMiN GLOBAL VOUCHER CREATE MODAL */}
      <AnimatePresence>
        {isVoucherModalOpen && (
          <div id="admin-voucher-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div onClick={() => setIsVoucherModalOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-xs" />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-2xl p-6 z-10 border border-zinc-150 dark:border-zinc-800 text-left"
            >
              <h3 className="text-base font-black text-zinc-900 dark:text-white mb-4">Terbit Kupon Global Baru</h3>

              <form onSubmit={handleVoucherSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase">KODE KUPON (HURUF BESAR)</label>
                  <input
                    id="admin-v-code"
                    type="text"
                    required
                    placeholder="Contoh: MERDEKA20"
                    value={vCode}
                    onChange={(e) => setVCode(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-amber-500 font-extrabold uppercase"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-zinc-500 uppercase">Tipe Diskon</label>
                    <select
                      id="admin-v-type"
                      value={vType}
                      onChange={(e) => setVType(e.target.value as any)}
                      className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg font-bold"
                    >
                      <option value="percentage">Persentase (%)</option>
                      <option value="fixed">Nominal Potongan (Rp)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-zinc-500 uppercase">Nilai Diskon</label>
                    <input
                      id="admin-v-value"
                      type="number"
                      required
                      min={1}
                      value={vVal}
                      onChange={(e) => setVVal(parseInt(e.target.value))}
                      className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase">Minimum Pembelian (Rp)</label>
                  <input
                    id="admin-v-min"
                    type="number"
                    required
                    min={0}
                    value={vMin}
                    onChange={(e) => setVMin(parseInt(e.target.value))}
                    className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1.5">
                  <input
                    id="admin-v-member-only"
                    type="checkbox"
                    checked={vMemberOnly}
                    onChange={(e) => setVMemberOnly(e.target.checked)}
                    className="w-4 h-4 rounded border-zinc-300 text-amber-500 focus:ring-amber-500"
                  />
                  <label className="text-xs font-bold text-zinc-600 dark:text-zinc-400">Khusus Akun Member Saja</label>
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button type="button" onClick={() => setIsVoucherModalOpen(false)} className="flex-1 py-2 text-xs font-bold text-zinc-400 hover:bg-zinc-50 rounded-lg">Batal</button>
                  <button type="submit" className="flex-1 py-2 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-black rounded-lg text-xs">Aktifkan Sekarang</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
