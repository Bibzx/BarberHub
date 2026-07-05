import { useEffect, useState } from 'react';
import { Scissors, Mail, MapPin, Phone, Github, Twitter, Instagram, Linkedin } from 'lucide-react';
import { toast } from './Toast';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [isApp, setIsApp] = useState(false);

  useEffect(() => {
    // 1. Check URL parameters
    const params = new URLSearchParams(window.location.search);
    const isAppParam = 
      params.get('app') === 'true' || 
      params.get('source') === 'app' || 
      params.get('platform') === 'android' || 
      params.get('platform') === 'ios';
    
    // 2. Check standalone display mode (PWA / Installed app)
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;

    // 3. Check Webview User Agent keyword
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isWebView = 
      userAgent.includes('wv') || 
      userAgent.includes('webview') || 
      userAgent.includes('barberhubapp') || 
      (userAgent.includes('android') && userAgent.includes('version/4.0'));

    // 4. Check if already downloaded previously
    const wasDownloaded = localStorage.getItem('barberhub_apk_downloaded') === 'true';

    if (isAppParam || isStandalone || isWebView || wasDownloaded) {
      setIsApp(true);
    }
  }, []);

  const handleAndroidDownload = () => {
    localStorage.setItem('barberhub_apk_downloaded', 'true');
    toast.success('Unduhan BarberHub Lite APK dimulai (~4.2MB). Versi APK ringan ini berjalan mulus di semua merk HP!');
    setTimeout(() => {
      setIsApp(true);
    }, 2000);
  };

  const handleIosDownload = () => {
    localStorage.setItem('barberhub_apk_downloaded', 'true');
    toast.success('Sistem iOS terdeteksi. Membuka profil instalasi PWA BarberHub iOS!');
    setTimeout(() => {
      setIsApp(true);
    }, 2000);
  };

  return (
    <footer id="main-footer" className="bg-zinc-950 text-zinc-400 border-t border-zinc-900 transition-colors duration-200 pt-16 pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Logo / Brand Info */}
          <div className={`${isApp ? 'md:col-span-6' : 'md:col-span-4'} space-y-4 transition-all duration-300`}>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500 text-zinc-950 flex items-center justify-center font-black text-base shadow-lg shadow-amber-500/20">
                <Scissors className="w-4.5 h-4.5 stroke-[2.5]" />
              </div>
              <span className="text-base font-black tracking-tight text-white">
                Barber<span className="text-amber-500">Hub</span>
              </span>
            </div>
            <p className="text-xs text-zinc-500 leading-relaxed max-w-sm">
              BarberHub adalah platform ekosistem booking dan manajemen barbershop terlengkap di Indonesia. Hubungkan jutaan customer dengan ratusan mitra barbershop dapper terpercaya.
            </p>
            <div className="space-y-2 text-xs text-zinc-500 pt-1">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-zinc-600 shrink-0" />
                <span>Jl. Senopati Raya No. 45, Kebayoran Baru, Jakarta Selatan</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-zinc-600 shrink-0" />
                <span>+62 812-3456-7890</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-zinc-600 shrink-0" />
                <span>support@barberhub.com</span>
              </div>
            </div>
          </div>

          {/* Customer Columns */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-black text-white uppercase tracking-wider">Untuk Customer</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-amber-500 transition-colors">Cari Barbershop</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-amber-500 transition-colors">Membership Program</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-amber-500 transition-colors">Promo & Voucher</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-amber-500 transition-colors">Referral Hub</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-amber-500 transition-colors">FAQ Pelanggan</a></li>
            </ul>
          </div>

          {/* Mitra Columns */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-black text-white uppercase tracking-wider">Untuk Mitra</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-amber-500 transition-colors">Daftar Mitra Barber</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-amber-500 transition-colors">SaaS BarberHub Pro</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-amber-500 transition-colors">Fitur Manajemen Kasir</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-amber-500 transition-colors">Biaya Komisi</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-amber-500 transition-colors">FAQ Barber Partner</a></li>
            </ul>
          </div>

          {/* Corporate Columns */}
          <div className={`${isApp ? 'md:col-span-2' : 'md:col-span-2'} space-y-3`}>
            <h4 className="text-xs font-black text-white uppercase tracking-wider">Legalitas</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-amber-500 transition-colors">Tentang Kami</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-amber-500 transition-colors">Kebijakan Privasi</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-amber-500 transition-colors">Syarat & Ketentuan</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-amber-500 transition-colors">Karir / Careers</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-amber-500 transition-colors">Pusat Bantuan</a></li>
            </ul>
          </div>

          {/* Downloads Column */}
          {!isApp && (
            <div className="md:col-span-2 space-y-4 transition-all duration-300">
              <h4 className="text-xs font-black text-white uppercase tracking-wider">Download Aplikasi</h4>
              <div className="space-y-2">
                <a 
                  href="/barberhub.apk" 
                  download="barberhub.apk"
                  onClick={handleAndroidDownload} 
                  className="block bg-zinc-900 border border-zinc-800 hover:border-zinc-700 p-2 rounded-xl transition-all flex items-center gap-2 group cursor-pointer"
                >
                  <div className="w-6 h-6 shrink-0 flex items-center justify-center">
                    <span className="text-lg">🤖</span>
                  </div>
                  <div className="text-left leading-tight">
                    <span className="block text-[8px] text-zinc-500 font-bold uppercase">Google Play</span>
                    <span className="text-[10px] text-zinc-300 font-bold group-hover:text-amber-500 transition-colors">Dapatkan di Android</span>
                  </div>
                </a>
                <a 
                  href="#" 
                  onClick={(e) => {
                    e.preventDefault();
                    handleIosDownload();
                  }} 
                  className="block bg-zinc-900 border border-zinc-800 hover:border-zinc-700 p-2 rounded-xl transition-all flex items-center gap-2 group cursor-pointer"
                >
                  <div className="w-6 h-6 shrink-0 flex items-center justify-center">
                    <span className="text-lg">🍏</span>
                  </div>
                  <div className="text-left leading-tight">
                    <span className="block text-[8px] text-zinc-500 font-bold uppercase">App Store</span>
                    <span className="text-[10px] text-zinc-300 font-bold group-hover:text-amber-500 transition-colors">Dapatkan di iOS</span>
                  </div>
                </a>
              </div>
            </div>
          )}

        </div>

        {/* Footer Bottom */}
        <div className="mt-12 pt-8 border-t border-zinc-900 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[11px] text-zinc-600">
            &copy; {currentYear} BarberHub Platform Inc. Seluruh Hak Cipta Dilindungi Undang-Undang.
          </p>
          <div className="flex gap-4">
            <a href="#" onClick={(e) => e.preventDefault()} className="text-zinc-600 hover:text-white transition-colors">
              <Instagram className="w-4.5 h-4.5" />
            </a>
            <a href="#" onClick={(e) => e.preventDefault()} className="text-zinc-600 hover:text-white transition-colors">
              <Twitter className="w-4.5 h-4.5" />
            </a>
            <a href="#" onClick={(e) => e.preventDefault()} className="text-zinc-600 hover:text-white transition-colors">
              <Github className="w-4.5 h-4.5" />
            </a>
            <a href="#" onClick={(e) => e.preventDefault()} className="text-zinc-600 hover:text-white transition-colors">
              <Linkedin className="w-4.5 h-4.5" />
            </a>
          </div>
        </div>

      </div>
    </footer>
  );
}
