import { useEffect } from 'react';
import { useDb } from './hooks/useDb';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BottomNavigation from './components/BottomNavigation';
import { ToastContainer } from './components/Toast';
import { motion, AnimatePresence } from 'motion/react';

// Pages
import LandingPage from './pages/LandingPage';
import SearchMapPage from './pages/SearchMapPage';
import CustomerDashboard from './pages/CustomerDashboard';
import PartnerDashboard from './pages/PartnerDashboard';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  const { currentView, darkMode } = useDb();

  // Synchronize dark class on the HTML element for Tailwind CSS v4 support
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const renderView = () => {
    switch (currentView) {
      case 'landing':
        return <LandingPage />;
      case 'search_map':
        return <SearchMapPage />;
      case 'customer_dashboard':
        return <CustomerDashboard />;
      case 'partner_dashboard':
        return <PartnerDashboard />;
      case 'admin_dashboard':
        return <AdminDashboard />;
      default:
        return <LandingPage />;
    }
  };

  // Hide global footer on highly-interactive full-screen viewport pages for a professional UI feel
  const showFooter = currentView !== 'search_map' && currentView !== 'partner_dashboard' && currentView !== 'admin_dashboard';

  return (
    <div id="app-root" className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 font-sans transition-colors duration-200 flex flex-col overflow-x-hidden w-full max-w-full">
      {/* Dynamic role-based header */}
      <Navbar />

      {/* Main layout container */}
      <main id="main-content" className="flex-1 flex flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="flex-1 flex flex-col"
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Dynamic scannable startup footer */}
      {showFooter && <Footer />}

      {/* Mobile-only responsive bottom bar navigation */}
      <BottomNavigation />

      {/* Global rich animatable toast manager */}
      <ToastContainer />
    </div>
  );
}
