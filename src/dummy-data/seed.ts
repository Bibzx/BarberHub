import { Barbershop, Capster, Service, User, Booking, Review, Voucher, Promo, Notification, Referral, AppBanner, MembershipLevel, OperationalHour, BookingStatus } from '../types';

// Helper to generate a random number between min and max
const randomRange = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomChoice = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

// Generate consistent data
export function getSeededData() {
  const categories = ['Haircut', 'Shaving', 'Styling', 'Treatments', 'Kids & Seniors'];
  
  const barbershopNames = [
    'The Gentleman\'s Lounge', 'Barberia Premium', 'Gold Cut Studio', 'Vintage Grooming Co.',
    'Razor & Blade', 'Hairstylist Elite', 'The Classic Pompadour', 'Urban Clippers',
    'Hairstory Barbershop', 'Apex Male Salon', 'Sharp & Co. Barbers', 'The Shave Cave',
    'Dapper & Co.', 'Crown & Throne', 'Bold & Brazen Barbers', 'Gentlemen\'s Choice',
    'Modern Grooming Lab', 'The Rusty Razor', 'Royal Cuts Lounge', 'Legacy Barbershop'
  ];

  const cityStreets = [
    'Jl. Sudirman No. 12', 'Jl. Gatot Subroto No. 45', 'Jl. Kemang Raya No. 89', 'Jl. Senopati No. 23',
    'Jl. Asia Afrika No. 102', 'Jl. Dago No. 15', 'Jl. Margonda Raya No. 67', 'Jl. Gading Serpong No. 12',
    'Jl. Pluit Indah No. 4A', 'Jl. Boulevard Kelapa Gading No. 18', 'Jl. HR Rasuna Said No. 56', 'Jl. Panjang No. 3',
    'Jl. Radio Dalam No. 99', 'Jl. Pondok Indah No. 14', 'Jl. Casablanca No. 88', 'Jl. Satrio No. 21',
    'Jl. Kebon Jeruk No. 34', 'Jl. Tanjung Duren No. 10', 'Jl. Tomang Raya No. 112', 'Jl. Palmerah No. 5'
  ];

  const facilitiesList = [
    'AC', 'WiFi', 'Premium Coffee & Drinks', 'Snacks', 'TV / Netflix', 
    'VIP Room', 'Card / QRIS Payment', 'Parking Area', 'Kid Friendly', 'Music Playlists'
  ];

  const serviceTemplates = [
    { name: 'Classic Haircut', category: 'Haircut', priceMin: 50000, priceMax: 90000, duration: 40, desc: 'Gunting rambut klasik dengan pijatan kepala ringan, hot towel, dan styling pomade.' },
    { name: 'Beard Trim & Shave', category: 'Shaving', priceMin: 30000, priceMax: 60000, duration: 30, desc: 'Merapikan jenggot dan kumis menggunakan straight razor dan krim cukur premium.' },
    { name: 'Premium Hair Spa', category: 'Treatments', priceMin: 80000, priceMax: 130000, duration: 50, desc: 'Perawatan rambut rontok dan ketombe, termasuk cuci rambut dan pijatan kepala rileks.' },
    { name: 'Gentleman Hair Coloring', category: 'Styling', priceMin: 120000, priceMax: 250000, duration: 90, desc: 'Pewarnaan rambut trendi atau penutupan uban dengan produk berkualitas tinggi.' },
    { name: 'Hot Towel Shave', category: 'Shaving', priceMin: 40000, priceMax: 70000, duration: 30, desc: 'Cukur bersih dengan relaksasi handuk hangat dan aftershave lotion dingin.' },
    { name: 'Kids Haircut', category: 'Kids & Seniors', priceMin: 40000, priceMax: 70000, duration: 35, desc: 'Cukur rambut anak-anak (di bawah 12 tahun) oleh capster ramah anak.' },
    { name: 'Hair Wash & Styling', category: 'Styling', priceMin: 25000, priceMax: 45000, duration: 20, desc: 'Cuci bersih, blower kering, dan penataan gaya rambut menggunakan clay atau wax.' },
    { name: 'Ear Candle Therapy', category: 'Treatments', priceMin: 40000, priceMax: 60000, duration: 25, desc: 'Terapi lilin telinga untuk membersihkan kotoran telinga dan relaksasi pikiran.' },
    { name: 'Face Scrub & Mask', category: 'Treatments', priceMin: 50000, priceMax: 90000, duration: 30, desc: 'Pembersihan sel kulit mati wajah menggunakan scrub kopi alami dan masker Charcoal.' },
    { name: 'Full Grooming Package', category: 'Haircut', priceMin: 150000, priceMax: 220000, duration: 80, desc: 'Paket lengkap: Classic Haircut + Shaving + Ear Candle + Face Massage + Cold Drink.' }
  ];

  const capsterNames = [
    'Budi', 'Andi', 'Rian', 'Eko', 'Doni', 'Fajar', 'Toni', 'Roni', 'Agus', 'Hendra',
    'Irfan', 'Dedi', 'Yanto', 'Gery', 'Adit', 'Rio', 'Niko', 'Bayu', 'Gilang', 'Robby'
  ];

  const customerNamesList = [
    'Aditya Pratama', 'Bambang Wijaya', 'Chandra Kirana', 'Daniel Setiawan', 'Edo Raharjo',
    'Farhan Syah', 'Guntur Wibowo', 'Hadi Sucipto', 'Indra Lesmana', 'Joko Susilo',
    'Kevin Sanjaya', 'Lukman Hakim', 'Mahendra Putra', 'Naufal Alamsyah', 'Oki Saputra',
    'Panji Asmoro', 'Rian Hidayat', 'Soni Wijaya', 'Taufik Hidayat', 'Umar Syarif',
    'Viko Hardi', 'Wahyu Hidayat', 'Yudha Pratama', 'Zaki Anwar', 'Aris Munandar',
    'Dimas Anggara', 'Ferry Salim', 'Gunawan Wibisono', 'Heri Prasetyo', 'Iqbal Ramadhan',
    'Jefri Nichol', 'Kiki Mahendra', 'Luthfi Hasan', 'Miko Amarta', 'Nico Siahaan',
    'Oscar Lawalata', 'Putra Siregar', 'Rendy Pandugo', 'Satria Baja', 'Tommy Kurniawan',
    'Vino G. Bastian', 'Willy Dozan', 'Yusuf Mansur', 'Zulkifli Hasan', 'Achmad Albar',
    'Baim Wong', 'Christian Sugiono', 'Darius Sinathrya', 'Fachri Albar', 'Gading Marten'
  ];

  const reviewComments = [
    'Potongan rapi sekali, capsternya sangat teliti dan ramah. Recommended!',
    'Tempatnya bersih, wangi, ber-AC dingin, dan dapat kopi gratis. Sempurna!',
    'Mencoba Hot Towel Shave di sini, rasanya luar biasa rileks. Kulit jadi segar.',
    'Pengerjaan agak sedikit lama karena antre, tapi hasilnya sangat memuaskan.',
    'Sangat ramah untuk anak-anak, anak saya tidak menangis saat dicukur di sini.',
    'Harga terjangkau untuk layanan se-premium ini. Langganan baru saya!',
    'Capsternya jago mengarahkan gaya yang cocok dengan bentuk muka saya.',
    'Lokasinya strategis, mudah ditemukan, parkir luas, dan pembayarannya gampang.',
    'Kombinasi antara pijatan kepala dan hair wash-nya bikin ngantuk karena rileks banget.',
    'Pelayanannya top markotop, handuk bersih dan peralatan steril.',
    'Barbershop terbaik di kota ini! Pelayanan profesional bintang 5.',
    'Tempat super dapper, estetik, cocok sambil foto-foto.'
  ];

  // Images pool
  const barbershopBanners = [
    'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&q=80&w=800'
  ];

  const barbershopLogos = [
    'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&q=80&w=150',
    'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=150',
    'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&q=80&w=150',
    'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&q=80&w=150',
    'https://images.unsplash.com/photo-1517832606299-7ae9b720a186?auto=format&fit=crop&q=80&w=150',
    'https://images.unsplash.com/photo-1501612780327-45045538702b?auto=format&fit=crop&q=80&w=150',
    'https://images.unsplash.com/photo-1605497746444-ac92d533fc7a?auto=format&fit=crop&q=80&w=150',
    'https://images.unsplash.com/photo-1634480256802-7cb5b451f99a?auto=format&fit=crop&q=80&w=150',
    'https://images.unsplash.com/photo-1512864084360-7c0c4d0a0845?auto=format&fit=crop&q=80&w=150',
    'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&q=80&w=150'
  ];

  const capsterAvatars = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
    'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&q=80&w=200',
    'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200'
  ];

  // 1. Generate 50 Customers
  const users: User[] = [];
  
  // Static Admin
  users.push({
    id: 'user-admin',
    email: 'admin@barberhub.com',
    name: 'Admin BarberHub',
    phone: '081234567800',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200',
    balance: 500000,
    points: 1500,
    membershipLevel: 'platinum',
    referralCode: 'BRHB-ADMIN1',
    isSuspended: false,
    isMember: true
  });

  // Static Partners (linked to some barbershops)
  for (let i = 1; i <= 5; i++) {
    const isPrem = i % 2 !== 0; // Partner 1, 3, 5 are premium by default
    users.push({
      id: `user-partner-${i}`,
      email: `partner${i}@barberhub.com`,
      name: `Partner Barber ${i}`,
      phone: `08112233440${i}`,
      role: 'partner',
      avatar: capsterAvatars[i - 1],
      balance: 1200000,
      points: 200,
      membershipLevel: 'bronze',
      referralCode: `BRHB-PARTN${i}`,
      isSuspended: false,
      isMember: false,
      isSubscribed: isPrem,
      subscriptionType: isPrem ? 'premium' : 'regular'
    });
  }

  // 50 Customers
  for (let i = 1; i <= 50; i++) {
    const isMember = i <= 25; // 50% are members
    const levels: MembershipLevel[] = ['bronze', 'silver', 'gold', 'platinum'];
    const level = isMember ? levels[(i % 4)] : 'bronze';
    
    users.push({
      id: `user-cust-${i}`,
      email: i === 1 ? 'user@barberhub.com' : `customer${i}@gmail.com`, // customer1 is "user@barberhub.com" for easy login
      name: customerNamesList[i - 1] || `Customer ${i}`,
      phone: `081234567${i.toString().padStart(3, '0')}`,
      role: 'customer',
      avatar: `https://images.unsplash.com/photo-${1500000000000 + (i * 100000)}?auto=format&fit=crop&q=80&w=200` || capsterAvatars[i % 5],
      balance: randomRange(50000, 300000),
      points: isMember ? randomRange(100, 2500) : 0,
      membershipLevel: level,
      referralCode: `BRHB-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      referredBy: i > 10 && i % 3 === 0 ? `BRHB-ADMIN1` : undefined,
      isSuspended: false,
      isMember: isMember
    });
  }

  // 2. Generate 20 Barbershops
  const barbershops: Barbershop[] = [];
  const capsters: Capster[] = [];
  const services: Service[] = [];
  const reviews: Review[] = [];

  // Jakarta/Bandung relative coordinates for realism in maps
  const baseLat = -6.2088; // Jakarta
  const baseLng = 106.8456;

  for (let i = 1; i <= 20; i++) {
    const shopId = `shop-${i}`;
    const pId = `user-partner-${(i % 5) + 1}`; // Distribute among partners
    
    const latOffset = (i * 0.015 - 0.15);
    const lngOffset = (i * -0.012 + 0.12);

    const activeHours: OperationalHour[] = [
      { day: 'Senin', open: '09:00', close: '21:00', isOpen: true },
      { day: 'Selasa', open: '09:00', close: '21:00', isOpen: true },
      { day: 'Rabu', open: '09:00', close: '21:00', isOpen: true },
      { day: 'Kamis', open: '09:00', close: '21:00', isOpen: true },
      { day: 'Jumat', open: '09:00', close: '22:00', isOpen: true },
      { day: 'Sabtu', open: '08:00', close: '22:00', isOpen: true },
      { day: 'Minggu', open: '08:00', close: '20:00', isOpen: i % 4 !== 0 }, // closed on sunday for some
    ];

    const chosenFacilities = facilitiesList.filter(() => Math.random() > 0.35);
    if (chosenFacilities.length < 3) {
      chosenFacilities.push('AC', 'WiFi', 'Card / QRIS Payment');
    }

    const shopBanner = barbershopBanners[i % barbershopBanners.length];
    const shopLogo = barbershopLogos[i % barbershopLogos.length];

    barbershops.push({
      id: shopId,
      name: barbershopNames[i - 1],
      logo: shopLogo,
      banner: shopBanner,
      gallery: [
        'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=400',
        'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&q=80&w=400',
        'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&q=80&w=400',
        'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&q=80&w=400'
      ],
      address: `${cityStreets[i - 1]}, DKI Jakarta`,
      latitude: baseLat + latOffset,
      longitude: baseLng + lngOffset,
      description: `BarberHub Partner - ${barbershopNames[i - 1]} adalah barbershop premium yang menyediakan layanan cukur rambut kelas atas dengan capster bersertifikat, suasana yang nyaman dan maskulin, serta kebersihan alat yang dijamin steril. Nikmati pelayanan terbaik dari kami dengan harga terjangkau.`,
      facilities: chosenFacilities,
      operationalHours: activeHours,
      rating: 4.0 + (i % 10) * 0.1, // Rating is between 4.0 and 4.9
      reviewCount: 10 + i * 2, // Dummy count
      partnerId: pId,
      isVerified: i % 4 !== 0 // 75% verified
    });

    // 2a. Generate at least 5 Capsters per shop
    for (let c = 1; c <= 5; c++) {
      const capId = `capster-${shopId}-${c}`;
      capsters.push({
        id: capId,
        barbershopId: shopId,
        name: `${randomChoice(capsterNames)} Barber`,
        avatar: capsterAvatars[(c - 1) % capsterAvatars.length],
        rating: 4.2 + (c % 8) * 0.1,
        specialty: c === 1 ? 'Classic Fade Expert' : c === 2 ? 'Beard Grooming master' : 'All-Around Haircut',
        isAvailable: true
      });
    }

    // 2b. Generate at least 10 Services per shop
    serviceTemplates.forEach((t, idx) => {
      services.push({
        id: `service-${shopId}-${idx + 1}`,
        barbershopId: shopId,
        name: t.name,
        category: t.category,
        price: randomRange(t.priceMin, t.priceMax),
        duration: t.duration,
        description: t.desc,
        image: barbershopBanners[idx % barbershopBanners.length]
      });
    });

    // 2c. Generate 10 Reviews per shop (Total = 200 reviews!)
    for (let r = 1; r <= 10; r++) {
      const custIdx = randomRange(0, 49);
      const customer = users.filter(u => u.role === 'customer')[custIdx];
      const serviceIndex = (r - 1) % serviceTemplates.length;
      reviews.push({
        id: `review-${shopId}-${r}`,
        barbershopId: shopId,
        customerName: customer ? customer.name : 'Pelanggan Setia',
        customerAvatar: customer ? customer.avatar : capsterAvatars[0],
        rating: randomRange(4, 5),
        comment: randomChoice(reviewComments),
        date: `2026-06-${randomRange(10, 28).toString().padStart(2, '0')}`,
        serviceName: serviceTemplates[serviceIndex].name
      });
    }
  }

  // 3. Generate 100 Bookings across past, present, future
  const bookings: Booking[] = [];
  const statusOptions: BookingStatus[] = ['completed', 'completed', 'completed', 'cancelled', 'confirmed', 'pending'];
  
  const customerList = users.filter(u => u.role === 'customer');

  for (let b = 1; b <= 100; b++) {
    const shop = barbershops[b % barbershops.length];
    const shopServices = services.filter(s => s.barbershopId === shop.id);
    const shopCapsters = capsters.filter(c => c.barbershopId === shop.id);
    const service = shopServices[b % shopServices.length] || shopServices[0];
    const capster = shopCapsters[b % shopCapsters.length] || shopCapsters[0];
    const customer = customerList[b % customerList.length] || customerList[0];

    const year = '2026';
    const month = b <= 80 ? '06' : '07'; // Most completed in June, some pending in July
    const day = randomRange(1, 15).toString().padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    
    let status: BookingStatus = 'completed';
    if (month === '07') {
      status = b % 3 === 0 ? 'pending' : 'confirmed';
    } else if (b % 10 === 0) {
      status = 'cancelled';
    }

    bookings.push({
      id: `booking-${b}`,
      bookingCode: `BRHB-${(100000 + b).toString()}`,
      queueNumber: `A-${(b % 15 + 1).toString().padStart(2, '0')}`,
      customerId: customer.id,
      customerName: customer.name,
      barbershopId: shop.id,
      barbershopName: shop.name,
      serviceId: service.id,
      serviceName: service.name,
      servicePrice: service.price,
      capsterId: capster.id,
      capsterName: capster.name,
      date: dateStr,
      time: `${randomRange(9, 19).toString().padStart(2, '0')}:00`,
      status: status,
      rating: status === 'completed' ? randomRange(4, 5) : undefined,
      review: status === 'completed' ? randomChoice(reviewComments) : undefined,
      createdAt: `${dateStr} 08:30:00`
    });
  }

  // 4. Dummy Vouchers
  const vouchers: Voucher[] = [
    { id: 'v-1', barbershopId: 'global', code: 'BARBERNEW', discountType: 'percentage', discountValue: 20, minPurchase: 50000, maxDiscount: 20000, expiryDate: '2026-12-31', isMemberOnly: false },
    { id: 'v-2', barbershopId: 'global', code: 'MEMBERMAX', discountType: 'percentage', discountValue: 30, minPurchase: 80000, maxDiscount: 50000, expiryDate: '2026-12-31', isMemberOnly: true },
    { id: 'v-3', barbershopId: 'global', code: 'CUT15K', discountType: 'fixed', discountValue: 15000, minPurchase: 60000, expiryDate: '2026-12-31', isMemberOnly: false },
    { id: 'v-4', barbershopId: 'shop-1', code: 'GENTS10', discountType: 'percentage', discountValue: 10, minPurchase: 40000, maxDiscount: 10000, expiryDate: '2026-09-30', isMemberOnly: false },
    { id: 'v-5', barbershopId: 'shop-2', code: 'BARBERIA25', discountType: 'fixed', discountValue: 25000, minPurchase: 100000, expiryDate: '2026-09-30', isMemberOnly: false }
  ];

  // 5. Dummy Promos
  const promos: Promo[] = [
    { id: 'p-1', barbershopId: 'global', title: 'Grooming Weekend Hemat 20%', description: 'Potongan rambut & cuci gratis diskon up to 20% khusus Sabtu-Minggu pagi.', image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=600', code: 'WEEKEND20', discount: '20%' },
    { id: 'p-2', barbershopId: 'global', title: 'Loyalty Cashback 30%', description: 'Dapatkan saldo cashback koin loyalitas hingga 30.000 koin untuk member Gold & Platinum.', image: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&q=80&w=600', code: 'LOYAL30', discount: '30%' },
    { id: 'p-3', barbershopId: 'global', title: 'Undangan Potong Ulang', description: 'Sudah 3 minggu belum cukur rambut? Nikmati diskon Rp15.000 agar penampilan tetap prima!', image: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&q=80&w=600', code: 'CUKURAGAIN', discount: 'Rp 15.000' }
  ];

  // 6. Dummy Referrals
  const referrals: Referral[] = [
    { id: 'ref-1', referrerId: 'user-admin', refereeId: 'user-cust-3', refereeName: 'Chandra Kirana', code: 'BRHB-ADMIN1', status: 'completed', rewardType: 'points', rewardValue: 500, date: '2026-06-15' },
    { id: 'ref-2', referrerId: 'user-cust-1', refereeId: 'user-cust-4', refereeName: 'Daniel Setiawan', code: 'BRHB-CUST1', status: 'pending', rewardType: 'voucher', rewardValue: 25000, date: '2026-06-28' },
    { id: 'ref-3', referrerId: 'user-cust-2', refereeId: 'user-cust-5', refereeName: 'Edo Raharjo', code: 'BRHB-CUST2', status: 'completed', rewardType: 'cashback', rewardValue: 15000, date: '2026-06-20' }
  ];

  // 7. Dummy Notifications
  const notifications: Notification[] = [
    { id: 'notif-1', userId: 'user-cust-1', title: 'Booking Berhasil Dikonfirmasi!', message: 'Selamat! Booking Anda di The Gentleman\'s Lounge telah dikonfirmasi untuk tanggal 05 Juli pukul 10:00.', date: '2026-07-03 14:20:00', isRead: false, type: 'booking' },
    { id: 'notif-2', userId: 'user-cust-1', title: 'Naik Level Ke Gold Member!', message: 'Selamat! Anda telah di-upgrade ke level Gold Member karena keaktifan Anda. Nikmati benefit Prioritas Booking.', date: '2026-07-02 09:00:00', isRead: true, type: 'membership' },
    { id: 'notif-3', userId: 'user-cust-1', title: 'Promo Spesial Khusus Anda!', message: 'Gunakan voucher BARBERNEW untuk diskon 20% pesanan cukur berikutnya.', date: '2026-07-01 10:15:00', isRead: true, type: 'promo' }
  ];

  const appBanners: AppBanner[] = [
    { id: 'ban-1', title: 'Dapatkan Diskon 50% Untuk Member Baru', image: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&q=80&w=800', active: true },
    { id: 'ban-2', title: 'Grooming Mewah Mulai Dari Rp50rb', image: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&q=80&w=800', active: true },
    { id: 'ban-3', title: 'Bergabung Menjadi Mitra BarberHub', image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=800', active: true }
  ];

  return {
    users,
    barbershops,
    capsters,
    services,
    bookings,
    reviews,
    vouchers,
    promos,
    referrals,
    notifications,
    appBanners
  };
}
