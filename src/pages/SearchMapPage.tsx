import { useState, useEffect } from 'react';
import { useDb } from '../hooks/useDb';
import MapComponent from '../components/MapComponent';
import StarRating from '../components/StarRating';
import { toast } from '../components/Toast';
import { 
  Search, MapPin, Filter, Star, Clock, Heart, 
  ChevronRight, Scissors, User as UserIcon, Calendar, 
  DollarSign, Check, ChevronLeft, CreditCard, Ticket, AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function SearchMapPage() {
  const { 
    currentUser, 
    barbershops, 
    services, 
    capsters, 
    reviews, 
    vouchers,
    favoriteShops,
    favoriteCapsters,
    createBooking, 
    toggleFavoriteShop, 
    toggleFavoriteCapster,
    navigateTo 
  } = useDb();

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');
  const [minRating, setMinRating] = useState(0);
  const [priceRange, setPriceRange] = useState('All'); // All, Under50, 50to100, Over100
  const [selectedFacility, setSelectedFacility] = useState('All');
  const [isOpenOnly, setIsOpenOnly] = useState(false);

  // Active Selected Barbershop for details
  const [detailedShop, setDetailedShop] = useState<any>(null);

  // Booking Flow Wizard State
  const [isBookingMode, setIsBookingMode] = useState(false);
  const [bookingStep, setBookingStep] = useState(1); // 1: Service, 2: Capster, 3: DateTime, 4: Summary/Promo
  const [selectedService, setSelectedService] = useState<any>(null);
  const [selectedCapster, setSelectedCapster] = useState<any>(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<any>(null); // { amount, finalPrice }
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<any>(null);

  // Set default booking date to tomorrow
  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setBookingDate(tomorrow.toISOString().split('T')[0]);
  }, []);

  // Filter Barbershops
  const filteredShops = barbershops.filter((shop) => {
    const matchesSearch = 
      shop.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      shop.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      services.some(s => s.barbershopId === shop.id && s.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      capsters.some(c => c.barbershopId === shop.id && c.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesRating = shop.rating >= minRating;
    
    // Filter by Price Category
    const shopServices = services.filter(s => s.barbershopId === shop.id);
    const avgPrice = shopServices.reduce((sum, s) => sum + s.price, 0) / (shopServices.length || 1);
    let matchesPrice = true;
    if (priceRange === 'Under50') matchesPrice = avgPrice < 60000;
    else if (priceRange === '50to100') matchesPrice = avgPrice >= 60000 && avgPrice <= 100000;
    else if (priceRange === 'Over100') matchesPrice = avgPrice > 100000;

    // Filter by facilities
    const matchesFacility = selectedFacility === 'All' || shop.facilities.includes(selectedFacility);

    // Filter by open status (Senin-Minggu, 09:00 - 21:00)
    const matchesOpen = !isOpenOnly || true; // Simplification as they are generally open during standard operational hours

    return matchesSearch && matchesRating && matchesPrice && matchesFacility && matchesOpen;
  });

  const handleOpenDetails = (shop: any) => {
    setDetailedShop(shop);
    setIsBookingMode(false);
    setBookingStep(1);
    setSelectedService(null);
    setSelectedCapster(null);
    setPromoCode('');
    setAppliedDiscount(null);
  };

  const handleStartBooking = () => {
    if (!currentUser) {
      toast.error('Anda harus masuk (login) terlebih dahulu untuk membuat booking.');
      // Open auth login modal
      document.getElementById('nav-login-btn')?.click();
      return;
    }
    setIsBookingMode(true);
    setBookingStep(1);
  };

  const handleSelectService = (service: any) => {
    setSelectedService(service);
    setBookingStep(2);
  };

  const handleSelectCapster = (capster: any) => {
    setSelectedCapster(capster);
    setBookingStep(3);
  };

  const handleSelectTime = (time: string) => {
    setBookingTime(time);
    setBookingStep(4);
    // Auto-calculate base pricing
    setAppliedDiscount({
      amount: 0,
      finalPrice: selectedService.price
    });
  };

  const handleApplyPromo = () => {
    if (!promoCode) {
      toast.error('Masukkan kode promo terlebih dahulu.');
      return;
    }
    const voucher = vouchers.find(
      v => v.code.toUpperCase() === promoCode.toUpperCase() && 
      (v.barbershopId === 'global' || v.barbershopId === detailedShop.id)
    );

    if (!voucher) {
      toast.error('Kode voucher tidak ditemukan atau tidak berlaku di outlet ini.');
      return;
    }

    if (voucher.isMemberOnly && !currentUser?.isMember) {
      toast.error('Voucher khusus ini hanya berlaku untuk Member BarberHub.');
      return;
    }

    if (selectedService.price < (voucher.minPurchase ?? 0)) {
      toast.error(`Minimum pembelian Rp${(voucher.minPurchase ?? 0).toLocaleString('id-ID')} belum terpenuhi.`);
      return;
    }

    let discountAmt = 0;
    if (voucher.discountType === 'percentage') {
      discountAmt = (selectedService.price * voucher.discountValue) / 100;
      if (voucher.maxDiscount) {
        discountAmt = Math.min(discountAmt, voucher.maxDiscount);
      }
    } else {
      discountAmt = voucher.discountValue;
    }

    const finalP = Math.max(0, selectedService.price - discountAmt);
    setAppliedDiscount({
      amount: discountAmt,
      finalPrice: finalP
    });
    toast.success('Kode voucher berhasil diterapkan!');
  };

  const handleConfirmBooking = () => {
    if (!currentUser) return;
    
    const finalPrice = appliedDiscount ? appliedDiscount.finalPrice : selectedService.price;
    if (currentUser.balance < finalPrice) {
      toast.error('Saldo BarberPay Anda tidak mencukupi. Silakan lakukan top up di navigasi atas terlebih dahulu.');
      return;
    }

    const res = createBooking({
      barbershopId: detailedShop.id,
      serviceId: selectedService.id,
      capsterId: selectedCapster.id,
      date: bookingDate,
      time: bookingTime,
      voucherCode: promoCode || undefined
    });

    if (res.success && res.booking) {
      setCreatedTicket(res.booking);
      setIsConfirmed(true);
      toast.success('Pemesanan Anda berhasil dibuat dan dikonfirmasi!');
    } else {
      toast.error(res.error || 'Terjadi kesalahan saat memproses booking.');
    }
  };

  const handleBackToDashboard = () => {
    setIsConfirmed(false);
    setIsBookingMode(false);
    setDetailedShop(null);
    navigateTo('customer_dashboard');
  };

  const shopReviews = detailedShop ? reviews.filter(r => r.barbershopId === detailedShop.id) : [];
  const shopServices = detailedShop ? services.filter(s => s.barbershopId === detailedShop.id) : [];
  const shopCapsters = detailedShop ? capsters.filter(c => c.barbershopId === detailedShop.id) : [];

  // Standard time slots for barbershops
  const timeSlots = [
    '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', 
    '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'
  ];

  return (
    <div id="search-map-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-[calc(100vh-20rem)] text-zinc-800 dark:text-zinc-100">
      
      {/* Header Description */}
      <div className="text-left mb-8 shrink-0">
        <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white">
          Temukan Barbershop Dapper
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Cari barbershop dapper terdekat, bandingkan layanan & harga, tentukan capster andalan, dan pesan online instan.
        </p>
      </div>

      {/* Main Container Divided into Filters + Split Map Directory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Filter Options & Detailed Views */}
        <div className="lg:col-span-8 space-y-6">
          
          <AnimatePresence mode="wait">
            {!detailedShop ? (
              // 1. Directory View Mode
              <motion.div
                key="directory-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6 text-left"
              >
                {/* Search Bar / Filter Widget Panel */}
                <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xs flex flex-col md:flex-row gap-4">
                  {/* Text search */}
                  <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-3 w-4.5 h-4.5 text-zinc-400" />
                    <input
                      id="dir-search-input"
                      type="text"
                      placeholder="Cari barbershop, layanan (Classic Cut), atau capster..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-zinc-800 dark:text-zinc-100 font-medium"
                    />
                  </div>

                  {/* Rating Selector */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 md:flex gap-2 w-full md:w-auto">
                    <select
                      id="filter-rating"
                      value={minRating}
                      onChange={(e) => setMinRating(parseFloat(e.target.value))}
                      className="px-4 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold w-full"
                    >
                      <option value="0">⭐ Semua Rating</option>
                      <option value="4.2">⭐ 4.2+ Tinggi</option>
                      <option value="4.5">⭐ 4.5+ Sangat Bagus</option>
                      <option value="4.8">⭐ 4.8+ Sempurna</option>
                    </select>

                    {/* Price Category */}
                    <select
                      id="filter-price"
                      value={priceRange}
                      onChange={(e) => setPriceRange(e.target.value)}
                      className="px-4 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold w-full"
                    >
                      <option value="All">💰 Semua Harga</option>
                      <option value="Under50">💰 Dibawah Rp60rb</option>
                      <option value="50to100">💰 Rp60rb - Rp100rb</option>
                      <option value="Over100">💰 Diatas Rp100rb</option>
                    </select>

                    {/* Facility Category */}
                    <select
                      id="filter-facility"
                      value={selectedFacility}
                      onChange={(e) => setSelectedFacility(e.target.value)}
                      className="px-4 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold w-full"
                    >
                      <option value="All">🥤 Semua Fasilitas</option>
                      <option value="WiFi">WiFi</option>
                      <option value="AC">AC</option>
                      <option value="Premium Coffee & Drinks">Kopi Premium</option>
                      <option value="VIP Room">Ruang VIP</option>
                      <option value="Card / QRIS Payment">QRIS / Non-Tunai</option>
                    </select>
                  </div>
                </div>

                {/* Grid of Results */}
                <div id="results-count" className="flex justify-between items-center px-1 font-bold text-sm text-zinc-500 dark:text-zinc-400">
                  <span>Ditemukan {filteredShops.length} Barbershop Mitra</span>
                  {searchTerm && <button onClick={() => setSearchTerm('')} className="text-amber-500 hover:underline">Hapus pencarian</button>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredShops.length === 0 ? (
                    <div className="col-span-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-12 rounded-3xl text-center space-y-4">
                      <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mx-auto">
                        <AlertTriangle className="w-8 h-8 text-zinc-400" />
                      </div>
                      <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-100">Barbershop Tidak Ditemukan</h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md mx-auto">
                        Coba sesuaikan kata kunci pencarian Anda atau hapus beberapa filter untuk melihat lebih banyak pilihan barbershop dapper.
                      </p>
                    </div>
                  ) : (
                    filteredShops.map((shop) => (
                      <div
                        key={shop.id}
                        id={`shop-item-${shop.id}`}
                        onClick={() => handleOpenDetails(shop)}
                        className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xs hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col cursor-pointer group"
                      >
                        <div className="h-40 relative">
                          <img src={shop.banner} alt={shop.name} referrerPolicy="no-referrer" className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300" />
                          <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
                          <div className="absolute top-3 right-3 bg-white/95 dark:bg-zinc-900/95 px-2 py-1 rounded-lg text-xs font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-1 shadow-md">
                            <Star className="w-3.5 h-3.5 fill-amber-500 stroke-amber-500" />
                            <span>{shop.rating}</span>
                          </div>
                          <img src={shop.logo} alt={`${shop.name} logo`} referrerPolicy="no-referrer" className="absolute -bottom-4 left-4 w-12 h-12 rounded-xl border-2 border-white dark:border-zinc-900 object-cover bg-white shadow-md" />
                        </div>
                        <div className="p-5 pt-7 flex-1 flex flex-col justify-between text-left">
                          <div>
                            <h3 className="font-black text-base text-zinc-900 dark:text-zinc-50 line-clamp-1 group-hover:text-amber-500 transition-colors">
                              {shop.name}
                            </h3>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 flex items-start gap-1 line-clamp-1">
                              <MapPin className="w-3.5 h-3.5 shrink-0 text-zinc-400" />
                              {shop.address}
                            </p>
                          </div>
                          
                          <div className="flex gap-1 flex-wrap mt-3.5">
                            {shop.facilities.slice(0, 3).map((f, idx) => (
                              <span key={idx} className="bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-300 text-[9px] font-bold px-2 py-0.5 rounded">
                                {f}
                              </span>
                            ))}
                          </div>

                          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/60 mt-4 flex items-center justify-between text-xs">
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">Buka • 09:00 - 21:00</span>
                            <span className="font-black text-amber-500 group-hover:translate-x-1 transition-transform flex items-center gap-0.5">
                              Pilih Salon <ChevronRight className="w-4 h-4" />
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            ) : (
              // 2. Barbershop Detail View (With optional Booking Multi-Step Form!)
              <motion.div
                key="detail-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6 text-left"
              >
                {/* Back button */}
                <button
                  id="back-to-directory"
                  onClick={() => setDetailedShop(null)}
                  className="flex items-center gap-1.5 text-xs font-bold text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Kembali ke Daftar Barbershop
                </button>

                {!isBookingMode ? (
                  // 2a. Standard Details Pane
                  <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-xs space-y-6 pb-8">
                    {/* Hero Banner Area */}
                    <div className="h-64 relative">
                      <img src={detailedShop.banner} alt={detailedShop.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />
                      
                      <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4">
                        <div className="flex items-center gap-4 text-white">
                          <img src={detailedShop.logo} alt={detailedShop.name} referrerPolicy="no-referrer" className="w-16 h-16 rounded-2xl border-2 border-white/20 object-cover bg-zinc-900 shadow-xl shrink-0" />
                          <div className="text-left">
                            <div className="flex items-center gap-2">
                              <h2 className="text-xl sm:text-2xl font-black">{detailedShop.name}</h2>
                              {detailedShop.isVerified && <span className="bg-amber-500 text-zinc-950 font-bold text-[9px] px-2 py-0.5 rounded-full uppercase">Verified</span>}
                            </div>
                            <p className="text-xs text-zinc-300 mt-1 flex items-center gap-1"><MapPin className="w-4 h-4 text-zinc-400 shrink-0" /> {detailedShop.address}</p>
                          </div>
                        </div>

                        {/* Favorite button */}
                        <button
                          id={`toggle-fav-shop-${detailedShop.id}`}
                          onClick={() => {
                            toggleFavoriteShop(detailedShop.id);
                            toast.success(favoriteShops.includes(detailedShop.id) ? 'Dihapus dari barbershop favorit.' : 'Ditambahkan ke barbershop favorit!');
                          }}
                          className={`p-3 rounded-xl shadow-lg border backdrop-blur-md transition-colors shrink-0 ${
                            favoriteShops.includes(detailedShop.id)
                              ? 'bg-rose-500/90 border-rose-600 text-white'
                              : 'bg-black/40 border-white/10 text-white hover:bg-black/60'
                          }`}
                        >
                          <Heart className={`w-5 h-5 ${favoriteShops.includes(detailedShop.id) ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                    </div>

                    {/* Quick Specs Section */}
                    <div className="px-6 grid grid-cols-1 md:grid-cols-12 gap-8 pt-2">
                      {/* Left: About, Facilities, Gallery, Reviews */}
                      <div className="md:col-span-8 space-y-6">
                        <div className="space-y-2">
                          <h3 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">Tentang Barbershop</h3>
                          <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">{detailedShop.description}</p>
                        </div>

                        {/* Facilities */}
                        <div className="space-y-2.5">
                          <h3 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">Fasilitas Penunjang</h3>
                          <div className="flex flex-wrap gap-2">
                            {detailedShop.facilities.map((f: string, idx: number) => (
                              <span key={idx} className="bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-150 dark:border-zinc-750 px-3 py-1.5 rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                                {f}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Gallery List */}
                        <div className="space-y-3">
                          <h3 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">Galeri Foto Outlet</h3>
                          <div className="grid grid-cols-4 gap-2">
                            {detailedShop.gallery.map((img: string, idx: number) => (
                              <div key={idx} className="h-20 rounded-xl overflow-hidden border border-zinc-100 dark:border-zinc-800 relative">
                                <img src={img} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Services List inside shop */}
                        <div className="space-y-4">
                          <h3 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">Daftar Layanan Perawatan</h3>
                          <div className="divide-y divide-zinc-100 dark:divide-zinc-800/50 space-y-3">
                            {shopServices.map((service) => (
                              <div key={service.id} className="pt-3 flex justify-between items-start gap-4">
                                <div className="text-left flex-1">
                                  <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded uppercase">{service.category}</span>
                                  <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-200 mt-1">{service.name}</h4>
                                  <p className="text-xs text-zinc-400 mt-0.5">{service.description}</p>
                                  <span className="text-xs text-zinc-500 block mt-1.5">⏱️ Durasi: {service.duration} Menit</span>
                                </div>
                                <div className="text-right shrink-0">
                                  <span className="text-sm font-black text-zinc-900 dark:text-zinc-100 block">Rp{(service.price ?? 0).toLocaleString('id-ID')}</span>
                                  <button
                                    id={`select-service-now-${service.id}`}
                                    onClick={() => {
                                      handleStartBooking();
                                      setSelectedService(service);
                                      setBookingStep(2);
                                    }}
                                    className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold text-xs px-3.5 py-1.5 rounded-lg shadow-md mt-2"
                                  >
                                    Pesan
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Capsters List inside shop */}
                        <div className="space-y-4">
                          <h3 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">Barisan Capster Kami</h3>
                          <div className="grid grid-cols-2 gap-4">
                            {shopCapsters.map((c) => {
                              const isFav = favoriteCapsters.includes(c.id);
                              return (
                                <div key={c.id} className="p-3 bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-150 dark:border-zinc-800 rounded-2xl flex items-center justify-between gap-3">
                                  <div className="flex items-center gap-2.5 text-left">
                                    <img src={c.avatar} alt={c.name} className="w-11 h-11 rounded-xl object-cover" />
                                    <div>
                                      <h4 className="font-bold text-xs text-zinc-800 dark:text-zinc-200">{c.name}</h4>
                                      <span className="text-[10px] text-zinc-400 block mt-0.5">{c.specialty}</span>
                                      <span className="text-[9px] font-bold text-amber-500 flex items-center gap-0.5 mt-1">⭐ {c.rating}</span>
                                    </div>
                                  </div>
                                  <button
                                    id={`toggle-fav-capster-${c.id}`}
                                    onClick={() => {
                                      toggleFavoriteCapster(c.id);
                                      toast.success(isFav ? 'Dihapus dari capster favorit.' : 'Ditambahkan ke capster favorit!');
                                    }}
                                    className={`p-1.5 rounded-lg shrink-0 ${isFav ? 'text-rose-500' : 'text-zinc-400 hover:text-rose-400'}`}
                                  >
                                    <Heart className={`w-4.5 h-4.5 ${isFav ? 'fill-current' : ''}`} />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Reviews Inside Shop */}
                        <div className="space-y-4">
                          <h3 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">Ulasan Pelanggan ({shopReviews.length})</h3>
                          <div className="space-y-3 max-h-80 overflow-y-auto divide-y divide-zinc-150 dark:divide-zinc-800/60">
                            {shopReviews.map((rev) => (
                              <div key={rev.id} className="pt-3 text-left">
                                <div className="flex justify-between items-start gap-4">
                                  <div className="flex items-center gap-2.5">
                                    <img src={rev.customerAvatar} className="w-8 h-8 rounded-full object-cover" />
                                    <div>
                                      <h4 className="font-bold text-xs text-zinc-800 dark:text-zinc-200">{rev.customerName}</h4>
                                      <span className="text-[10px] text-zinc-400">{rev.date} • Layanan: {rev.serviceName}</span>
                                    </div>
                                  </div>
                                  <StarRating rating={rev.rating} size={12} />
                                </div>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed italic">"{rev.comment}"</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Right Side: Booking Banner Widget, Hours */}
                      <div className="md:col-span-4 space-y-6">
                        {/* Direct booking shortcut block */}
                        <div className="bg-zinc-900 text-white p-5 rounded-2xl border border-zinc-800 text-center space-y-4 shadow-lg">
                          <div className="w-10 h-10 rounded-xl bg-amber-500 text-zinc-950 flex items-center justify-center font-bold mx-auto">
                            <Scissors className="w-5 h-5" />
                          </div>
                          <div className="space-y-1">
                            <h4 className="font-extrabold text-sm text-zinc-100">Cukur Rambut Tanpa Antre</h4>
                            <p className="text-[11px] text-zinc-400">Layanan antrean digital memastikan Anda datang dan dicukur secara instan.</p>
                          </div>
                          <button
                            id="details-book-now-btn"
                            onClick={handleStartBooking}
                            className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-black rounded-xl text-xs transition-colors"
                          >
                            Pesan Sekarang
                          </button>
                        </div>

                        {/* Operational Hours */}
                        <div className="bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-150 dark:border-zinc-800 p-5 rounded-2xl space-y-3 text-left">
                          <h4 className="font-extrabold text-xs text-zinc-600 dark:text-zinc-400 uppercase tracking-wider">Jam Operasional</h4>
                          <div className="space-y-2 text-xs">
                            {detailedShop.operationalHours.map((h: any, idx: number) => (
                              <div key={idx} className="flex justify-between items-center text-zinc-700 dark:text-zinc-300">
                                <span className="font-semibold">{h.day}</span>
                                <span className={h.isOpen ? 'font-bold' : 'text-rose-500 font-bold'}>
                                  {h.isOpen ? `${h.open} - ${h.close}` : 'Tutup'}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  // 2b. Multi-Step Booking Flow Form
                  <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-md">
                    
                    {/* Booking Header State representation */}
                    <div className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-800 pb-4 mb-6">
                      <div className="text-left">
                        <h2 className="text-lg font-black text-zinc-900 dark:text-white">Form Booking Online</h2>
                        <span className="text-xs text-amber-500 font-bold">{detailedShop.name}</span>
                      </div>
                      
                      {/* Step Indicator */}
                      <span className="text-xs font-extrabold bg-zinc-100 dark:bg-zinc-800 px-3 py-1.5 rounded-full">
                        Langkah {bookingStep} dari 5
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden mb-8">
                      <div className="bg-amber-500 h-full transition-all duration-300" style={{ width: `${(bookingStep / 5) * 100}%` }} />
                    </div>

                    <AnimatePresence mode="wait">
                      
                      {/* Step 1: Select Service */}
                      {bookingStep === 1 && (
                        <motion.div
                          key="step-1-service"
                          initial={{ opacity: 0, x: 15 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -15 }}
                          className="space-y-4 text-left"
                        >
                          <h3 className="font-black text-sm uppercase tracking-wider text-zinc-500 dark:text-zinc-400">PILIH LAYANAN PERAWATAN</h3>
                          <div className="grid grid-cols-1 gap-3">
                            {shopServices.map((service) => (
                              <button
                                key={service.id}
                                id={`booking-select-srv-${service.id}`}
                                onClick={() => handleSelectService(service)}
                                className={`p-4 rounded-2xl border text-left flex justify-between items-center transition-all ${
                                  selectedService?.id === service.id
                                    ? 'border-amber-500 bg-amber-500/5 shadow-sm'
                                    : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                                }`}
                              >
                                <div>
                                  <span className="text-[9px] bg-zinc-100 dark:bg-zinc-800 font-bold px-2 py-0.5 rounded text-zinc-500 dark:text-zinc-300 uppercase">{service.category}</span>
                                  <h4 className="font-bold text-sm text-zinc-800 dark:text-white mt-1">{service.name}</h4>
                                  <p className="text-xs text-zinc-400 mt-0.5 line-clamp-1">{service.description}</p>
                                  <span className="text-[10px] text-zinc-500 block mt-1">⏱️ {service.duration} Menit</span>
                                </div>
                                <div className="text-right shrink-0">
                                  <span className="text-sm font-black text-zinc-900 dark:text-zinc-100">Rp{(service.price ?? 0).toLocaleString('id-ID')}</span>
                                  <span className="block text-[10px] text-amber-500 font-bold mt-1">Pilih →</span>
                                </div>
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}

                      {/* Step 2: Select Capster */}
                      {bookingStep === 2 && (
                        <motion.div
                          key="step-2-capster"
                          initial={{ opacity: 0, x: 15 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -15 }}
                          className="space-y-4 text-left"
                        >
                          <div className="flex justify-between items-center">
                            <h3 className="font-black text-sm uppercase tracking-wider text-zinc-500 dark:text-zinc-400">PILIH CAPSTER (BARBER)</h3>
                            <button onClick={() => setBookingStep(1)} className="text-xs text-amber-500 hover:underline">Kembali</button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {shopCapsters.map((c) => (
                              <button
                                key={c.id}
                                id={`booking-select-cap-${c.id}`}
                                onClick={() => handleSelectCapster(c)}
                                className={`p-4 rounded-2xl border text-left flex justify-between items-center transition-all ${
                                  selectedCapster?.id === c.id
                                    ? 'border-amber-500 bg-amber-500/5 shadow-sm'
                                    : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <img src={c.avatar} alt={c.name} className="w-12 h-12 rounded-xl object-cover" />
                                  <div>
                                    <h4 className="font-bold text-sm text-zinc-800 dark:text-white">{c.name}</h4>
                                    <span className="text-[10px] text-zinc-400 block">{c.specialty}</span>
                                    <span className="text-[10px] text-amber-500 font-bold block mt-0.5">⭐ {c.rating}</span>
                                  </div>
                                </div>
                                <span className="text-xs text-amber-500 font-bold uppercase shrink-0">Pilih →</span>
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}

                      {/* Step 3: Select Date & Time */}
                      {bookingStep === 3 && (
                        <motion.div
                          key="step-3-datetime"
                          initial={{ opacity: 0, x: 15 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -15 }}
                          className="space-y-6 text-left"
                        >
                          <div className="flex justify-between items-center">
                            <h3 className="font-black text-sm uppercase tracking-wider text-zinc-500 dark:text-zinc-400">TENTUKAN TANGGAL & JAM</h3>
                            <button onClick={() => setBookingStep(2)} className="text-xs text-amber-500 hover:underline">Kembali</button>
                          </div>

                          {/* Date selection input */}
                          <div className="space-y-2">
                            <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400">PILIH TANGGAL KEDATANGAN</label>
                            <div className="relative">
                              <Calendar className="absolute left-3 top-3.5 w-4.5 h-4.5 text-zinc-400" />
                              <input
                                id="booking-date-input"
                                type="date"
                                required
                                value={bookingDate}
                                onChange={(e) => setBookingDate(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold"
                              />
                            </div>
                          </div>

                          {/* Time grid selection */}
                          <div className="space-y-3">
                            <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400">PILIH JAM SLOT KEDATANGAN</label>
                            <div className="grid grid-cols-4 gap-2">
                              {timeSlots.map((time) => (
                                <button
                                  key={time}
                                  id={`booking-select-time-${time}`}
                                  onClick={() => handleSelectTime(time)}
                                  className={`py-2.5 text-xs font-bold rounded-xl border transition-all ${
                                    bookingTime === time
                                      ? 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-black'
                                      : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50'
                                  }`}
                                >
                                  {time}
                                </button>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {/* Step 4: Summary & Promos */}
                      {bookingStep === 4 && (
                        <motion.div
                          key="step-4-promo"
                          initial={{ opacity: 0, x: 15 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -15 }}
                          className="space-y-6 text-left"
                        >
                          <div className="flex justify-between items-center">
                            <h3 className="font-black text-sm uppercase tracking-wider text-zinc-500 dark:text-zinc-400">RINGKASAN & KODE PROMO</h3>
                            <button onClick={() => setBookingStep(3)} className="text-xs text-amber-500 hover:underline">Kembali</button>
                          </div>

                          {/* Voucher Apply widget */}
                          <div className="bg-zinc-50 dark:bg-zinc-800/40 p-4 rounded-2xl border border-zinc-150 dark:border-zinc-850 space-y-3">
                            <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400">KODE PROMO / VOUCHER (OPSIONAL)</label>
                            <div className="flex gap-2">
                              <input
                                id="booking-promo-input"
                                type="text"
                                placeholder="CONTOH: BARBERNEW atau MEMBERMAX"
                                value={promoCode}
                                onChange={(e) => setPromoCode(e.target.value)}
                                className="flex-1 px-4 py-2 text-xs bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-extrabold uppercase"
                              />
                              <button
                                id="apply-promo-btn"
                                type="button"
                                onClick={handleApplyPromo}
                                className="bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-zinc-950 font-bold text-xs px-4 py-2 rounded-xl"
                              >
                                Pasang
                              </button>
                            </div>
                            <span className="block text-[10px] text-zinc-400 leading-normal">
                              Gunakan kutilan kode voucher global seperti <strong>BARBERNEW</strong> untuk diskon 20% bagi pendaftar baru, atau <strong>MEMBERMAX</strong> khusus Member.
                            </span>
                          </div>

                          {/* Checkout details Card */}
                          <div className="border border-zinc-100 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
                            <h4 className="font-bold text-xs text-zinc-500 uppercase tracking-wider">REKAP DETAIL TRANSAKSI</h4>
                            
                            <div className="space-y-2 text-xs sm:text-sm">
                              <div className="flex justify-between">
                                <span className="text-zinc-400">Barbershop</span>
                                <span className="font-bold text-zinc-800 dark:text-zinc-200">{detailedShop.name}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-zinc-400">Layanan</span>
                                <span className="font-bold text-zinc-800 dark:text-zinc-200">{selectedService?.name}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-zinc-400">Capster</span>
                                <span className="font-bold text-zinc-800 dark:text-zinc-200">{selectedCapster?.name}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-zinc-400">Jadwal Kedatangan</span>
                                <span className="font-bold text-zinc-800 dark:text-zinc-200">{bookingDate} Pukul {bookingTime}</span>
                              </div>
                            </div>

                            <hr className="border-zinc-100 dark:border-zinc-800" />

                            <div className="space-y-2 text-xs sm:text-sm">
                              <div className="flex justify-between">
                                <span className="text-zinc-400">Harga Layanan</span>
                                <span className="font-bold text-zinc-800 dark:text-zinc-200">Rp{(selectedService?.price ?? 0).toLocaleString('id-ID')}</span>
                              </div>
                              {appliedDiscount && appliedDiscount.amount > 0 && (
                                <div className="flex justify-between text-emerald-600 font-bold">
                                  <span>Potongan Diskon</span>
                                  <span>-Rp{(appliedDiscount.amount ?? 0).toLocaleString('id-ID')}</span>
                                </div>
                              )}
                              <div className="flex justify-between text-base font-black border-t border-zinc-100 dark:border-zinc-800 pt-3">
                                <span>TOTAL PEMBAYARAN</span>
                                <span className="text-amber-500">Rp{(appliedDiscount ? appliedDiscount.finalPrice : (selectedService?.price ?? 0)).toLocaleString('id-ID')}</span>
                              </div>
                            </div>
                          </div>

                          {/* Wallet info warning */}
                          <div className="bg-zinc-50 dark:bg-zinc-800/20 p-4 rounded-xl border border-zinc-150 dark:border-zinc-850 flex justify-between items-center">
                            <div className="text-left">
                              <span className="block text-[10px] text-zinc-400 uppercase font-semibold">Saldo Dompet Saya</span>
                              <span className="text-sm font-black text-zinc-800 dark:text-zinc-200">Rp{(currentUser?.balance ?? 0).toLocaleString('id-ID')}</span>
                            </div>
                            <span className="text-[10px] bg-emerald-500/10 text-emerald-500 font-bold px-2 py-1 rounded">Sistem BarberPay Aktif</span>
                          </div>

                          {/* Confirm Action */}
                          <button
                            id="confirm-booking-submit"
                            onClick={handleConfirmBooking}
                            className="w-full py-4.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-zinc-950 font-black rounded-xl text-xs sm:text-sm shadow-xl flex items-center justify-center gap-2"
                          >
                            <CreditCard className="w-5 h-5 shrink-0" />
                            Bayar & Selesaikan Booking
                          </button>
                        </motion.div>
                      )}

                      {/* Step 5: Success Ticket State */}
                      {isConfirmed && createdTicket && (
                        <motion.div
                          key="step-5-success"
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="space-y-6 text-center"
                        >
                          <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Check className="w-8 h-8 stroke-[3]" />
                          </div>

                          <div className="space-y-1">
                            <h3 className="text-xl font-black text-zinc-900 dark:text-white">Pemesanan Selesai Dibuat!</h3>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
                              Selamat! Transaksi pembayaran berhasil didebet otomatis. Saldo Anda telah terpotong dan tiket antrean Anda aktif.
                            </p>
                          </div>

                          {/* Virtual Ticket Represent */}
                          <div className="bg-zinc-50 dark:bg-zinc-950 p-6 rounded-3xl border border-zinc-150 dark:border-zinc-850 max-w-sm mx-auto space-y-4 shadow-sm text-left relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl" />
                            
                            <div className="flex justify-between items-center pb-3 border-b border-dashed border-zinc-200 dark:border-zinc-800">
                              <span className="text-[10px] font-black tracking-widest text-zinc-400 uppercase">TIKET ANTREAN</span>
                              <span className="text-[10px] bg-amber-500 text-zinc-950 font-black px-2 py-0.5 rounded-md">{createdTicket.bookingCode}</span>
                            </div>

                            <div className="text-center py-4">
                              <span className="block text-[10px] text-zinc-400 font-bold uppercase tracking-wider">NOMOR ANTRIAN DIGITAL</span>
                              <span className="text-5xl font-black text-amber-500 tracking-tight block mt-1">{createdTicket.queueNumber}</span>
                              <span className="text-[11px] font-bold text-zinc-500 mt-2 block">Dikerjakan oleh {createdTicket.capsterName}</span>
                            </div>

                            <hr className="border-dashed border-zinc-200 dark:border-zinc-800" />

                            <div className="space-y-2 text-xs">
                              <div className="flex justify-between">
                                <span className="text-zinc-400">Nama Pelanggan</span>
                                <span className="font-semibold text-zinc-800 dark:text-zinc-200">{createdTicket.customerName}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-zinc-400">Barbershop</span>
                                <span className="font-semibold text-zinc-800 dark:text-zinc-200">{createdTicket.barbershopName}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-zinc-400">Layanan</span>
                                <span className="font-semibold text-zinc-800 dark:text-zinc-200">{createdTicket.serviceName}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-zinc-400">Waktu Booking</span>
                                <span className="font-semibold text-zinc-800 dark:text-zinc-200">{createdTicket.date} - Pukul {createdTicket.time}</span>
                              </div>
                            </div>
                          </div>

                          <div className="pt-2 flex flex-col gap-2">
                            <button
                              id="success-go-dashboard"
                              onClick={handleBackToDashboard}
                              className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-zinc-950 font-bold rounded-xl text-xs sm:text-sm"
                            >
                              Masuk ke Dashboard Customer
                            </button>
                            <button
                              id="success-another-booking"
                              onClick={() => {
                                setIsConfirmed(false);
                                setIsBookingMode(false);
                                setDetailedShop(null);
                              }}
                              className="w-full py-2.5 text-xs text-zinc-500 dark:text-zinc-400 font-bold hover:bg-zinc-50 rounded-xl"
                            >
                              Pesan Barbershop Lainnya
                            </button>
                          </div>
                        </motion.div>
                      )}

                    </AnimatePresence>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Side: Map Viewer (Embedded as a persistent dashboard element!) */}
        <div className="lg:col-span-4 lg:sticky lg:top-28 h-auto lg:h-[650px] space-y-6">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-4.5 rounded-2xl shadow-xs text-left">
            <h3 className="font-black text-xs text-zinc-500 uppercase tracking-widest mb-3.5">PETA MITRA BARBERSHOP</h3>
            <div className="h-[300px] lg:h-[550px] rounded-xl overflow-hidden relative border border-zinc-100 dark:border-zinc-800">
              <MapComponent
                id="search-map-leaflet-component"
                barbershops={filteredShops}
                selectedShopId={detailedShop?.id}
                onSelectShop={(shop) => handleOpenDetails(shop)}
              />
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
