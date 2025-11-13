import { useAtom } from 'jotai';
import { ChevronDown } from 'lucide-react';
import { dataThemeAtom } from '../store/atoms';
import { getAllDataThemes, type DataTheme } from '../utils/dataThemeManager';
import { useState, useRef, useEffect } from 'react';

export function DataThemeSelector() {
  const [dataTheme, setDataTheme] = useAtom(dataThemeAtom);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const themes = getAllDataThemes();
  const currentTheme = themes.find(t => t.id === dataTheme);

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

  const handleThemeChange = (newTheme: DataTheme) => {
    setDataTheme(newTheme);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-lg border border-black/10 bg-white px-4 py-2 text-sm font-medium text-charcoal shadow-sm transition-all hover:bg-black/5 hover:border-black/20"
        aria-label="Select data theme"
      >
        <div 
          className="h-3 w-3 rounded-full" 
          style={{ backgroundColor: currentTheme?.brandColor }}
        />
        <span>{currentTheme?.name}</span>
        <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 overflow-hidden rounded-lg border border-black/10 bg-white shadow-xl z-[9999]">
          <div className="p-2">
            <div className="mb-2 px-3 py-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-black/40">
                Restaurant Theme
              </p>
            </div>
            
            {themes.map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => handleThemeChange(theme.id)}
                className={`w-full rounded-md px-3 py-2.5 text-left transition-colors ${
                  theme.id === dataTheme
                    ? 'bg-black/5 font-medium'
                    : 'hover:bg-black/5'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div 
                    className="mt-1 h-4 w-4 flex-shrink-0 rounded-full" 
                    style={{ backgroundColor: theme.brandColor }}
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-charcoal">
                        {theme.name}
                      </span>
                      {theme.id === dataTheme && (
                        <span className="text-xs font-medium text-charcoal/60">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-black/60">
                      {theme.description}
                    </p>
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

