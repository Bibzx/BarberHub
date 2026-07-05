import { getSeededData } from '../dummy-data/seed';
import { User, Barbershop, Capster, Service, Booking, Review, Voucher, Promo, Referral, Notification, AppBanner, BookingStatus } from '../types';

// Store structure
interface DbState {
  currentUser: User | null;
  users: User[];
  barbershops: Barbershop[];
  capsters: Capster[];
  services: Service[];
  bookings: Booking[];
  reviews: Review[];
  vouchers: Voucher[];
  promos: Promo[];
  referrals: Referral[];
  notifications: Notification[];
  appBanners: AppBanner[];
  favoriteShops: string[];
  favoriteCapsters: string[];
  currentView: string;
  viewParams: any;
  darkMode: boolean;
}

// Define initial empty state
let state: DbState = {
  currentUser: null,
  users: [],
  barbershops: [],
  capsters: [],
  services: [],
  bookings: [],
  reviews: [],
  vouchers: [],
  promos: [],
  referrals: [],
  notifications: [],
  appBanners: [],
  favoriteShops: [],
  favoriteCapsters: [],
  currentView: 'landing',
  viewParams: {},
  darkMode: false,
};

// Listeners for reactivity
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const notify = () => {
  listeners.forEach((l) => l());
};

// Load from Local Storage or Seed
const loadFromStorage = () => {
  try {
    const stored = localStorage.getItem('barberhub_db');
    if (stored) {
      state = { ...state, ...JSON.parse(stored) };
      // Fix broken shop logos if present in stored state
      let updated = false;
      const seeded = getSeededData();
      state.barbershops = state.barbershops.map((shop, idx) => {
        const seededShop = seeded.barbershops.find(s => s.id === shop.id);
        if (seededShop && (!shop.logo || shop.logo.includes('photo-157000') || shop.logo.includes('1570000000000'))) {
          updated = true;
          return { ...shop, logo: seededShop.logo };
        }
        return shop;
      });
      if (updated) {
        saveToStorage();
      }
    } else {
      // Seed data
      const seeded = getSeededData();
      state = {
        ...state,
        users: seeded.users,
        barbershops: seeded.barbershops,
        capsters: seeded.capsters,
        services: seeded.services,
        bookings: seeded.bookings,
        reviews: seeded.reviews,
        vouchers: seeded.vouchers,
        promos: seeded.promos,
        referrals: seeded.referrals,
        notifications: seeded.notifications,
        appBanners: seeded.appBanners,
        favoriteShops: [],
        favoriteCapsters: [],
        currentUser: null,
        currentView: 'landing',
        viewParams: {},
        darkMode: false,
      };
      saveToStorage();
    }
  } catch (e) {
    console.error('Failed to load storage', e);
  }
};

