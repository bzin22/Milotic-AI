import { useAtom, useAtomValue } from 'jotai';
import { MapPin, ChevronDown } from 'lucide-react';
import { currentRestaurantLocationsAtom } from '../store/selectors';
import { selectedLocationAtom } from '../store/atoms';

/**
 * Location selector dropdown for switching between restaurant locations
 * Shows all locations for the current restaurant
 */
export function LocationSelector() {
  const [selectedLocation, setSelectedLocation] = useAtom(selectedLocationAtom);
  const locations = useAtomValue(currentRestaurantLocationsAtom);

  if (locations.length === 0) {
    return null;
  }

  return (
    <div className="relative flex items-center gap-2 rounded-full border border-black/10 bg-white/90 px-4 py-2.5 shadow-sm backdrop-blur transition-all hover:border-amber/30">
      <MapPin className="h-4 w-4 text-amber flex-shrink-0" />
      <select
        value={selectedLocation?.id || ''}
        onChange={(e) => {
          const location = locations.find(l => l.id === e.target.value);
          setSelectedLocation(location || null);
        }}
        className="appearance-none text-sm font-medium text-charcoal bg-transparent border-none focus:outline-none cursor-pointer pr-6 max-w-xs truncate"
      >
        {!selectedLocation && (
          <option value="">Select location...</option>
        )}
        {locations.map(location => (
          <option key={location.id} value={location.id}>
            {location.name}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 h-4 w-4 text-black/40 pointer-events-none" />
    </div>
  );
}

