import { useAtom, useAtomValue } from 'jotai';
import { ChevronDown } from 'lucide-react';
import { allStoreBrandsAtom, currentStoreBrandAtom } from '../store/atoms';
import { useState, useRef, useEffect } from 'react';

export function StoreBrandSelector() {
  const [currentStoreBrand, setCurrentStoreBrand] = useAtom(currentStoreBrandAtom);
  const allStoreBrands = useAtomValue(allStoreBrandsAtom);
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

  const handleStoreBrandChange = (storeBrandId: string) => {
    const storeBrand = allStoreBrands.find((r) => r.id === storeBrandId);
    if (storeBrand) {
      setCurrentStoreBrand(storeBrand);
      setIsOpen(false);
      window.location.reload();
    }
  };

  if (allStoreBrands.length <= 1) {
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
              backgroundColor: currentStoreBrand?.settings?.primaryColor || '#0066cc',
            }}
          />
          <span>{currentStoreBrand?.brandName || 'Select StoreBrand'}</span>
        </div>
        <ChevronDown
          className={`h-4 w-4 text-black/40 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 rounded-xl border border-black/10 bg-white shadow-lg">
          <div className="p-2">
            {allStoreBrands.map((storeBrand) => (
              <button
                key={storeBrand.id}
                onClick={() => handleStoreBrandChange(storeBrand.id)}
                className={`w-full rounded-lg px-4 py-3 text-left transition-colors ${
                  currentStoreBrand?.id === storeBrand.id
                    ? 'bg-charcoal text-white'
                    : 'hover:bg-black/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="h-4 w-4 rounded-full flex-shrink-0"
                    style={{
                      backgroundColor: storeBrand.settings?.primaryColor || '#0066cc',
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{storeBrand.brandName}</div>
                    <div
                      className={`text-xs truncate ${
                        currentStoreBrand?.id === storeBrand.id ? 'text-white/70' : 'text-black/50'
                      }`}
                    >
                      {storeBrand.name}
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

