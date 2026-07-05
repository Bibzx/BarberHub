import { useDb } from '../hooks/useDb';
import { Home, Search, Calendar, Award, User } from 'lucide-react';

export default function BottomNavigation() {
  const { currentUser, currentView, navigateTo } = useDb();

  // Only render for customer/guests
  if (currentUser && currentUser.role !== 'customer') return null;

  const getActiveTab = () => {
    if (currentView === 'landing') return 'home';
    if (currentView === 'search_map') return 'search';
    if (currentView === 'customer_dashboard') return 'dashboard';
    return 'home';
  };

  const activeTab = getActiveTab();

  const handleNav = (tab: 'home' | 'search' | 'bookings' | 'referral' | 'profile') => {
    if (!currentUser) {
      if (tab === 'home') navigateTo('landing');
      else if (tab === 'search') navigateTo('search_map');
      else {
        // Trigger login on other tabs
        navigateTo('landing');
        setTimeout(() => {
          const authBtn = document.getElementById('nav-login-btn');
          if (authBtn) authBtn.click();
        }, 100);
      }
      return;
    }

    // Customer navigation paths
    if (tab === 'home') {
      navigateTo('customer_dashboard');
    } else if (tab === 'search') {
      navigateTo('search_map');
    } else if (tab === 'bookings') {
      navigateTo('customer_dashboard', { activeTab: 'bookings' });
    } else if (tab === 'referral') {
      navigateTo('customer_dashboard', { activeTab: 'membership' });
    } else if (tab === 'profile') {
      navigateTo('customer_dashboard', { activeTab: 'profile' });
    }
  };

  return (
    <div id="mobile-bottom-nav" className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-t border-zinc-150 dark:border-zinc-800/80 px-2 py-2 flex justify-around items-center shadow-xl">
      <button
        id="bottom-nav-home"
        onClick={() => handleNav('home')}
        className={`flex flex-col items-center justify-center w-14 py-1.5 rounded-xl transition-all ${
          activeTab === 'home' && currentView !== 'search_map'
            ? 'text-amber-500 font-bold scale-105'
            : 'text-zinc-400 dark:text-zinc-500'
        }`}
      >
        <Home className="w-5 h-5 stroke-[2]" />
        <span className="text-[10px] mt-1 font-medium">Home</span>
      </button>

      <button
        id="bottom-nav-search"
        onClick={() => handleNav('search')}
        className={`flex flex-col items-center justify-center w-14 py-1.5 rounded-xl transition-all ${
          currentView === 'search_map'
            ? 'text-amber-500 font-bold scale-105'
            : 'text-zinc-400 dark:text-zinc-500'
        }`}
      >
        <Search className="w-5 h-5 stroke-[2]" />
        <span className="text-[10px] mt-1 font-medium">Cari</span>
      </button>

      <button
        id="bottom-nav-bookings"
        onClick={() => handleNav('bookings')}
        className="flex flex-col items-center justify-center w-14 py-1.5 rounded-xl transition-all text-zinc-400 dark:text-zinc-500 active:text-amber-500"
      >
        <Calendar className="w-5 h-5 stroke-[2]" />
        <span className="text-[10px] mt-1 font-medium">Booking</span>
      </button>

      <button
        id="bottom-nav-membership"
        onClick={() => handleNav('referral')}
        className="flex flex-col items-center justify-center w-14 py-1.5 rounded-xl transition-all text-zinc-400 dark:text-zinc-500 active:text-amber-500"
      >
        <Award className="w-5 h-5 stroke-[2]" />
        <span className="text-[10px] mt-1 font-medium">Rewards</span>
      </button>

      <button
        id="bottom-nav-profile"
        onClick={() => handleNav('profile')}
        className="flex flex-col items-center justify-center w-14 py-1.5 rounded-xl transition-all text-zinc-400 dark:text-zinc-500 active:text-amber-500"
      >
        <User className="w-5 h-5 stroke-[2]" />
        <span className="text-[10px] mt-1 font-medium">Profil</span>
      </button>
    </div>
  );
}
