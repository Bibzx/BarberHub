import { useState } from 'react';
import { Barbershop } from '../types';
import { MapPin, Search, Star, Phone, Clock, ArrowRight } from 'lucide-react';

interface MapComponentProps {
  id?: string;
  barbershops: Barbershop[];
  onSelectShop?: (shop: Barbershop) => void;
  selectedShopId?: string;
}

export default function MapComponent({
  id = 'map-component',
  barbershops,
  onSelectShop,
  selectedShopId,
}: MapComponentProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeShop, setActiveShop] = useState<Barbershop>(
    barbershops.find((b) => b.id === selectedShopId) || barbershops[0]
  );

  const filteredShops = barbershops.filter(
    (b) =>
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelect = (shop: Barbershop) => {
    setActiveShop(shop);
    if (onSelectShop) {
      onSelectShop(shop);
    }
  };

  // Generate dynamic Google Map iframe query based on shop coordinates or address
  const mapUrl = `https://maps.google.com/maps?q=${activeShop.latitude},${activeShop.longitude}&hl=id&z=15&t=&ie=UTF8&iwloc=&output=embed`;

  return (
    <div id={id} className="grid grid-cols-1 lg:grid-cols-12 border border-zinc-100 dark:border-zinc-800 rounded-2xl overflow-hidden bg-white dark:bg-zinc-900 shadow-sm h-[600px]">
      {/* Shop List Directory */}
      <div id={`${id}-sidebar`} className="lg:col-span-4 border-r border-zinc-100 dark:border-zinc-800 flex flex-col h-full bg-zinc-50/30 dark:bg-zinc-900/10">
        <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 shrink-0">
          <label id={`${id}-search-label`} className="relative flex items-center">
            <Search className="absolute left-3 w-4 h-4 text-zinc-400" />
            <input
              id={`${id}-search-input`}
              type="text"
              placeholder="Cari barbershop terdekat..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-zinc-800 dark:text-zinc-200"
            />
          </label>
        </div>

        {/* List of Locations */}
        <div id={`${id}-list`} className="flex-1 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800/60 p-2 space-y-1">
          {filteredShops.length === 0 ? (
            <div className="text-center py-12 text-sm text-zinc-400">
              Tidak ada barbershop ditemukan
            </div>
          ) : (
            filteredShops.map((shop) => {
              const isSelected = activeShop.id === shop.id;
              return (
                <button
                  key={shop.id}
                  id={`${id}-shop-item-${shop.id}`}
                  onClick={() => handleSelect(shop)}
                  className={`w-full text-left p-3 rounded-xl transition-all duration-200 ${
                    isSelected
                      ? 'bg-amber-50 dark:bg-amber-950/20 border-l-4 border-amber-500 shadow-sm'
                      : 'hover:bg-zinc-100/50 dark:hover:bg-zinc-800/40 border-l-4 border-transparent'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="font-semibold text-sm text-zinc-800 dark:text-zinc-200 line-clamp-1">
                      {shop.name}
                    </span>
                    <span className="flex items-center gap-0.5 shrink-0 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-bold px-1.5 py-0.5 rounded">
                      <Star className="w-3 h-3 fill-amber-500 stroke-amber-500" />
                      {shop.rating}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1 flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-zinc-400" />
                    {shop.address}
                  </p>
                  {isSelected && (
                    <div className="mt-3 flex items-center justify-between text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                      <span>Aktif di Peta</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Interactive Map Canvas Embed */}
      <div id={`${id}-canvas`} className="lg:col-span-8 relative h-full flex flex-col bg-zinc-100 dark:bg-zinc-950">
        {/* Map Header Overlay */}
        <div id={`${id}-header-overlay`} className="absolute top-4 left-4 right-4 z-10 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 shadow-lg flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                Lokasi Mitra Terpilih
              </span>
              {activeShop.isVerified && (
                <span className="bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 text-[10px] px-1.5 py-0.2 rounded font-semibold border border-emerald-200/50 dark:border-emerald-800/40">
                  Terverifikasi
                </span>
              )}
            </div>
            <h4 id={`${id}-active-title`} className="font-bold text-base text-zinc-900 dark:text-zinc-100 mt-0.5">
              {activeShop.name}
            </h4>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              {activeShop.address}
            </p>
          </div>

          <div className="shrink-0 flex flex-col items-end gap-1.5">
            <span className="bg-amber-500 text-white font-bold text-xs px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-current" />
              {activeShop.rating}
            </span>
            <div className="flex items-center gap-1 text-[11px] text-zinc-400 mt-1">
              <Clock className="w-3 h-3 text-emerald-500" />
              <span>Buka • 09:00 - 21:00</span>
            </div>
          </div>
        </div>

        {/* Real Dynamic Map Embed */}
        <iframe
          id={`${id}-iframe`}
          src={mapUrl}
          className="w-full h-full border-0"
          allowFullScreen={false}
          loading="lazy"
          title={`Peta Lokasi ${activeShop.name}`}
          referrerPolicy="no-referrer"
        />

        {/* Navigation / Action Pin overlay */}
        <div id={`${id}-footer-overlay`} className="absolute bottom-4 right-4 z-10">
          <button
            id={`${id}-booking-button`}
            onClick={() => {
              if (onSelectShop) onSelectShop(activeShop);
            }}
            className="bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-zinc-950 font-bold px-5 py-2.5 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2 text-sm"
          >
            <span>Pesan di Barber ini</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
