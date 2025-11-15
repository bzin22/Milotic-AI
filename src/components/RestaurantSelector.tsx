import { useAtom, useAtomValue } from 'jotai';
import { ChevronDown } from 'lucide-react';
import { allRestaurantsAtom, currentRestaurantAtom } from '../store/atoms';
import { useState, useRef, useEffect } from 'react';

export function RestaurantSelector() {
  const [currentRestaurant, setCurrentRestaurant] = useAtom(currentRestaurantAtom);
  const allRestaurants = useAtomValue(allRestaurantsAtom);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleRestaurantChange = (restaurantId: string) => {
    const restaurant = allRestaurants.find((r) => r.id === restaurantId);
    if (restaurant) {
      setCurrentRestaurant(restaurant);
      setIsOpen(false);
      window.location.reload();
    }
  };

  if (allRestaurants.length <= 1) {
    return null;
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-lg border border-black/10 bg-white px-4 py-2 text-sm font-medium text-charcoal shadow-sm transition-all hover:border-black/20 hover:shadow"
      >
        <div className="flex items-center gap-2">
          <div
            className="h-3 w-3 rounded-full"
            style={{
              backgroundColor: currentRestaurant?.settings?.primaryColor || '#0066cc',
            }}
          />
          <span>{currentRestaurant?.brandName || 'Select Restaurant'}</span>
        </div>
        <ChevronDown
          className={`h-4 w-4 text-black/40 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 rounded-xl border border-black/10 bg-white shadow-lg">
          <div className="p-2">
            {allRestaurants.map((restaurant) => (
              <button
                key={restaurant.id}
                onClick={() => handleRestaurantChange(restaurant.id)}
                className={`w-full rounded-lg px-4 py-3 text-left transition-colors ${
                  currentRestaurant?.id === restaurant.id
                    ? 'bg-charcoal text-white'
                    : 'hover:bg-black/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="h-4 w-4 rounded-full flex-shrink-0"
                    style={{
                      backgroundColor: restaurant.settings?.primaryColor || '#0066cc',
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{restaurant.brandName}</div>
                    <div
                      className={`text-xs truncate ${
                        currentRestaurant?.id === restaurant.id ? 'text-white/70' : 'text-black/50'
                      }`}
                    >
                      {restaurant.name}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