const saveToStorage = () => {
  try {
    localStorage.setItem('barberhub_db', JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save to storage', e);
  }
};

// Initialize
loadFromStorage();

// Database Action Layer (Business Logic)
export const dbStore = {
  getState() {
    return state;
  },

  subscribe,

  setDarkMode(darkMode: boolean) {
    state.darkMode = darkMode;
    saveToStorage();
    notify();
  },

  navigateTo(view: string, params: any = {}) {
    state.currentView = view;
    state.viewParams = params;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    saveToStorage();
    notify();
  },

  // Auth Operations
  registerUser(userData: Partial<User> & { referralCodeInput?: string }): { success: boolean; error?: string; user?: User } {
    const existing = state.users.find(u => u.email === userData.email);
    if (existing) {
      return { success: false, error: 'Email sudah terdaftar.' };
    }

    const referralCode = `BRHB-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const targetRole = userData.role || 'customer';
    const userId = targetRole === 'partner' ? `user-partner-${Date.now()}` : `user-cust-${Date.now()}`;
    
    const newUser: User = {
      id: userId,
      email: userData.email || '',
      password: userData.password || 'password123',
      name: userData.name || '',
      phone: userData.phone || '',
      role: targetRole,
      avatar: userData.avatar || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200`,
      balance: targetRole === 'partner' ? 500000 : 100000, // Welcome gift balance (500k for partner, 100k IDR for customer)
      points: userData.referralCodeInput ? 100 : 0, // Bonus points if referred
      membershipLevel: 'bronze',
      referralCode,
      referredBy: userData.referralCodeInput,
      isSuspended: false,
      isMember: false
    };

    // Auto-provision a default barbershop, capsters, and services if registering as a partner
    if (targetRole === 'partner') {
      const shopId = `shop-partner-${newUser.id}`;
      
      const newShop = {
        id: shopId,
        name: `Barbershop ${newUser.name}`,
        logo: `https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&q=80&w=200`,
        banner: `https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=800`,
        gallery: [
          'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=400',
          'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&q=80&w=400'
        ],
        address: 'Jl. Jenderal Sudirman No. 12, Jakarta Pusat',
        latitude: -6.2088 + (Math.random() * 0.04 - 0.02),
        longitude: 106.8456 + (Math.random() * 0.04 - 0.02),
        description: `Selamat datang di Barbershop ${newUser.name}! Kami menyediakan layanan potong rambut premium dengan kenyamanan maksimal dan capster profesional berpengalaman.`,
        facilities: ['AC', 'WiFi', 'Card / QRIS Payment', 'Soft Drinks', 'Parking Area'],
        operationalHours: [
          { day: 'Senin', open: '09:00', close: '21:00', isOpen: true },
          { day: 'Selasa', open: '09:00', close: '21:00', isOpen: true },
          { day: 'Rabu', open: '09:00', close: '21:00', isOpen: true },
          { day: 'Kamis', open: '09:00', close: '21:00', isOpen: true },
          { day: 'Jumat', open: '09:00', close: '22:00', isOpen: true },
          { day: 'Sabtu', open: '08:00', close: '22:00', isOpen: true },
          { day: 'Minggu', open: '08:00', close: '20:00', isOpen: true }
        ],
        rating: 5.0,
        reviewCount: 0,
        partnerId: newUser.id,
        isVerified: false // Admin can verify later
      };
      state.barbershops.push(newShop);

      // Create default capsters
      const capster1 = {
        id: `capster-${shopId}-1`,
        barbershopId: shopId,
        name: 'Aris Capster',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
        rating: 4.8,
        specialty: 'Classic Cut, Modern Pompadour',
        isAvailable: true
      };
      const capster2 = {
        id: `capster-${shopId}-2`,
        barbershopId: shopId,
        name: 'Doni Capster',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
        rating: 4.9,
        specialty: 'Fade Cut, Shaving expert',
        isAvailable: true
      };
      state.capsters.push(capster1, capster2);

      // Create default services
      const srv1 = {
        id: `service-${shopId}-1`,
        barbershopId: shopId,
        name: 'Signature Haircut',
        category: 'Haircut',
        price: 60000,
        duration: 35,
        description: 'Potong rambut premium, cuci rambut dengan shampoo, pijat kepala rileks, handuk hangat, dan styling pomade/wax.',
        image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=200'
      };
      const srv2 = {
        id: `service-${shopId}-2`,
        barbershopId: shopId,
        name: 'Gentlemen Grooming & Shave',
        category: 'Shaving',
        price: 45000,
        duration: 25,
        description: 'Pencukuran kumis & jenggot dengan pisau steril hangat, pijatan wajah, krim cukur premium anti-iritasi, serta cold compress.',
        image: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&q=80&w=200'
      };
      const srv3 = {
        id: `service-${shopId}-3`,
        barbershopId: shopId,
        name: 'Hair Spa & Scalp Massage',
        category: 'Treatment',
        price: 50000,
        duration: 30,
        description: 'Perawatan rambut dengan hair spa krim, pemijatan kulit kepala melancarkan sirkulasi, dan hair tonic penyegar.',
        image: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&q=80&w=200'
      };
      state.services.push(srv1, srv2, srv3);
    }

    // Handle referral tracking
    if (userData.referralCodeInput) {
      const referrer = state.users.find(u => u.referralCode === userData.referralCodeInput);
      if (referrer && referrer.id !== newUser.id) {
        // Add pending referral entry
        const newRef: Referral = {
          id: `ref-${Date.now()}`,
          referrerId: referrer.id,
          refereeId: newUser.id,
          refereeName: newUser.name,
          code: referrer.referralCode,
          status: 'pending',
          rewardType: 'points',
          rewardValue: 500, // 500 points reward when booking completed
          date: new Date().toISOString().split('T')[0]
        };
        state.referrals.push(newRef);
        
        // Notify referrer
        this.addNotification(
          referrer.id,
          'Teman Bergabung Menggunakan Kode Anda!',
          `${newUser.name} telah bergabung menggunakan kode referral Anda. Reward akan aktif setelah pesanan pertama mereka selesai.`,
          'info'
        );
      }
    }

    state.users.push(newUser);
    state.currentUser = newUser;
    saveToStorage();
    notify();
    return { success: true, user: newUser };
  },

  loginUser(email: string, password?: string): { success: boolean; error?: string; user?: User } {
    const user = state.users.find(u => u.email === email);
    if (!user) {
      return { success: false, error: 'Akun tidak ditemukan.' };
    }
    if (user.isSuspended) {
      return { success: false, error: 'Akun Anda sedang ditangguhkan (suspend).' };
    }
    // For local storage mock, we accept passwords or default password123
    state.currentUser = user;
    saveToStorage();
    notify();
    return { success: true, user };
  },

  logout() {
    state.currentUser = null;
    state.currentView = 'landing';
    state.viewParams = {};
    saveToStorage();
    notify();
  },

  updateUserProfile(id: string, updates: Partial<User>) {
    state.users = state.users.map(u => u.id === id ? { ...u, ...updates } : u);
    if (state.currentUser && state.currentUser.id === id) {
      state.currentUser = { ...state.currentUser, ...updates };
    }
    saveToStorage();
    notify();
  },

  upgradeToMember(userId: string): boolean {
    const user = state.users.find(u => u.id === userId);
    if (user) {
      user.isMember = true;
      user.membershipLevel = 'bronze';
      user.points = (user.points || 0) + 200; // Bonus points for membership joining!
      
      if (state.currentUser && state.currentUser.id === userId) {
        state.currentUser.isMember = true;
        state.currentUser.membershipLevel = 'bronze';
        state.currentUser.points = user.points;
      }
      
      this.addNotification(
        userId,
        'Selamat bergabung di Member BarberHub!',
        'Anda telah resmi menjadi Member Bronze. Nikmati Cashback, Priority Booking, dan Loyalty Points.',
        'membership'
      );
      saveToStorage();
      notify();
      return true;
    }
    return false;
  },

  // Booking Operations
  createBooking(bookingData: {
    barbershopId: string;
    serviceId: string;
    capsterId: string;
    date: string;
    time: string;
    voucherCode?: string;
  }): { success: boolean; error?: string; booking?: Booking } {
    if (!state.currentUser) {
      return { success: false, error: 'Silakan login terlebih dahulu.' };
    }

    const shop = state.barbershops.find(b => b.id === bookingData.barbershopId);
    const service = state.services.find(s => s.id === bookingData.serviceId);
    const capster = state.capsters.find(c => c.id === bookingData.capsterId);

    if (!shop || !service || !capster) {
      return { success: false, error: 'Data barbershop, layanan, atau capster tidak valid.' };
    }

    // Apply voucher calculation
    let finalPrice = service.price;
    if (bookingData.voucherCode) {
      const voucher = state.vouchers.find(v => v.code === bookingData.voucherCode && (v.barbershopId === 'global' || v.barbershopId === shop.id));
      if (voucher) {
        if (voucher.isMemberOnly && !state.currentUser.isMember) {
          return { success: false, error: 'Voucher ini khusus untuk Member BarberHub.' };
        }
        if (service.price >= voucher.minPurchase) {
          if (voucher.discountType === 'percentage') {
            const disc = (service.price * voucher.discountValue) / 100;
            finalPrice -= voucher.maxDiscount ? Math.min(disc, voucher.maxDiscount) : disc;
          } else {
            finalPrice -= voucher.discountValue;
          }
          finalPrice = Math.max(0, finalPrice);
        } else {
          return { success: false, error: 'Minimum pembelian voucher belum terpenuhi.' };
        }
      } else {
        return { success: false, error: 'Voucher tidak valid.' };
      }
    }

    // Check balance
    if (state.currentUser.balance < finalPrice) {
      return { success: false, error: 'Saldo Anda tidak mencukupi. Silakan top up profil terlebih dahulu.' };
    }

    // Deduct user balance
    state.currentUser.balance -= finalPrice;
    state.users = state.users.map(u => u.id === state.currentUser?.id ? { ...u, balance: u.balance - finalPrice } : u);

    const bookingId = `booking-${Date.now()}`;
    const code = `BRHB-${Math.floor(100000 + Math.random() * 900000)}`;
    const queueNum = `A-${Math.floor(Math.random() * 20 + 1).toString().padStart(2, '0')}`;

    const newBooking: Booking = {
      id: bookingId,
      bookingCode: code,
      queueNumber: queueNum,
      customerId: state.currentUser.id,
      customerName: state.currentUser.name,
      barbershopId: shop.id,
      barbershopName: shop.name,
      serviceId: service.id,
      serviceName: service.name,
      servicePrice: finalPrice,
      capsterId: capster.id,
      capsterName: capster.name,
      date: bookingData.date,
      time: bookingData.time,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    state.bookings.push(newBooking);
    
    // Add Notification
    this.addNotification(
      state.currentUser.id,
      'Booking Berhasil Dibuat!',
      `Booking Anda di ${shop.name} untuk layanan ${service.name} pada ${bookingData.date} pukul ${bookingData.time} sedang menunggu konfirmasi mitra.`,
      'booking'
    );

    // Notify Partner
    const partnerId = shop.partnerId;
    this.addNotification(
      partnerId,
      'Ada Booking Baru!',
      `Pelanggan ${state.currentUser.name} telah memesan layanan ${service.name} untuk ${bookingData.date} pukul ${bookingData.time}.`,
      'booking'
    );

    saveToStorage();
    notify();
    return { success: true, booking: newBooking };
  },

  cancelBooking(bookingId: string): boolean {
    const booking = state.bookings.find(b => b.id === bookingId);
    if (!booking) return false;
    
    // Refund balance if customer cancels
    if (booking.status === 'pending' || booking.status === 'confirmed') {
      const refundUser = state.users.find(u => u.id === booking.customerId);
      if (refundUser) {
        refundUser.balance += booking.servicePrice;
        if (state.currentUser && state.currentUser.id === refundUser.id) {
          state.currentUser.balance = refundUser.balance;
        }
      }
    }

    booking.status = 'cancelled';
    
    this.addNotification(
      booking.customerId,
      'Booking Dibatalkan',
      `Booking Anda di ${booking.barbershopName} telah berhasil dibatalkan. Saldo telah dikembalikan.`,
      'booking'
    );

    saveToStorage();
    notify();
    return true;
  },

  updateBookingStatus(bookingId: string, status: BookingStatus): boolean {
    const booking = state.bookings.find(b => b.id === bookingId);
    if (!booking) return false;

    booking.status = status;

    if (status === 'confirmed') {
      this.addNotification(
        booking.customerId,
        'Booking Dikonfirmasi!',
        `Kabar baik! Booking Anda di ${booking.barbershopName} telah dikonfirmasi. Pastikan Anda datang tepat waktu. Nomor antrean Anda adalah ${booking.queueNumber}.`,
        'booking'
      );
    } else if (status === 'completed') {
      // Award loyalty points & handle referral rewards
      const customer = state.users.find(u => u.id === booking.customerId);
      if (customer) {
        let earnedPoints = Math.floor(booking.servicePrice / 1000); // 1 point per 1000 IDR
        
        // Multiplier based on membership level
        if (customer.isMember) {
          if (customer.membershipLevel === 'silver') earnedPoints = Math.floor(earnedPoints * 1.2);
          else if (customer.membershipLevel === 'gold') earnedPoints = Math.floor(earnedPoints * 1.5);
          else if (customer.membershipLevel === 'platinum') earnedPoints = Math.floor(earnedPoints * 2);
        }
        
        customer.points = (customer.points || 0) + earnedPoints;
        
        // Re-leveling logic
        if (customer.isMember) {
          if (customer.points >= 5000) customer.membershipLevel = 'platinum';
          else if (customer.points >= 2500) customer.membershipLevel = 'gold';
          else if (customer.points >= 1000) customer.membershipLevel = 'silver';
        }

        if (state.currentUser && state.currentUser.id === customer.id) {
          state.currentUser.points = customer.points;
          state.currentUser.membershipLevel = customer.membershipLevel;
        }

        // Notify client
        this.addNotification(
          booking.customerId,
          'Layanan Selesai & Poin Diterima!',
          `Terima kasih telah berkunjung ke ${booking.barbershopName}. Anda mendapatkan ${earnedPoints} Loyalty Points BarberHub. Silakan berikan ulasan Anda!`,
          'membership'
        );

        // Check if referee's first booking is complete
        const referralEntry = state.referrals.find(r => r.refereeId === customer.id && r.status === 'pending');
        if (referralEntry) {
          referralEntry.status = 'completed';
          
          // Reward Referrer
          const referrerUser = state.users.find(u => u.id === referralEntry.referrerId);
          if (referrerUser) {
            referrerUser.points = (referrerUser.points || 0) + 500; // 500 points
            referrerUser.balance += 25000; // Rp25,000 cash balance
            
            this.addNotification(
              referrerUser.id,
              'Hadiah Referral Aktif!',
              `Selamat! Teman Anda ${customer.name} telah menyelesaikan booking pertamanya. Anda mendapatkan Rp25.000 saldo gratis dan 500 points!`,
              'membership'
            );
          }

          // Reward Referee
          customer.balance += 15000; // Rp15,000 bonus cash balance
          if (state.currentUser && state.currentUser.id === customer.id) {
            state.currentUser.balance = customer.balance;
          }
          this.addNotification(
            customer.id,
            'Bonus Referral Pertama Selesai!',
            'Anda mendapatkan bonus Rp15.000 saldo gratis karena menyelesaikan booking pertama dengan kode referral.',
            'membership'
          );
        }
      }
    } else if (status === 'cancelled') {
      // Refund balance
      const refundUser = state.users.find(u => u.id === booking.customerId);
      if (refundUser) {
        refundUser.balance += booking.servicePrice;
        if (state.currentUser && state.currentUser.id === refundUser.id) {
          state.currentUser.balance = refundUser.balance;
        }
      }
      this.addNotification(
        booking.customerId,
        'Booking Ditolak Mitra',
        `Maaf, booking Anda di ${booking.barbershopName} ditolak oleh mitra. Saldo Anda telah kami kembalikan sepenuhnya.`,
        'booking'
      );
    }

    saveToStorage();
    notify();
    return true;
  },

  submitReview(bookingId: string, rating: number, comment: string): boolean {
    const booking = state.bookings.find(b => b.id === bookingId);
    if (!booking) return false;

    booking.rating = rating;
    booking.review = comment;

    // Create Review Entry
    const newReview: Review = {
      id: `review-${Date.now()}`,
      barbershopId: booking.barbershopId,
      customerName: booking.customerName,
      customerAvatar: state.currentUser?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
      rating,
      comment,
      date: new Date().toISOString().split('T')[0],
      serviceName: booking.serviceName
    };

    state.reviews.unshift(newReview);

    // Recalculate barbershop rating
    const shop = state.barbershops.find(b => b.id === booking.barbershopId);
    if (shop) {
      const shopReviews = state.reviews.filter(r => r.barbershopId === shop.id);
      const totalRating = shopReviews.reduce((sum, r) => sum + r.rating, 0);
      shop.rating = Number((totalRating / shopReviews.length).toFixed(1));
      shop.reviewCount = shopReviews.length;
    }

    saveToStorage();
    notify();
    return true;
  },

  // Favorites
  toggleFavoriteShop(shopId: string) {
    const idx = state.favoriteShops.indexOf(shopId);
    if (idx > -1) {
      state.favoriteShops.splice(idx, 1);
    } else {
      state.favoriteShops.push(shopId);
    }
    saveToStorage();
    notify();
  },

  toggleFavoriteCapster(capsterId: string) {
    const idx = state.favoriteCapsters.indexOf(capsterId);
    if (idx > -1) {
      state.favoriteCapsters.splice(idx, 1);
    } else {
      state.favoriteCapsters.push(capsterId);
    }
    saveToStorage();
    notify();
  },

  partnerToggleSubscription(userId: string): { success: boolean; error?: string } {
    const user = state.users.find(u => u.id === userId);
    if (!user) {
      return { success: false, error: 'User tidak ditemukan.' };
    }
    
    const isCurrentlySubscribed = !!user.isSubscribed;
    if (isCurrentlySubscribed) {
      user.isSubscribed = false;
      user.subscriptionType = 'regular';
      if (state.currentUser && state.currentUser.id === userId) {
        state.currentUser.isSubscribed = false;
        state.currentUser.subscriptionType = 'regular';
      }
      this.addNotification(
        userId,
        'Langganan Dihentikan',
        'Anda telah menonaktifkan status langganan Premium. Fitur-fitur premium barbershop Anda kini dibatasi ke standar.',
        'membership'
      );
      saveToStorage();
      notify();
      return { success: true };
    } else {
      const cost = 150000;
      if (user.balance < cost) {
        return { 
          success: false, 
          error: `Saldo BarberPay tidak cukup. Biaya langganan Premium adalah Rp${cost.toLocaleString('id-ID')}/bulan. Saldo Anda saat ini Rp${user.balance.toLocaleString('id-ID')}. Silakan top up saldo terlebih dahulu!` 
        };
      }
      
      user.balance -= cost;
      user.isSubscribed = true;
      user.subscriptionType = 'premium';
      if (state.currentUser && state.currentUser.id === userId) {
        state.currentUser.balance = user.balance;
        state.currentUser.isSubscribed = true;
        state.currentUser.subscriptionType = 'premium';
      }
      this.addNotification(
        userId,
        'Selamat! Anda Kini Mitra Premium 💈',
        'Langganan Premium aktif! Akses fitur lengkap, analitik interaktif, kelola voucher tanpa batas, dan capster/layanan ekstra tanpa batas.',
        'membership'
      );
      saveToStorage();
      notify();
      return { success: true };
    }
  },

  // Partner specific CRUD operations
  updateBarbershopProfile(shopId: string, updates: Partial<Barbershop>) {
    state.barbershops = state.barbershops.map(s => s.id === shopId ? { ...s, ...updates } : s);
    saveToStorage();
    notify();
  },

  addCapster(capster: Omit<Capster, 'id' | 'rating'>): Capster {
    const newCapster: Capster = {
      ...capster,
      id: `capster-${Date.now()}`,
      rating: 4.8
    };
    state.capsters.push(newCapster);
    saveToStorage();
    notify();
    return newCapster;
  },

  updateCapster(capsterId: string, updates: Partial<Capster>) {
    state.capsters = state.capsters.map(c => c.id === capsterId ? { ...c, ...updates } : c);
    saveToStorage();
    notify();
  },

  deleteCapster(capsterId: string) {
    state.capsters = state.capsters.filter(c => c.id !== capsterId);
    saveToStorage();
    notify();
  },

  addService(service: Omit<Service, 'id'>): Service {
    const newService: Service = {
      ...service,
      id: `service-${Date.now()}`
    };
    state.services.push(newService);
    saveToStorage();
    notify();
    return newService;
  },

  updateService(serviceId: string, updates: Partial<Service>) {
    state.services = state.services.map(s => s.id === serviceId ? { ...s, ...updates } : s);
    saveToStorage();
    notify();
  },

  deleteService(serviceId: string) {
    state.services = state.services.filter(s => s.id !== serviceId);
    saveToStorage();
    notify();
  },

  addWalkInCustomer(shopId: string, name: string, phone: string, serviceId: string, capsterId: string): Booking {
    const shop = state.barbershops.find(b => b.id === shopId);
    const service = state.services.find(s => s.id === serviceId);
    const capster = state.capsters.find(c => c.id === capsterId);

    const bookingId = `booking-walk-${Date.now()}`;
    const code = `WALK-${Math.floor(100000 + Math.random() * 900000)}`;
    const queueNum = `W-${Math.floor(Math.random() * 20 + 1).toString().padStart(2, '0')}`;

    const newBooking: Booking = {
      id: bookingId,
      bookingCode: code,
      queueNumber: queueNum,
      customerId: `walkin-${Date.now()}`,
      customerName: name + ' (Walk-in)',
      barbershopId: shopId,
      barbershopName: shop?.name || 'Walk-in',
      serviceId: serviceId,
      serviceName: service?.name || 'Layanan Kustom',
      servicePrice: service?.price || 50000,
      capsterId: capsterId,
      capsterName: capster?.name || 'Bebas',
      date: new Date().toISOString().split('T')[0],
      time: new Date().toTimeString().split(' ')[0].substring(0, 5),
      status: 'confirmed',
      createdAt: new Date().toISOString()
    };

    state.bookings.push(newBooking);
    saveToStorage();
    notify();
    return newBooking;
  },

  addPromo(promo: Omit<Promo, 'id'>) {
    const newPromo = { ...promo, id: `p-${Date.now()}` };
    state.promos.push(newPromo);
    saveToStorage();
    notify();
    return newPromo;
  },

  addVoucher(voucher: Omit<Voucher, 'id' | 'usedCount'>) {
    const newVoucher = { ...voucher, id: `v-${Date.now()}` };
    state.vouchers.push(newVoucher);
    saveToStorage();
    notify();
    return newVoucher;
  },

  deleteVoucher(voucherId: string) {
    state.vouchers = state.vouchers.filter(v => v.id !== voucherId);
    saveToStorage();
    notify();
  },

  // Admin Platform CRUD operations
  adminToggleVerifyMitra(shopId: string) {
    const shop = state.barbershops.find(s => s.id === shopId);
    if (shop) {
      shop.isVerified = !shop.isVerified;
      
      const partner = state.users.find(u => u.id === shop.partnerId);
      if (partner) {
        this.addNotification(
          partner.id,
          shop.isVerified ? 'Mitra Terverifikasi!' : 'Status Verifikasi Diubah',
          shop.isVerified 
            ? `Selamat! Barbershop Anda (${shop.name}) telah diverifikasi oleh tim BarberHub.` 
            : `Status verifikasi Barbershop Anda (${shop.name}) ditinjau ulang oleh tim BarberHub.`,
          'info'
        );
      }
      
      saveToStorage();
      notify();
    }
  },

  adminToggleSuspendUser(userId: string) {
    const user = state.users.find(u => u.id === userId);
    if (user) {
      user.isSuspended = !user.isSuspended;
      saveToStorage();
      notify();
    }
  },

  adminAddAppBanner(banner: Omit<AppBanner, 'id'>) {
    const newBanner = { ...banner, id: `ban-${Date.now()}` };
    state.appBanners.push(newBanner);
    saveToStorage();
    notify();
    return newBanner;
  },

  adminToggleBannerActive(bannerId: string) {
    state.appBanners = state.appBanners.map(b => b.id === bannerId ? { ...b, active: !b.active } : b);
    saveToStorage();
    notify();
  },

  addNotification(userId: string, title: string, message: string, type: 'info' | 'booking' | 'membership' | 'promo' = 'info') {
    const newNotif: Notification = {
      id: `notif-${Date.now()}-${Math.random()}`,
      userId,
      title,
      message,
      date: new Date().toISOString().replace('T', ' ').substring(0, 19),
      isRead: false,
      type
    };
    state.notifications.unshift(newNotif);
    saveToStorage();
    notify();
  },

  markNotificationsRead(userId: string) {
    state.notifications = state.notifications.map(n => n.userId === userId ? { ...n, isRead: true } : n);
    saveToStorage();
    notify();
  },

  topUpBalance(userId: string, amount: number): boolean {
    const user = state.users.find(u => u.id === userId);
    if (user) {
      user.balance += amount;
      if (state.currentUser && state.currentUser.id === userId) {
        state.currentUser.balance = user.balance;
      }
      this.addNotification(
        userId,
        'Top Up Saldo Berhasil!',
        `Selamat! Saldo BarberPay Anda telah bertambah sebesar Rp${(amount ?? 0).toLocaleString('id-ID')}.`,
        'info'
      );
      saveToStorage();
      notify();
      return true;
    }
    return false;
  }
};
