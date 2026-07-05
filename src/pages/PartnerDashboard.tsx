import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import { useDb } from '../hooks/useDb';
import StarRating from '../components/StarRating';
import { toast } from '../components/Toast';
import { 
  BarChart3, Scissors, Users, Calendar, Settings, Tag, 
  Plus, Trash2, Edit2, Check, X, ShieldAlert, Play, 
  TrendingUp, CreditCard, Clock, UserCheck, Smartphone, MapPin,
  Award, Lock, Sparkles, Download, Building, Gift, Percent,
  Activity, ArrowUpRight, Filter, CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PartnerDashboardProps {
  id?: string;
}

export default function PartnerDashboard({ id = 'partner-dashboard' }: PartnerDashboardProps) {
  const { 
    currentUser, 
    barbershops, 
    services, 
    capsters, 
    bookings, 
    vouchers,
    addService, 
    updateService, 
    deleteService,
    addCapster, 
    updateCapster, 
    deleteCapster,
    updateBarbershopProfile,
    updateBookingStatus,
    addWalkInCustomer,
    addVoucher,
    viewParams
  } = useDb();

  // Selected Tab inside Partner Portal
  const [activeTab, setActiveTab] = useState<'overview' | 'queue' | 'profile' | 'services' | 'capsters' | 'vouchers'>('overview');

  // Sync tab with navigation params
  useEffect(() => {
    if (viewParams && viewParams.activeTab) {
      let mappedTab = viewParams.activeTab;
      if (mappedTab === 'campaigns') {
        mappedTab = 'vouchers';
      }
      if (['overview', 'queue', 'profile', 'services', 'capsters', 'vouchers'].includes(mappedTab)) {
        setActiveTab(mappedTab as any);
      }
    } else {
      setActiveTab('overview');
    }
  }, [viewParams]);

  // Find partner's owned barbershop (mitras own exactly 1 shop in our model)
  const myShop = barbershops.find(b => b.partnerId === currentUser?.id);

  // Service Edit / Create forms
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);
  const [serviceName, setServiceName] = useState('');
  const [serviceCategory, setServiceCategory] = useState('Haircut');
  const [servicePrice, setServicePrice] = useState(50000);
  const [serviceDuration, setServiceDuration] = useState(30);
  const [serviceDesc, setServiceDesc] = useState('');

  // Capster Edit / Create forms
  const [isCapsterModalOpen, setIsCapsterModalOpen] = useState(false);
  const [editingCapster, setEditingCapster] = useState<any>(null);
  const [capsterName, setCapsterName] = useState('');
  const [capsterSpecialty, setCapsterSpecialty] = useState('Classic Cut, Hair Tattoo');
  const [capsterAvatar, setCapsterAvatar] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200');

  // Walk-in offline booking form
  const [walkInName, setWalkInName] = useState('');
  const [walkInPhone, setWalkInPhone] = useState('');
  const [walkInServiceId, setWalkInServiceId] = useState('');
  const [walkInCapsterId, setWalkInCapsterId] = useState('');

  // Voucher Creation forms
  const [isVoucherModalOpen, setIsVoucherModalOpen] = useState(false);
  const [vCode, setVCode] = useState('');
  const [vType, setVType] = useState<'percentage' | 'fixed'>('percentage');
  const [vVal, setVVal] = useState(15);
  const [vMin, setVMin] = useState(50000);

  // Shop settings edit form
  const [shopName, setShopName] = useState(myShop?.name || '');
  const [shopAddress, setShopAddress] = useState(myShop?.address || '');
  const [shopDesc, setShopDesc] = useState(myShop?.description || '');
  const [shopLogo, setShopLogo] = useState(myShop?.logo || '');
  const [shopBanner, setShopBanner] = useState(myShop?.banner || '');

  // Analytics timeframe
  const [analyticsTimeframe, setAnalyticsTimeframe] = useState<'weeks' | 'months'>('weeks');

  // Premium Analytics sub-tabs representing the 6 premium features
  const [premiumActiveSubTab, setPremiumActiveSubTab] = useState<'customers' | 'revenue' | 'performance' | 'multibranch' | 'export' | 'loyalty'>('customers');
  // 4. Multi-branch state
  const [selectedBranch, setSelectedBranch] = useState<'pusat' | 'selatan' | 'bandung'>('pusat');
  // 5. Export state
  const [exportFormat, setExportFormat] = useState<'pdf' | 'excel' | 'csv'>('pdf');
  const [isExporting, setIsExporting] = useState(false);
  // 6. Loyalty and marketing state
  const [loyaltyStampRequirement, setLoyaltyStampRequirement] = useState<number>(10);
  const [loyaltyDiscountPercent, setLoyaltyDiscountPercent] = useState<number>(20);
  const [isSendingPromo, setIsSendingPromo] = useState(false);

  // Premium Upgrade states
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState('');
  
  const { partnerToggleSubscription, topUpBalance } = useDb();
  
  const handleToggleSubscription = () => {
    const wasSubscribed = !!currentUser?.isSubscribed;
    const res = partnerToggleSubscription(currentUser?.id || '');
    if (res.success) {
      if (wasSubscribed) {
        toast.info('Langganan premium dinonaktifkan. Akun Anda kembali ke status biasa.');
      } else {
        toast.success('Selamat! Langganan premium aktif. Semua fitur premium telah dibuka. 💈👑');
        setIsUpgradeModalOpen(false);
      }
    } else {
      toast.error(res.error || 'Gagal mengubah status langganan.');
    }
  };

  if (!currentUser || currentUser.role !== 'partner' || !myShop) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center space-y-4">
        <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8 text-amber-500" />
        </div>
        <h3 className="text-xl font-bold">Portal Mitra Ditolak</h3>
        <p className="text-xs text-zinc-500">Anda harus login sebagai akun Mitra Terverifikasi untuk mengelola profil bisnis barbershop.</p>
        <button
          onClick={() => document.getElementById('nav-login-btn')?.click()}
          className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold rounded-xl"
        >
          Login Mitra
        </button>
      </div>
    );
  }

  // Statistics summaries
  const myBookings = bookings.filter(b => b.barbershopId === myShop.id);
  const pendingBookings = myBookings.filter(b => b.status === 'pending');
  const confirmedBookings = myBookings.filter(b => b.status === 'confirmed');
  const completedBookings = myBookings.filter(b => b.status === 'completed');

  // Dummy revenue calculation based on completed service pricing
  const totalRevenue = completedBookings.reduce((sum, b) => {
    const srv = services.find(s => s.id === b.serviceId);
    return sum + (srv ? srv.price : 60000);
  }, 0);

  const myServices = services.filter(s => s.barbershopId === myShop.id);
  const myCapsters = capsters.filter(c => c.barbershopId === myShop.id);

  const isPremium = !!currentUser?.isSubscribed;
  const isServicesOverLimit = !isPremium && myServices.length >= 3;
  const isCapstersOverLimit = !isPremium && myCapsters.length >= 2;

  // Handle Walk-In booking
  const handleWalkInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkInName || !walkInServiceId || !walkInCapsterId) {
      toast.error('Lengkapi nama pelanggan, pilihan layanan, dan capster terlebih dahulu.');
      return;
    }

    const success = addWalkInCustomer(
      myShop.id,
      walkInName,
      walkInPhone || 'Walk-In Offline',
      walkInServiceId,
      walkInCapsterId
    );

    if (success) {
      toast.success('Pelanggan offline walk-in berhasil ditambahkan ke antrean!');
      setWalkInName('');
      setWalkInPhone('');
    } else {
      toast.error('Gagal menambahkan walk-in customer.');
    }
  };

  // Handle Save Service CRUD
  const handleSaveService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceName) return;

    if (editingService) {
      updateService(editingService.id, {
        name: serviceName,
        category: serviceCategory,
        price: servicePrice,
        duration: serviceDuration,
        description: serviceDesc
      });
      toast.success('Layanan berhasil diperbarui.');
    } else {
      addService({
        barbershopId: myShop.id,
        name: serviceName,
        category: serviceCategory,
        price: servicePrice,
        duration: serviceDuration,
        description: serviceDesc
      });
      toast.success('Layanan baru berhasil ditambahkan.');
    }

    setIsServiceModalOpen(false);
    setEditingService(null);
  };

  // Handle Save Capster CRUD
  const handleSaveCapster = (e: React.FormEvent) => {
    e.preventDefault();
    if (!capsterName) return;

    if (editingCapster) {
      updateCapster(editingCapster.id, {
        name: capsterName,
        specialty: capsterSpecialty,
        avatar: capsterAvatar
      });
      toast.success('Roster capster berhasil diperbarui.');
    } else {
      addCapster({
        barbershopId: myShop.id,
        name: capsterName,
        specialty: capsterSpecialty,
        avatar: capsterAvatar,
        isAvailable: true
      });
      toast.success('Capster baru berhasil ditambahkan ke tim.');
    }

    setIsCapsterModalOpen(false);
    setEditingCapster(null);
  };

  // Handle Save Shop Profile
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateBarbershopProfile(myShop.id, {
      name: shopName,
      address: shopAddress,
      description: shopDesc,
      logo: shopLogo,
      banner: shopBanner
    });
    toast.success('Informasi profil barbershop berhasil diperbarui.');
  };

  // Handle Create Coupon
  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vCode) return;
    addVoucher({
      barbershopId: myShop.id,
      code: vCode,
      discountType: vType,
      discountValue: vVal,
      minPurchase: vMin,
      isMemberOnly: false
    });
    toast.success(`Voucher promo ${vCode} berhasil diterbitkan.`);
    setIsVoucherModalOpen(false);
    setVCode('');
  };

  return (
    <div id={id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-zinc-800 dark:text-zinc-100 min-h-[calc(100vh-20rem)]">
      
      {/* Top Banner Shop Summary */}
      <div className="bg-linear-to-r from-zinc-900 to-zinc-850 border border-zinc-800 rounded-3xl p-6 md:p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 mb-8 shadow-md">
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <img src={myShop.logo} alt={myShop.name} className="w-16 h-16 rounded-2xl object-cover ring-2 ring-amber-500/30 shrink-0" />
          <div>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 className="text-xl sm:text-2xl font-black">{myShop.name}</h1>
              <span className="bg-emerald-500 text-zinc-950 text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full">MITRA AKTIF</span>
              {isPremium ? (
                <span className="bg-amber-500 text-zinc-950 text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full flex items-center gap-0.5 shadow-sm">
                  👑 PREMIUM
                </span>
              ) : (
                <span className="bg-zinc-700 text-zinc-300 text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full shadow-sm">
                  REGULER
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-400 mt-1 flex items-center justify-center sm:justify-start gap-1"><MapPin className="w-3.5 h-3.5" /> {myShop.address}</p>
          </div>
        </div>

        {/* Dashboard Statistics Overview */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full md:w-auto shrink-0">
          <div className="bg-zinc-900/60 p-3.5 rounded-xl border border-zinc-800 text-center">
            <span className="block text-[8px] text-zinc-400 font-extrabold uppercase">PENDAPATAN DUMMY</span>
            <span className="text-sm font-black text-emerald-400 block mt-1">Rp{(totalRevenue ?? 0).toLocaleString('id-ID')}</span>
          </div>
          <div className="bg-zinc-900/60 p-3.5 rounded-xl border border-zinc-800 text-center">
            <span className="block text-[8px] text-zinc-400 font-extrabold uppercase">MENUNGGU</span>
            <span className="text-sm font-black text-amber-500 block mt-1">{pendingBookings.length} Slot</span>
          </div>
          <div className="bg-zinc-900/60 p-3.5 rounded-xl border border-zinc-800 text-center">
            <span className="block text-[8px] text-zinc-400 font-extrabold uppercase">AKTIF</span>
            <span className="text-sm font-black text-sky-400 block mt-1">{confirmedBookings.length} Antrean</span>
          </div>
          <div className="bg-zinc-900/60 p-3.5 rounded-xl border border-zinc-800 text-center">
            <span className="block text-[8px] text-zinc-400 font-extrabold uppercase">RATING OUTLET</span>
            <span className="text-sm font-black text-amber-400 block mt-1">⭐ {myShop.rating}</span>
          </div>
        </div>
      </div>

      {/* Split grid columns: tabs sidebar and page contents */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Sidebar Tabs (Desktop) */}
        <div className="lg:col-span-3 flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible pb-3 lg:pb-0 border-b lg:border-b-0 border-zinc-150 dark:border-zinc-800/60 scrollbar-none">
          {[
            { id: 'overview', name: 'Analisis Statistik', icon: BarChart3 },
            { id: 'queue', name: 'Papan Antrean & Walk-In', icon: Calendar },
            { id: 'services', name: 'Kelola Layanan', icon: Scissors },
            { id: 'capsters', name: 'Kelola Tim Capster', icon: Users },
            { id: 'vouchers', name: 'Kupon & Promosi', icon: Tag },
            { id: 'profile', name: 'Pengaturan Outlet', icon: Settings }
          ].map((tab) => {
            const TabIcon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`partner-tab-${tab.id}`}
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

          {/* Subscription Status Card inside Sidebar */}
          {isPremium ? (
            <div className="hidden lg:block mt-6 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-150 dark:border-zinc-800 text-left">
              <div className="flex items-center gap-2 mb-2 text-amber-500">
                <Award className="w-5 h-5" />
                <span className="text-xs font-black uppercase tracking-wider">Mitra Premium 👑</span>
              </div>
              <p className="text-[11px] text-zinc-500 leading-relaxed mb-3">
                Status Premium Anda aktif. Akses tanpa batas kuota layanan, capster, dan kupon promosi.
              </p>
              <div className="border-t border-dashed border-zinc-200 dark:border-zinc-800 my-2 pt-2 text-[11px] text-zinc-400 flex justify-between">
                <span>Biaya Perpanjang:</span>
                <span className="font-bold text-zinc-700 dark:text-zinc-200">Rp150.000 / bln</span>
              </div>
              <button
                id="sidebar-unsubscribe-btn"
                onClick={handleToggleSubscription}
                className="w-full mt-1.5 py-2 bg-zinc-200 dark:bg-zinc-800 hover:bg-red-500/10 hover:text-red-500 dark:hover:bg-red-500/20 text-[11px] font-bold text-zinc-600 dark:text-zinc-400 rounded-xl transition-all cursor-pointer"
              >
                Batalkan Langganan
              </button>
            </div>
          ) : (
            <div className="hidden lg:block mt-6 p-4.5 rounded-2xl bg-linear-to-b from-amber-500/10 to-amber-500/0 border border-amber-500/20 text-left">
              <div className="flex items-center gap-2 mb-2 text-amber-500">
                <Award className="w-5 h-5 animate-pulse" />
                <span className="text-xs font-black uppercase tracking-wider">Upgrade ke Premium</span>
              </div>
              <p className="text-[11px] text-zinc-500 leading-relaxed mb-3.5">
                Buka analitik bisnis detail, kelola voucher diskon, dan tambah capster/layanan tanpa batas.
              </p>
              <div className="text-[11px] text-zinc-400 mb-3 flex justify-between items-center border-t border-dashed border-zinc-200 dark:border-zinc-800 pt-2.5">
                <span>Tarif Berlangganan:</span>
                <span className="font-extrabold text-zinc-900 dark:text-white">Rp150.000 / bln</span>
              </div>
              <button
                id="sidebar-upgrade-btn"
                onClick={() => {
                  setUpgradeReason('kelola seluruh fitur tanpa batas');
                  setIsUpgradeModalOpen(true);
                }}
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 active:scale-98 text-zinc-950 text-xs font-extrabold rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" /> Berlangganan Sekarang
              </button>
            </div>
          )}
        </div>

        {/* Content Panel */}
        <div className="lg:col-span-9 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 text-left min-h-120">
          <AnimatePresence mode="wait">
            
            {/* 1. OVERVIEW STATS TAB */}
            {activeTab === 'overview' && (() => {
              // Weekly data
              const weeklyRevenue = [
                { label: 'Mgg 1', value: 850000 },
                { label: 'Mgg 2', value: 1200000 },
                { label: 'Mgg 3', value: 980000 },
                { label: 'Mgg 4', value: 1450000 },
                { label: 'Mgg 5', value: totalRevenue > 0 ? Math.round(totalRevenue * 0.7) : 1800000 },
                { label: 'Mgg 6 (Kini)', value: totalRevenue > 0 ? totalRevenue : 2100000 },
              ];

              // Monthly data
              const monthlyRevenue = [
                { label: 'Jan', value: 3400000 },
                { label: 'Feb', value: 4100000 },
                { label: 'Mar', value: 4900000 },
                { label: 'Apr', value: 5200000 },
                { label: 'Mei', value: 6800000 },
                { label: 'Jun', value: totalRevenue > 0 ? Math.round(totalRevenue * 1.5) : 7400000 },
              ];

              const currentRevenueData = analyticsTimeframe === 'weeks' ? weeklyRevenue : monthlyRevenue;
              const maxRevenueVal = Math.max(...currentRevenueData.map(d => d.value)) || 1000000;

              const points = currentRevenueData.map((d, i) => {
                const x = (i / (currentRevenueData.length - 1)) * 410 + 45;
                const y = 110 - (d.value / maxRevenueVal) * 80;
                return { x, y, label: d.label, value: d.value };
              });

              const pathD = points.reduce((acc, p, i) => {
                return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
              }, '');

              const areaD = points.length > 0 
                ? `${pathD} L ${points[points.length - 1].x} 125 L ${points[0].x} 125 Z`
                : '';

              return (
                <motion.div
                  key="tab-overview"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="text-xl font-black text-zinc-900 dark:text-white">Analisis & Statistik Bisnis</h2>
                    <p className="text-xs text-zinc-400 mt-0.5">Analisis ringkasan performa penjualan outlet Anda bulanan.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Revenue progress bar */}
                    <div className="p-5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-2xl text-left space-y-4">
                      <span className="text-[10px] bg-emerald-500/10 text-emerald-500 font-extrabold px-2.5 py-1 rounded uppercase">TARGET BULANAN</span>
                      <div className="space-y-1">
                        <h4 className="font-extrabold text-sm text-zinc-900 dark:text-white">Progres Penjualan Outlet</h4>
                        <p className="text-xs text-zinc-400">Target tercapai {Math.round((totalRevenue / 5000000) * 100)}% dari Rp5.000.000.</p>
                      </div>
                      <div className="w-full bg-zinc-150 dark:bg-zinc-800 h-2.5 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full" style={{ width: `${Math.min(100, (totalRevenue / 5000000) * 100)}%` }} />
                      </div>
                    </div>

                    {/* Summary items */}
                    <div className="p-5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-2xl text-left space-y-3">
                      <span className="text-[10px] bg-amber-500/10 text-amber-600 dark:text-amber-400 font-extrabold px-2.5 py-1 rounded uppercase">PROSPEK LOYALITAS</span>
                      <h4 className="font-extrabold text-sm text-zinc-900 dark:text-white">Review Bintang Tertinggi</h4>
                      <p className="text-xs text-zinc-400 leading-relaxed italic">"Pelayanan dapper super cepat, capster sangat ramah, kopi welcome drinknya enak banget!"</p>
                    </div>
                  </div>

                  {/* Queue lists summary cards */}
                  <div className="bg-zinc-50 dark:bg-zinc-800/20 p-5 rounded-2xl border border-zinc-150 dark:border-zinc-800 space-y-3">
                    <h4 className="font-black text-xs text-zinc-500 uppercase tracking-wider">Antrean Booking Hari Ini ({confirmedBookings.length})</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {confirmedBookings.slice(0, 4).map((b) => (
                        <div key={b.id} className="p-3 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-xl text-center">
                          <span className="text-xs font-black text-amber-500">{b.queueNumber}</span>
                          <span className="block text-[10px] font-bold text-zinc-700 dark:text-zinc-200 mt-1 line-clamp-1">{b.customerName}</span>
                          <span className="block text-[9px] text-zinc-400">{b.time}</span>
                        </div>
                      ))}
                      {confirmedBookings.length === 0 && (
                        <span className="col-span-full py-4 text-xs text-zinc-400 text-center">Tidak ada antrean hari ini.</span>
                      )}
                    </div>
                  </div>

                  {/* 1.1 PREMIUM BUSINESS INTELLIGENCE ANALYTICS HUB */}
                  <div className="relative border border-zinc-150 dark:border-zinc-800 rounded-3xl p-6 bg-zinc-50/50 dark:bg-zinc-950/25 overflow-hidden">
                    
                    {/* Header */}
                    <div className="flex items-center gap-2 pb-4 mb-4 border-b border-zinc-150 dark:border-zinc-800">
                      <div className="w-8 h-8 bg-amber-500/10 text-amber-500 rounded-lg flex items-center justify-center font-black">
                        👑
                      </div>
                      <div>
                        <h4 className="font-black text-sm text-zinc-900 dark:text-white flex items-center gap-1.5">
                          Dapper Business Intelligence (BI) Analytics Hub
                        </h4>
                        <p className="text-[10px] text-zinc-400">Analisis canggih, multi-outlet, ekspor data, & otomasi promosi khusus mitra premium.</p>
                      </div>
                    </div>

                    <div className={`space-y-5 ${!isPremium ? 'blur-xs select-none pointer-events-none' : ''}`}>
                      
                      {/* Sub-tab Navigation (Dynamic Filter switcher) */}
                      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-zinc-150 dark:border-zinc-850">
                        {[
                          { id: 'customers', name: '1. Statistik Pelanggan', icon: Users },
                          { id: 'revenue', name: '2. Pendapatan & Transaksi', icon: TrendingUp },
                          { id: 'performance', name: '3. Performa Bisnis', icon: Activity },
                          { id: 'multibranch', name: '4. Multicabang', icon: Building },
                          { id: 'export', name: '5. Export & Laporan', icon: Download },
                          { id: 'loyalty', name: '6. Program Loyalitas', icon: Gift },
                        ].map((subTab) => {
                          const SubIcon = subTab.icon;
                          const isSubActive = premiumActiveSubTab === subTab.id;
                          return (
                            <button
                              key={subTab.id}
                              type="button"
                              onClick={() => {
                                // Allow switching so users see what each premium page looks like
                                setPremiumActiveSubTab(subTab.id as any);
                              }}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold shrink-0 transition-all cursor-pointer ${
                                isSubActive
                                  ? 'bg-amber-500 text-zinc-950 shadow-xs'
                                  : 'bg-zinc-150 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
                              }`}
                            >
                              <SubIcon className="w-3.5 h-3.5" />
                              <span>{subTab.name}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* SUB-TAB CONTENTS */}

                      {/* 1. Statistik dan Analisis Pelanggan */}
                      {premiumActiveSubTab === 'customers' && (
                        <div className="space-y-4 text-left">
                          <div className="flex justify-between items-center">
                            <div>
                              <h5 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Demografi & Retensi Pelanggan</h5>
                              <p className="text-[10px] text-zinc-400 mt-0.5">Analisis rasio kunjungan ulang, loyalitas konsumen, dan statistik jam sibuk outlet.</p>
                            </div>
                            <span className="text-[10px] font-bold text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded">Real-time AI</span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="p-3.5 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-850 rounded-xl space-y-1">
                              <span className="block text-[9px] text-zinc-400 font-bold uppercase">PELANGGAN BARU vs LAMA</span>
                              <div className="flex items-baseline gap-1.5 mt-1">
                                <span className="text-lg font-black text-zinc-850 dark:text-zinc-100">72%</span>
                                <span className="text-[9px] text-zinc-400">Kunjungan Ulang</span>
                              </div>
                              <div className="w-full bg-zinc-100 dark:bg-zinc-850 h-1.5 rounded-full overflow-hidden mt-2 flex">
                                <div className="bg-amber-500 h-full" style={{ width: '72%' }} title="Lama: 72%" />
                                <div className="bg-zinc-300 dark:bg-zinc-700 h-full" style={{ width: '28%' }} title="Baru: 28%" />
                              </div>
                            </div>

                            <div className="p-3.5 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-850 rounded-xl space-y-1">
                              <span className="block text-[9px] text-zinc-400 font-bold uppercase">RETENSI BULANAN</span>
                              <div className="flex items-baseline gap-1.5 mt-1">
                                <span className="text-lg font-black text-zinc-850 dark:text-zinc-100">84.2%</span>
                                <span className="text-[9px] text-emerald-500 font-bold">+3.1% MoM</span>
                              </div>
                              <p className="text-[9px] text-zinc-400 mt-1">8 dari 10 customer kembali lagi dalam 30 hari.</p>
                            </div>

                            <div className="p-3.5 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-850 rounded-xl space-y-1">
                              <span className="block text-[9px] text-zinc-400 font-bold uppercase">KEPUASAN PELANGGAN</span>
                              <div className="flex items-center gap-1.5 mt-1">
                                <span className="text-lg font-black text-amber-500">4.92</span>
                                <span className="text-[9px] text-zinc-400">dari 5.0 (148 review)</span>
                              </div>
                              <p className="text-[9px] text-zinc-400 mt-1">Berdasarkan survey kepuasan digital pasca-cukur.</p>
                            </div>
                          </div>

                          {/* Peak traffic hours chart */}
                          <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-850 rounded-2xl space-y-3">
                            <h6 className="font-extrabold text-[10px] text-zinc-400 uppercase tracking-wider">Kepadatan Pengunjung Berdasarkan Jam Layanan (Senin - Minggu)</h6>
                            <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5 text-center">
                              {[
                                { hour: '09:00', density: 'Low', val: 15, color: 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' },
                                { hour: '10:00', density: 'Low', val: 20, color: 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' },
                                { hour: '11:00', density: 'Med', val: 45, color: 'bg-amber-500/10 text-amber-600 border border-amber-500/20' },
                                { hour: '12:00', density: 'High', val: 75, color: 'bg-amber-500/20 text-amber-600 border border-amber-500/40 font-bold' },
                                { hour: '13:00', density: 'Peak', val: 95, color: 'bg-red-500/20 text-red-600 border border-red-500/40 font-black animate-pulse' },
                                { hour: '14:00', density: 'Med', val: 40, color: 'bg-amber-500/10 text-amber-600 border border-amber-500/20' },
                                { hour: '15:00', density: 'Med', val: 40, color: 'bg-amber-500/10 text-amber-600 border border-amber-500/20' },
                                { hour: '16:00', density: 'Med', val: 55, color: 'bg-amber-500/10 text-amber-600 border border-amber-500/20' },
                                { hour: '17:00', density: 'High', val: 80, color: 'bg-amber-500/20 text-amber-600 border border-amber-500/40 font-bold' },
                                { hour: '18:00', density: 'High', val: 85, color: 'bg-amber-500/20 text-amber-600 border border-amber-500/40 font-bold' },
                                { hour: '19:00', density: 'Peak', val: 100, color: 'bg-red-500/20 text-red-600 border border-red-500/40 font-black' },
                                { hour: '20:00', density: 'Med', val: 35, color: 'bg-amber-500/10 text-amber-600 border border-amber-500/20' },
                              ].map((h, i) => (
                                <div key={i} className={`p-2 rounded-lg ${h.color}`}>
                                  <span className="block text-[8px] opacity-75 font-bold">{h.hour}</span>
                                  <span className="block text-[8px] mt-0.5 uppercase tracking-tighter font-extrabold">{h.density}</span>
                                </div>
                              ))}
                            </div>
                            <p className="text-[9px] text-zinc-400 italic">★ Rekomendasi AI: Tambahkan promo diskon Happy Hour pukul 10:00 - 11:00 dan 14:00 - 15:00 untuk memecah keramaian di jam makan siang & makan malam.</p>
                          </div>
                        </div>
                      )}

                      {/* 2. Analisis Pendapatan dan Transaksi */}
                      {premiumActiveSubTab === 'revenue' && (
                        <div className="space-y-4 text-left">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                            <div>
                              <h5 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Analisis Pendapatan & Kinerja Transaksi</h5>
                              <p className="text-[10px] text-zinc-400 mt-0.5">Pantau aliran arus kas, kontribusi jenis layanan, dan rata-rata omset penjualan.</p>
                            </div>
                            
                            <div className="flex gap-1 bg-zinc-100 dark:bg-zinc-900 p-0.5 rounded-lg text-[9px] font-bold">
                              <button type="button" onClick={() => setAnalyticsTimeframe('weeks')} className={`px-2 py-1 rounded transition-all ${analyticsTimeframe === 'weeks' ? 'bg-white dark:bg-zinc-800 shadow-xs text-zinc-900 dark:text-white' : 'text-zinc-500'}`}>6 Minggu</button>
                              <button type="button" onClick={() => setAnalyticsTimeframe('months')} className={`px-2 py-1 rounded transition-all ${analyticsTimeframe === 'months' ? 'bg-white dark:bg-zinc-800 shadow-xs text-zinc-900 dark:text-white' : 'text-zinc-500'}`}>6 Bulan</button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="p-3 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-850 rounded-xl">
                              <span className="text-[9px] text-zinc-400 font-bold block uppercase">RATA-RATA HARGA TIKET (TICKET SIZE)</span>
                              <span className="text-base font-black text-zinc-850 dark:text-zinc-100 mt-1 block">Rp72.500</span>
                              <span className="text-[9px] text-emerald-500 font-bold block mt-1">✓ +5.2% dibanding rata-rata nasional</span>
                            </div>
                            
                            <div className="p-3 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-850 rounded-xl">
                              <span className="text-[9px] text-zinc-400 font-bold block uppercase">METODE TRANSAKSI UTAMA</span>
                              <span className="text-base font-black text-zinc-850 dark:text-zinc-100 mt-1 block">82% BarberPay</span>
                              <span className="text-[9px] text-zinc-400 block mt-1">18% Cash / Pembayaran Tunai</span>
                            </div>

                            <div className="p-3 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-850 rounded-xl">
                              <span className="text-[9px] text-zinc-400 font-bold block uppercase">ESTIMASI TOTAL PEKAN INI</span>
                              <span className="text-base font-black text-emerald-500 mt-1 block">
                                Rp{(6580000 + totalRevenue).toLocaleString('id-ID')}
                              </span>
                              <span className="text-[9px] text-zinc-400 block mt-1">Akumulasi pendapatan real-time</span>
                            </div>
                          </div>

                          {/* SVG Line Chart */}
                          <div className="w-full h-40 flex items-end justify-center relative bg-white dark:bg-zinc-950 rounded-2xl border border-zinc-150 dark:border-zinc-850 p-4">
                            <svg viewBox="0 0 500 150" className="w-full h-full overflow-visible">
                              <defs>
                                <linearGradient id="chartGradientPremium" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.25" />
                                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
                                </linearGradient>
                              </defs>
                              <line x1="30" y1="30" x2="470" y2="30" stroke="#f4f4f5" strokeWidth="1" strokeDasharray="3 3" className="dark:stroke-zinc-850" />
                              <line x1="30" y1="75" x2="470" y2="75" stroke="#f4f4f5" strokeWidth="1" strokeDasharray="3 3" className="dark:stroke-zinc-850" />
                              <line x1="30" y1="120" x2="470" y2="120" stroke="#e4e4e7" strokeWidth="1.5" className="dark:stroke-zinc-800" />
                              {areaD && <path d={areaD.replace(/chartGradient/g, 'chartGradientPremium')} fill="url(#chartGradientPremium)" />}
                              {pathD && <path d={pathD} fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
                              {points.map((p, idx) => (
                                <g key={idx} className="group cursor-pointer">
                                  <circle cx={p.x} cy={p.y} r="4.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" className="dark:stroke-zinc-950 hover:scale-125 transition-transform" />
                                  <text x={p.x} y="138" fill="#a1a1aa" fontSize="9" fontWeight="bold" textAnchor="middle">{p.label}</text>
                                </g>
                              ))}
                            </svg>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-850 rounded-xl">
                              <span className="text-[9px] text-zinc-400 font-bold block uppercase mb-2">KONTRIBUSI LAYANAN</span>
                              <div className="space-y-2 text-[10px]">
                                <div>
                                  <div className="flex justify-between font-bold text-zinc-700 dark:text-zinc-300">
                                    <span>Classic Haircut (Cukur Biasa)</span>
                                    <span>65%</span>
                                  </div>
                                  <div className="w-full bg-zinc-100 dark:bg-zinc-850 h-1.5 rounded-full overflow-hidden mt-1"><div className="bg-amber-500 h-full" style={{ width: '65%' }} /></div>
                                </div>
                                <div>
                                  <div className="flex justify-between font-bold text-zinc-700 dark:text-zinc-300">
                                    <span>Pewarnaan & Hair Dyeing</span>
                                    <span>20%</span>
                                  </div>
                                  <div className="w-full bg-zinc-100 dark:bg-zinc-850 h-1.5 rounded-full overflow-hidden mt-1"><div className="bg-purple-500 h-full" style={{ width: '20%' }} /></div>
                                </div>
                                <div>
                                  <div className="flex justify-between font-bold text-zinc-700 dark:text-zinc-300">
                                    <span>Shaving (Shave Jenggot / Kumis)</span>
                                    <span>15%</span>
                                  </div>
                                  <div className="w-full bg-zinc-100 dark:bg-zinc-850 h-1.5 rounded-full overflow-hidden mt-1"><div className="bg-sky-500 h-full" style={{ width: '15%' }} /></div>
                                </div>
                              </div>
                            </div>

                            <div className="p-4 bg-amber-500/5 dark:bg-amber-500/2 border border-amber-500/10 rounded-xl flex flex-col justify-between">
                              <div>
                                <span className="text-[9px] text-amber-600 dark:text-amber-400 font-extrabold block uppercase">PREDIKSI REKOMENDASI AI</span>
                                <h6 className="font-extrabold text-xs text-zinc-850 dark:text-zinc-100 mt-1">Penjualan Berpotensi Naik +25%</h6>
                                <p className="text-[10px] text-zinc-400 mt-1 leading-relaxed">
                                  Layanan Pewarnaan Rambut menyumbang margin laba tertinggi (75%). Sarankan capster Anda untuk menawarkan (upselling) pewarnaan rambut kepada pelanggan setia yang berulang.
                                </p>
                              </div>
                              <span className="text-[9px] text-amber-500 font-bold block mt-2">Disediakan oleh Dapper Intelligence Engine</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* 3. Analisis Performa Bisnis */}
                      {premiumActiveSubTab === 'performance' && (
                        <div className="space-y-4 text-left">
                          <div className="flex justify-between items-center">
                            <div>
                              <h5 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Analisis Performa Bisnis & Kinerja Capster</h5>
                              <p className="text-[10px] text-zinc-400 mt-0.5">Analisis efektivitas penyelesaian antrean, rasio komplain, dan produktivitas tim.</p>
                            </div>
                            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded">Sangat Produktif</span>
                          </div>

                          {/* Capster Leaderboard */}
                          <div className="space-y-2.5">
                            <span className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-wider block">Papan Peringkat Capster (Bulan Ini)</span>
                            <div className="grid grid-cols-1 gap-2">
                              {[
                                { rank: 1, name: 'Bambang "Rapi" Permadi', cuts: 148, rating: 4.96, tips: 320000, img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200', speed: '24 menit' },
                                { rank: 2, name: 'Adi "Gunting Emas" Setiawan', cuts: 112, rating: 4.88, tips: 210000, img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200', speed: '28 menit' },
                                { rank: 3, name: 'Rian "Modern Barber" Saputra', cuts: 95, rating: 4.91, tips: 185000, img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200', speed: '22 menit' }
                              ].map((capster, idx) => (
                                <div key={idx} className="p-3 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-850 rounded-xl flex items-center justify-between text-xs">
                                  <div className="flex items-center gap-3">
                                    <span className="font-black text-sm text-amber-500 w-4">#{capster.rank}</span>
                                    <img src={capster.img} className="w-8 h-8 rounded-full object-cover border border-amber-500/20 shrink-0" alt={capster.name} />
                                    <div>
                                      <h6 className="font-bold text-zinc-800 dark:text-zinc-150">{capster.name}</h6>
                                      <span className="text-[10px] text-zinc-400 block mt-0.5">Rata-rata Durasi Layanan: <strong className="text-zinc-600 dark:text-zinc-300">{capster.speed}</strong></span>
                                    </div>
                                  </div>
                                  <div className="text-right space-y-1">
                                    <span className="block font-black text-zinc-850 dark:text-zinc-100">{capster.cuts} Transaksi</span>
                                    <span className="text-[10px] text-zinc-400 block">Rating: <strong className="text-amber-500">⭐ {capster.rating}</strong> | Tip: <strong>Rp{capster.tips.toLocaleString('id-ID')}</strong></span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Service efficiency & speed metrics */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="p-3.5 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-850 rounded-xl">
                              <span className="text-[9px] text-zinc-400 font-bold block uppercase mb-2">Utilisasi & Efisiensi Kursi Cukur</span>
                              <div className="space-y-1">
                                <div className="flex justify-between font-bold text-[10px] text-zinc-700 dark:text-zinc-300">
                                  <span>Puncak Kunjungan (Sabtu/Minggu)</span>
                                  <span className="text-emerald-500 font-extrabold">95% Terisi</span>
                                </div>
                                <p className="text-[10px] text-zinc-400 leading-relaxed mt-1">
                                  Pada hari libur akhir pekan, seluruh kursi cukur Anda aktif secara maksimal tanpa adanya slot waktu kosong (zero empty slot).
                                </p>
                              </div>
                            </div>

                            <div className="p-3.5 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-850 rounded-xl">
                              <span className="text-[9px] text-zinc-400 font-bold block uppercase mb-2">Tingkat Retensi Spesifik Capster</span>
                              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                                Sebanyak <strong className="text-amber-500">78% pelanggan</strong> memilih untuk melakukan booking kembali dengan capster yang sama pada kunjungan berikutnya (Loyalty Driven).
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* 4. Dashboard Multicabang */}
                      {premiumActiveSubTab === 'multibranch' && (() => {
                        const branchData = {
                          pusat: {
                            name: 'Cabang Utama (Jakarta Pusat)',
                            revenue: 7850000 + totalRevenue,
                            capsters: 3,
                            bookings: 18 + completedBookings.length,
                            growth: '+14.5%',
                            rating: '⭐ 4.9',
                          },
                          selatan: {
                            name: 'Cabang Kemang (Jakarta Selatan)',
                            revenue: 5450000,
                            capsters: 2,
                            bookings: 12,
                            growth: '+8.2%',
                            rating: '⭐ 4.8',
                          },
                          bandung: {
                            name: 'Cabang Dago (Bandung)',
                            revenue: 3100000,
                            capsters: 2,
                            bookings: 8,
                            growth: '+12.1%',
                            rating: '⭐ 4.7',
                          }
                        };

                        const activeBranch = branchData[selectedBranch];

                        return (
                          <div className="space-y-4 text-left">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                              <div>
                                <h5 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Dashboard Multi-Cabang (Multi-Outlet)</h5>
                                <p className="text-[10px] text-zinc-400 mt-0.5">Kelola seluruh jaringan outlet barbershop Anda dalam satu panel kendali terpusat.</p>
                              </div>

                              {/* Branch select switcher */}
                              <div className="flex items-center gap-2">
                                <label className="text-[10px] text-zinc-400 font-bold uppercase shrink-0">Pilih Outlet:</label>
                                <select
                                  value={selectedBranch}
                                  onChange={(e) => setSelectedBranch(e.target.value as any)}
                                  className="text-[11px] font-black bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-2.5 py-1.5 outline-none text-zinc-800 dark:text-zinc-100 cursor-pointer"
                                >
                                  <option value="pusat">Cabang Utama (Jakarta Pusat)</option>
                                  <option value="selatan">Cabang Kemang (Jakarta Selatan)</option>
                                  <option value="bandung">Cabang Dago (Bandung)</option>
                                </select>
                              </div>
                            </div>

                            {/* Consolidated summary matrix */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                              <div className="p-3 bg-zinc-100 dark:bg-zinc-900 rounded-xl border border-zinc-150 dark:border-zinc-850">
                                <span className="block text-[8px] text-zinc-400 font-black uppercase">TOTAL JARINGAN OUTLET</span>
                                <span className="text-xs font-black text-zinc-800 dark:text-zinc-100 block mt-1">3 Outlet Aktif</span>
                              </div>
                              <div className="p-3 bg-zinc-100 dark:bg-zinc-900 rounded-xl border border-zinc-150 dark:border-zinc-850">
                                <span className="block text-[8px] text-zinc-400 font-black uppercase">KONSOLIDASI OMSET</span>
                                <span className="text-xs font-black text-emerald-500 block mt-1">Rp{(branchData.pusat.revenue + branchData.selatan.revenue + branchData.bandung.revenue).toLocaleString('id-ID')}</span>
                              </div>
                              <div className="p-3 bg-zinc-100 dark:bg-zinc-900 rounded-xl border border-zinc-150 dark:border-zinc-850">
                                <span className="block text-[8px] text-zinc-400 font-black uppercase">JUMLAH KARYAWAN TOTAL</span>
                                <span className="text-xs font-black text-zinc-800 dark:text-zinc-100 block mt-1">7 Capster & Admin</span>
                              </div>
                              <div className="p-3 bg-zinc-100 dark:bg-zinc-900 rounded-xl border border-zinc-150 dark:border-zinc-850">
                                <span className="block text-[8px] text-zinc-400 font-black uppercase">TOTAL BOOKING GABUNGAN</span>
                                <span className="text-xs font-black text-amber-500 block mt-1">{branchData.pusat.bookings + branchData.selatan.bookings + branchData.bandung.bookings} Antrean</span>
                              </div>
                            </div>

                            {/* Active branch details */}
                            <div className="p-4 bg-white dark:bg-zinc-900 border border-amber-500/10 rounded-2xl relative overflow-hidden">
                              <div className="absolute top-0 right-0 p-2.5 text-[9px] font-bold text-amber-500 flex items-center gap-1 uppercase bg-amber-500/5 rounded-bl-xl">
                                <Building className="w-3.5 h-3.5" /> Outlet Terpilih
                              </div>
                              
                              <div className="space-y-3">
                                <h6 className="font-extrabold text-xs text-zinc-850 dark:text-zinc-100">{activeBranch.name}</h6>
                                
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1.5 text-xs">
                                  <div>
                                    <span className="text-zinc-400 block text-[9px] font-bold uppercase">PENDAPATAN OUTLET</span>
                                    <span className="font-black text-zinc-800 dark:text-zinc-100 block mt-0.5">Rp{activeBranch.revenue.toLocaleString('id-ID')}</span>
                                  </div>
                                  <div>
                                    <span className="text-zinc-400 block text-[9px] font-bold uppercase">ANTREAN HARI INI</span>
                                    <span className="font-black text-zinc-800 dark:text-zinc-100 block mt-0.5">{activeBranch.bookings} Booking</span>
                                  </div>
                                  <div>
                                    <span className="text-zinc-400 block text-[9px] font-bold uppercase">TIM ACTIVE CAPSTER</span>
                                    <span className="font-black text-zinc-800 dark:text-zinc-100 block mt-0.5">{activeBranch.capsters} Capster</span>
                                  </div>
                                  <div>
                                    <span className="text-zinc-400 block text-[9px] font-bold uppercase">PERTUMBUHAN BULANAN</span>
                                    <span className="font-black text-emerald-500 block mt-0.5">{activeBranch.growth} ({activeBranch.rating})</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })()}

                      {/* 5. Export data dan laporan */}
                      {premiumActiveSubTab === 'export' && (
                        <div className="space-y-4 text-left">
                          <div className="flex justify-between items-center">
                            <div>
                              <h5 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Ekspor Data & Laporan Keuangan</h5>
                              <p className="text-[10px] text-zinc-400 mt-0.5">Unduh riwayat transaksi offline, performa capster, penarikan saldo BarberPay, dan penilaian dalam bentuk dokumen resmi.</p>
                            </div>
                            <span className="text-[10px] font-bold text-zinc-500 bg-zinc-200/50 dark:bg-zinc-800 px-2.5 py-0.5 rounded flex items-center gap-1">
                              <Download className="w-3 h-3" /> Berkas Digital
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
                            {/* Left parameters */}
                            <div className="sm:col-span-2 space-y-4 text-xs">
                              <div className="space-y-2">
                                <label className="block text-[10px] font-extrabold text-zinc-500 uppercase tracking-wider">1. Pilih Format Laporan:</label>
                                <div className="grid grid-cols-3 gap-2">
                                  {[
                                    { id: 'pdf', label: 'Adobe PDF (.pdf)', desc: 'Siap cetak dokumen' },
                                    { id: 'excel', label: 'MS Excel (.xlsx)', desc: 'Untuk analisis data' },
                                    { id: 'csv', label: 'CSV File (.csv)', desc: 'Untuk integrasi' },
                                  ].map((fmt) => (
                                    <button
                                      key={fmt.id}
                                      type="button"
                                      onClick={() => setExportFormat(fmt.id as any)}
                                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                                        exportFormat === fmt.id
                                          ? 'border-amber-500 bg-amber-500/5 dark:bg-amber-500/2 text-zinc-900 dark:text-white font-bold'
                                          : 'border-zinc-150 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-500 hover:text-zinc-700'
                                      }`}
                                    >
                                      <span className="block text-[10px]">{fmt.label}</span>
                                      <span className="block text-[8px] text-zinc-400 mt-0.5 leading-tight font-normal">{fmt.desc}</span>
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div className="space-y-2">
                                <label className="block text-[10px] font-extrabold text-zinc-500 uppercase tracking-wider">2. Rentang Tanggal Data:</label>
                                <select className="w-full text-xs font-bold bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-850 rounded-xl px-3 py-2 outline-none text-zinc-850 dark:text-zinc-100 cursor-pointer">
                                  <option value="today">Hari Ini (4 Juli 2026)</option>
                                  <option value="this-month">Bulan Ini (Juli 2026)</option>
                                  <option value="last-3">3 Bulan Terakhir</option>
                                  <option value="all">Seluruh Riwayat Transaksi</option>
                                </select>
                              </div>

                              <div className="space-y-2">
                                <label className="block text-[10px] font-extrabold text-zinc-500 uppercase tracking-wider">3. Cakupan Laporan:</label>
                                <div className="space-y-1.5">
                                  <label className="flex items-center gap-2 font-medium text-zinc-700 dark:text-zinc-300">
                                    <input type="checkbox" defaultChecked className="rounded text-amber-500 focus:ring-amber-500" />
                                    <span>Log Detail Transaksi & Pendapatan Outlet</span>
                                  </label>
                                  <label className="flex items-center gap-2 font-medium text-zinc-700 dark:text-zinc-300">
                                    <input type="checkbox" defaultChecked className="rounded text-amber-500 focus:ring-amber-500" />
                                    <span>Daftar Pelanggan Setia & Penilaian Capster</span>
                                  </label>
                                  <label className="flex items-center gap-2 font-medium text-zinc-700 dark:text-zinc-300">
                                    <input type="checkbox" defaultChecked className="rounded text-amber-500 focus:ring-amber-500" />
                                    <span>Riwayat Penggunaan Voucher & Diskon</span>
                                  </label>
                                </div>
                              </div>
                            </div>

                            {/* Right Export box */}
                            <div className="bg-zinc-100 dark:bg-zinc-900/60 p-4 border border-zinc-150 dark:border-zinc-850 rounded-2xl flex flex-col justify-between text-xs text-left">
                              <div className="space-y-2">
                                <span className="text-[9px] text-amber-600 dark:text-amber-400 font-extrabold uppercase">Rangkuman Berkas</span>
                                <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed text-[10px]">
                                  Berkas ekspor ini memuat seluruh performa keuangan, absensi capster, total omset layanan, dan rating review pelanggan. Sesuai standar akuntansi pembukuan.
                                </p>
                              </div>

                              <div className="mt-4 pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
                                {isExporting && (
                                  <div className="space-y-1.5">
                                    <div className="flex justify-between text-[9px] font-bold text-zinc-400">
                                      <span>Menyusun Berkas {exportFormat.toUpperCase()}...</span>
                                      <span>80%</span>
                                    </div>
                                    <div className="w-full bg-zinc-250 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                                      <div className="bg-amber-500 h-full animate-pulse" style={{ width: '80%' }} />
                                    </div>
                                  </div>
                                )}

                                <button
                                  type="button"
                                  onClick={() => {
                                    setIsExporting(true);
                                    setTimeout(() => {
                                      try {
                                        let content = "";
                                        let extension = "";
                                        let mime = "text/plain";

                                        if (exportFormat === "csv") {
                                          const headers = ["ID Booking", "Kode Booking", "No Antrean", "Nama Pelanggan", "Nama Layanan", "Harga Layanan", "Nama Capster", "Tanggal", "Jam", "Status", "Dibuat Pada"];
                                          const rows = myBookings.map(b => [
                                            b.id,
                                            b.bookingCode,
                                            b.queueNumber,
                                            b.customerName,
                                            b.serviceName,
                                            b.servicePrice,
                                            b.capsterName,
                                            b.date,
                                            b.time,
                                            b.status,
                                            b.createdAt
                                          ]);
                                          content = [headers.join(","), ...rows.map(r => r.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))].join("\n");
                                          extension = ".csv";
                                          mime = "text/csv;charset=utf-8;";

                                          const filename = `Laporan_BarberHub_${myShop?.name.replace(/\s+/g, "_")}_${new Date().toISOString().split("T")[0]}${extension}`;
                                          const blob = new Blob([content], { type: mime });
                                          const url = URL.createObjectURL(blob);
                                          const a = document.createElement("a");
                                          a.href = url;
                                          a.download = filename;
                                          document.body.appendChild(a);
                                          a.click();
                                          document.body.removeChild(a);
                                          URL.revokeObjectURL(url);
                                        } else if (exportFormat === "excel") {
                                          const headers = ["ID Booking", "Kode Booking", "No Antrean", "Nama Pelanggan", "Nama Layanan", "Harga Layanan (IDR)", "Nama Capster", "Tanggal", "Jam", "Status", "Dibuat Pada"];
                                          const rows = myBookings.map(b => [
                                            b.id,
                                            b.bookingCode,
                                            b.queueNumber,
                                            b.customerName,
                                            b.serviceName,
                                            b.servicePrice,
                                            b.capsterName,
                                            b.date,
                                            b.time,
                                            b.status,
                                            b.createdAt
                                          ]);
                                          content = `LAPORAN KINERJA OUTLET - ${myShop?.name.toUpperCase()}\nTanggal Unduh: ${new Date().toLocaleString("id-ID")}\nTotal Pendapatan: Rp${totalRevenue.toLocaleString("id-ID")}\n\n` + 
                                            [headers.join("\t"), ...rows.map(r => r.join("\t"))].join("\n");
                                          extension = ".xls";
                                          mime = "application/vnd.ms-excel;charset=utf-8;";

                                          const filename = `Laporan_BarberHub_${myShop?.name.replace(/\s+/g, "_")}_${new Date().toISOString().split("T")[0]}${extension}`;
                                          const blob = new Blob([content], { type: mime });
                                          const url = URL.createObjectURL(blob);
                                          const a = document.createElement("a");
                                          a.href = url;
                                          a.download = filename;
                                          document.body.appendChild(a);
                                          a.click();
                                          document.body.removeChild(a);
                                          URL.revokeObjectURL(url);
                                        } else {
                                          // GENERATE REAL ADOBE PDF DYNAMICALLY WITH jspdf!
                                          const doc = new jsPDF();
                                          let y = 20;

                                          const checkPageOverflow = (neededHeight: number) => {
                                            if (y + neededHeight > 280) {
                                              doc.addPage();
                                              y = 20;
                                              return true;
                                            }
                                            return false;
                                          };

                                          // Document Title Banner
                                          doc.setFont("helvetica", "bold");
                                          doc.setFontSize(18);
                                          doc.setTextColor(180, 83, 9); // BarberHub Amber-700
                                          doc.text("BARBERHUB - LAPORAN KINERJA OUTLET", 14, y);
                                          y += 8;

                                          doc.setFontSize(10);
                                          doc.setFont("helvetica", "normal");
                                          doc.setTextColor(100, 116, 139);
                                          doc.text(`Waktu Unduh: ${new Date().toLocaleString("id-ID")} | Berkas Resmi Sistem Partner`, 14, y);
                                          y += 8;

                                          // Thin divider line
                                          doc.setDrawColor(226, 232, 240);
                                          doc.line(14, y, 196, y);
                                          y += 10;

                                          // Shop Details Section
                                          doc.setFont("helvetica", "bold");
                                          doc.setFontSize(12);
                                          doc.setTextColor(15, 23, 42);
                                          doc.text("1. Informasi Registrasi Outlet & Profil Mitra", 14, y);
                                          y += 6;

                                          doc.setFont("helvetica", "normal");
                                          doc.setFontSize(10);
                                          doc.text(`Nama Barbershop  : ${myShop?.name || '-'}`, 14, y);
                                          y += 5;
                                          doc.text(`Alamat Barbershop: ${myShop?.address || '-'}`, 14, y);
                                          y += 5;
                                          doc.text(`Pemilik Terdaftar: ${currentUser?.name || '-'} (${currentUser?.email || '-'})`, 14, y);
                                          y += 5;
                                          doc.text(`Tingkat Layanan  : Akun Partner Premium (BarberHub Mitra Pro)`, 14, y);
                                          y += 10;

                                          // Business statistics block
                                          checkPageOverflow(50);
                                          doc.setFont("helvetica", "bold");
                                          doc.setFontSize(12);
                                          doc.text("2. Rangkuman Metrik & Ringkasan Keuangan", 14, y);
                                          y += 6;

                                          doc.setFont("helvetica", "normal");
                                          doc.setFontSize(10);
                                          doc.text(`- Estimasi Total Omset (Selesai): Rp ${(totalRevenue ?? 0).toLocaleString("id-ID")}`, 14, y);
                                          y += 5;
                                          doc.text(`- Total Transaksi Berhasil    : ${completedBookings.length} Transaksi`, 14, y);
                                          y += 5;
                                          doc.text(`- Antrean Sesi Berjalan       : ${confirmedBookings.length} Antrean Aktif`, 14, y);
                                          y += 5;
                                          doc.text(`- Rating Kepuasan Pelanggan   : ${myShop?.rating || '0'} / 5.0 Bintang (${myShop?.reviewCount || '0'} Penilai)`, 14, y);
                                          y += 10;

                                          // active lists block
                                          checkPageOverflow(40);
                                          doc.setFont("helvetica", "bold");
                                          doc.setFontSize(12);
                                          doc.text("3. Komposisi Capster & Menu Layanan Aktif", 14, y);
                                          y += 6;

                                          doc.setFont("helvetica", "normal");
                                          doc.setFontSize(9.5);
                                          const capsterListStr = myCapsters.map(c => `${c.name} (${c.specialty})`).join(", ");
                                          doc.text(`Tim Capster (${myCapsters.length} orang): ${capsterListStr || 'Belum ada Capster'}`, 14, y);
                                          y += 6;

                                          const serviceListStr = myServices.map(s => `${s.name} [Rp ${(s.price ?? 0).toLocaleString("id-ID")}]`).join(", ");
                                          const splitServs = doc.splitTextToSize(`Menu Layanan Aktif: ${serviceListStr || 'Belum ada menu layanan'}`, 182);
                                          doc.text(splitServs, 14, y);
                                          y += (splitServs.length * 4.5) + 10;

                                          // Transactions Log Table
                                          checkPageOverflow(40);
                                          doc.setFont("helvetica", "bold");
                                          doc.setFontSize(12);
                                          doc.text("4. Log Buku Transaksi Layanan Selengkapnya", 14, y);
                                          y += 6;

                                          // Table Header
                                          doc.setFillColor(241, 245, 249);
                                          doc.rect(14, y, 182, 8, "F");
                                          doc.setFontSize(8.5);
                                          doc.setTextColor(71, 85, 105);
                                          doc.text("KODE", 16, y + 5.5);
                                          doc.text("PELANGGAN", 42, y + 5.5);
                                          doc.text("LAYANAN", 80, y + 5.5);
                                          doc.text("CAPSTER", 125, y + 5.5);
                                          doc.text("STATUS", 158, y + 5.5);
                                          doc.text("HARGA", 182, y + 5.5, { align: "right" });
                                          y += 11;

                                          // Records list
                                          myBookings.forEach((b) => {
                                            checkPageOverflow(12);
                                            doc.setFont("helvetica", "normal");
                                            doc.setFontSize(8);
                                            doc.setTextColor(15, 23, 42);

                                            doc.text(b.bookingCode || '-', 16, y);
                                            
                                            const custNameTrunc = b.customerName.length > 15 ? b.customerName.substring(0, 13) + "..." : b.customerName;
                                            doc.text(custNameTrunc, 42, y);

                                            const srvNameTrunc = b.serviceName.length > 20 ? b.serviceName.substring(0, 18) + "..." : b.serviceName;
                                            doc.text(srvNameTrunc, 80, y);

                                            const capsNameTrunc = b.capsterName.length > 15 ? b.capsterName.substring(0, 13) + "..." : b.capsterName;
                                            doc.text(capsNameTrunc, 125, y);

                                            let statusStr = b.status.toUpperCase();
                                            if (statusStr === 'COMPLETED') {
                                              doc.setTextColor(22, 163, 74); // green-600
                                            } else if (statusStr === 'PENDING') {
                                              doc.setTextColor(217, 119, 6); // amber-600
                                            } else if (statusStr === 'CONFIRMED') {
                                              doc.setTextColor(37, 99, 235); // blue-600
                                            } else {
                                              doc.setTextColor(220, 38, 38); // red-600
                                            }
                                            doc.text(statusStr, 158, y);
                                            
                                            doc.setTextColor(15, 23, 42);
                                            doc.text(`Rp ${b.servicePrice.toLocaleString("id-ID")}`, 182, y, { align: "right" });

                                            y += 6;
                                            
                                            // subtle underline
                                            doc.setDrawColor(248, 250, 252);
                                            doc.line(14, y, 196, y);
                                            y += 3;
                                          });

                                          // Footer sign of authority
                                          checkPageOverflow(30);
                                          y += 10;
                                          doc.setDrawColor(226, 232, 240);
                                          doc.line(14, y, 196, y);
                                          y += 6;
                                          doc.setFont("helvetica", "italic");
                                          doc.setFontSize(8);
                                          doc.setTextColor(148, 163, 184);
                                          doc.text("Laporan ini sah, dienkripsi dan diproduksi secara otomatis oleh BarberHub Partner Engine.", 14, y);

                                          // Save doc
                                          const filename = `Laporan_BarberHub_${myShop?.name.replace(/\s+/g, "_")}_${new Date().toISOString().split("T")[0]}.pdf`;
                                          doc.save(filename);
                                        }

                                        setIsExporting(false);
                                        toast.success(`Ekspor data ${exportFormat.toUpperCase()} berhasil diunduh ke perangkat Anda! 📄🚀`);
                                      } catch (error) {
                                        console.error(error);
                                        setIsExporting(false);
                                        toast.error("Gagal melakukan unduhan data laporan.");
                                      }
                                    }, 1500);
                                  }}
                                  disabled={isExporting}
                                  className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-black rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                                >
                                  {isExporting ? (
                                    <span>Menyiapkan...</span>
                                  ) : (
                                    <>
                                      <Download className="w-4 h-4" /> Unduh Laporan ({exportFormat.toUpperCase()})
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* 6. Program loyalitas dan promosi pelanggan */}
                      {premiumActiveSubTab === 'loyalty' && (
                        <div className="space-y-4 text-left">
                          <div className="flex justify-between items-center">
                            <div>
                              <h5 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Program Loyalitas & Kampanye Promosi</h5>
                              <p className="text-[10px] text-zinc-400 mt-0.5">Tingkatkan retensi pelanggan dengan kartu stamp loyalitas dan pengiriman notifikasi diskon massal.</p>
                            </div>
                            <span className="text-[10px] font-bold text-pink-600 bg-pink-500/10 px-2 py-0.5 rounded">Promosi Aktif</span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                            {/* Stamp setup card */}
                            <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-850 rounded-2xl space-y-4 text-xs">
                              <div className="flex items-center gap-2 mb-2 text-amber-500">
                                <Gift className="w-5 h-5" />
                                <span className="font-extrabold uppercase tracking-wider">Sistem Digital Stamp Card</span>
                              </div>

                              <div className="space-y-3">
                                <div className="space-y-1.5">
                                  <div className="flex justify-between font-bold">
                                    <span className="text-zinc-500">Target Jumlah Kunjungan:</span>
                                    <span className="text-zinc-850 dark:text-zinc-100 font-black">{loyaltyStampRequirement}x Kunjungan</span>
                                  </div>
                                  <input
                                    type="range"
                                    min={5}
                                    max={12}
                                    value={loyaltyStampRequirement}
                                    onChange={(e) => setLoyaltyStampRequirement(parseInt(e.target.value))}
                                    className="w-full accent-amber-500 cursor-pointer h-1.5 bg-zinc-150 dark:bg-zinc-800 rounded-lg"
                                  />
                                  <span className="text-[9px] text-zinc-400 block">Setiap pelanggan yang menyelesaikan transaksi sebanyak {loyaltyStampRequirement}x cukur akan mendapatkan stamp penuh.</span>
                                </div>

                                <div className="space-y-1.5 pt-1">
                                  <div className="flex justify-between font-bold">
                                    <span className="text-zinc-500">Diskon Reward Kunjungan Gratis:</span>
                                    <span className="text-zinc-850 dark:text-zinc-100 font-black">{loyaltyDiscountPercent}% Diskon</span>
                                  </div>
                                  <input
                                    type="range"
                                    min={10}
                                    max={100}
                                    step={10}
                                    value={loyaltyDiscountPercent}
                                    onChange={(e) => setLoyaltyDiscountPercent(parseInt(e.target.value))}
                                    className="w-full accent-amber-500 cursor-pointer h-1.5 bg-zinc-150 dark:bg-zinc-800 rounded-lg"
                                  />
                                  <span className="text-[9px] text-zinc-400 block">{loyaltyDiscountPercent === 100 ? '✓ Gratis Cukur Rambut sepenuhnya pada kunjungan reward!' : `Diskon sebesar ${loyaltyDiscountPercent}% pada kunjungan reward.`}</span>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => {
                                    toast.success(`Program Loyalitas Berhasil Diperbarui! Pelanggan Anda dapat menukarkan stamp setelah ${loyaltyStampRequirement} kunjungan. 🎁🔥`);
                                  }}
                                  className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-extrabold rounded-lg transition-all text-[11px] cursor-pointer"
                                >
                                  Simpan Pengaturan Stamp Card
                                </button>
                              </div>
                            </div>

                            {/* Notification form */}
                            <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-850 rounded-2xl space-y-4 text-xs">
                              <div className="flex items-center gap-2 mb-2 text-pink-500">
                                <Smartphone className="w-5 h-5" />
                                <span className="font-extrabold uppercase tracking-wider">Broadcast Promo (Push Notif & WA)</span>
                              </div>

                              <div className="space-y-3 text-left">
                                <div className="space-y-1.5">
                                  <label className="block text-[10px] font-bold text-zinc-400 uppercase">Pesan Promosi:</label>
                                  <textarea
                                    rows={3}
                                    defaultValue="Ssst... Ada Promo khusus member setia! Diskon 20% untuk hair coloring setiap Selasa & Rabu s.d jam 15:00. Booking sekarang di aplikasi Dapper!"
                                    placeholder="Ketik pesan promosi Anda di sini..."
                                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-xl outline-none text-zinc-800 dark:text-zinc-100 text-[11px] resize-none font-bold"
                                  />
                                </div>

                                <div className="space-y-1 bg-zinc-50 dark:bg-zinc-950 p-2.5 rounded-xl text-[10px] text-zinc-500 leading-relaxed">
                                  <span className="block font-bold text-zinc-700 dark:text-zinc-300 uppercase text-[8px] tracking-wider mb-0.5">Estimasi Penerima Kampanye</span>
                                  <span>✓ Ditargetkan ke <strong>142 Pelanggan Setia</strong> yang telah melakukan minimal 2x cukur rambut di outlet Anda.</span>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setIsSendingPromo(true);
                                    setTimeout(() => {
                                      setIsSendingPromo(false);
                                      toast.success('Pesan promosi loyalitas sukses disebarkan ke 142 nomor pelanggan via WhatsApp & Push Notif! 📱🎉');
                                    }, 1200);
                                  }}
                                  disabled={isSendingPromo}
                                  className="w-full py-2.5 bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white font-extrabold rounded-lg transition-all text-[11px] cursor-pointer flex items-center justify-center gap-1.5"
                                >
                                  {isSendingPromo ? (
                                    <span>Menyebarkan...</span>
                                  ) : (
                                    <>
                                      <CheckCircle2 className="w-4 h-4" /> Kirim Promo Sekarang
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                    </div>

                    {/* Lock Screen Overlay when unsubscribed */}
                    {!isPremium && (
                      <div className="absolute inset-0 bg-zinc-900/30 dark:bg-black/40 backdrop-blur-xs flex flex-col justify-center items-center p-6 text-center">
                        <div className="bg-white/95 dark:bg-zinc-900/95 max-w-sm rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5.5 shadow-xl space-y-4">
                          <div className="w-11 h-11 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto ring-4 ring-amber-500/5">
                            <Lock className="w-5 h-5" />
                          </div>
                          <div className="space-y-1.5">
                            <h5 className="font-extrabold text-sm text-zinc-900 dark:text-white flex items-center justify-center gap-1.5">
                              Analitik Bisnis Premium Terkunci
                            </h5>
                            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                              Buka grafik tren pendapatan, analisis pengeluaran, prediksi tren AI, dashboard multi-cabang, ekspor laporan berkas excel/pdf, serta program loyalitas & promosi pelanggan demi akselerasi pertumbuhan bisnis barbershop Anda.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setUpgradeReason('akses analitik tren pendapatan & prediksi omset');
                              setIsUpgradeModalOpen(true);
                            }}
                            className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-zinc-950 text-[11px] font-black rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Upgrade Ke Premium
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })()}

            {/* 2. BOARD ANTRIAN & WALK-IN PORTAL */}
            {activeTab === 'queue' && (
              <motion.div
                key="tab-queue"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-xl font-black text-zinc-900 dark:text-white">Papan Antrean & Input Walk-In</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">Kelola verifikasi booking, update antrean selesai, serta tambahkan data pelanggan offline yang berkunjung langsung.</p>
                </div>

                {/* Split Column: Add walk in on Left, Manage queues on Right */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-2">
                  
                  {/* Left: WALK IN FORM */}
                  <div className="md:col-span-5 bg-zinc-50 dark:bg-zinc-950 p-5 border border-zinc-150 dark:border-zinc-850 rounded-2xl space-y-4 text-left">
                    <span className="text-[9px] bg-zinc-900 text-white font-extrabold px-2 py-0.5 rounded uppercase">offline walk-in</span>
                    <h3 className="font-extrabold text-sm text-zinc-900 dark:text-white">Tambah Pelanggan Walk-In</h3>
                    
                    <form id="walk-in-customer-form" onSubmit={handleWalkInSubmit} className="space-y-3.5">
                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-zinc-500 uppercase">Nama Pelanggan</label>
                        <input
                          id="walk-in-name"
                          type="text"
                          required
                          placeholder="Contoh: Adi Saputra"
                          value={walkInName}
                          onChange={(e) => setWalkInName(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-zinc-500 uppercase">Nomor HP (Opsional)</label>
                        <input
                          id="walk-in-phone"
                          type="text"
                          placeholder="Contoh: 081234567"
                          value={walkInPhone}
                          onChange={(e) => setWalkInPhone(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-zinc-500 uppercase">Pilih Layanan</label>
                        <select
                          id="walk-in-service-select"
                          required
                          value={walkInServiceId}
                          onChange={(e) => setWalkInServiceId(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                        >
                          <option value="">-- Pilih Layanan --</option>
                          {myServices.map(s => (
                            <option key={s.id} value={s.id}>{s.name} - Rp{(s.price ?? 0).toLocaleString('id-ID')}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-zinc-500 uppercase">Pilih Capster</label>
                        <select
                          id="walk-in-capster-select"
                          required
                          value={walkInCapsterId}
                          onChange={(e) => setWalkInCapsterId(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                        >
                          <option value="">-- Pilih Capster --</option>
                          {myCapsters.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                      </div>

                      <button
                        id="walk-in-submit-btn"
                        type="submit"
                        className="w-full py-2.5 bg-zinc-950 hover:bg-zinc-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-zinc-950 font-black rounded-lg text-xs uppercase"
                      >
                        Masukkan Ke Antrean
                      </button>
                    </form>
                  </div>

                  {/* Right: MANAGE QUEUES BOARD */}
                  <div className="md:col-span-7 space-y-4">
                    
                    {/* Pending Request List */}
                    <div className="space-y-2">
                      <h4 className="font-black text-xs text-zinc-500 uppercase tracking-wider">Permintaan Booking Masuk ({pendingBookings.length})</h4>
                      {pendingBookings.map((b) => (
                        <div key={b.id} className="p-3.5 bg-amber-500/5 border border-amber-500/10 rounded-xl flex justify-between items-center text-xs">
                          <div className="text-left space-y-1">
                            <span className="font-bold text-zinc-800 dark:text-zinc-200 block">{b.customerName}</span>
                            <span className="text-[11px] text-zinc-400 block">{b.serviceName} • Capster: {b.capsterName}</span>
                            <span className="text-[10px] text-amber-500 font-bold block">Jadwal: {b.date} • {b.time}</span>
                          </div>
                          <div className="flex gap-2">
                            <button
                              id={`reject-booking-btn-${b.id}`}
                              onClick={() => {
                                updateBookingStatus(b.id, 'cancelled');
                                toast.success('Booking ditolak.');
                              }}
                              className="p-1.5 bg-rose-500/10 hover:bg-rose-500/25 text-rose-500 rounded-lg"
                            >
                              <X className="w-4 h-4" />
                            </button>
                            <button
                              id={`confirm-booking-btn-${b.id}`}
                              onClick={() => {
                                updateBookingStatus(b.id, 'confirmed');
                                toast.success('Booking disetujui, nomor antrean diterbitkan.');
                              }}
                              className="p-1.5 bg-emerald-500/10 hover:bg-emerald-500/25 text-emerald-500 rounded-lg flex items-center gap-1 font-bold px-2.5"
                            >
                              <Check className="w-4 h-4" /> Setujui
                            </button>
                          </div>
                        </div>
                      ))}
                      {pendingBookings.length === 0 && (
                        <p className="py-2.5 text-xs text-zinc-400">Tidak ada permintaan booking pending saat ini.</p>
                      )}
                    </div>

                    {/* Active Confirmed Board */}
                    <div className="space-y-2 pt-2">
                      <h4 className="font-black text-xs text-zinc-500 uppercase tracking-wider">Antrean Aktif Dikerjakan ({confirmedBookings.length})</h4>
                      {confirmedBookings.map((b) => (
                        <div key={b.id} className="p-3.5 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-xl flex justify-between items-center text-xs">
                          <div className="text-left">
                            <span className="text-xs font-black text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded">{b.queueNumber}</span>
                            <h5 className="font-bold text-zinc-800 dark:text-zinc-100 mt-2">{b.customerName}</h5>
                            <p className="text-[10px] text-zinc-400 mt-0.5">{b.serviceName} • {b.capsterName} • {b.time}</p>
                          </div>
                          <button
                            id={`complete-booking-btn-${b.id}`}
                            onClick={() => {
                              updateBookingStatus(b.id, 'completed');
                              toast.success('Pemesanan ditandai selesai! Poin loyalty dikirim ke customer.');
                            }}
                            className="bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-zinc-950 font-bold text-[10px] px-3.5 py-2 rounded-lg flex items-center gap-1.5"
                          >
                            <Check className="w-3.5 h-3.5 stroke-[3]" /> Tandai Selesai
                          </button>
                        </div>
                      ))}
                      {confirmedBookings.length === 0 && (
                        <p className="py-2.5 text-xs text-zinc-400">Tidak ada antrean pengerjaan aktif.</p>
                      )}
                    </div>

                  </div>

                </div>
              </motion.div>
            )}

            {/* 3. MANAGE SERVICES TAB */}
            {activeTab === 'services' && (
              <motion.div
                key="tab-services"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h2 className="text-xl font-black text-zinc-900 dark:text-white">Kelola Menu Layanan</h2>
                    <p className="text-xs text-zinc-400 mt-0.5">Daftarkan paket cukur rambut, shaving, shaving mustache, creambath, dan pewarnaan rambut.</p>
                  </div>
                  <button
                    id="add-service-modal-btn"
                    onClick={() => {
                      if (isServicesOverLimit) {
                        setUpgradeReason('menambahkan lebih dari 3 menu layanan');
                        setIsUpgradeModalOpen(true);
                      } else {
                        setEditingService(null);
                        setServiceName('');
                        setServiceCategory('Haircut');
                        setServicePrice(50000);
                        setServiceDuration(30);
                        setServiceDesc('');
                        setIsServiceModalOpen(true);
                      }
                    }}
                    className={`font-black text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                      isServicesOverLimit
                        ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 hover:bg-zinc-200 border border-zinc-200 dark:border-zinc-700'
                        : 'bg-amber-500 hover:bg-amber-600 text-zinc-950 shadow-xs'
                    }`}
                  >
                    {isServicesOverLimit ? <Lock className="w-4 h-4 text-amber-500" /> : <Plus className="w-4 h-4" />}
                    <span>Tambah Layanan {isServicesOverLimit && '(Premium)'}</span>
                  </button>
                </div>

                {!isPremium && (
                  <div className="bg-amber-500/10 border border-amber-500/20 p-4.5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs">
                    <div>
                      <p className="font-extrabold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 animate-pulse" /> Kuota Menu Layanan Terbatas (Akun Reguler)
                      </p>
                      <p className="text-zinc-500 dark:text-zinc-400 mt-1">
                        Sebagai mitra reguler, Anda dibatasi maksimal <span className="font-bold text-zinc-800 dark:text-zinc-200">3 layanan</span>. Anda saat ini memiliki <span className="font-black text-amber-600 dark:text-amber-400">{myServices.length} layanan</span> aktif.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setUpgradeReason('tambah menu layanan tanpa batas');
                        setIsUpgradeModalOpen(true);
                      }}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-black rounded-lg transition-all text-[10px] cursor-pointer"
                    >
                      Buka Batasan
                    </button>
                  </div>
                )}

                {/* Services List Table / Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                  {myServices.map((service) => (
                    <div key={service.id} className="p-4 bg-zinc-50/50 dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start">
                          <span className="text-[9px] bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-bold px-2 py-0.5 rounded uppercase">{service.category}</span>
                          <span className="text-xs font-black text-zinc-900 dark:text-zinc-100">Rp{(service.price ?? 0).toLocaleString('id-ID')}</span>
                        </div>
                        <h4 className="font-extrabold text-sm text-zinc-800 dark:text-zinc-100 mt-1.5">{service.name}</h4>
                        <p className="text-xs text-zinc-400 mt-0.5 line-clamp-2">{service.description}</p>
                        <span className="text-[10px] text-zinc-500 block mt-2">⏱️ Durasi Pengerjaan: {service.duration} Menit</span>
                      </div>

                      <div className="flex gap-2 justify-end border-t border-zinc-100 dark:border-zinc-800/60 pt-3 mt-3">
                        <button
                          id={`edit-service-${service.id}`}
                          onClick={() => {
                            setEditingService(service);
                            setServiceName(service.name);
                            setServiceCategory(service.category);
                            setServicePrice(service.price);
                            setServiceDuration(service.duration);
                            setServiceDesc(service.description);
                            setIsServiceModalOpen(true);
                          }}
                          className="p-1.5 text-zinc-400 hover:text-amber-500"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          id={`delete-service-${service.id}`}
                          onClick={() => {
                            if (window.confirm('Hapus layanan ini secara permanen dari daftar?')) {
                              deleteService(service.id);
                              toast.success('Layanan berhasil dihapus.');
                            }
                          }}
                          className="p-1.5 text-zinc-400 hover:text-rose-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* 4. MANAGE CAPSTERS TAB */}
            {activeTab === 'capsters' && (
              <motion.div
                key="tab-capsters"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h2 className="text-xl font-black text-zinc-900 dark:text-white">Daftar Roster Capster</h2>
                    <p className="text-xs text-zinc-400 mt-0.5">Kelola barisan penata rambut (capster) outlet barbershop beserta keahlian khusus mereka.</p>
                  </div>
                  <button
                    id="add-capster-modal-btn"
                    onClick={() => {
                      if (isCapstersOverLimit) {
                        setUpgradeReason('menambahkan lebih dari 2 capster');
                        setIsUpgradeModalOpen(true);
                      } else {
                        setEditingCapster(null);
                        setCapsterName('');
                        setCapsterSpecialty('Classic Haircut, Pomade styling');
                        setCapsterAvatar('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200');
                        setIsCapsterModalOpen(true);
                      }
                    }}
                    className={`font-black text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                      isCapstersOverLimit
                        ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 hover:bg-zinc-200 border border-zinc-200 dark:border-zinc-700'
                        : 'bg-amber-500 hover:bg-amber-600 text-zinc-950 shadow-xs'
                    }`}
                  >
                    {isCapstersOverLimit ? <Lock className="w-4 h-4 text-amber-500" /> : <Plus className="w-4 h-4" />}
                    <span>Tambah Capster {isCapstersOverLimit && '(Premium)'}</span>
                  </button>
                </div>

                {!isPremium && (
                  <div className="bg-amber-500/10 border border-amber-500/20 p-4.5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs">
                    <div>
                      <p className="font-extrabold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 animate-pulse" /> Kuota Roster Capster Terbatas (Akun Reguler)
                      </p>
                      <p className="text-zinc-500 dark:text-zinc-400 mt-1">
                        Sebagai mitra reguler, Anda dibatasi maksimal <span className="font-bold text-zinc-800 dark:text-zinc-200">2 capster</span>. Anda saat ini memiliki <span className="font-black text-amber-600 dark:text-amber-400">{myCapsters.length} capster</span> dalam tim.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setUpgradeReason('tambah roster capster tanpa batas');
                        setIsUpgradeModalOpen(true);
                      }}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-black rounded-lg transition-all text-[10px] cursor-pointer"
                    >
                      Buka Batasan
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                  {myCapsters.map((capster) => (
                    <div key={capster.id} className="p-4 bg-zinc-50/50 dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <img src={capster.avatar} alt={capster.name} className="w-12 h-12 rounded-xl object-cover shrink-0" />
                        <div>
                          <h4 className="font-bold text-sm text-zinc-800 dark:text-white">{capster.name}</h4>
                          <span className="text-[11px] text-zinc-400 block mt-0.5">{capster.specialty}</span>
                          <span className="text-[10px] text-amber-500 font-bold block mt-1">★ {capster.rating}</span>
                        </div>
                      </div>

                      <div className="flex gap-1.5 shrink-0">
                        <button
                          id={`edit-capster-${capster.id}`}
                          onClick={() => {
                            setEditingCapster(capster);
                            setCapsterName(capster.name);
                            setCapsterSpecialty(capster.specialty);
                            setCapsterAvatar(capster.avatar);
                            setIsCapsterModalOpen(true);
                          }}
                          className="p-1.5 text-zinc-400 hover:text-amber-500"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          id={`delete-capster-${capster.id}`}
                          onClick={() => {
                            if (window.confirm('Hapus capster ini secara permanen dari roster tim?')) {
                              deleteCapster(capster.id);
                              toast.success('Capster berhasil dihapus dari sistem.');
                            }
                          }}
                          className="p-1.5 text-zinc-400 hover:text-rose-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* 5. VOUCHERS & PROMOS TAB */}
            {activeTab === 'vouchers' && (
              <motion.div
                key="tab-vouchers"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {!isPremium ? (
                  <div className="bg-zinc-50 dark:bg-zinc-950/25 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-8 text-center max-w-2xl mx-auto my-6 space-y-6">
                    <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto ring-4 ring-amber-500/5">
                      <Lock className="w-8 h-8" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xl font-black text-zinc-900 dark:text-white flex items-center justify-center gap-2">
                        Kupon & Promosi <span className="bg-amber-500 text-zinc-950 text-[10px] px-2.5 py-0.5 rounded-full font-black uppercase tracking-wider">PREMIUM</span>
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-lg mx-auto">
                        Fitur pembuatan kupon diskon dan kampanye promosi khusus outlet Anda dinonaktifkan pada status kemitraan reguler. 
                        Dapatkan hingga <span className="font-extrabold text-amber-600 dark:text-amber-400">5x lipat pelanggan tambahan</span> dengan menerbitkan kupon diskon dapper kreasi Anda sendiri!
                      </p>
                    </div>
                    
                    <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl p-4.5 text-left grid grid-cols-1 sm:grid-cols-2 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-zinc-150 dark:divide-zinc-800">
                      <div className="pb-3 sm:pb-0 text-zinc-500 dark:text-zinc-400">
                        <span className="block text-[10px] text-zinc-400 font-bold uppercase tracking-wider">MITRA REGULER</span>
                        <span className="text-xs font-bold block mt-1.5">❌ Pembuatan kupon khusus dikunci</span>
                        <span className="text-xs font-bold block mt-1">❌ Tidak masuk halaman promosi utama</span>
                      </div>
                      <div className="pt-3 sm:pt-0 sm:pl-4.5 text-amber-500">
                        <span className="block text-[10px] font-bold uppercase tracking-wider">MITRA PREMIUM 👑</span>
                        <span className="text-xs font-bold block mt-1.5">✓ Penerbitan kupon diskon bebas tanpa batas</span>
                        <span className="text-xs font-bold block mt-1">✓ Lencana emas "Premium Partner"</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleToggleSubscription}
                      className="px-8 py-3 bg-amber-500 hover:bg-amber-600 active:scale-98 text-zinc-950 text-xs font-black rounded-xl transition-all shadow-md inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" /> Aktifkan Premium Sekarang (Rp150.000)
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between items-start">
                      <div>
                        <h2 className="text-xl font-black text-zinc-900 dark:text-white">Kupon & Promosi Outlet</h2>
                        <p className="text-xs text-zinc-400 mt-0.5">Terbitkan kupon diskon dapper yang eksklusif hanya dapat diklaim di outlet Anda.</p>
                      </div>
                      <button
                        id="add-voucher-modal-btn"
                        onClick={() => setIsVoucherModalOpen(true)}
                        className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-black text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" /> Terbit Kupon Baru
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                      {vouchers.filter(v => v.barbershopId === myShop.id).map((voucher) => (
                        <div key={voucher.id} className="p-4 bg-zinc-50/50 dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl flex justify-between items-center">
                          <div className="text-left space-y-1">
                            <span className="text-[9px] bg-amber-500 text-zinc-950 font-black px-2 py-0.5 rounded uppercase">{voucher.code}</span>
                            <h4 className="font-bold text-sm text-zinc-800 dark:text-white mt-1.5">
                              Potongan {voucher.discountType === 'percentage' ? `${voucher.discountValue}%` : `Rp${(voucher.discountValue ?? 0).toLocaleString('id-ID')}`}
                            </h4>
                            <span className="text-[10px] text-zinc-400 block">Minimum Pembelian: Rp{(voucher.minPurchase ?? 0).toLocaleString('id-ID')}</span>
                          </div>
                          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase bg-emerald-500/10 px-2 py-1 rounded">Eksklusif Outlet</span>
                        </div>
                      ))}
                      {vouchers.filter(v => v.barbershopId === myShop.id).length === 0 && (
                        <span className="col-span-full py-6 text-xs text-zinc-400 text-center">Belum ada promo kupon khusus outlet yang Anda terbitkan.</span>
                      )}
                    </div>
                  </>
                )}
              </motion.div>
            )}

            {/* 6. SETTINGS PROFILE SHOP TAB */}
            {activeTab === 'profile' && (
              <motion.div
                key="tab-profile"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-xl font-black text-zinc-900 dark:text-white">Pengaturan Barbershop</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">Modifikasi informasi alamat fisik, bio, logo, gambar spanduk banner, serta jadwal jam buka salon.</p>
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-5 text-left max-w-xl">
                  
                  {/* Shop Name */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-zinc-500 uppercase">NAMA BARBERSHOP</label>
                    <input
                      id="edit-shop-name"
                      type="text"
                      required
                      value={shopName}
                      onChange={(e) => setShopName(e.target.value)}
                      className="w-full px-4 py-2.5 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold"
                    />
                  </div>

                  {/* Shop Address */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-zinc-500 uppercase">ALAMAT OUTLET FISIK</label>
                    <input
                      id="edit-shop-address"
                      type="text"
                      required
                      value={shopAddress}
                      onChange={(e) => setShopAddress(e.target.value)}
                      className="w-full px-4 py-2.5 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold"
                    />
                  </div>

                  {/* Description */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-zinc-500 uppercase">DESKRIPSI BIO SINGKAT</label>
                    <textarea
                      id="edit-shop-desc"
                      required
                      rows={3}
                      value={shopDesc}
                      onChange={(e) => setShopDesc(e.target.value)}
                      className="w-full px-4 py-2.5 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 leading-relaxed font-bold text-zinc-800 dark:text-zinc-200"
                    />
                  </div>

                  {/* Logo URL */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-zinc-500 uppercase">URL TAUTAN FOTO LOGO (DUMMY)</label>
                    <input
                      id="edit-shop-logo"
                      type="text"
                      required
                      value={shopLogo}
                      onChange={(e) => setShopLogo(e.target.value)}
                      className="w-full px-4 py-2.5 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-zinc-500"
                    />
                  </div>

                  {/* Banner URL */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-zinc-500 uppercase">URL TAUTAN BANNER HERO (DUMMY)</label>
                    <input
                      id="edit-shop-banner"
                      type="text"
                      required
                      value={shopBanner}
                      onChange={(e) => setShopBanner(e.target.value)}
                      className="w-full px-4 py-2.5 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-zinc-500"
                    />
                  </div>

                  <button
                    id="save-shop-profile-btn"
                    type="submit"
                    className="bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-zinc-950 font-black px-6 py-3 rounded-xl text-xs uppercase"
                  >
                    Simpan Perubahan Barbershop
                  </button>
                </form>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>

      {/* SERVICE CRUD MODAL */}
      <AnimatePresence>
        {isServiceModalOpen && (
          <div id="service-crud-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div onClick={() => setIsServiceModalOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-xs" />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-2xl p-6 z-10 border border-zinc-150 dark:border-zinc-800 text-left"
            >
              <h3 className="text-base font-black text-zinc-900 dark:text-white mb-4">
                {editingService ? 'Ubah Informasi Layanan' : 'Daftarkan Layanan Baru'}
              </h3>

              <form onSubmit={handleSaveService} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase">Nama Layanan</label>
                  <input
                    id="srv-form-name"
                    type="text"
                    required
                    placeholder="Contoh: Premium Gentle Cut"
                    value={serviceName}
                    onChange={(e) => setServiceName(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-zinc-500 uppercase">Harga Layanan (Rp)</label>
                    <input
                      id="srv-form-price"
                      type="number"
                      required
                      min={10000}
                      value={servicePrice}
                      onChange={(e) => setServicePrice(parseInt(e.target.value))}
                      className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-zinc-500 uppercase">Durasi (Menit)</label>
                    <input
                      id="srv-form-duration"
                      type="number"
                      required
                      min={10}
                      value={serviceDuration}
                      onChange={(e) => setServiceDuration(parseInt(e.target.value))}
                      className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase">Kategori</label>
                  <select
                    id="srv-form-category"
                    value={serviceCategory}
                    onChange={(e) => setServiceCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg"
                  >
                    <option value="Haircut">Haircut (Potong Rambut)</option>
                    <option value="Shaving">Shaving (Shave Jenggot/Kumis)</option>
                    <option value="Massage">Massage (Pijat Kepala/Pundak)</option>
                    <option value="Coloring">Coloring (Pewarnaan Rambut)</option>
                    <option value="Combo">Combo Paket VIP</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase">Deskripsi Penjelasan Singkat</label>
                  <textarea
                    id="srv-form-desc"
                    rows={2}
                    placeholder="Mencakup cuci rambut dengan shampoo dapper premium, pijat kepala, handuk hangat, dan styling pomade dapper..."
                    value={serviceDesc}
                    onChange={(e) => setServiceDesc(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-800 dark:text-zinc-200"
                  />
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button type="button" onClick={() => setIsServiceModalOpen(false)} className="flex-1 py-2 text-xs font-bold text-zinc-400 hover:bg-zinc-50 rounded-lg">Batal</button>
                  <button type="submit" className="flex-1 py-2 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-black rounded-lg text-xs">Simpan Layanan</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CAPSTER CRUD MODAL */}
      <AnimatePresence>
        {isCapsterModalOpen && (
          <div id="capster-crud-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div onClick={() => setIsCapsterModalOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-xs" />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-2xl p-6 z-10 border border-zinc-150 dark:border-zinc-800 text-left"
            >
              <h3 className="text-base font-black text-zinc-900 dark:text-white mb-4">
                {editingCapster ? 'Edit Data Profil Capster' : 'Daftarkan Capster Baru'}
              </h3>

              <form onSubmit={handleSaveCapster} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase">Nama Capster</label>
                  <input
                    id="cap-form-name"
                    type="text"
                    required
                    placeholder="Contoh: Coach Dwi"
                    value={capsterName}
                    onChange={(e) => setCapsterName(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase">Keahlian Spesialisasi</label>
                  <input
                    id="cap-form-specialty"
                    type="text"
                    required
                    placeholder="Contoh: Classic Cut, Mullet, Hair Tattoo, Shaving"
                    value={capsterSpecialty}
                    onChange={(e) => setCapsterSpecialty(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase">Foto Avatar Capster (URL)</label>
                  <input
                    id="cap-form-avatar"
                    type="text"
                    required
                    value={capsterAvatar}
                    onChange={(e) => setCapsterAvatar(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-400"
                  />
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button type="button" onClick={() => setIsCapsterModalOpen(false)} className="flex-1 py-2 text-xs font-bold text-zinc-400 hover:bg-zinc-50 rounded-lg">Batal</button>
                  <button type="submit" className="flex-1 py-2 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-black rounded-lg text-xs">Simpan Capster</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* EXCLUSIVE VOUCHER MODAL */}
      <AnimatePresence>
        {isVoucherModalOpen && (
          <div id="voucher-crud-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div onClick={() => setIsVoucherModalOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-xs" />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-2xl p-6 z-10 border border-zinc-150 dark:border-zinc-800 text-left"
            >
              <h3 className="text-base font-black text-zinc-900 dark:text-white mb-4">Terbitkan Kupon Voucher Baru</h3>

              <form onSubmit={handleCreateCoupon} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase">KODE VOUCHER (HURUF BESAR)</label>
                  <input
                    id="v-form-code"
                    type="text"
                    required
                    placeholder="Contoh: OUTLET20"
                    value={vCode}
                    onChange={(e) => setVCode(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-amber-500 font-extrabold uppercase"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-zinc-500 uppercase">Tipe Diskon</label>
                    <select
                      id="v-form-type"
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
                      id="v-form-value"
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
                    id="v-form-min"
                    type="number"
                    required
                    min={0}
                    value={vMin}
                    onChange={(e) => setVMin(parseInt(e.target.value))}
                    className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg"
                  />
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button type="button" onClick={() => setIsVoucherModalOpen(false)} className="flex-1 py-2 text-xs font-bold text-zinc-400 hover:bg-zinc-50 rounded-lg">Batal</button>
                  <button type="submit" className="flex-1 py-2 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-black rounded-lg text-xs">Simpan & Publikasikan</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PREMIUM PARTNER UPGRADE DIALOG */}
      <AnimatePresence>
        {isUpgradeModalOpen && (
          <div id="premium-upgrade-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div onClick={() => setIsUpgradeModalOpen(false)} className="fixed inset-0 bg-black/70 backdrop-blur-xs" />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-zinc-900 w-full max-w-lg rounded-3xl p-6 z-10 border border-zinc-150 dark:border-zinc-850 text-left relative overflow-hidden"
            >
              {/* Premium Background Flare */}
              <div className="absolute top-0 right-0 w-36 h-36 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

              {/* Header */}
              <div className="flex items-start justify-between gap-4 mb-5 pb-4 border-b border-zinc-150 dark:border-zinc-800">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center shrink-0 ring-4 ring-amber-500/5">
                    <Award className="w-6 h-6 animate-bounce" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-zinc-900 dark:text-white flex items-center gap-1.5">
                      Mitra Premium 👑
                    </h3>
                    <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">
                      {upgradeReason ? `Diperlukan untuk: ${upgradeReason}` : 'AKSELERASI PENJUALAN BARBERSHOP'}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsUpgradeModalOpen(false)} 
                  className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-all cursor-pointer text-zinc-400 hover:text-zinc-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Feature Comparison */}
              <div className="space-y-3 mb-6">
                <span className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-wider block">PERBANDINGAN FITUR KEMITRAAN</span>
                
                <div className="border border-zinc-150 dark:border-zinc-800 rounded-2xl overflow-hidden divide-y divide-zinc-150 dark:divide-zinc-800 text-xs">
                  {/* Service Limit */}
                  <div className="grid grid-cols-12 p-3 bg-zinc-50/50 dark:bg-zinc-950/20">
                    <div className="col-span-5 font-bold text-zinc-700 dark:text-zinc-300">Menu Layanan</div>
                    <div className="col-span-3 text-zinc-400 line-through">Maks 3 menu</div>
                    <div className="col-span-4 text-amber-650 dark:text-amber-400 font-black flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> Tanpa Batas
                    </div>
                  </div>
                  
                  {/* Capster Limit */}
                  <div className="grid grid-cols-12 p-3">
                    <div className="col-span-5 font-bold text-zinc-700 dark:text-zinc-300">Roster Capster</div>
                    <div className="col-span-3 text-zinc-400 line-through">Maks 2 capster</div>
                    <div className="col-span-4 text-amber-650 dark:text-amber-400 font-black flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> Tanpa Batas
                    </div>
                  </div>

                  {/* Vouchers Limit */}
                  <div className="grid grid-cols-12 p-3 bg-zinc-50/50 dark:bg-zinc-950/20">
                    <div className="col-span-5 font-bold text-zinc-700 dark:text-zinc-300">Kupon & Promosi</div>
                    <div className="col-span-3 text-red-550 dark:text-red-400">❌ Terkunci</div>
                    <div className="col-span-4 text-amber-650 dark:text-amber-400 font-black flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> Bebas Buat Kupon
                    </div>
                  </div>

                  {/* BI Analytics */}
                  <div className="grid grid-cols-12 p-3">
                    <div className="col-span-5 font-bold text-zinc-700 dark:text-zinc-300">Analitik & Prediksi</div>
                    <div className="col-span-3 text-red-550 dark:text-red-400">❌ Terkunci</div>
                    <div className="col-span-4 text-amber-650 dark:text-amber-400 font-black flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> Tren & Prediksi AI
                    </div>
                  </div>
                </div>
              </div>

              {/* Status and Balance Section */}
              <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-800 rounded-2xl p-4 space-y-3 mb-6 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 font-bold">Biaya Langganan:</span>
                  <span className="font-extrabold text-zinc-850 dark:text-zinc-100">Rp150.000 / bulan</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 font-bold">Saldo BarberPay Anda:</span>
                  <span className={`font-black ${ (currentUser?.balance ?? 0) < 150000 ? 'text-red-500' : 'text-emerald-500' }`}>
                    Rp{(currentUser?.balance ?? 0).toLocaleString('id-ID')}
                  </span>
                </div>

                {/* Balance status alert */}
                {(currentUser?.balance ?? 0) < 150000 && (
                  <div className="bg-red-500/10 border border-red-500/15 p-3 rounded-xl text-[11px] text-red-600 dark:text-red-400 font-medium">
                    Saldo BarberPay Anda tidak cukup untuk aktivasi otomatis. Silakan lakukan simulasi top up di bawah terlebih dahulu.
                  </div>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex flex-col sm:flex-row gap-2.5">
                {(currentUser?.balance ?? 0) < 150000 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (currentUser?.id) {
                        topUpBalance(currentUser.id, 150000);
                        toast.success('Simulasi Top Up Berhasil! Rp150.000 ditambahkan ke saldo BarberPay Anda. 💳💰');
                      }
                    }}
                    className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 active:scale-98 text-zinc-950 text-xs font-black rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CreditCard className="w-4 h-4 animate-pulse" /> Top Up Rp150K (Simulasi)
                  </button>
                )}
                
                <button
                  type="button"
                  onClick={handleToggleSubscription}
                  disabled={(currentUser?.balance ?? 0) < 150000}
                  className={`flex-1 py-3 text-xs font-black rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer ${
                    (currentUser?.balance ?? 0) < 150000
                      ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 cursor-not-allowed'
                      : 'bg-amber-500 hover:bg-amber-600 active:scale-98 text-zinc-950'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  {isPremium ? 'Batalkan Premium' : 'Aktifkan Premium 👑'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
