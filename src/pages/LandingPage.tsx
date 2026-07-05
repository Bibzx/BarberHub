import React, { useState } from 'react';
import { useDb } from '../hooks/useDb';
import StarRating from '../components/StarRating';
import { toast } from '../components/Toast';
import { 
  Search, MapPin, Users, Award, ShieldCheck, Star, 
  ArrowRight, Check, Sparkles, TrendingUp, HelpCircle, 
  ChevronDown, BookOpen, Gift, Smartphone, Scissors
} from 'lucide-react';
import { motion } from 'motion/react';

export default function LandingPage() {
  const { barbershops, navigateTo } = useDb();
  
  // Search query
  const [searchQuery, setSearchQuery] = useState('');
  
  // FAQ state
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  // Top 4 popular barbershops based on rating
  const popularShops = [...barbershops]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 4);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateTo('search_map');
  };

  const openAuthModal = (mode: 'login' | 'register') => {
    const btnId = mode === 'login' ? 'nav-login-btn' : 'nav-register-btn';
    const btn = document.getElementById(btnId);
    if (btn) btn.click();
  };

  const faqData = [
    {
      q: 'Bagaimana cara melakukan booking online di BarberHub?',
      a: 'Sangat mudah! Buat akun terlebih dahulu, pilih barbershop dapper terdekat di peta, pilih layanan cukur serta capster andalan Anda, lalu tentukan waktu kedatangan. Nomor antrean Anda akan dibuat secara otomatis.'
    },
    {
      q: 'Apakah ada biaya tambahan saat memesan lewat aplikasi?',
      a: 'Tidak ada biaya tersembunyi! Semua harga layanan transparan dan sesuai dengan tarif resmi masing-masing barbershop mitra kami.'
    },
    {
      q: 'Bagaimana sistem koin loyalitas dan membership bekerja?',
      a: 'Setiap melakukan booking selesai, Anda mengumpulkan poin loyalitas. Ketika mengaktifkan membership BarberHub, poin Anda akan berlipat ganda sesuai level (Bronze, Silver, Gold, Platinum) dan membuka akses prioritas antrean serta voucher ulang tahun.'
    },
    {
      q: 'Saya pemilik barbershop, bagaimana cara mendaftar jadi mitra?',
      a: 'Klik tombol "Daftar Mitra" di pojok kanan atas, isi detail barbershop Anda, kelola layanan dan capster Anda di dashboard mitra khusus, dan barbershop Anda siap menerima booking digital dari ribuan pelanggan.'
    },
    {
      q: 'Apakah pemesanan bisa dibatalkan?',
      a: 'Tentu saja. Anda dapat membatalkan booking Anda melalui menu Riwayat Booking sebelum waktu pengerjaan dimulai, dan saldo Anda akan dikembalikan secara penuh dan aman.'
    }
  ];

  const blogPosts = [
    {
      title: 'Tren Model Rambut Pria Terpopuler 2026',
      desc: 'Mulai dari textured French Crop hingga Modern Pompadour, intip inspirasi potongan rambut pria terpopuler tahun ini.',
      date: '02 Juli 2026',
      readTime: '5 mnt baca',
      image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=400',
    },
    {
      title: '5 Cara Menjaga Rambut Tetap Sehat dan Berkilau',
      desc: 'Kebiasaan sepele yang bisa merusak akar rambut Anda dan bagaimana cara mengatasinya menggunakan hair tonic alami.',
      date: '28 Juni 2026',
      readTime: '4 mnt baca',
      image: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&q=80&w=400',
    },
    {
      title: 'Panduan Memilih Minyak Jenggot (Beard Oil) Terbaik',
      desc: 'Temukan cara menumbuhkan dan merawat brewok tebal, berkilau, dan bebas gatal dengan minyak esensial yang tepat.',
      date: '15 Juni 2026',
      readTime: '6 mnt baca',
      image: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&q=80&w=400',
    }
  ];

  return (
    <div id="landing-page" className="bg-white dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 transition-colors duration-200">
      
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-20 md:py-24 bg-slate-50 dark:bg-zinc-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Pane: Hero & Search with smooth slide-in */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }} 
              animate={{ opacity: 1, x: 0 }} 
              transition={{ duration: 0.6 }}
              className="lg:col-span-7 space-y-6 text-left"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/40 rounded-full text-left">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">Membership Priority Now Open</span>
              </div>
              
              <h1 className="text-5xl sm:text-6xl font-extrabold leading-[1.1] tracking-tight mb-6 text-zinc-900 dark:text-white font-display text-reveal-active">
                Gaya Maksimal, <br/>
                Tanpa <span className="text-amber-600 dark:text-amber-400 text-glow-active">Antre.</span>
              </h1>
              
              <p className="text-zinc-500 dark:text-zinc-400 text-lg mb-10 leading-relaxed max-w-md">
                Marketplace barbershop premium terbesar di Indonesia. Booking capster favoritmu dalam hitungan detik.
              </p>

              {/* Search Box Widget */}
              <form onSubmit={handleSearchSubmit} className="bg-white dark:bg-zinc-900 p-2 rounded-2xl shadow-xl shadow-zinc-200/50 dark:shadow-none border border-zinc-150 dark:border-zinc-800 flex flex-col sm:flex-row items-center gap-2 max-w-xl">
                <div className="flex-grow flex items-center px-4 gap-3 w-full">
                  <Search className="w-5 h-5 text-zinc-400 shrink-0" />
                  <input
                    id="hero-search-input"
                    type="text"
                    placeholder="Cari layanan atau barbershop..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-transparent border-none focus:outline-none focus:ring-0 text-sm w-full text-zinc-800 dark:text-zinc-100 outline-none"
                  />
                </div>
                <div className="hidden sm:block h-10 w-[1px] bg-zinc-200 dark:bg-zinc-800"></div>
                <div className="flex-shrink-0 px-4 hidden sm:flex items-center gap-2 text-zinc-500 dark:text-zinc-400 text-sm">
                  <MapPin className="w-4 h-4 text-zinc-400" />
                  <span>Jakarta Pusat</span>
                </div>
                <button
                  id="hero-search-submit"
                  type="submit"
                  className="w-full sm:w-auto bg-amber-500 hover:bg-amber-600 text-white dark:text-zinc-950 font-bold py-3.5 px-8 rounded-xl transition-all duration-200 shadow-lg shadow-amber-500/20 text-sm tracking-wide"
                >
                  Cari
                </button>
              </form>

              {/* Twin CTA Actions */}
              <div className="flex items-center gap-4 pt-2">
                <button
                  id="hero-partner-cta"
                  onClick={() => openAuthModal('register')}
                  className="text-xs sm:text-sm font-black text-zinc-650 dark:text-amber-400 hover:underline flex items-center gap-1.5"
                >
                  Tertarik menjadi mitra kami? Daftar Sekarang
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>

            {/* Right Pane: Preview Cards (Mockups from Design Theme) */}
            <div className="lg:col-span-5 relative flex items-center justify-center bg-slate-100/50 dark:bg-zinc-900/30 p-8 sm:p-12 rounded-3xl overflow-hidden border border-zinc-150/50 dark:border-zinc-800/50 min-h-[480px]">
              {/* Grid Decoration */}
              <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

              {/* Floating Card: Premium Shop */}
              <motion.div 
                initial={{ opacity: 0, y: 40, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.7, delay: 0.2 }}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                className="relative z-10 w-full max-w-[340px] bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl shadow-zinc-300/60 dark:shadow-none overflow-hidden border border-white dark:border-zinc-800/80 text-left"
              >
                <div className="h-44 bg-zinc-800 relative">
                  <img 
                    src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=400" 
                    alt="The Gentleman's Lounge" 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-85"
                  />
                  <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-bold">
                    ★ 4.9 (2k+ Reviews)
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-zinc-950/90 to-transparent">
                    <h3 className="text-white text-lg font-bold">The Gentleman's Lounge</h3>
                    <p className="text-zinc-300 text-[11px]">Sudirman, Jakarta • Buka Jam 09:00</p>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <p className="text-[9px] uppercase font-bold text-zinc-400 tracking-widest mb-0.5">Layanan Populer</p>
                      <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-100">Premium Haircut + Massage</p>
                    </div>
                    <div className="text-right">
                      <p className="text-base font-bold text-zinc-900 dark:text-zinc-50">Rp 150k</p>
                    </div>
                  </div>
                  <div className="flex gap-2 mb-5 items-center">
                    <div className="flex -space-x-2">
                      <div className="w-8 h-8 rounded-full bg-zinc-200 border-2 border-white dark:border-zinc-900 overflow-hidden">
                        <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100" className="object-cover w-full h-full" referrerPolicy="no-referrer" />
                      </div>
                      <div className="w-8 h-8 rounded-full bg-zinc-300 border-2 border-white dark:border-zinc-900 overflow-hidden">
                        <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100" className="object-cover w-full h-full" referrerPolicy="no-referrer" />
                      </div>
                      <div className="w-8 h-8 rounded-full bg-zinc-400 border-2 border-white dark:border-zinc-900 overflow-hidden">
                        <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100" className="object-cover w-full h-full" referrerPolicy="no-referrer" />
                      </div>
                    </div>
                    <div className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800/80 px-2 py-0.5 rounded">+8 Capster</div>
                  </div>
                  <button 
                    onClick={() => navigateTo('search_map')}
                    className="w-full py-3 bg-amber-500 text-white dark:text-zinc-950 font-bold rounded-2xl hover:bg-amber-600 transition-colors shadow-lg shadow-amber-500/10 text-xs"
                  >
                    Pesan Sekarang
                  </button>
                </div>
              </motion.div>

              {/* Membership Card Float */}
              <motion.div 
                initial={{ opacity: 0, x: 50, rotate: 12 }}
                animate={{ opacity: 1, x: 0, rotate: 6 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                whileHover={{ rotate: 3, scale: 1.05, transition: { duration: 0.2 } }}
                className="absolute top-8 right-3 sm:right-6 w-56 bg-gradient-to-br from-zinc-800 to-zinc-950 p-5 rounded-2xl shadow-xl border border-zinc-700/50 z-25 text-left"
              >
                <div className="flex justify-between items-start mb-8">
                  <div className="text-amber-500 font-bold italic tracking-tighter text-[11px]">PLATINUM</div>
                  <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center">
                     <div className="w-3.5 h-3.5 bg-amber-500 rounded-full opacity-50"></div>
                  </div>
                </div>
                <div className="mb-4">
                  <p className="text-[7px] text-zinc-400 uppercase tracking-widest font-bold">Member Name</p>
                  <p className="text-xs text-white font-mono mt-0.5">Daffa Ramadhan</p>
                </div>
                <div className="flex justify-between items-end">
                   <div className="text-[9px] text-amber-500 font-bold font-mono">BRHB-772910</div>
                   <div className="text-[8px] text-zinc-500">Exp: 12/26</div>
                </div>
              </motion.div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. Platform Statistics */}
      <section className="border-y border-zinc-200/60 dark:border-zinc-800 bg-white dark:bg-zinc-950/20 py-10 md:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            <div className="pt-4 lg:pt-0">
              <span className="block text-4xl font-extrabold text-zinc-900 dark:text-white font-display">500+</span>
              <span className="block text-[10px] uppercase tracking-widest font-bold text-zinc-450 dark:text-zinc-550 mt-2">Mitra Barbershop</span>
            </div>
            <div className="pt-4 lg:pt-0">
              <span className="block text-4xl font-extrabold text-zinc-900 dark:text-white font-display">20k+</span>
              <span className="block text-[10px] uppercase tracking-widest font-bold text-zinc-450 dark:text-zinc-550 mt-2">Pengguna Aktif</span>
            </div>
            <div className="pt-4 lg:pt-0">
              <span className="block text-4xl font-extrabold text-zinc-900 dark:text-white font-display">100+</span>
              <span className="block text-[10px] uppercase tracking-widest font-bold text-zinc-450 dark:text-zinc-550 mt-2">Kota Tercover</span>
            </div>
            <div className="pt-4 lg:pt-0">
              <span className="block text-4xl font-extrabold text-zinc-900 dark:text-white font-display">4.9★</span>
              <span className="block text-[10px] uppercase tracking-widest font-bold text-zinc-450 dark:text-zinc-550 mt-2">Review Pelanggan</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Populer Barbershops Section */}
      <section className="py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4">
            <div className="text-left">
              <span className="text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest">Rekomendasi Utama</span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white mt-1.5">
                Barbershop Populer Terfavorit
              </h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                Barbershop mitra terverifikasi dengan ulasan bintang tertinggi dari komunitas BarberHub.
              </p>
            </div>
            <button
              id="view-all-popular-shops"
              onClick={() => navigateTo('search_map')}
              className="group text-xs sm:text-sm font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 shrink-0"
            >
              Lihat semua di peta
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularShops.map((shop, idx) => (
              <motion.div
                key={shop.id}
                id={`popular-shop-card-${shop.id}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                whileHover={{ y: -8, transition: { duration: 0.2 } }}
                className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xs hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col group"
              >
                {/* Banner image */}
                <div className="h-44 relative overflow-hidden shrink-0">
                  <img
                    src={shop.banner}
                    alt={shop.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />
                  
                  {/* Rating badge */}
                  <div className="absolute top-3 right-3 bg-white/90 dark:bg-zinc-900/95 backdrop-blur-xs px-2 py-1 rounded-lg text-xs font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-1 shadow-md">
                    <Star className="w-3.5 h-3.5 fill-amber-500 stroke-amber-500" />
                    <span>{shop.rating}</span>
                  </div>

                  {shop.isVerified && (
                    <div className="absolute top-3 left-3 bg-amber-500 text-zinc-950 text-[9px] font-black tracking-widest uppercase px-2.5 py-1 rounded-lg shadow-md">
                      Verified
                    </div>
                  )}

                  {/* Logo overlay */}
                  <img
                    src={shop.logo}
                    alt={`${shop.name} logo`}
                    referrerPolicy="no-referrer"
                    className="absolute -bottom-4 left-4 w-12 h-12 rounded-xl border-2 border-white dark:border-zinc-900 object-cover bg-white shadow-md"
                  />
                </div>

                {/* Card Content */}
                <div className="p-5 pt-7 flex-1 flex flex-col text-left">
                  <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-50 line-clamp-1 group-hover:text-amber-500 transition-colors">
                    {shop.name}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 flex items-start gap-1 line-clamp-2 min-h-8">
                    <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-zinc-400" />
                    {shop.address}
                  </p>

                  <div className="flex items-center gap-1.5 mt-3.5">
                    <div className="flex gap-0.5">
                      {shop.facilities.slice(0, 3).map((f, idx) => (
                        <span key={idx} className="bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-300 text-[9px] font-bold px-2 py-0.5 rounded">
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/60 mt-4 flex items-center justify-between">
                    <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                      Buka • 09:00
                    </span>
                    <button
                      id={`book-popular-shop-${shop.id}`}
                      onClick={() => navigateTo('search_map')}
                      className="text-xs font-black text-amber-600 dark:text-amber-400 flex items-center gap-1 hover:underline"
                    >
                      Pesan Sekarang
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Trending Haircut Services */}
      <section className="bg-zinc-50 dark:bg-zinc-900/30 py-20 md:py-24 border-y border-zinc-100 dark:border-zinc-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest">Kategori Populer</span>
            <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white mt-2">
              Layanan Perawatan Pria Terpopuler
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">
              Nikmati spektrum penuh layanan dapper dari potong rambut tradisional hingga spa wajah mewah.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-150 dark:border-zinc-800 flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                <Scissors className="w-6 h-6" />
              </div>
              <div className="text-left">
                <h3 className="font-bold text-base text-zinc-900 dark:text-white">Classic Cuts & Fades</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Gunting rambut klasik, taper fade, buzz cut, hingga textured crops dengan standard steril tinggi.</p>
                <span className="text-xs font-extrabold text-amber-600 dark:text-amber-400 block mt-3">Mulai Rp50.000</span>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-150 dark:border-zinc-800 flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div className="text-left">
                <h3 className="font-bold text-base text-zinc-900 dark:text-white">Premium Shaving & Trimming</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Merapikan kumis & jenggot menggunakan straight razor tajam berlapis hot towel & shaving cream aromatik.</p>
                <span className="text-xs font-extrabold text-amber-600 dark:text-amber-400 block mt-3">Mulai Rp30.000</span>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-150 dark:border-zinc-800 flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="text-left">
                <h3 className="font-bold text-base text-zinc-900 dark:text-white">Men\'s Facial & Grooming</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Detoks kulit wajah menggunakan charcoal mask, coffee face scrub, serta relaksasi pijat leher terapeutik.</p>
                <span className="text-xs font-extrabold text-amber-600 dark:text-amber-400 block mt-3">Mulai Rp40.000</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Cara Kerja */}
      <section className="py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest">Sistem Alur</span>
            <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white mt-2">
              Bagaimana BarberHub Bekerja?
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">
              Nikmati alur transaksi cerdas dan mudah, baik bagi pelanggan maupun pemilik barbershop mitra.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            
            {/* Customer Flow */}
            <div className="space-y-8 text-left bg-zinc-50/50 dark:bg-zinc-900/10 p-6 sm:p-8 rounded-3xl border border-zinc-150 dark:border-zinc-800">
              <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
                <span className="w-2.5 h-6 bg-amber-500 rounded-sm"></span>
                Untuk Pelanggan (Customer)
              </h3>
              
              <div className="space-y-6">
                <div className="flex gap-4">
                  <span className="w-8 h-8 rounded-lg bg-zinc-900 dark:bg-zinc-800 text-white flex items-center justify-center font-bold text-sm shrink-0">1</span>
                  <div>
                    <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-150">Cari Barbershop Terdekat</h4>
                    <p className="text-xs text-zinc-500 mt-1">Gunakan fitur peta interaktif OpenStreetMap untuk mencari barbershop dapper terdekat di wilayah Anda.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <span className="w-8 h-8 rounded-lg bg-zinc-900 dark:bg-zinc-800 text-white flex items-center justify-center font-bold text-sm shrink-0">2</span>
                  <div>
                    <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-150">Pilih Capster & Layanan</h4>
                    <p className="text-xs text-zinc-500 mt-1">Pilih layanan cukur favorit Anda serta capster ahli andalan, tentukan tanggal serta jam kunjungan tanpa antre.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <span className="w-8 h-8 rounded-lg bg-zinc-900 dark:bg-zinc-800 text-white flex items-center justify-center font-bold text-sm shrink-0">3</span>
                  <div>
                    <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-150">Kunjungi & Bayar Praktis</h4>
                    <p className="text-xs text-zinc-500 mt-1">Datang sesuai jam pesanan, dapatkan nomor antrean otomatis, nikmati perawatan dapper, dan bayar dengan saldo digital.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Partner Flow */}
            <div className="space-y-8 text-left bg-zinc-50/50 dark:bg-zinc-900/10 p-6 sm:p-8 rounded-3xl border border-zinc-150 dark:border-zinc-800">
              <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
                <span className="w-2.5 h-6 bg-zinc-950 dark:bg-zinc-100 rounded-sm"></span>
                Untuk Mitra Barbershop (Partner)
              </h3>
              
              <div className="space-y-6">
                <div className="flex gap-4">
                  <span className="w-8 h-8 rounded-lg bg-zinc-900 dark:bg-zinc-800 text-white flex items-center justify-center font-bold text-sm shrink-0">1</span>
                  <div>
                    <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-150">Daftarkan Barbershop Anda</h4>
                    <p className="text-xs text-zinc-500 mt-1">Buat profil outlet lengkap, upload logo, banner dapper, lokasi koordinat, serta detail jam operasional.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <span className="w-8 h-8 rounded-lg bg-zinc-900 dark:bg-zinc-800 text-white flex items-center justify-center font-bold text-sm shrink-0">2</span>
                  <div>
                    <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-150">Konfigurasi Layanan & Capster</h4>
                    <p className="text-xs text-zinc-500 mt-1">Input seluruh list harga layanan potong rambut, kategori, serta kelola nama dan avatar capster Anda.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <span className="w-8 h-8 rounded-lg bg-zinc-900 dark:bg-zinc-800 text-white flex items-center justify-center font-bold text-sm shrink-0">3</span>
                  <div>
                    <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-150">Kelola Antrean & Terima Pendapatan</h4>
                    <p className="text-xs text-zinc-500 mt-1">Terima notifikasi booking masuk, lakukan konfirmasi, tambah walk-in antrean kasir, dan pantau grafik harian.</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 6. Membership Showcase */}
      <section className="bg-zinc-950 text-white py-20 md:py-24 overflow-hidden relative">
        {/* Glow backdrop */}
        <div className="absolute inset-0 bg-radial-to-br from-amber-500/10 via-transparent to-transparent opacity-60" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-black text-amber-400 uppercase tracking-widest">Program Loyalitas</span>
            <h2 className="text-2xl sm:text-3xl font-black text-white mt-1.5">
              Tingkatkan Level Member BarberHub
            </h2>
            <p className="text-sm text-zinc-400 mt-2">
              Daftar sebagai Member BarberHub secara gratis dan dapatkan keuntungan berlipat sesuai level keaktifan Anda.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Bronze Tier */}
            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl text-left flex flex-col justify-between min-h-80">
              <div>
                <span className="bg-amber-600/15 text-amber-500 text-[10px] font-black tracking-widest uppercase px-2.5 py-1 rounded-full">Level 1</span>
                <h3 className="text-xl font-black text-zinc-200 mt-3">Bronze Member</h3>
                <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">Level dasar otomatis bagi seluruh pengguna baru terdaftar.</p>
                <ul className="space-y-2 mt-5 text-xs text-zinc-400">
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-500 shrink-0" /> 1x Koin multiplier</li>
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Klaim voucher standar</li>
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Referral code aktif</li>
                </ul>
              </div>
              <span className="text-[10px] font-bold text-zinc-500 uppercase mt-4">Welcome Level</span>
            </div>

            {/* Silver Tier */}
            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl text-left flex flex-col justify-between min-h-80">
              <div>
                <span className="bg-zinc-400/15 text-zinc-300 text-[10px] font-black tracking-widest uppercase px-2.5 py-1 rounded-full">Level 2</span>
                <h3 className="text-xl font-black text-zinc-200 mt-3">Silver Member</h3>
                <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">Aktif setelah mengumpulkan total 1.000 Loyalty Points.</p>
                <ul className="space-y-2 mt-5 text-xs text-zinc-400">
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-500 shrink-0" /> 1.2x Koin multiplier</li>
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Cashback voucher 5%</li>
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Reminder potong rambut</li>
                </ul>
              </div>
              <span className="text-[10px] font-bold text-zinc-500 uppercase mt-4">Tingkat Menengah</span>
            </div>

            {/* Gold Tier */}
            <div className="bg-zinc-900 border-2 border-amber-500/50 p-6 rounded-2xl text-left flex flex-col justify-between min-h-80 relative">
              <span className="absolute -top-3 right-4 bg-amber-500 text-zinc-950 font-black text-[9px] px-2.5 py-0.5 rounded-full uppercase tracking-wider">Terpopuler</span>
              <div>
                <span className="bg-amber-500/20 text-amber-400 text-[10px] font-black tracking-widest uppercase px-2.5 py-1 rounded-full">Level 3</span>
                <h3 className="text-xl font-black text-amber-400 mt-3">Gold Member</h3>
                <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">Aktif setelah mengumpulkan total 2.500 Loyalty Points.</p>
                <ul className="space-y-2 mt-5 text-xs text-zinc-300">
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-500 shrink-0" /> 1.5x Koin multiplier</li>
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Priority Booking slot</li>
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Cashback voucher 10%</li>
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Gift voucher ulang tahun</li>
                </ul>
              </div>
              <span className="text-[10px] font-bold text-amber-500 uppercase mt-4">Pelanggan Setia</span>
            </div>

            {/* Platinum Tier */}
            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl text-left flex flex-col justify-between min-h-80">
              <div>
                <span className="bg-purple-600/15 text-purple-400 text-[10px] font-black tracking-widest uppercase px-2.5 py-1 rounded-full">Level 4</span>
                <h3 className="text-xl font-black text-zinc-200 mt-3">Platinum Member</h3>
                <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">Aktif setelah mengumpulkan total 5.000 Loyalty Points.</p>
                <ul className="space-y-2 mt-5 text-xs text-zinc-400">
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-500 shrink-0" /> 2.0x Koin multiplier</li>
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Jalur antrean VIP Prioritas</li>
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Cashback voucher 20%</li>
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Customer Support 24/7</li>
                </ul>
              </div>
              <span className="text-[10px] font-bold text-zinc-500 uppercase mt-4">Vip Status</span>
            </div>

          </div>
        </div>
      </section>

      {/* 7. Referral Section */}
      <section className="py-20 md:py-24 bg-linear-to-b from-transparent to-amber-500/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-8 md:p-12 shadow-sm flex flex-col md:flex-row items-center gap-8 md:gap-12">
            
            {/* Visual Code block representation */}
            <div className="w-full md:w-2/5 flex justify-center shrink-0">
              <div className="bg-zinc-50 dark:bg-zinc-950 p-6 rounded-2xl border border-zinc-150 dark:border-zinc-850 max-w-xs w-full text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/10 rounded-full blur-xl" />
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">KODE SAYA</span>
                <div className="text-2xl font-black text-amber-500 tracking-wider mt-2 py-2.5 px-4 bg-white dark:bg-zinc-900 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
                  BRHB-DEMO89
                </div>
                <p className="text-[10px] text-zinc-500 mt-3 leading-relaxed">Undang teman Anda & klaim bonus koin loyalitas.</p>
              </div>
            </div>

            {/* Referral Info */}
            <div className="text-left space-y-4">
              <span className="text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest flex items-center gap-1">
                <Gift className="w-4 h-4" />
                Saling Berbagi Hadiah
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white leading-tight">
                Bagikan Kebahagiaan, Klaim Saldo Rp25.000 Gratis!
              </h2>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Setiap pengguna baru yang mendaftar menggunakan kode referral unik Anda mendapatkan 100 koin awal. Ketika mereka menyelesaikan pesanan potong rambut pertamanya, Anda otomatis mendapatkan Rp25.000 saldo gratis dan bonus 500 koin loyalitas!
              </p>
              <div className="pt-2">
                <button
                  id="referral-learn-more"
                  onClick={() => openAuthModal('register')}
                  className="bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-zinc-950 font-black text-xs px-5 py-3 rounded-xl shadow-lg transition-all"
                >
                  Mulai Undang Teman
                </button>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 8. Testimonials Section */}
      <section className="py-20 md:py-24 border-y border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest">Testimoni</span>
            <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white mt-1.5">
              Suara Pelanggan BarberHub
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-150 dark:border-zinc-800 text-left flex flex-col justify-between">
              <div>
                <StarRating rating={5} />
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 italic mt-4 leading-relaxed">
                  "Sangat dimudahkan dengan BarberHub! Saya tidak perlu mengantre berjam-jam di barbershop lagi. Cukup pesan, datang tepat waktu, potong langsung selesai."
                </p>
              </div>
              <div className="flex items-center gap-3 pt-6 mt-6 border-t border-zinc-100 dark:border-zinc-800/60">
                <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100" className="w-10 h-10 rounded-xl object-cover" />
                <div>
                  <h4 className="font-bold text-xs text-zinc-800 dark:text-white">Aditya Pratama</h4>
                  <span className="text-[10px] text-zinc-400">Gold Member</span>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-150 dark:border-zinc-800 text-left flex flex-col justify-between">
              <div>
                <StarRating rating={5} />
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 italic mt-4 leading-relaxed">
                  "Menghubungkan salon saya ke BarberHub meningkatkan kunjungan pelanggan hingga 40%. Sistem SaaS dashboard kasirnya sangat rapi membantu rekap keuangan mingguan."
                </p>
              </div>
              <div className="flex items-center gap-3 pt-6 mt-6 border-t border-zinc-100 dark:border-zinc-800/60">
                <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100" className="w-10 h-10 rounded-xl object-cover" />
                <div>
                  <h4 className="font-bold text-xs text-zinc-800 dark:text-white">Budi Setiawan</h4>
                  <span className="text-[10px] text-zinc-400">Mitra Partner Jakarta</span>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-150 dark:border-zinc-800 text-left flex flex-col justify-between">
              <div>
                <StarRating rating={4.8} />
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 italic mt-4 leading-relaxed">
                  "Fitur petanya sangat keren, saya bisa menemukan barbershop dapper tersembunyi berfasilitas AC & kopi gratis di sekitar kosan saya. Saldo top-upnya juga praktis."
                </p>
              </div>
              <div className="flex items-center gap-3 pt-6 mt-6 border-t border-zinc-100 dark:border-zinc-800/60">
                <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100" className="w-10 h-10 rounded-xl object-cover" />
                <div>
                  <h4 className="font-bold text-xs text-zinc-800 dark:text-white">Kevin Sanjaya</h4>
                  <span className="text-[10px] text-zinc-400">Platinum Member</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. FAQ Section */}
      <section id="faq" className="py-20 md:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <span className="text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest">Pertanyaan Umum</span>
            <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white mt-1.5">
              Pusat Bantuan FAQ
            </h2>
          </div>

          <div className="space-y-3.5 text-left">
            {faqData.map((faq, index) => {
              const isOpen = activeFaq === index;
              return (
                <div
                  key={index}
                  id={`faq-item-${index}`}
                  className="bg-zinc-50 dark:bg-zinc-900/40 rounded-2xl border border-zinc-150 dark:border-zinc-800/80 overflow-hidden"
                >
                  <button
                    id={`faq-question-${index}`}
                    onClick={() => setActiveFaq(isOpen ? null : index)}
                    className="w-full px-6 py-4.5 flex justify-between items-center text-left font-bold text-sm sm:text-base text-zinc-800 dark:text-zinc-200 transition-colors"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`w-5 h-5 text-zinc-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-amber-500' : ''}`} />
                  </button>
                  {isOpen && (
                    <div id={`faq-answer-${index}`} className="px-6 pb-5 pt-1 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed border-t border-zinc-150/50 dark:border-zinc-800/50">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. Blog Section */}
      <section className="py-20 md:py-24 bg-zinc-50 dark:bg-zinc-900/10 border-t border-zinc-150 dark:border-zinc-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4">
            <div className="text-left">
              <span className="text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest">Inspirasi & Tips</span>
              <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white mt-1.5">
                Artikel Tren Rambut Pria
              </h2>
            </div>
            <button
              id="view-all-articles"
              onClick={() => toast.info('Blog lengkap akan segera hadir!')}
              className="group text-xs sm:text-sm font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 shrink-0"
            >
              Lihat semua artikel
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {blogPosts.map((post, index) => (
              <div
                key={index}
                id={`blog-card-${index}`}
                className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col"
              >
                <div className="h-48 overflow-hidden relative shrink-0">
                  <img src={post.image} className="w-full h-full object-cover" />
                  <div className="absolute top-3 left-3 bg-zinc-950/80 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-1 rounded">
                    {post.readTime}
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between text-left">
                  <div>
                    <span className="text-[10px] font-bold text-zinc-400">{post.date}</span>
                    <h3 className="font-extrabold text-sm sm:text-base text-zinc-800 dark:text-zinc-100 mt-2 hover:text-amber-500 transition-colors cursor-pointer">
                      {post.title}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 line-clamp-2">
                      {post.desc}
                    </p>
                  </div>
                  <button
                    id={`read-article-${index}`}
                    onClick={() => toast.info(`Membuka artikel: "${post.title}" (simulasi)`)}
                    className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1 hover:underline mt-4"
                  >
                    Baca Selengkapnya
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Final Mitra CTA */}
      <section className="bg-zinc-950 text-white py-16 md:py-20 relative overflow-hidden">
        {/* Visual elements */}
        <div className="absolute top-0 left-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl" />
        <div className="absolute bottom-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl" />

        <div className="max-w-4xl mx-auto px-4 text-center relative z-10 space-y-6">
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Kembangkan Bisnis Barbershop Anda Bersama BarberHub
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-2xl mx-auto">
            Dapatkan alat administrasi super canggih: antrean walk-in kasir terpadu, booking online 24/7, manajemen kehadiran capster otomatis, statistik performa, hingga loyalty campaign di satu platform handal.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-3 pt-3">
            <button
              id="final-partner-cta-register"
              onClick={() => openAuthModal('register')}
              className="w-full sm:w-auto bg-amber-500 hover:bg-amber-600 text-zinc-950 font-black px-8 py-3.5 rounded-xl shadow-lg shadow-amber-500/10 transition-colors text-sm"
            >
              Gabung Sebagai Mitra Pro
            </button>
            <button
              id="final-partner-cta-contact"
              onClick={() => toast.success('Tim marketing kami akan segera menghubungi email Anda!')}
              className="w-full sm:w-auto bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 px-8 py-3.5 rounded-xl font-bold transition-all text-sm"
            >
              Hubungi Tim Sales
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}
